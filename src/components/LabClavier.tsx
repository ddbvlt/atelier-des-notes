import { useEffect, useState } from 'react';
import { $scene } from '../lib/store';
import { makeSceneNote, type Scene } from '../lib/scene';
import { isBlackKey, midiOf, noteLabel, spell, type Note } from '../lib/music';
import { labelFrancais, verdict, type Verdict } from '../lib/clavier';
import { initProgress, markChallenge } from '../lib/progress';
import { playMidi, playScene } from './audio';
import { useLabTab } from './useLabTab';
import Challenges, { type Defi } from './Challenges';

const LESSON = 'clavier';
/** Les notes cherchées restent sur les deux octaves du clavier affiché : de do4 à si5. */
const LOW = 60;
const HIGH = 83;
const SERIE = 5;
const NOIRES = 3;
const DEFIS: Defi[] = [
  { id: 'serie', texte: `Trouve ${SERIE} notes de suite sans erreur.` },
  { id: 'noires', texte: `Trouve ${NOIRES} notes écrites avec un dièse ou un bémol.` },
  { id: 'sans-numeros', texte: `Coche « Cacher les numéros des do », puis trouve ${SERIE} notes de suite sans erreur.` },
];

function tirer(avant: Note | null): Note {
  for (;;) {
    // Une fois sur trois, une touche noire, écrite avec un dièse ou un bémol.
    const noire = Math.random() < 0.35;
    const pool = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).filter((m) => isBlackKey(m) === noire);
    const midi = pool[Math.floor(Math.random() * pool.length)];
    const n = spell(midi, Math.random() < 0.5 ? '#' : 'b');
    if (!avant || midiOf(avant) !== midi) return n;
  }
}

/** Atelier : trouver une note, avec son numéro d'octave, sur le clavier. */
export default function LabClavier() {
  const [cible, setCible] = useState<Note | null>(null);
  const [rep, setRep] = useState<Verdict | null>(null);
  const [cacher, setCacher] = useState(false);
  const [serie, setSerie] = useState(0);
  const [serieSans, setSerieSans] = useState(0);
  const [noires, setNoires] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => initProgress(), []);

  const onNote = (midi: number) => {
    if (!cible || rep) return;
    const v = verdict(cible, midi);
    setRep(v);
    const s = v.juste ? serie + 1 : 0;
    const ss = v.juste && cacher ? serieSans + 1 : 0;
    const nn = v.juste && cible.alt !== 0 ? noires + 1 : noires;
    setSerie(s);
    setSerieSans(ss);
    setNoires(nn);
    const wins: [string, boolean, boolean][] = [
      ['serie', s >= SERIE, s === SERIE],
      ['noires', nn >= NOIRES, nn === NOIRES && nn !== noires],
      ['sans-numeros', ss >= SERIE, ss === SERIE],
    ];
    wins.forEach(([id, w]) => w && markChallenge(LESSON, id));
    setFlash(wins.some(([, , nouveau]) => nouveau) ? 'Défi réussi !' : null);
  };
  const active = useLabTab('lab-clavier', onNote, [cible, rep, cacher, serie, serieSans, noires]);

  // Première note tirée côté navigateur seulement (pas de hasard au rendu serveur).
  useEffect(() => {
    if (active && !cible) setCible(tirer(null));
  }, [active]);

  useEffect(() => {
    if (!active || !cible) return;
    const id = `lab-clavier-${noteLabel(cible)}-${rep ? midiOf(rep.jouee) : 'q'}-${cacher}`;
    if (!rep) {
      $scene.set({
        id,
        notes: [],
        labels: !cacher,
        focus: 'keyboard',
        // L'horloge ne montre pas l'octave, et le piano roll vide n'en montre qu'une : on répond sur le clavier.
        veil: { clock: true, roll: true },
        caption: { title: `Trouve ${noteLabel(cible)}`, sub: 'sur le clavier' },
      });
      return;
    }
    // Juste : la note seule. Faux : ta réponse, puis la note cherchée.
    const notes = rep.juste ? [makeSceneNote(cible, 0, 0, 2)] : [makeSceneNote(rep.jouee, 1, 0, 1), makeSceneNote(cible, 0, 1, 2)];
    const sc: Scene = {
      id,
      notes,
      focus: 'keyboard',
      legend: ['Note cherchée', 'Ta réponse'],
      caption: { title: rep.juste ? `Oui, ${noteLabel(cible)}` : `Tu as joué ${noteLabel(rep.jouee)}`, sub: rep.juste ? undefined : `la note cherchée était ${noteLabel(cible)}` },
    };
    $scene.set(sc);
    if (!rep.juste) setTimeout(() => playScene(sc), 350);
  }, [cible, rep, cacher, active]);

  const suivante = () => {
    setCible(tirer(cible));
    setRep(null);
    setFlash(null);
  };

  return (
    <div className="lab">
      <p className="lab-instruction">
        {cible && !rep
          ? `Clique sur la touche ${noteLabel(cible)} du clavier. Les numéros écrits sous les do t’aident à trouver la bonne octave.`
          : 'Regarde où se trouvait la note, puis passe à la suivante.'}
      </p>
      <label className="lab-check">
        <input type="checkbox" checked={cacher} onChange={(e) => { setCacher(e.target.checked); setSerieSans(0); }} />
        Cacher les numéros des do
      </label>
      {rep && cible && (
        <p className="lab-message" role="status">
          {rep.message}
        </p>
      )}
      <dl className="lab-state">
        <div>
          <dt>Série</dt>
          <dd>{Math.min(serie, SERIE)} / {SERIE}</dd>
        </div>
        <div>
          <dt>Dièses et bémols</dt>
          <dd>{Math.min(noires, NOIRES)} / {NOIRES}</dd>
        </div>
        <div>
          <dt>Sans les numéros</dt>
          <dd>{Math.min(serieSans, SERIE)} / {SERIE}</dd>
        </div>
        {rep && cible && (
          <div>
            <dt>En numérotation française</dt>
            <dd>{labelFrancais(cible)}</dd>
          </div>
        )}
      </dl>
      <div className="lab-buttons">
        <button type="button" className="btn" onClick={() => cible && playMidi(midiOf(cible))} disabled={!rep}>
          ▶ Écouter la note cherchée
        </button>
        <button type="button" className="btn btn-primary" onClick={suivante} disabled={!rep}>
          Note suivante →
        </button>
      </div>
      <Challenges lesson={LESSON} defis={DEFIS} flash={flash} />
    </div>
  );
}
