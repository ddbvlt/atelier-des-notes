import { useStore } from '@nanostores/react';
import { useScene } from './useScene';
import { $scene, $sounding } from '../lib/store';
import type { SceneNote } from '../lib/scene';
import { altSign, diaOf, noteName, sameNote } from '../lib/music';
import { G_CLEF_PATH } from './clef';
import { INK, MUTED, ROLE } from './theme';

const BOTTOM = 110; // ligne du bas (mi4)
const SPACE = 15; // interligne
const yOf = (dia: number) => BOTTOM - (dia - 30) * (SPACE / 2);
const HEAD_W = 15;

interface Column {
  x: number;
  notes: { n: SceneNote; dia: number; dx: number; acc?: { x: number; glyph: string } }[];
  label?: string;
  minDia: number;
  maxDia: number;
}

function layout(notes: SceneNote[]): { cols: Column[]; width: number } {
  const starts = [...new Set(notes.map((n) => n.start))].sort((a, b) => a - b);
  let cursor = 70;
  const cols: Column[] = [];
  for (const s of starts) {
    const chord: SceneNote[] = [];
    for (const n of notes.filter((m) => m.start === s)) if (!chord.some((c) => sameNote(c.note, n.note))) chord.push(n);
    chord.sort((a, b) => diaOf(a.note) - diaOf(b.note) || a.midi - b.midi);

    // Secondes dans un accord : la tête du dessus se décale à droite.
    const items = chord.map((n) => ({ n, dia: diaOf(n.note), dx: 0 } as Column['notes'][number]));
    let hasSecond = false;
    for (let i = 1; i < items.length; i++) {
      if (items[i].dia - items[i - 1].dia <= 1 && items[i - 1].dx === 0) {
        items[i].dx = HEAD_W;
        hasSecond = true;
      }
    }

    // Altérations : colonnes décalées vers la gauche en cas de collision.
    const placed: { dia: number; col: number }[] = [];
    const withAcc = items.filter((it) => it.n.note.alt !== 0).sort((a, b) => b.dia - a.dia);
    let accCols = 0;
    for (const it of withAcc) {
      let col = 0;
      while (placed.some((p) => p.col === col && Math.abs(p.dia - it.dia) < 6)) col++;
      placed.push({ dia: it.dia, col });
      accCols = Math.max(accCols, col + 1);
      (it as { col?: number }).col = col;
    }
    const accW = withAcc.reduce((w, it) => Math.max(w, Math.abs(it.n.note.alt) === 2 && it.n.note.alt < 0 ? 22 : 13), 0);
    const x = cursor + accCols * accW + 10;
    for (const it of withAcc) {
      const col = (it as { col?: number }).col ?? 0;
      it.acc = { x: x - 10 - col * accW, glyph: altSign(it.n.note.alt) };
    }
    const dias = items.map((i) => i.dia);
    cols.push({
      x,
      notes: items,
      label: chord.length === 1 ? noteName(chord[0].note) : undefined,
      minDia: Math.min(...dias),
      maxDia: Math.max(...dias),
    });
    cursor = x + HEAD_W + (hasSecond ? HEAD_W : 0) + 18;
  }
  return { cols, width: Math.max(220, cursor + 12) };
}

/** Portée en clé de sol : les notes de même temps sont empilées. */
export default function Staff() {
  const scene = useScene();
  const sounding = useStore($sounding);
  const { cols, width } = layout(scene.notes);

  const minDia = Math.min(28, ...cols.map((c) => c.minDia));
  const maxDia = Math.max(40, ...cols.map((c) => c.maxDia));
  const top = Math.min(10, yOf(maxDia) - 14);
  const hasLabels = cols.some((c) => c.label);
  const bottom = Math.max(BOTTOM + (hasLabels ? 42 : 24), yOf(minDia) + (hasLabels ? 30 : 14));

  return (
    <svg
      viewBox={`0 ${top} ${width} ${bottom - top}`}
      className="view-svg staff"
      role="img"
      aria-label={`Portée en clé de sol : ${cols.map((c) => c.notes.map((i) => noteName(i.n.note) + i.n.note.oct).join(' + ')).join(', ') || 'vide'}`}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={6} x2={width - 6} y1={BOTTOM - i * SPACE} y2={BOTTOM - i * SPACE} stroke={INK} strokeWidth={1} opacity={0.75} />
      ))}
      <path d={G_CLEF_PATH} transform={`translate(14 ${BOTTOM - SPACE})`} fill={INK} />
      {cols.map((c, ci) => {
        const wide = c.notes.some((i) => i.dx) ? HEAD_W : 0;
        const ledgers: number[] = [];
        for (let d = 28; d >= c.minDia; d -= 2) ledgers.push(d);
        for (let d = 40; d <= c.maxDia; d += 2) ledgers.push(d);
        return (
          <g key={ci}>
            {ledgers.map((d) => (
              <line key={d} x1={c.x - 12} x2={c.x + 12 + wide} y1={yOf(d)} y2={yOf(d)} stroke={INK} strokeWidth={1} opacity={0.75} />
            ))}
            {c.notes.map((it, i) => {
              const y = yOf(it.dia);
              const on = sounding.includes(it.n.midi);
              return (
                <g key={i}>
                  {it.acc && (
                    <text
                      x={it.acc.x}
                      y={y + 5.5}
                      textAnchor="end"
                      fontSize={it.acc.glyph === '×' ? 15 : 17}
                      fill={INK}
                      fontFamily="system-ui, sans-serif"
                    >
                      {it.acc.glyph}
                    </text>
                  )}
                  <ellipse
                    cx={c.x + it.dx}
                    cy={y}
                    rx={7.6}
                    ry={5.4}
                    transform={`rotate(-22 ${c.x + it.dx} ${y})`}
                    fill={ROLE[it.n.role]}
                    stroke={INK}
                    strokeWidth={on ? 2.2 : 1}
                    className={on ? 'head sounding' : 'head'}
                  />
                </g>
              );
            })}
            {c.label && (
              <text
                x={c.x}
                y={Math.max(BOTTOM + 30, yOf(c.minDia) + 24)}
                textAnchor="middle"
                fontSize={11}
                fill={ROLE[c.notes[0].n.role] === ROLE[3] ? MUTED : ROLE[c.notes[0].n.role]}
                fontWeight={600}
              >
                {c.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
