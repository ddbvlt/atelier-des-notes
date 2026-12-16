/**
 * Lecteur MIDI : joue un morceau et montre, au fil de la lecture, les accords
 * et le rôle de chaque note par rapport à la gamme ou à l'accord du moment.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  analyse,
  beatIndexAt,
  chordAt,
  chordName,
  describeMelodyNote,
  fonctionOf,
  keyFromSignature,
  keyName,
  rankKeys,
  readMelodyNote,
  romanOf,
  summarize,
  type Key,
} from '../../lib/harmonie';
import { EXEMPLES, loadExemple } from '../../lib/exemples-midi';
import { parseMidi, type Song } from '../../lib/smf';
import { mod } from '../../lib/music';
import { ROLE } from '../theme';
import { Engine } from './engine';
import { FONCTION_COLOR, FONCTION_LABEL, NEUTRAL, OUTSIDE, SEVENTH, type Mode, CHORD_LANE, OFF_SCALE_LANE } from './couleurs';
import MiniClock from './MiniClock';
import Roll from './Roll';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const KEYS: Key[] = Array.from({ length: 24 }, (_, i) => ({ tonic: mod(i * 7, 12), minor: i >= 12 })).sort((a, b) => Number(a.minor) - Number(b.minor) || a.tonic - b.tonic);
const keyId = (k: Key) => `${k.tonic}-${k.minor ? 'm' : 'M'}`;

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export default function Lecteur() {
  const [song, setSong] = useState<Song>(() => loadExemple('pop'));
  const [exemple, setExemple] = useState('pop');
  const [error, setError] = useState<string | null>(null);
  const [keyOverride, setKeyOverride] = useState<Key | null>(null);
  const [melodyTrack, setMelodyTrack] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>('accord');
  const [lanes, setLanes] = useState(true);
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [zoomFactor, setZoomFactor] = useState(1);
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [muted, setMuted] = useState<Set<number>>(new Set());
  const [dragging, setDragging] = useState(false);
  const [stageRef, stageW] = useSize<HTMLDivElement>();
  const [vh, setVh] = useState(800);
  const engine = useRef<Engine | null>(null);

  const an = useMemo(() => analyse(song, { key: keyOverride ?? undefined, melodyTrack: melodyTrack ?? undefined }), [song, keyOverride, melodyTrack]);
  const detected = useMemo(() => rankKeys(song.tracks.filter((t) => !t.isDrum).flatMap((t) => t.notes))[0], [song]);
  const summary = useMemo(() => summarize(an), [an]);

  // Un moteur par morceau.
  useEffect(() => {
    const e = new Engine(song);
    e.onEnd = () => setPlaying(false);
    engine.current = e;
    setPos(0);
    setPlaying(false);
    return () => e.dispose();
  }, [song]);

  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    song.tracks.forEach((_, i) => e.setMuted(i, muted.has(i)));
  }, [muted, song]);

  // Tête de lecture.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      if (engine.current) setPos(engine.current.position());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggle = () => {
    const e = engine.current;
    if (!e) return;
    if (e.playing) {
      e.pause();
      setPlaying(false);
      setPos(e.position());
    } else {
      e.play();
      setPlaying(true);
    }
  };
  const seek = (t: number) => {
    t = Math.max(0, Math.min(t, song.duration));
    engine.current?.seek(t);
    setPos(t);
  };
  // Pendant un glissement sur la grille, le son s'arrête et reprend au lâcher,
  // sans changer le bouton lecture / pause.
  const scrubResume = useRef(false);
  const scrub = (active: boolean) => {
    const e = engine.current;
    if (!e) return;
    if (active) {
      scrubResume.current = e.playing;
      if (e.playing) e.pause();
    } else if (scrubResume.current) {
      scrubResume.current = false;
      e.play();
    }
  };
  const barStart = (bar: number) => song.beats[Math.max(0, Math.min(bar * song.beatsPerBar, song.beats.length - 1))] ?? 0;
  const currentBar = Math.floor(beatIndexAt(song.beats, pos) / song.beatsPerBar);
  const jumpBar = (d: number) => seek(d < 0 && pos - barStart(currentBar) > 0.6 ? barStart(currentBar) : barStart(currentBar + d));

  // Raccourcis clavier.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(tag) && e.key !== 'Escape') return;
      if (e.key === ' ') {
        e.preventDefault();
        toggle();
      } else if (e.key === 'ArrowRight') jumpBar(1);
      else if (e.key === 'ArrowLeft') jumpBar(-1);
      else if (e.key === 'Home') seek(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const loadSong = (s: Song) => {
    engine.current?.dispose();
    setSong(s);
    setKeyOverride(null);
    setMelodyTrack(null);
    setHidden(new Set());
    setMuted(new Set());
    setError(null);
  };
  const openFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const s = parseMidi(bytes, file.name.replace(/\.(mid|midi)$/i, ''));
      if (!s.tracks.some((t) => !t.isDrum)) throw new Error('Ce fichier ne contient que de la batterie : il n’y a pas de notes à analyser.');
      loadSong(s);
      setExemple('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Fichier illisible.');
    }
  };

  // Ce qui sonne maintenant.
  const span = chordAt(an.chords, pos + 0.001);
  const sounding = song.tracks.flatMap((t, i) => (t.isDrum || hidden.has(i) ? [] : t.notes.filter((n) => n.start <= pos && pos < n.start + n.dur).map((n) => n.midi)));
  let melIdx = -1;
  for (let i = 0; i < an.melody.length && an.melody[i].start <= pos + 0.001; i++) melIdx = i;
  const mel = melIdx >= 0 ? readMelodyNote(an, melIdx) : null;
  const melSounding = mel && pos < mel.note.start + mel.note.dur;
  const sentence = mel ? describeMelodyNote(an, mel, mode) : 'Lance la lecture : la mélodie sera décrite ici, note après note.';

  const narrow = stageW > 0 && stageW < 640;
  // Assez haut pour que chaque note reste lisible, sans dépasser l'écran.
  const span12 = useMemo(() => {
    let a = 127;
    let b = 0;
    song.tracks.forEach((t, i) => {
      if (t.isDrum || hidden.has(i)) return;
      for (const n of t.notes) {
        a = Math.min(a, n.midi);
        b = Math.max(b, n.midi);
      }
    });
    return Math.max(20, b - a + 3);
  }, [song, hidden]);
  const height = narrow
    ? Math.round(Math.max(260, Math.min(span12 * 7 + 80, vh * 0.55, 460)))
    : Math.round(Math.max(400, Math.min(span12 * 10 + 80, 620)));
  const zoom = (narrow ? 55 : 85) * zoomFactor;
  const pitched = song.tracks.map((t, i) => ({ t, i })).filter(({ t }) => !t.isDrum);
  const drums = song.tracks.filter((t) => t.isDrum).length;

  return (
    <section
      className={`lecteur${dragging ? ' dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void openFile(e.dataTransfer.files[0]);
      }}
    >
      <div className="lecteur-source">
        <label className="btn btn-primary">
          Ouvrir un fichier MIDI
          <input type="file" accept=".mid,.midi,audio/midi" className="sr-only" onChange={(e) => void openFile(e.target.files?.[0])} />
        </label>
        <label className="lecteur-field">
          <span>ou un exemple</span>
          <select
            value={exemple}
            onChange={(e) => {
              setExemple(e.target.value);
              if (e.target.value) loadSong(loadExemple(e.target.value));
            }}
          >
            {!exemple && <option value="">—</option>}
            {EXEMPLES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        <p className="lecteur-privacy">Tu peux aussi déposer un fichier ici. Il reste sur ton appareil : rien n’est envoyé.</p>
      </div>
      {error && (
        <p className="lecteur-error" role="alert">
          {error}
        </p>
      )}

      <header className="lecteur-head">
        <h2>{song.title}</h2>
        <div className="lecteur-meta">
          <label className="lecteur-field">
            <span>Tonalité</span>
            <select
              value={keyOverride ? keyId(keyOverride) : 'auto'}
              onChange={(e) => {
                const v = e.target.value;
                setKeyOverride(v === 'auto' ? null : KEYS.find((k) => keyId(k) === v)!);
              }}
            >
              <option value="auto">
                {song.keySig ? `${keyName(keyFromSignature(song.keySig.fifths, song.keySig.minor))} (armure du fichier)` : `${keyName(detected)} (devinée)`}
              </option>
              {KEYS.map((k) => (
                <option key={keyId(k)} value={keyId(k)}>
                  {keyName(k)}
                </option>
              ))}
            </select>
          </label>
          <span>
            {song.timeSig[0]}/{song.timeSig[1]} · {song.bpm} à la noire · {fmt(song.duration)}
          </span>
        </div>
      </header>

      <div className="lecteur-options">
      <div className="segmented" role="group" aria-label="Couleur des notes">
        <button type="button" aria-pressed={mode === 'gamme'} onClick={() => setMode('gamme')}>
          Selon la gamme
        </button>
        <button type="button" aria-pressed={mode === 'accord'} onClick={() => setMode('accord')}>
          Selon l’accord
        </button>
      </div>
      <label className="lecteur-check">
        <input type="checkbox" checked={lanes} onChange={(e) => setLanes(e.target.checked)} />
        Surligner l’accord et la gamme
      </label>
      </div>

      <div className="lecteur-main">
        <div className="lecteur-stage" ref={stageRef}>
          {stageW > 0 && <Roll song={song} an={an} mode={mode} pos={pos} width={stageW} height={height} zoom={zoom} hidden={hidden} lanes={lanes} onSeek={seek} onScrub={scrub} />}
        </div>

        <aside className="lecteur-now" aria-label="Ce qui sonne maintenant">
          <div className="now-chord">
            <p className="now-label">
              Mesure {currentBar + 1}
              {span?.chord && (
                <span className="fonction" style={{ borderColor: FONCTION_COLOR[fonctionOf(span.chord, an.key)] }}>
                  {FONCTION_LABEL[fonctionOf(span.chord, an.key)]}
                </span>
              )}
            </p>
            {span?.chord ? (
              <p className="now-roman">
                <strong>{romanOf(span.chord, an.key)}</strong>
                <span>
                  {chordName(span.chord, an.key).fr} <small>({chordName(span.chord, an.key).en})</small>
                </span>
              </p>
            ) : (
              <p className="now-roman">
                <strong>—</strong>
                <span>pas d’accord</span>
              </p>
            )}
          </div>
          <MiniClock keyInfo={an.key} chord={span?.chord ?? null} sounding={sounding} melodyPc={melSounding ? mod(mel!.note.midi, 12) : null} mode={mode} />
          <p className="now-sentence" aria-live={playing ? 'off' : 'polite'}>
            {sentence}
          </p>
          <Legend mode={mode} lanes={lanes} keyLabel={keyName(an.key)} />
        </aside>
      </div>

      <div className="lecteur-transport">
        <button type="button" className="tp-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Lecture'}>
          {playing ? (
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <button type="button" className="tp-btn" onClick={() => jumpBar(-1)} aria-label="Mesure précédente">
          ‹
        </button>
        <button type="button" className="tp-btn" onClick={() => jumpBar(1)} aria-label="Mesure suivante">
          ›
        </button>
        <input
          type="range"
          className="tp-seek"
          min={0}
          max={song.duration}
          step={0.01}
          value={Math.min(pos, song.duration)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Position dans le morceau"
          aria-valuetext={`mesure ${currentBar + 1}, ${fmt(pos)}`}
        />
        <span className="tp-time">
          {fmt(pos)} / {fmt(song.duration)}
        </span>
        <label className="tp-small">
          <span className="sr-only">Vitesse</span>
          <select value={rate} onChange={(e) => {
            const r = Number(e.target.value);
            engine.current?.setRate(r);
            setRate(r);
          }}>
            <option value={0.5}>× 0,5</option>
            <option value={0.75}>× 0,75</option>
            <option value={1}>× 1</option>
          </select>
        </label>
        <span className="tp-zoom" role="group" aria-label="Zoom">
          <button type="button" className="tp-btn" onClick={() => setZoomFactor((z) => Math.max(0.4, z / 1.3))} aria-label="Dézoomer">
            −
          </button>
          <button type="button" className="tp-btn" onClick={() => setZoomFactor((z) => Math.min(3, z * 1.3))} aria-label="Zoomer">
            +
          </button>
        </span>
      </div>

      <details className="lecteur-panel">
        <summary>Pistes</summary>
        <table className="pistes">
          <thead>
            <tr>
              <th scope="col">Piste</th>
              <th scope="col">Voir</th>
              <th scope="col">Entendre</th>
              <th scope="col">Mélodie</th>
            </tr>
          </thead>
          <tbody>
            {pitched.map(({ t, i }) => (
              <tr key={i}>
                <th scope="row">
                  {t.name} <small>{t.notes.length} notes</small>
                </th>
                <td>
                  <input type="checkbox" aria-label={`Voir ${t.name}`} checked={!hidden.has(i)} onChange={(e) => setHidden(toggleIn(hidden, i, !e.target.checked))} />
                </td>
                <td>
                  <input type="checkbox" aria-label={`Entendre ${t.name}`} checked={!muted.has(i)} onChange={(e) => setMuted(toggleIn(muted, i, !e.target.checked))} />
                </td>
                <td>
                  <input type="radio" name="melodie" aria-label={`${t.name} porte la mélodie`} checked={an.melodyTrack === i} onChange={() => setMelodyTrack(i)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {drums > 0 && <p className="hint">La batterie ({drums} piste{drums > 1 ? 's' : ''}) n’est ni jouée ni analysée : le lecteur n’a qu’un son de piano.</p>}
      </details>

      <details className="lecteur-panel">
        <summary>Résumé du morceau</summary>
        <h3>Accords les plus présents</h3>
        <ul className="resume-bars">
          {summary.chords.slice(0, 8).map((c) => (
            <li key={c.roman}>
              <span className="roman">{c.roman}</span>
              <span className="bar" style={{ width: `${Math.max(4, c.share * 100)}%` }} />
              <span>
                {c.name} · {Math.round(c.share * 100)} %
              </span>
            </li>
          ))}
        </ul>
        <h3>Enchaînements fréquents</h3>
        <p>{summary.moves.slice(0, 6).map((m) => `${m.from} → ${m.to} (${m.count} fois)`).join(' · ') || 'Aucun.'}</p>
        <h3>La mélodie</h3>
        <p>
          {Math.round(summary.stable * 100)} % de ses notes sont dans l’accord du moment, et {Math.round(summary.stableStrong * 100)} % de celles qui
          tombent sur un temps fort.
        </p>
        <p className="hint">Analyse automatique : elle peut se tromper sur un accord ou sur la tonalité. Change la tonalité au-dessus si elle ne te paraît pas juste.</p>
      </details>
    </section>
  );
}

function toggleIn(set: Set<number>, i: number, on: boolean) {
  const s = new Set(set);
  if (on) s.add(i);
  else s.delete(i);
  return s;
}

function Legend({ mode, lanes, keyLabel }: { mode: Mode; lanes: boolean; keyLabel: string }) {
  const items =
    mode === 'accord'
      ? [
          [ROLE[0], 'F', 'fondamentale'],
          [ROLE[1], '3', 'tierce'],
          [ROLE[2], '5', 'quinte'],
          [SEVENTH, '7', 'septième'],
          [NEUTRAL, '·', 'hors de l’accord'],
        ]
      : [
          [ROLE[0], '1', 'tonique'],
          [ROLE[1], '3', '3e degré'],
          [ROLE[2], '5', '5e degré'],
          [NEUTRAL, '2', 'autres degrés'],
          [NEUTRAL, '♭7', 'hors de la gamme'],
        ];
  return (
    <div className="lecteur-legend">
      <p>{mode === 'accord' ? 'Chaque note selon son rôle dans l’accord qui sonne.' : `Chaque note selon sa place dans la gamme de ${keyLabel}. 1, 3 et 5 forment l’accord de la maison.`}</p>
      <ul>
        {items.map(([c, l, t]) => (
          <li key={t}>
            <span className={`chip-dot${t.startsWith('hors') ? ' dashed' : ''}`} style={{ background: t.startsWith('hors') ? '#fff' : c, borderColor: c, color: t.startsWith('hors') ? c : '#fff' }}>
              {l}
            </span>
            {t}
          </li>
        ))}
      </ul>
      {lanes && (
        <ul className="lanes-legend">
          <li>
            <span className="lane-swatch" style={{ background: CHORD_LANE }} />
            surligné : notes de l’accord
          </li>
          <li>
            <span className="lane-swatch" style={{ background: '#FBF8F3' }} />
            clair : autres notes de la gamme
          </li>
          <li>
            <span className="lane-swatch" style={{ background: OFF_SCALE_LANE }} />
            grisé : hors de la gamme
          </li>
        </ul>
      )}
      <p className="hint">Une note de la mélodie posée hors du surlignage crée une tension : la barre du bas monte.</p>
      <p className="hint">Mélodie en couleur pleine, accompagnement en clair. Espace : lecture ou pause ; flèches : mesure précédente ou suivante.</p>
    </div>
  );
}
