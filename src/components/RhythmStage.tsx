/**
 * La frise du rythme : la scène des leçons de rythme, à la place des quatre vues.
 * Chaque point est un temps, posé sur une échelle en secondes : plus le tempo est rapide, plus les points se serrent.
 * Les temps forts sont en corail, la mélodie en violet au-dessus, les tapes de l'élève en vert.
 */
import { useEffect, useLayoutEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $rhythm, $rhythmPos, $tapHandler, $taps } from '../lib/store';
import { noteName, parseNote } from '../lib/music';
import { isStrong, rowDuration, secondsPerBeat, type RhythmRow } from '../lib/rythme';
import { ensureAudio, stopAll } from './audio';
import { playRhythm, stopRhythmIfOther } from './rythme-audio';
import Veil from './Veil';
import { INK, LINE, MUTED, ROLE, ROLE_LIGHT } from './theme';

const PAD = 14;
const LABEL_H = 18;
const NOTES_H = 24;
const DOTS_H = 30;
const RULER_H = 22;
/** Atelier en boucle : secondes visibles, et place de la tête de lecture. */
const WINDOW = 4;
const HEAD = 0.25;

/** Largeur d'un élément qui peut apparaître plus tard (ref par fonction). */
function useWidth() {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, w] as const;
}

const tempoLabel = (r: RhythmRow) => `${r.bpm} pulsations par minute`;

export default function RhythmStage() {
  const spec = useStore($rhythm);
  const pos = useStore($rhythmPos);
  const taps = useStore($taps);
  const [ref, width] = useWidth();
  // Rendu côté navigateur seulement : la frise dépend de l'étape choisie, inconnue au rendu du serveur.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Une nouvelle frise arrête la lecture d'une autre frise (pas celle qu'on vient de lancer).
  useEffect(() => {
    if (spec) stopRhythmIfOther(spec.id);
  }, [spec?.id]);

  if (!spec || !mounted) return <section className="scene rhythm-stage" aria-label="Frise du rythme" />;

  const rows = spec.rows;
  const hasNotes = rows.some((r) => r.notes?.length);
  const rowH = (spec.cacherTempo ? 0 : LABEL_H) + (hasNotes ? NOTES_H : 0) + DOTS_H;
  const height = rows.length * rowH + RULER_H + 6;
  const W = Math.max(200, width);
  const span = spec.loop ? WINDOW : Math.max(1, ...rows.map(rowDuration));
  const pxs = (W - 2 * PAD) / span;
  const playing = pos !== null;
  // En boucle, la vue suit la lecture ; sinon elle montre toutes les lignes en entier.
  const posSec = spec.loop && pos ? pos.beat * secondsPerBeat(rows[0].bpm) : 0;
  const view0 = spec.loop ? (playing ? posSec - HEAD * WINDOW : -HEAD * WINDOW) : 0;
  const X = (s: number) => PAD + (s - view0) * pxs;

  const strong = rows.some((r) => r.accent);
  const legend: [string, string][] = [
    ...(strong ? ([[ROLE[0], 'temps fort'], [ROLE[3], 'autre temps']] as [string, string][]) : ([[ROLE[3], 'temps']] as [string, string][])),
    ...(hasNotes ? ([[ROLE[1], 'mélodie']] as [string, string][]) : []),
    ...(spec.loop ? ([[ROLE[2], 'tes tapes']] as [string, string][]) : []),
  ];

  const els: React.ReactNode[] = [];
  rows.forEach((row, r) => {
    const spb = secondsPerBeat(row.bpm);
    const top = r * rowH;
    const yLabel = top + 12;
    const yNotes = top + (spec.cacherTempo ? 0 : LABEL_H);
    const yDots = yNotes + (hasNotes ? NOTES_H : 0) + DOTS_H / 2;
    const current = pos && pos.row === r ? pos.beat : null;
    if (!spec.cacherTempo && !spec.loop) {
      els.push(
        <text key={`l${r}`} x={PAD} y={yLabel} fontSize={12} fill={MUTED}>
          {rows.length > 1 ? `Ligne ${r + 1} · ` : ''}
          {tempoLabel(row)}
        </text>,
      );
    }
    // Temps : tous ceux de la ligne, ou ceux de la fenêtre en boucle.
    const k0 = spec.loop ? Math.max(0, Math.floor(view0 / spb)) : 0;
    const k1 = spec.loop ? Math.ceil((view0 + WINDOW) / spb) : row.beats - 1;
    els.push(<line key={`a${r}`} x1={X(spec.loop ? Math.max(0, view0) : 0)} x2={X(spec.loop ? view0 + WINDOW : rowDuration(row))} y1={yDots} y2={yDots} stroke={LINE} strokeWidth={2} />);
    for (let k = k0; k <= k1; k++) {
      const inRow = k % row.beats;
      const s = isStrong(inRow, row.accent);
      const on = current !== null && Math.floor(current) === k && current - k < 0.35;
      const passed = current !== null && current >= k;
      els.push(
        <circle
          key={`d${r}-${k}`}
          cx={X(k * spb)}
          cy={yDots}
          r={(s ? 9 : 6) + (on ? 3 : 0)}
          fill={s ? ROLE[0] : on ? INK : ROLE[3]}
          opacity={playing && !passed && !spec.loop ? 0.45 : 1}
          stroke={on ? INK : 'none'}
          strokeWidth={2}
        />,
      );
    }
    // Mélodie posée sur les temps.
    if (row.notes?.length) {
      const loops = spec.loop ? [Math.floor(Math.max(0, view0) / (row.beats * spb)), Math.floor((view0 + WINDOW) / (row.beats * spb))] : [0, 0];
      for (let m = loops[0]; m <= loops[1]; m++) {
        row.notes.forEach(([n, start, dur], j) => {
          const b = m * row.beats + start;
          const xa = X(b * spb) - 4;
          const w = Math.max(6, dur * spb * pxs - 3);
          const sounding = current !== null && current >= b && current < b + dur;
          const name = noteName(parseNote(n));
          els.push(
            <g key={`n${r}-${m}-${j}`}>
              <rect x={xa} y={yNotes + 4} width={w} height={NOTES_H - 8} rx={5} fill={sounding ? ROLE[1] : ROLE_LIGHT[1]} stroke={ROLE[1]} strokeWidth={1.2} />
              {w > 24 && (
                <text x={xa + 5} y={yNotes + NOTES_H / 2 + 4} fontSize={11} fontWeight={700} fill={sounding ? '#fff' : ROLE[1]}>
                  {name}
                </text>
              )}
            </g>,
          );
        });
      }
    }
    // Tête de lecture.
    if (current !== null) {
      const x = X(current * spb);
      els.push(<line key={`h${r}`} x1={x} x2={x} y1={yNotes} y2={yDots + DOTS_H / 2} stroke={INK} strokeWidth={2} />);
    }
    // Tapes de l'élève (atelier).
    if (spec.loop && r === 0) {
      taps.forEach((t, i) => {
        const x = X(t.beat * spb);
        if (x < 0 || x > W) return;
        els.push(<path key={`t${i}`} d={`M ${x} ${yDots - 15} l 6 -8 l -12 0 z`} fill={t.ok ? ROLE[2] : '#fff'} stroke={ROLE[2]} strokeWidth={1.5} />);
      });
    }
  });

  // Règle en secondes.
  const rulerY = rows.length * rowH + 4;
  const step = span > 12 ? 2 : 1;
  for (let s = Math.ceil(Math.max(0, view0)); s <= view0 + span + 0.001; s += step) {
    els.push(
      <g key={`s${s}`}>
        <line x1={X(s)} x2={X(s)} y1={rulerY} y2={rulerY + 6} stroke={MUTED} />
        <text x={X(s)} y={rulerY + 18} fontSize={11} textAnchor="middle" fill={MUTED}>
          {s} s
        </text>
      </g>,
    );
  }

  const tap = $tapHandler.get();
  const describe = rows
    .map((row, r) => `${rows.length > 1 ? `Ligne ${r + 1} : ` : ''}${row.beats} temps${spec.cacherTempo ? '' : `, ${tempoLabel(row)}`}${row.accent ? `, un temps fort tous les ${row.accent} temps` : ''}${row.notes?.length ? ', avec une mélodie' : ''}.`)
    .join(' ');

  return (
    <section className="scene rhythm-stage" aria-label="Frise du rythme">
      <div className="reading-wrap">
        <div className="reading" aria-live="polite" aria-atomic="true">
          {spec.voile ? (
            <p className="reading-title">Écoute bien</p>
          ) : (
            <>
              <p className="reading-title">{spec.caption?.title ?? ''}</p>
              {spec.caption?.sub && <p className="reading-sub">{spec.caption.sub}</p>}
            </>
          )}
        </div>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={() => { ensureAudio(); playRhythm(spec); }}>
            <span aria-hidden="true">▶</span> Écouter
          </button>
          <button type="button" className="btn" onClick={stopAll} disabled={!playing}>
            <span aria-hidden="true">■</span> Arrêter
          </button>
        </div>
        {!spec.voile && (
          <ul className="legend" aria-label="Légende des couleurs">
            {legend.map(([c, t]) => (
              <li key={t}>
                <span className="dot" style={{ background: c }} />
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="rhythm-frise" ref={ref}>
        <div inert={spec.voile} aria-hidden={spec.voile || undefined}>
          <svg
            viewBox={`0 0 ${W} ${height}`}
            width={W}
            height={height}
            role="img"
            aria-label={`Frise : ${describe}`}
            className={tap ? 'tappable' : undefined}
            onPointerDown={(e) => {
              if (!tap) return;
              e.preventDefault();
              tap();
            }}
          >
            {els}
          </svg>
        </div>
        <Veil show={spec.voile} label="Frise" />
      </div>
      <p className="hint">Chaque point est un temps. L’échelle du bas compte les secondes : plus le tempo est rapide, plus les points sont serrés.</p>
    </section>
  );
}
