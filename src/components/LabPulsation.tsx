import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $activeTab, $rhythm, $rhythmPos, $tapHandler, $taps } from '../lib/store';
import { allure, boucle, jugerTape, secondsPerBeat, tempoDesTapes, tempsLePlusProche, type RhythmSpec } from '../lib/rythme';
import { initProgress, markChallenge } from '../lib/progress';
import { ensureAudio, outputLatency, stopAll } from './audio';
import { playRhythm, rhythmTime } from './rythme-audio';
import Challenges, { type Defi } from './Challenges';

const LESSON = 'pulsation';
const SERIE = 8;
const TOLERANCE = 0.1;
const DEFIS: Defi[] = [
  { id: 'avec-clic', texte: `Lance la musique et tape ${SERIE} temps de suite avec le clic, chacun à moins d’un dixième de seconde.` },
  { id: 'sans-clic', texte: `Coupe le clic et tape ${SERIE} temps de suite sur la musique seule, avec la même précision.` },
  { id: 'deux-tempos', texte: 'Sans lancer la musique de l’atelier, tape une pulsation régulière autour de 60, puis une autre autour de 120.' },
];

/** Atelier : taper la pulsation, avec ou sans clic, et trouver son propre tempo. */
export default function LabPulsation() {
  const tab = useStore($activeTab);
  const active = tab === 'experimenter';
  const pos = useStore($rhythmPos);
  const [bpm, setBpm] = useState(90);
  const [melodie, setMelodie] = useState(true);
  const [clic, setClic] = useState(true);
  const [serieClic, setSerieClic] = useState(0);
  const [serieSans, setSerieSans] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [libre, setLibre] = useState<number[]>([]);
  const [estime, setEstime] = useState<number | null>(null);
  const [atteints, setAtteints] = useState({ lent: false, rapide: false });
  const [flash, setFlash] = useState<string | null>(null);
  const [hit, setHit] = useState(false);
  const dernierTemps = useRef<number | null>(null);

  useEffect(() => initProgress(), []);
  // L'état de lecture n'est lu qu'une fois l'atelier affiché (même rendu que celui du serveur).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const spec = (): RhythmSpec => ({
    id: `lab-pulsation-${bpm}-${melodie}-${clic}`,
    rows: [melodie ? boucle(bpm, 16, { clic }) : { bpm, beats: 16, clic }],
    loop: true,
    caption: { title: 'Tape avec la pulsation', sub: `${bpm} pulsations par minute, ${allure(bpm)}` },
  });

  // La frise suit les réglages ; un changement relance la musique si elle jouait.
  useEffect(() => {
    if (!active) return;
    const s = spec();
    const jouait = $rhythmPos.get() !== null;
    $rhythm.set(s);
    $taps.set([]);
    dernierTemps.current = null;
    if (jouait) playRhythm(s);
  }, [active, bpm, melodie, clic]);

  const gagner = (id: string) => {
    markChallenge(LESSON, id);
    setFlash('Défi réussi !');
  };

  const tap = () => {
    ensureAudio();
    setHit(true);
    window.setTimeout(() => setHit(false), 90);
    const t = rhythmTime();
    if (t !== null) {
      // On compare au son entendu, qui arrive un peu après l'instant programmé.
      const tt = t - outputLatency();
      const { index, ecart } = tempsLePlusProche(tt, bpm);
      const double = dernierTemps.current === index;
      dernierTemps.current = index;
      const j = jugerTape(ecart, TOLERANCE);
      const ok = j.ok && !double;
      $taps.set([...$taps.get().slice(-40), { beat: tt / secondsPerBeat(bpm), ok }]);
      setMessage(double ? 'Deux tapes sur le même temps : une seule suffit.' : ok ? 'Avec la pulsation.' : `Un peu ${j.texte}.`);
      setFlash(null);
      if (clic) {
        const s = ok ? serieClic + 1 : 0;
        setSerieClic(s);
        if (s === SERIE) gagner('avec-clic');
      } else if (melodie) {
        const s = ok ? serieSans + 1 : 0;
        setSerieSans(s);
        if (s === SERIE) gagner('sans-clic');
      }
      return;
    }
    // Musique arrêtée : on mesure le tempo de l'élève.
    const now = performance.now() / 1000;
    const suite = libre.length && now - libre[libre.length - 1] > 2.5 ? [now] : [...libre, now];
    setLibre(suite);
    const r = tempoDesTapes(suite);
    if (!r) {
      setEstime(null);
      setMessage('Continue à taper, régulièrement…');
      return;
    }
    setEstime(r.bpm);
    const regulier = r.ecart < 0.08;
    setMessage(`Tu tapes à environ ${r.bpm} pulsations par minute : un tempo ${allure(r.bpm)}.${regulier ? '' : ' Essaie d’être plus régulier.'}`);
    if (suite.length >= 6 && regulier) {
      const a = { lent: atteints.lent || Math.abs(r.bpm - 60) <= 6, rapide: atteints.rapide || Math.abs(r.bpm - 120) <= 6 };
      setAtteints(a);
      if (a.lent && a.rapide && !(atteints.lent && atteints.rapide)) gagner('deux-tempos');
    }
  };

  // La frise et la barre d'espace envoient aussi des tapes.
  const tapRef = useRef(tap);
  tapRef.current = tap;
  useEffect(() => {
    if (!active) return;
    $tapHandler.set(() => tapRef.current());
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const el = e.target as HTMLElement | null;
      if (el && el.closest('input, select, textarea, a, button:not(.lab-tap)')) return;
      e.preventDefault();
      if (!e.repeat) tapRef.current();
    };
    // Capture : la tape passe avant les autres raccourcis de la page.
    document.addEventListener('keydown', onKey, true);
    return () => {
      $tapHandler.set(null);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [active]);

  const playing = mounted && pos !== null;
  const lancer = () => {
    ensureAudio();
    if (playing) stopAll();
    else {
      $taps.set([]);
      dernierTemps.current = null;
      setLibre([]);
      playRhythm($rhythm.get() ?? spec());
    }
  };

  return (
    <div className="lab">
      <p className="lab-instruction">
        {playing
          ? 'Tape sur chaque temps : avec le gros bouton, la barre d’espace ou directement sur la frise. Un triangle vert plein veut dire que la tape tombe avec la pulsation.'
          : 'Lance la musique pour taper avec elle. Musique arrêtée, tape librement : l’atelier te dit à quel tempo tu tapes. Essaie avec une chanson que tu aimes, jouée sur un autre appareil : tu trouveras son tempo.'}
      </p>
      <div className="lab-range">
        <label htmlFor="lab-bpm">Tempo</label>
        <input id="lab-bpm" type="range" min={50} max={160} step={2} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-valuetext={`${bpm} pulsations par minute`} />
        <output htmlFor="lab-bpm">{bpm} pulsations par minute</output>
      </div>
      <div className="lab-buttons">
        <label className="lab-check">
          <input type="checkbox" checked={melodie} onChange={(e) => setMelodie(e.target.checked)} />
          Musique
        </label>
        <label className="lab-check">
          <input type="checkbox" checked={clic} onChange={(e) => setClic(e.target.checked)} />
          Clic du métronome
        </label>
      </div>
      <div className="lab-buttons">
        <button type="button" className="btn btn-primary" onClick={lancer} disabled={!melodie && !clic && !playing}>
          {playing ? '■ Arrêter la musique' : '▶ Lancer la musique'}
        </button>
        {estime !== null && !playing && (
          <button type="button" className="btn" onClick={() => setBpm(Math.max(50, Math.min(160, Math.round(estime / 2) * 2)))}>
            Régler le tempo sur {estime}
          </button>
        )}
      </div>
      <button type="button" className={hit ? 'lab-tap hit' : 'lab-tap'} onPointerDown={(e) => { e.preventDefault(); tap(); }} aria-keyshortcuts="Space">
        Tape ici
      </button>
      <p className="lab-message" role="status">
        {message ?? '\u00a0'}
      </p>
      <dl className="lab-state">
        <div>
          <dt>Avec le clic</dt>
          <dd>{Math.min(serieClic, SERIE)} / {SERIE}</dd>
        </div>
        <div>
          <dt>Sans le clic</dt>
          <dd>{Math.min(serieSans, SERIE)} / {SERIE}</dd>
        </div>
        <div>
          <dt>Tempo libre</dt>
          <dd>
            60 : {atteints.lent ? '✓' : '…'}
            <br />
            120 : {atteints.rapide ? '✓' : '…'}
          </dd>
        </div>
      </dl>
      <Challenges lesson={LESSON} defis={DEFIS} flash={flash} />
    </div>
  );
}
