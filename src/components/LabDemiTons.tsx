import { useEffect, useState } from 'react';
import { $scene } from '../lib/store';
import { makeSceneNote } from '../lib/scene';
import { isBlackKey, midiOf, noteLabel, spell, type Note } from '../lib/music';
import { markChallenge, initProgress } from '../lib/progress';
import { playMidi, playScene } from './audio';
import { useLabTab } from './useLabTab';
import Challenges, { type Defi } from './Challenges';

const DEFIS: Defi[] = [
  { id: 'deux-blanches', texte: 'Trouve deux touches blanches à un demi-ton l’une de l’autre.' },
  { id: 'ton-noires', texte: 'Trouve un ton entre deux touches noires.' },
  { id: 'trois-demi-tons', texte: 'Choisis deux notes à 3 demi-tons l’une de l’autre.' },
];

const LESSON = 'demi-tons';

/** Atelier : 1er clic = départ, 2e clic = arrivée. */
export default function LabDemiTons() {
  const [start, setStart] = useState<Note | null>(null);
  const [end, setEnd] = useState<Note | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => initProgress(), []);

  const onNote = (midi: number) => {
    if (!start || end) {
      setStart(spell(midi, '#'));
      setEnd(null);
    } else {
      setEnd(spell(midi, '#'));
    }
  };
  const active = useLabTab('lab-demi-tons', onNote, [start, end]);

  useEffect(() => {
    if (!active) return;
    const notes = [];
    if (start) notes.push(makeSceneNote(start, 0, 0, 1));
    if (end) notes.push(makeSceneNote(end, 1, 1, 1));
    $scene.set({ id: `lab-dt-${start && noteLabel(start)}-${end && noteLabel(end)}`, notes });
    if (!start || !end) return;
    const a = midiOf(start);
    const b = midiOf(end);
    const d = Math.abs(b - a);
    const wins: [string, boolean][] = [
      ['deux-blanches', d === 1 && !isBlackKey(a) && !isBlackKey(b)],
      ['ton-noires', d === 2 && isBlackKey(a) && isBlackKey(b)],
      ['trois-demi-tons', d === 3],
    ];
    const won = wins.find(([, ok]) => ok);
    setFlash(won ? 'Défi réussi !' : null);
    wins.forEach(([id, ok]) => ok && markChallenge(LESSON, id));
  }, [start, end, active]);

  const nudge = (by: number) => {
    if (!end) return;
    const m = Math.max(60, Math.min(83, midiOf(end) + by));
    const n = spell(m, by > 0 ? '#' : 'b');
    setEnd(n);
    playMidi(m);
  };

  const d = start && end ? Math.abs(midiOf(end) - midiOf(start)) : null;

  return (
    <div className="lab">
      <p className="lab-instruction">
        {!start
          ? 'Clique sur une note du clavier, de l’horloge ou du piano roll. Ce sera la note de départ.'
          : !end
            ? 'Clique sur une deuxième note, la note d’arrivée.'
            : 'Compte les demi-tons entre les deux notes. Clique ailleurs pour recommencer avec un autre départ.'}
      </p>
      <dl className="lab-state">
        <div>
          <dt><span className="dot role0" /> Départ</dt>
          <dd>{start ? noteLabel(start) : '—'}</dd>
        </div>
        <div>
          <dt><span className="dot role1" /> Arrivée</dt>
          <dd>{end ? noteLabel(end) : '—'}</dd>
        </div>
        <div>
          <dt>Écart</dt>
          <dd>{d === null ? '—' : `${d} demi-ton${d > 1 ? 's' : ''}`}</dd>
        </div>
      </dl>
      <div className="lab-buttons">
        <button type="button" className="btn" onClick={() => nudge(-1)} disabled={!end}>− 1 demi-ton</button>
        <button type="button" className="btn" onClick={() => nudge(1)} disabled={!end}>+ 1 demi-ton</button>
        <button type="button" className="btn" onClick={() => playScene($scene.get())} disabled={!start}>▶ Écouter</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setStart(null); setEnd(null); setFlash(null); }}>Effacer</button>
      </div>
      <Challenges lesson={LESSON} defis={DEFIS} flash={flash} />
    </div>
  );
}
