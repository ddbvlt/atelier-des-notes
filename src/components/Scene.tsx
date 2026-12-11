import type React from 'react';
import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { useScene } from './useScene';
import { $audioStatus, $noteHandler, $playhead, $scene } from '../lib/store';
import { readScene, type ReadingMode, type ViewName } from '../lib/scene';
import { ensureAudio, playMidi, playScene, stopAll, stopIfOtherScene } from './audio';
import { downloadSceneMidi } from './midi';
import Clock from './Clock';
import Staff from './Staff';
import Keyboard from './Keyboard';
import PianoRoll from './PianoRoll';
import Veil from './Veil';
import { ROLE } from './theme';

type MainView = 'clock' | 'staff' | 'keyboard' | 'roll';

interface Props {
  slug: string;
  legend?: string[];
  /** Vue affichée par défaut sur mobile (une seule vue à la fois sur petit écran). */
  mainView?: MainView;
  /** « distance » : la lecture compte les demi-tons sans nommer les intervalles (pas encore vus). */
  readingMode?: ReadingMode;
}

const VIEWS: { name: MainView; title: string }[] = [
  { name: 'clock', title: 'Horloge' },
  { name: 'staff', title: 'Portée' },
  { name: 'keyboard', title: 'Clavier' },
  { name: 'roll', title: 'Piano roll' },
];

const STATUS: Record<string, string> = {
  idle: 'Son prêt au premier clic',
  loading: 'Chargement du piano…',
  sampler: 'Piano échantillonné',
  synth: 'Synthé de secours',
};

function View({ name, title, veiled, current, children }: { name: ViewName; title: string; veiled?: boolean; current: boolean; children: React.ReactNode }) {
  return (
    <figure className={`view view-${name}${current ? ' is-current' : ''}`} data-view={name} id={`vue-${name}`}>
      <figcaption>{title}</figcaption>
      <div className="view-body">
        {/* Sous le voile, la vue est retirée de l'arbre d'accessibilité et ne réagit plus. */}
        <div className="view-content" inert={veiled} aria-hidden={veiled || undefined}>
          {children}
        </div>
        <Veil show={veiled} label={title} />
      </div>
    </figure>
  );
}

/** La scène : quatre vues reliées + lecture du contenu + barre d'écoute. */
export default function Scene({ slug, legend = [], mainView = 'clock', readingMode = 'intervalle' }: Props) {
  const [mobileView, setMobileView] = useState<MainView>(mainView);
  const scene = useScene();
  const playhead = useStore($playhead);
  const status = useStore($audioStatus);
  const playing = playhead !== null;
  const veil = scene.veil ?? {};
  const reading = readScene(scene, readingMode);
  const roles = [...new Set(scene.notes.map((n) => n.role))].filter((r) => r < 3).sort();
  const legendNames = scene.legend ?? legend;

  const onPlay = (midi: number) => {
    playMidi(midi);
    $noteHandler.get()?.fn(midi);
  };

  const toggle = () => {
    if ($playhead.get() !== null) stopAll();
    else playScene($scene.get());
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest('input, textarea, select, button, a, [role="button"], [contenteditable="true"]')) return;
      e.preventDefault();
      ensureAudio();
      toggle();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Sur mobile : la scène peut demander une vue ; sinon, si la vue choisie est voilée, on passe à une vue visible.
  useEffect(() => {
    const v = scene.veil ?? {};
    if (scene.focus) setMobileView(scene.focus === 'main' ? mainView : scene.focus);
    else if (v[mobileView]) {
      const visible = VIEWS.find((x) => !v[x.name]);
      if (visible) setMobileView(visible.name);
    }
  }, [scene.id]);

  // Une nouvelle scène arrête la lecture d'une autre scène (pas celle qu'on vient de lancer).
  useEffect(() => {
    stopIfOtherScene(scene.id);
  }, [scene.id]);

  return (
    <section className="scene" aria-label="Scène : quatre vues des mêmes notes">
      <div className="reading-wrap">
        <div className="reading" aria-live="polite" aria-atomic="true">
          {veil.reading ? (
            <>
              {/* La réponse n'est pas du tout rendue tant qu'elle est voilée. */}
              <p className="reading-title" aria-hidden="true">&nbsp;</p>
              <p className="sr-only">Lecture masquée pour la question.</p>
              <Veil show label="Lecture" />
            </>
          ) : (
            <>
              <p className="reading-title">{reading.title}</p>
              {reading.sub && <p className="reading-sub">{reading.sub}</p>}
            </>
          )}
        </div>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={() => { ensureAudio(); playScene($scene.get()); }} disabled={!scene.notes.length} aria-keyshortcuts="Space">
            <span aria-hidden="true">▶</span> Écouter
          </button>
          <button type="button" className="btn" onClick={stopAll} disabled={!playing}>
            <span aria-hidden="true">■</span> Arrêter
          </button>
          <button type="button" className="btn" onClick={() => downloadSceneMidi(scene, slug)} disabled={!scene.notes.length} title="Télécharger ces notes en fichier MIDI">
            <span aria-hidden="true">⤓</span> MIDI
          </button>
          <span className={`audio-status status-${status}`}>{STATUS[status]}</span>
        </div>
        {legendNames.length > 0 && roles.length > 0 && (
          <ul className="legend" aria-label="Légende des couleurs">
            {roles.map((r) => legendNames[r] && (
              <li key={r}>
                <span className="dot" style={{ background: ROLE[r] }} />
                {legendNames[r]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="view-switch" role="group" aria-label="Vue affichée">
        {VIEWS.map((v) => (
          <button
            key={v.name}
            type="button"
            aria-pressed={mobileView === v.name}
            aria-controls={`vue-${v.name}`}
            className={mobileView === v.name ? 'selected' : ''}
            onClick={() => setMobileView(v.name)}
          >
            {v.title}
            {veil[v.name] ? ' ?' : ''}
          </button>
        ))}
      </div>
      <div className="views">
        <View name="clock" title="Horloge" veiled={veil.clock} current={mobileView === 'clock'}>
          <Clock onPlay={onPlay} />
        </View>
        <View name="staff" title="Portée" veiled={veil.staff} current={mobileView === 'staff'}>
          <Staff />
        </View>
        <View name="keyboard" title="Clavier" veiled={veil.keyboard} current={mobileView === 'keyboard'}>
          <Keyboard onPlay={onPlay} />
        </View>
        <View name="roll" title="Piano roll" veiled={veil.roll} current={mobileView === 'roll'}>
          <PianoRoll onPlay={onPlay} />
        </View>
      </div>
      <p className="hint">Astuce : la barre d’espace lance l’écoute. Clique sur une heure, une touche ou une ligne pour l’entendre.</p>
    </section>
  );
}
