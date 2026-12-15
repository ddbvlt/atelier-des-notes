import { useEffect, useState } from 'react';
import { $scene } from '../lib/store';
import { makeSceneNote, type Clef, type StaffName } from '../lib/scene';
import { capitalize, diaOf, LETTERS_FR, midiOf, type Note } from '../lib/music';
import { expliquer, ouEstElle, REPERE, surLigneSupplementaire } from '../lib/portee';
import { initProgress, markChallenge } from '../lib/progress';
import { playMidi, playScene } from './audio';
import { useLabTab } from './useLabTab';
import Challenges, { type Defi } from './Challenges';

const LESSON = 'portee';
/** Notes proposées : de do4 à la5 en clé de sol, de mi2 à do4 en clé de fa (lignes supplémentaires comprises). */
const RANGE: Record<StaffName, [number, number]> = { sol: [28, 40], fa: [16, 28] };
const fromDia = (d: number): Note => ({ letter: d % 7, alt: 0, oct: Math.floor(d / 7) });
const SERIE = 5;
const LIGNES = 3;
const DEFIS: Defi[] = [
  { id: 'sol-serie', texte: `Lis ${SERIE} notes de suite sans erreur en clé de sol.` },
  { id: 'fa-serie', texte: `Lis ${SERIE} notes de suite sans erreur en clé de fa.` },
  { id: 'lignes-sup', texte: `Lis ${LIGNES} notes écrites sur des lignes supplémentaires.` },
];

function tirer(clef: Clef, avant: string | null): { note: Note; staff: StaffName } {
  for (;;) {
    const staff: StaffName = clef === 'deux' ? (Math.random() < 0.5 ? 'sol' : 'fa') : clef;
    const [lo, hi] = RANGE[staff];
    const dias = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const sup = dias.filter((d) => surLigneSupplementaire(staff, fromDia(d)));
    // Une fois sur quatre, une note sur ligne supplémentaire.
    const pool = Math.random() < 0.25 ? sup : dias;
    const dia = pool[Math.floor(Math.random() * pool.length)];
    const key = `${staff}-${dia}`;
    if (key !== avant) return { note: fromDia(dia), staff };
  }
}

/** Atelier : lire une note sur la portée, les autres vues cachées. */
export default function LabPortee() {
  const [clef, setClef] = useState<Clef>('sol');
  const [q, setQ] = useState<{ note: Note; staff: StaffName } | null>(null);
  const [reponse, setReponse] = useState<number | null>(null);
  const [serie, setSerie] = useState<Record<StaffName, number>>({ sol: 0, fa: 0 });
  const [lignes, setLignes] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => initProgress(), []);
  const active = useLabTab('lab-portee', null, []);

  // Première note tirée côté navigateur seulement (pas de hasard au rendu serveur).
  useEffect(() => {
    if (active && !q) setQ(tirer(clef, null));
  }, [active]);

  const juste = q !== null && reponse === q.note.letter;

  useEffect(() => {
    if (!active || !q) return;
    const id = `lab-portee-${clef}-${q.staff}-${diaOf(q.note)}-${reponse !== null}`;
    if (reponse === null) {
      $scene.set({
        id,
        notes: [{ ...makeSceneNote(q.note, 1, 0, 2), staff: q.staff }],
        clef,
        labels: false,
        focus: 'staff',
        veil: { clock: true, keyboard: true, roll: true, reading: true },
        caption: { title: 'Quelle est cette note ?' },
      });
    } else {
      const repere = REPERE[q.staff];
      const sc = {
        id,
        notes: [{ ...makeSceneNote(repere, 0, 0, 1), staff: q.staff }, { ...makeSceneNote(q.note, 1, 1, 2), staff: q.staff }],
        clef,
        focus: 'staff' as const,
        caption: { title: capitalize(LETTERS_FR[q.note.letter]), sub: ouEstElle(q.staff, q.note) },
      };
      $scene.set(sc);
      playScene(sc);
    }
  }, [q, reponse, clef, active]);

  const choisir = (letter: number) => {
    if (!q || reponse !== null) return;
    setReponse(letter);
    const ok = letter === q.note.letter;
    const s = { ...serie, [q.staff]: ok ? serie[q.staff] + 1 : 0 };
    setSerie(s);
    const l = ok && surLigneSupplementaire(q.staff, q.note) ? lignes + 1 : lignes;
    setLignes(l);
    const wins: [string, boolean][] = [
      ['sol-serie', s.sol >= SERIE],
      ['fa-serie', s.fa >= SERIE],
      ['lignes-sup', l >= LIGNES],
    ];
    wins.forEach(([id, w]) => w && markChallenge(LESSON, id));
    const nouveau =
      (q.staff === 'sol' && ok && s.sol === SERIE) || (q.staff === 'fa' && ok && s.fa === SERIE) || (l === LIGNES && l !== lignes);
    setFlash(nouveau ? 'Défi réussi !' : null);
  };

  const suivante = () => {
    setQ(tirer(clef, q ? `${q.staff}-${diaOf(q.note)}` : null));
    setReponse(null);
    setFlash(null);
  };

  const changerCle = (c: Clef) => {
    setClef(c);
    setQ(tirer(c, null));
    setReponse(null);
    setFlash(null);
  };

  const nom = q ? LETTERS_FR[q.note.letter] : '';

  return (
    <div className="lab">
      <p className="lab-instruction">Lis la note sur la portée, puis choisis son nom. Les autres vues sont cachées jusqu’à ta réponse.</p>
      <fieldset className="choice-row">
        <legend>Clé</legend>
        {(
          [
            ['sol', 'Clé de sol'],
            ['fa', 'Clé de fa'],
            ['deux', 'Grande portée'],
          ] as const
        ).map(([c, label]) => (
          <button key={c} type="button" className={clef === c ? 'chip selected' : 'chip'} aria-pressed={clef === c} onClick={() => changerCle(c)}>
            {label}
          </button>
        ))}
      </fieldset>
      <fieldset className="choice-row">
        <legend>Nom de la note</legend>
        {LETTERS_FR.map((l, i) => (
          <button
            key={l}
            type="button"
            className={reponse === null || !q ? 'chip' : i === q.note.letter ? 'chip correct' : i === reponse ? 'chip wrong' : 'chip'}
            aria-pressed={reponse === i}
            disabled={reponse !== null || !q}
            onClick={() => choisir(i)}
          >
            {l}
          </button>
        ))}
      </fieldset>
      {reponse !== null && q && (
        <p className="lab-message" role="status">
          {juste ? `Oui, c’est un ${nom}.` : `Non, c’est un ${nom}.`} {expliquer(q.staff, q.note)}
        </p>
      )}
      <dl className="lab-state">
        <div>
          <dt>Série en clé de sol</dt>
          <dd>{Math.min(serie.sol, SERIE)} / {SERIE}</dd>
        </div>
        <div>
          <dt>Série en clé de fa</dt>
          <dd>{Math.min(serie.fa, SERIE)} / {SERIE}</dd>
        </div>
        <div>
          <dt>Lignes supplémentaires</dt>
          <dd>{Math.min(lignes, LIGNES)} / {LIGNES}</dd>
        </div>
      </dl>
      <div className="lab-buttons">
        <button type="button" className="btn" onClick={() => q && playMidi(midiOf(q.note))} disabled={!q}>
          ▶ Écouter la note
        </button>
        <button type="button" className="btn" onClick={() => playScene($scene.get())} disabled={reponse === null}>
          ▶ Réécouter avec le repère
        </button>
        <button type="button" className="btn btn-primary" onClick={suivante} disabled={reponse === null}>
          Note suivante →
        </button>
      </div>
      <Challenges lesson={LESSON} defis={DEFIS} flash={flash} />
    </div>
  );
}
