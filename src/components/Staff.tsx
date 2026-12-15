import { useStore } from '@nanostores/react';
import { useScene } from './useScene';
import { $sounding } from '../lib/store';
import type { Clef, SceneNote, StaffName } from '../lib/scene';
import { altSign, diaOf, noteName, sameNote } from '../lib/music';
import { F_CLEF_PATH, G_CLEF_PATH } from './clef';
import { INK, MUTED, ROLE } from './theme';

const SPACE = 15; // interligne
const STEP = SPACE / 2; // d'une ligne à l'interligne voisin
const HEAD_W = 15;
const TOP_LINE = 50; // ligne du haut de la première portée
const GAP = 54; // entre les deux portées de la grande portée (la place du do central et de son nom)

/** Une portée : sa clé, la hauteur de sa ligne du bas et la note écrite sur cette ligne. */
interface StaffDef {
  name: StaffName;
  bottomY: number;
  /** Position diatonique de la ligne du bas : mi4 en clé de sol, sol2 en clé de fa. */
  bottomDia: number;
}

const BOTTOM_DIA: Record<StaffName, number> = { sol: 30, fa: 18 };

function staves(clef: Clef): StaffDef[] {
  const first = TOP_LINE + 4 * SPACE;
  if (clef === 'deux')
    return [
      { name: 'sol', bottomY: first, bottomDia: BOTTOM_DIA.sol },
      { name: 'fa', bottomY: first + GAP + 4 * SPACE, bottomDia: BOTTOM_DIA.fa },
    ];
  return [{ name: clef, bottomY: first, bottomDia: BOTTOM_DIA[clef] }];
}

const yOn = (s: StaffDef, dia: number) => s.bottomY - (dia - s.bottomDia) * STEP;

interface Item {
  n: SceneNote;
  dia: number;
  staff: number;
  y: number;
  dx: number;
  acc?: { x: number; glyph: string };
}

interface Column {
  x: number;
  items: Item[];
  label?: string;
}

function layout(notes: SceneNote[], defs: StaffDef[]): { cols: Column[]; width: number } {
  const staffOf = (n: SceneNote) => {
    if (defs.length === 1) return 0;
    const wanted: StaffName = n.staff ?? (diaOf(n.note) >= 28 ? 'sol' : 'fa');
    return wanted === 'sol' ? 0 : 1;
  };
  const starts = [...new Set(notes.map((n) => n.start))].sort((a, b) => a - b);
  let cursor = 70;
  const cols: Column[] = [];
  for (const s of starts) {
    const chord: SceneNote[] = [];
    for (const n of notes.filter((m) => m.start === s))
      if (!chord.some((c) => sameNote(c.note, n.note) && staffOf(c) === staffOf(n))) chord.push(n);

    const items: Item[] = chord
      .map((n) => {
        const staff = staffOf(n);
        const dia = diaOf(n.note);
        return { n, dia, staff, y: yOn(defs[staff], dia), dx: 0 };
      })
      .sort((a, b) => b.y - a.y || a.n.midi - b.n.midi);

    // Secondes dans un accord, sur la même portée : la tête du dessus se décale à droite.
    let hasSecond = false;
    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1];
      if (items[i].staff === prev.staff && items[i].dia - prev.dia <= 1 && prev.dx === 0) {
        items[i].dx = HEAD_W;
        hasSecond = true;
      }
    }

    // Altérations : colonnes décalées vers la gauche en cas de collision.
    const placed: { y: number; col: number }[] = [];
    const withAcc = items.filter((it) => it.n.note.alt !== 0).sort((a, b) => a.y - b.y);
    const accCol = new Map<Item, number>();
    let accCols = 0;
    for (const it of withAcc) {
      let col = 0;
      while (placed.some((p) => p.col === col && Math.abs(p.y - it.y) < 6 * STEP)) col++;
      placed.push({ y: it.y, col });
      accCols = Math.max(accCols, col + 1);
      accCol.set(it, col);
    }
    const accW = withAcc.reduce((w, it) => Math.max(w, it.n.note.alt === -2 ? 22 : 13), 0);
    const x = cursor + accCols * accW + 10;
    for (const it of withAcc) it.acc = { x: x - 10 - (accCol.get(it) ?? 0) * accW, glyph: altSign(it.n.note.alt) };

    cols.push({ x, items, label: chord.length === 1 ? noteName(chord[0].note) : undefined });
    cursor = x + HEAD_W + (hasSecond ? HEAD_W : 0) + 18;
  }
  return { cols, width: Math.max(220, cursor + 12) };
}

const CLEF_NAME: Record<Clef, string> = { sol: 'Portée en clé de sol', fa: 'Portée en clé de fa', deux: 'Grande portée, clé de sol et clé de fa' };

/** Portée en clé de sol, en clé de fa, ou grande portée. Les notes de même temps sont empilées. */
export default function Staff() {
  const scene = useScene();
  const sounding = useStore($sounding);
  const clef: Clef = scene.clef ?? 'sol';
  const defs = staves(clef);
  const { cols, width } = layout(scene.notes, defs);
  const showLabels = scene.labels !== false && cols.some((c) => c.label);

  const ys = cols.flatMap((c) => c.items.map((i) => i.y));
  const lastBottom = defs[defs.length - 1].bottomY;
  const top = Math.min(10, ...ys.map((y) => y - 14));
  // Le nom s'écrit sous la portée de la note (sur la grande portée : sous la clé de sol ou sous la clé de fa).
  const labelY = (c: Column) => Math.max(defs[c.items[0].staff].bottomY + 30, ...c.items.map((i) => i.y + 24));
  const bottom = Math.max(lastBottom + (showLabels ? 42 : 24), ...ys.map((y) => y + (showLabels ? 30 : 14)));

  return (
    <svg
      viewBox={`0 ${top} ${width} ${bottom - top}`}
      className={clef === 'deux' ? 'view-svg staff grand' : 'view-svg staff'}
      role="img"
      aria-label={`${CLEF_NAME[clef]} : ${cols.map((c) => c.items.map((i) => noteName(i.n.note) + i.n.note.oct).join(' + ')).join(', ') || 'vide'}`}
    >
      {defs.map((s) => (
        <g key={s.name}>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={6} x2={width - 6} y1={s.bottomY - i * SPACE} y2={s.bottomY - i * SPACE} stroke={INK} strokeWidth={1} opacity={0.75} />
          ))}
          {s.name === 'sol' ? (
            <path d={G_CLEF_PATH} transform={`translate(14 ${s.bottomY - SPACE})`} fill={INK} />
          ) : (
            <path d={F_CLEF_PATH} transform={`translate(14 ${s.bottomY - 3 * SPACE})`} fill={INK} />
          )}
        </g>
      ))}
      {defs.length > 1 && (
        <line x1={6} x2={6} y1={defs[0].bottomY - 4 * SPACE} y2={lastBottom} stroke={INK} strokeWidth={2} />
      )}
      {cols.map((c, ci) => {
        const wide = c.items.some((i) => i.dx) ? HEAD_W : 0;
        // Lignes supplémentaires, portée par portée.
        const ledgers: number[] = [];
        defs.forEach((s, si) => {
          const dias = c.items.filter((i) => i.staff === si).map((i) => i.dia);
          if (!dias.length) return;
          for (let d = s.bottomDia - 2; d >= Math.min(...dias); d -= 2) ledgers.push(yOn(s, d));
          for (let d = s.bottomDia + 10; d <= Math.max(...dias); d += 2) ledgers.push(yOn(s, d));
        });
        return (
          <g key={ci}>
            {ledgers.map((y) => (
              <line key={y} x1={c.x - 12} x2={c.x + 12 + wide} y1={y} y2={y} stroke={INK} strokeWidth={1} opacity={0.75} />
            ))}
            {c.items.map((it, i) => {
              const on = sounding.includes(it.n.midi);
              return (
                <g key={i}>
                  {it.acc && (
                    <text
                      x={it.acc.x}
                      y={it.y + 5.5}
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
                    cy={it.y}
                    rx={7.6}
                    ry={5.4}
                    transform={`rotate(-22 ${c.x + it.dx} ${it.y})`}
                    fill={ROLE[it.n.role]}
                    stroke={INK}
                    strokeWidth={on ? 2.2 : 1}
                    className={on ? 'head sounding' : 'head'}
                  />
                </g>
              );
            })}
            {showLabels && c.label && (
              <text
                x={c.x}
                y={labelY(c)}
                textAnchor="middle"
                fontSize={11}
                fill={c.items[0].n.role === 3 ? MUTED : ROLE[c.items[0].n.role]}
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
