import { useEffect, useState } from 'react';
import { $scene } from '../lib/store';
import { makeSceneNote } from '../lib/scene';
import { capitalize, intervalName, LETTERS_FR, midiOf, noteLabel, noteName, spell, type Note } from '../lib/music';
import { initProgress, markChallenge } from '../lib/progress';
import { playMidi, playScene } from './audio';
import { useLabTab } from './useLabTab';
import Challenges, { type Defi } from './Challenges';
import DeuxComptes from './DeuxComptes';

const LESSON = 'intervalles';
const DEFIS: Defi[] = [
  { id: 'tierce-majeure-re', texte: 'Construis une tierce majeure au-dessus de ré.' },
  { id: 'tierce-mineure-fa', texte: 'Construis une tierce mineure au-dessus de fa.' },
  { id: 'seconde-augmentee', texte: 'Écris une seconde augmentée, à partir de la note de ton choix.' },
];

/** Atelier : une note grave, une note plus aiguë, et l'écriture des touches noires. */
export default function LabIntervalles() {
  const [bass, setBass] = useState<Note>({ letter: 0, alt: 0, oct: 4 });
  const [upperMidi, setUpperMidi] = useState<number | null>(null);
  const [pref, setPref] = useState<'#' | 'b'>('b');
  const [message, setMessage] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => initProgress(), []);

  const onNote = (midi: number) => {
    if (midi <= midiOf(bass)) {
      setMessage(`Choisis une note plus aiguë que ${noteLabel(bass)}.`);
      return;
    }
    setMessage(null);
    setUpperMidi(midi);
  };
  const active = useLabTab('lab-intervalles', onNote, [bass]);

  const upper = upperMidi !== null ? spell(upperMidi, pref) : null;
  const info = upper ? intervalName(bass, upper) : null;

  useEffect(() => {
    if (!active) return;
    const notes = [makeSceneNote(bass, 0, 0, 1)];
    if (upper) notes.push(makeSceneNote(upper, 1, 1, 1), makeSceneNote(bass, 0, 2, 2), makeSceneNote(upper, 1, 2, 2));
    $scene.set({ id: `lab-int-${noteLabel(bass)}-${upper ? noteLabel(upper) : ''}`, notes });
    if (!upper || !info) return;
    const wins: [string, boolean][] = [
      ['tierce-majeure-re', bass.letter === 1 && info.name === 'tierce majeure'],
      ['tierce-mineure-fa', bass.letter === 3 && info.name === 'tierce mineure'],
      ['seconde-augmentee', info.name === 'seconde augmentée'],
    ];
    wins.forEach(([id, ok]) => ok && markChallenge(LESSON, id));
    const won = wins.find(([, ok]) => ok);
    const trap = bass.letter === 3 && info.semis === 3 && info.name !== 'tierce mineure';
    if (trap)
      setFlash((won ? 'Défi réussi pour la seconde augmentée. ' : '') + `${capitalize(noteName(bass))} et ${noteName(upper)} sont bien à 3 demi-tons, mais il n’y a que deux noms de notes, fa et sol. C’est donc une seconde augmentée. Pour obtenir une tierce mineure, choisis l’écriture avec bémol : la touche devient la♭.`);
    else if (won) setFlash('Défi réussi !');
    else setFlash(null);
  }, [bass, upperMidi, pref, active]);

  return (
    <div className="lab">
      <p className="lab-instruction">Choisis la note grave, puis clique sur une note plus aiguë du clavier.</p>
      <p className="lab-note">Si tu choisis des notes plus éloignées, la lecture donne aussi le nom de l’intervalle (quarte, quinte…). Ces intervalles seront expliqués dans une prochaine leçon.</p>
      <fieldset className="choice-row">
        <legend>Note grave</legend>
        {LETTERS_FR.map((l, i) => (
          <button
            key={l}
            type="button"
            className={bass.letter === i ? 'chip selected' : 'chip'}
            aria-pressed={bass.letter === i}
            onClick={() => {
              const b = { letter: i, alt: 0, oct: 4 };
              setBass(b);
              playMidi(midiOf(b));
              if (upperMidi !== null && upperMidi <= midiOf(b)) setUpperMidi(null);
            }}
          >
            {l}
          </button>
        ))}
      </fieldset>
      <fieldset className="choice-row">
        <legend>Touches noires écrites avec</legend>
        <button type="button" className={pref === '#' ? 'chip selected' : 'chip'} aria-pressed={pref === '#'} onClick={() => setPref('#')}>
          ♯ dièse
        </button>
        <button type="button" className={pref === 'b' ? 'chip selected' : 'chip'} aria-pressed={pref === 'b'} onClick={() => setPref('b')}>
          ♭ bémol
        </button>
      </fieldset>
      {message && <p className="lab-message" role="alert">{message}</p>}
      <dl className="lab-state">
        <div>
          <dt><span className="dot role0" /> Grave</dt>
          <dd>{noteLabel(bass)}</dd>
        </div>
        <div>
          <dt><span className="dot role1" /> Aiguë</dt>
          <dd>{upper ? noteLabel(upper) : '—'}</dd>
        </div>
        <div>
          <dt>Intervalle</dt>
          <dd>{info ? `${capitalize(info.name)} (${info.semis})` : '—'}</dd>
        </div>
      </dl>
      {upper && info && info.semis <= 12 && <DeuxComptes de={bass} a={upper} />}
      <div className="lab-buttons">
        <button type="button" className="btn" onClick={() => playScene($scene.get())} disabled={!upper}>▶ Écouter</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setUpperMidi(null); setFlash(null); }}>Effacer</button>
      </div>
      <Challenges lesson={LESSON} defis={DEFIS} flash={flash} />
    </div>
  );
}
