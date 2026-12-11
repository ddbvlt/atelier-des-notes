import { useEffect, useState } from 'react';
import { $scene } from '../lib/store';
import { makeSceneNote } from '../lib/scene';
import { midiOf, noteName, parseNote, pcOf, shiftOct, triad, type TriadQuality } from '../lib/music';
import { initProgress, markChallenge } from '../lib/progress';
import { playScene } from './audio';
import { useLabTab } from './useLabTab';
import Challenges, { type Defi } from './Challenges';

const LESSON = 'triades';
const ROOTS = ['C4', 'Db4', 'D4', 'Eb4', 'E4', 'F4', 'F#4', 'G4', 'Ab4', 'A4', 'Bb4', 'B4'].map(parseNote);
const QUALITIES: TriadQuality[] = ['majeur', 'mineur', 'diminué', 'augmenté'];
const POSITIONS = ['Position fondamentale', '1er renversement', '2e renversement'];
const DEFIS: Defi[] = [
  { id: 'mineur-blanches', texte: 'Trouve un accord mineur qui se joue seulement sur des touches blanches.' },
  { id: 'diminue-blanches', texte: 'Trouve l’accord diminué qui tient sur trois touches blanches.' },
  { id: 'augmente-meme-triangle', texte: 'Trouve un autre accord augmenté qui a les mêmes notes sur l’horloge que do augmenté.' },
];

/** Construit les notes de l'accord dans la plage du clavier (do4 → si5). */
export function buildChord(rootIndex: number, quality: TriadQuality, inversion: number) {
  let chord = triad(ROOTS[rootIndex], quality, inversion);
  while (Math.max(...chord.map((c) => midiOf(c.note))) > 83) chord = chord.map((c) => ({ ...c, note: shiftOct(c.note, -1) }));
  return chord;
}

/** Atelier : 12 fondamentales, 4 qualités, 3 positions. */
export default function LabTriades() {
  const [root, setRoot] = useState(0);
  const [quality, setQuality] = useState<TriadQuality>('majeur');
  const [inv, setInv] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => initProgress(), []);
  const active = useLabTab('lab-triades', null, []);

  useEffect(() => {
    if (!active) return;
    const chord = buildChord(root, quality, inv);
    const notes = [
      ...chord.map((c, i) => makeSceneNote(c.note, c.role, i, 1)),
      ...chord.map((c) => makeSceneNote(c.note, c.role, 3, 2)),
    ];
    const scene = { id: `lab-tri-${root}-${quality}-${inv}`, notes };
    $scene.set(scene);
    if (touched) playScene(scene);
    const allWhite = chord.every((c) => c.note.alt === 0);
    const rootPc = pcOf(ROOTS[root]);
    const wins: [string, boolean][] = [
      ['mineur-blanches', quality === 'mineur' && allWhite],
      ['diminue-blanches', quality === 'diminué' && allWhite],
      ['augmente-meme-triangle', quality === 'augmenté' && (rootPc === 4 || rootPc === 8)],
    ];
    wins.forEach(([id, ok]) => ok && markChallenge(LESSON, id));
    const won = wins.find(([, ok]) => ok);
    setFlash(won ? 'Défi réussi !' : null);
  }, [root, quality, inv, active]);

  const pick = <T,>(set: (v: T) => void) => (v: T) => {
    setTouched(true);
    set(v);
  };

  return (
    <div className="lab">
      <p className="lab-instruction">Choisis la note de départ, la sorte d’accord et la note placée en bas. Observe comment le triangle change sur l’horloge.</p>
      <fieldset className="choice-row roots">
        <legend>Fondamentale</legend>
        {ROOTS.map((r, i) => (
          <button key={i} type="button" className={root === i ? 'chip selected' : 'chip'} aria-pressed={root === i} onClick={() => pick(setRoot)(i)}>
            {noteName(r)}
          </button>
        ))}
      </fieldset>
      <fieldset className="choice-row">
        <legend>Qualité</legend>
        {QUALITIES.map((q) => (
          <button key={q} type="button" className={quality === q ? 'chip selected' : 'chip'} aria-pressed={quality === q} onClick={() => pick(setQuality)(q)}>
            {q}
          </button>
        ))}
      </fieldset>
      <fieldset className="choice-row">
        <legend>Position</legend>
        {POSITIONS.map((p, i) => (
          <button key={p} type="button" className={inv === i ? 'chip selected' : 'chip'} aria-pressed={inv === i} onClick={() => pick(setInv)(i)}>
            {p}
          </button>
        ))}
      </fieldset>
      <div className="lab-buttons">
        <button type="button" className="btn" onClick={() => playScene($scene.get())}>▶ Écouter</button>
      </div>
      <Challenges lesson={LESSON} defis={DEFIS} flash={flash} />
    </div>
  );
}
