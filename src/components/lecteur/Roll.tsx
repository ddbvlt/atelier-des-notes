/**
 * Piano roll défilant du lecteur : ruban d'accords en haut, notes au milieu,
 * courbe de tension de la mélodie en bas. La tête de lecture reste fixe, la musique défile.
 */
import { useMemo, useRef } from 'react';
import { chordName, chordPcs, fonctionOf, readMelodyNote, romanOf, scaleOf, type Analysis } from '../../lib/harmonie';
import { isBlackKey, mod } from '../../lib/music';
import type { Song } from '../../lib/smf';
import { INK, LINE, MUTED, PAPER } from '../theme';
import { CHORD_LANE, FONCTION_COLOR, OFF_SCALE_LANE, OUTSIDE, styleOf, type Mode } from './couleurs';

interface Props {
  song: Song;
  an: Analysis;
  mode: Mode;
  pos: number;
  width: number;
  height: number;
  /** Pixels par seconde. */
  zoom: number;
  hidden: Set<number>;
  /** Surligne les lignes des notes de la gamme et, plus fort, celles de l'accord du moment. */
  lanes: boolean;
  onSeek: (t: number) => void;
  /** Début et fin d'un glissement du doigt (ou de la souris) sur la grille. */
  onScrub?: (active: boolean) => void;
}

const KEYS_W = 34;
const RIBBON_H = 46;
const TENSION_H = 34;
const HEAD = 0.28; // position de la tête de lecture, en fraction de la largeur

export default function Roll({ song, an, mode, pos, width, height, zoom, hidden, lanes, onSeek, onScrub }: Props) {
  const rollW = Math.max(100, width - KEYS_W);
  const notesH = Math.max(80, height - RIBBON_H - TENSION_H);
  const t0 = pos - (HEAD * rollW) / zoom;
  const t1 = t0 + rollW / zoom;
  const x = (t: number) => KEYS_W + (t - t0) * zoom;

  const shown = song.tracks.map((t, i) => ({ t, i })).filter(({ t, i }) => !t.isDrum && !hidden.has(i));
  const [lo, hi] = useMemo(() => {
    let a = 127;
    let b = 0;
    for (const { t } of shown) for (const n of t.notes) {
      a = Math.min(a, n.midi);
      b = Math.max(b, n.midi);
    }
    if (a > b) return [48, 72];
    const pad = Math.max(1, Math.ceil((18 - (b - a)) / 2));
    return [a - pad, b + pad];
  }, [song, hidden]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = hi - lo + 1;
  const scale = useMemo(() => new Set(scaleOf(an.key)), [an.key]);
  const rowH = notesH / rows;
  const y = (m: number) => RIBBON_H + (hi - m) * rowH;

  // Styles précalculés : ils ne dépendent pas de la position.
  const styles = useMemo(
    () => song.tracks.map((t) => t.notes.map((n) => styleOf(n.midi, n.start, mode, an))),
    [song, an, mode],
  );
  const readings = useMemo(() => an.melody.map((_, i) => readMelodyNote(an, i)!), [an]);

  const sounding = new Set<number>();
  for (const { t } of shown) for (const n of t.notes) if (n.start <= pos && pos < n.start + n.dur) sounding.add(n.midi);

  const beatEls = [];
  const startBeat = Math.max(0, song.beats.findIndex((b) => b >= t0) - 1);
  for (let i = startBeat; i < song.beats.length && song.beats[i] <= t1; i++) {
    const bx = x(song.beats[i]);
    const bar = i % song.beatsPerBar === 0;
    beatEls.push(
      <g key={`b${i}`}>
        <line x1={bx} x2={bx} y1={RIBBON_H} y2={RIBBON_H + notesH} stroke={bar ? '#CFC6B6' : LINE} strokeWidth={bar ? 1.2 : 0.8} />
        {bar && (
          <text x={bx + 3} y={RIBBON_H + 11} fontSize={10} fill={MUTED}>
            {i / song.beatsPerBar + 1}
          </text>
        )}
      </g>,
    );
  }

  // Toucher sans bouger : on va à l'endroit touché.
  // Glisser : la musique suit le doigt, comme une bande qu'on fait défiler.
  const drag = useRef<{ id: number; x0: number; pos0: number; scale: number; moved: boolean } | null>(null);
  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x0: e.clientX, pos0: pos, scale: width / r.width, moved: false };
  };
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      onScrub?.(true);
    }
    onSeek(Math.max(0, d.pos0 - (dx * d.scale) / zoom));
  };
  const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      onScrub?.(false);
      return;
    }
    if (e.type === 'pointercancel') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * width;
    if (px < KEYS_W) return;
    onSeek(Math.max(0, t0 + (px - KEYS_W) / zoom));
  };

  const melodyIdx = an.melodyTrack;

  return (
    <svg
      className="lecteur-roll"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="img"
      aria-label="Piano roll du morceau. Touche un endroit pour y aller, ou fais glisser pour avancer et reculer."
    >
      <rect x={0} y={0} width={width} height={height} fill={PAPER} />
      {lanes ? (
        <g>
          {/* Lignes hors de la gamme grisées, puis celles de l'accord surlignées, accord par accord */}
          {Array.from({ length: rows }, (_, k) => hi - k).map((m) =>
            scale.has(mod(m, 12)) ? null : <rect key={`s${m}`} x={KEYS_W} y={y(m)} width={rollW} height={rowH} fill={OFF_SCALE_LANE} />,
          )}
          {an.chords.map((s, i) => {
            if (s.end < t0 || s.start > t1 || !s.chord) return null;
            const pcs = new Set(chordPcs(s.chord));
            const xa = Math.max(KEYS_W, x(s.start));
            const w = Math.min(width, x(s.end)) - xa;
            if (w <= 0) return null;
            return (
              <g key={`l${i}`}>
                {Array.from({ length: rows }, (_, k) => hi - k).map((m) =>
                  pcs.has(mod(m, 12)) ? <rect key={m} x={xa} y={y(m)} width={w} height={rowH} fill={CHORD_LANE} opacity={0.75} /> : null,
                )}
              </g>
            );
          })}
        </g>
      ) : (
        /* Lignes des touches noires */
        Array.from({ length: rows }, (_, k) => hi - k).map((m) =>
          isBlackKey(m) ? <rect key={`r${m}`} x={KEYS_W} y={y(m)} width={rollW} height={rowH} fill="#F3EFE7" /> : null,
        )
      )}
      {beatEls}

      {/* Ruban d'accords */}
      {an.chords.map((s, i) => {
        if (s.end < t0 || s.start > t1 || !s.chord) return null;
        const xa = Math.max(KEYS_W, x(s.start));
        const xb = Math.min(width, x(s.end));
        const w = xb - xa;
        if (w <= 4) return null;
        const current = s.start <= pos && pos < s.end;
        const f = fonctionOf(s.chord, an.key);
        const roman = romanOf(s.chord, an.key);
        const name = chordName(s.chord, an.key).fr;
        return (
          <g key={`c${i}`}>
            <rect x={xa + 1} y={4} width={w - 2} height={RIBBON_H - 10} rx={6} fill={current ? '#FFFFFF' : '#F4F1EA'} stroke={current ? INK : LINE} strokeWidth={current ? 1.5 : 1} />
            <rect x={xa + 1} y={RIBBON_H - 9} width={w - 2} height={3} rx={1.5} fill={FONCTION_COLOR[f]} opacity={0.85} />
            {w > 26 && (
              <text x={xa + 7} y={22} fontSize={14} fontWeight={700} fill={INK} className="roman">
                {roman}
              </text>
            )}
            {w > 70 && (
              <text x={xa + 7} y={34} fontSize={10.5} fill={MUTED}>
                {name}
              </text>
            )}
          </g>
        );
      })}

      {/* Notes : l'accompagnement en clair, la mélodie en plein */}
      {shown.map(({ t, i }) =>
        t.notes.map((n, j) => {
          if (n.start + n.dur < t0 || n.start > t1) return null;
          const st = styles[i][j];
          const mel = i === melodyIdx;
          const xa = x(n.start);
          const w = Math.max(3, n.dur * zoom - 1.5);
          const h = Math.max(2, rowH - 1);
          const on = n.start <= pos && pos < n.start + n.dur;
          return (
            <g key={`n${i}-${j}`}>
              <rect
                x={xa}
                y={y(n.midi) + 0.5}
                width={w}
                height={h}
                rx={Math.min(4, h / 2)}
                fill={mel ? st.fill : st.light}
                stroke={st.fill}
                strokeWidth={on ? 2.2 : mel ? 1 : 1.2}
                strokeDasharray={st.dashed ? '3 2' : undefined}
                opacity={mel ? 1 : 0.95}
              >
                <title>{st.title}</title>
              </rect>
              {w > 15 && h >= 10 && (
                <text x={xa + 4} y={y(n.midi) + h / 2 + 4} fontSize={Math.min(11, h - 1)} fontWeight={700} fill={mel ? '#FFFFFF' : st.fill} pointerEvents="none">
                  {st.label}
                </text>
              )}
            </g>
          );
        }),
      )}

      {/* Courbe de tension : instable sur temps fort = haut, instable ailleurs = moyen, stable = bas */}
      {(
        <g>
          <line x1={KEYS_W} x2={width} y1={height - TENSION_H} y2={height - TENSION_H} stroke={LINE} />
          {readings.map((r) => {
            const n = r.note;
            if (n.start + n.dur < t0 || n.start > t1) return null;
            const level = r.stable ? 0.15 : r.note.strength === 'fort' || r.note.strength === 'moyen' ? 1 : 0.55;
            const h = level * (TENSION_H - 8);
            return (
              <rect
                key={`t${r.note.index}`}
                x={x(n.start)}
                y={height - 3 - h}
                width={Math.max(3, n.dur * zoom - 1.5)}
                height={h}
                rx={2}
                fill={r.stable ? '#CFC9DA' : level === 1 ? '#E0603A' : OUTSIDE}
              />
            );
          })}
        </g>
      )}

      {/* Petit clavier vertical */}
      <rect x={0} y={RIBBON_H} width={KEYS_W} height={notesH} fill="#FFFFFF" />
      {Array.from({ length: rows }, (_, k) => hi - k).map((m) => {
        const on = sounding.has(m);
        const black = isBlackKey(m);
        return (
          <g key={`k${m}`}>
            <rect x={black ? 0 : 0} y={y(m)} width={black ? KEYS_W * 0.62 : KEYS_W} height={rowH} fill={on ? styleOf(m, pos, mode, an).fill : black ? '#3A3550' : '#FFFFFF'} stroke={LINE} strokeWidth={0.5} />
            {mod(m, 12) === 0 && rowH >= 7 && (
              <text x={KEYS_W - 3} y={y(m) + rowH - 1.5} fontSize={Math.min(9, rowH)} textAnchor="end" fill={on ? '#FFFFFF' : MUTED}>
                do{Math.floor(m / 12) - 1}
              </text>
            )}
          </g>
        );
      })}

      {(
        <g>
          <rect x={0} y={height - TENSION_H} width={KEYS_W} height={TENSION_H} fill="#FFFFFF" />
          <text x={KEYS_W / 2} y={height - TENSION_H / 2 + 3} fontSize={8} textAnchor="middle" fill={MUTED}>
            tension
          </text>
        </g>
      )}
      {/* Tête de lecture */}
      <line x1={x(pos)} x2={x(pos)} y1={0} y2={height} stroke={INK} strokeWidth={2} />
      <circle cx={x(pos)} cy={4} r={4} fill={INK} />
    </svg>
  );
}
