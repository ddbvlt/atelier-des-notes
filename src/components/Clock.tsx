import { useStore } from '@nanostores/react';
import { useScene } from './useScene';
import { $scene, $sounding } from '../lib/store';
import { distinctMidis, distinctPcs, polygonOrder, polygonSides, type SceneNote } from '../lib/scene';
import { LETTERS_FR, mod, noteName, pcOf } from '../lib/music';
import type React from 'react';
import { BLACK_DOT, LINE, MUTED, ROLE, ROLE_LIGHT } from './theme';

const CX = 125;
const CY = 128;
const R = 92;
const DEFAULT_NAMES = ['do', '', 'ré', '', 'mi', 'fa', '', 'sol', '', 'la', '', 'si'];

const pos = (pc: number, r = R) => {
  const a = ((pc * 30 - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
};

interface Props {
  onPlay: (midi: number) => void;
}

/** Horloge chromatique : 12 heures, do en haut, sens horaire. */
export default function Clock({ onPlay }: Props) {
  const scene = useScene();
  const sounding = useStore($sounding);
  const soundingPcs = new Set(sounding.map((m) => mod(m, 12)));

  // Notes actives par heure (plusieurs écritures possibles : do♯ / ré♭).
  const byPc = new Map<number, SceneNote[]>();
  for (const n of [...scene.notes].sort((a, b) => a.midi - b.midi)) {
    const pc = pcOf(n.note);
    const list = byPc.get(pc) ?? [];
    if (!list.some((o) => noteName(o.note) === noteName(n.note))) list.push(n);
    byPc.set(pc, list);
  }

  const midis = distinctMidis(scene);
  const pcs = distinctPcs(scene);
  let overlay: React.JSX.Element | null = null;

  if (midis.length === 2) {
    const [lo, hi] = midis;
    const k = mod(hi - lo, 12);
    const loPc = mod(lo, 12);
    const hiPc = mod(hi, 12);
    if (k > 0) {
      const r = R - 28;
      const a0 = pos(loPc, r);
      const a1 = pos(hiPc, r);
      const large = k > 6 ? 1 : 0;
      const p0 = pos(loPc);
      const p1 = pos(hiPc);
      overlay = (
        <g key={`arc-${scene.id}`} className="draw-in">
          <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={MUTED} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.6} />
          <path
            d={`M${a0.x},${a0.y} A${r},${r} 0 ${large} 1 ${a1.x},${a1.y}`}
            fill="none"
            stroke={ROLE[1]}
            strokeWidth={3}
            strokeLinecap="round"
            pathLength={1}
            className="trace"
          />
          {Array.from({ length: k }, (_, i) => {
            const p = pos(loPc + i + 1, r);
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={8} fill="#fff" stroke={ROLE[1]} strokeWidth={1.5} />
                <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize={10} fontWeight={700} fill={ROLE[1]}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </g>
      );
    }
  } else if (pcs.length >= 3 && pcs.length <= 6) {
    const order = polygonOrder(scene);
    const sides = polygonSides(order);
    const pts = order.map((pc) => pos(pc));
    overlay = (
      <g key={`poly-${scene.id}-${order.join('.')}`}>
        <polygon
          points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
          fill={ROLE_LIGHT[1]}
          fillOpacity={0.75}
          stroke={ROLE[1]}
          strokeWidth={2.5}
          strokeLinejoin="round"
          pathLength={1}
          className="trace"
        />
        {pts.map((p, i) => {
          const q = pts[(i + 1) % pts.length];
          const mx = (p.x + q.x) / 2;
          const my = (p.y + q.y) / 2;
          // Pousse légèrement la pastille vers le centre.
          const dx = CX - mx;
          const dy = CY - my;
          const d = Math.hypot(dx, dy) || 1;
          const x = mx + (dx / d) * 13;
          const y = my + (dy / d) * 13;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={10} fill="#fff" stroke={ROLE[1]} strokeWidth={1.5} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={ROLE[1]}>
                {sides[i]}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  return (
    <svg viewBox="0 0 250 250" className="view-svg clock" role="group" aria-label="Horloge chromatique des 12 notes">
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={LINE} strokeWidth={2} />
      {overlay}
      {Array.from({ length: 12 }, (_, pc) => {
        const p = pos(pc);
        const active = byPc.get(pc);
        const black = DEFAULT_NAMES[pc] === '';
        const label = active ? active.map((n) => noteName(n.note)).join('/') : DEFAULT_NAMES[pc];
        const role = active?.[0].role ?? 0;
        const two = active && active.length > 1;
        const fs = !active ? 9.5 : two ? 8 : label.length > 3 ? 9.5 : 11;
        const name = active ? label : LETTERS_FR[[0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][pc]];
        return (
          <g
            key={pc}
            className="clock-hour"
            role="button"
            tabIndex={0}
            aria-label={`Jouer ${name}`}
            onClick={() => onPlay(60 + pc)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onPlay(60 + pc);
              }
            }}
          >
            {active && soundingPcs.has(pc) && (
              <circle cx={p.x} cy={p.y} r={17} fill="none" stroke={ROLE[role]} strokeWidth={2} className="ring" />
            )}
            <circle
              cx={p.x}
              cy={p.y}
              r={active ? 17 : 14}
              fill={active ? ROLE[role] : black ? BLACK_DOT : '#fff'}
              stroke={active ? ROLE[role] : LINE}
              strokeWidth={1.5}
            />
            {two ? (
              active!.map((n, i) => (
                <text key={i} x={p.x} y={p.y - 1.5 + i * 9} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#fff">
                  {noteName(n.note)}
                </text>
              ))
            ) : (
              <text
                x={p.x}
                y={p.y + fs / 2.8}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={active ? 700 : 500}
                fill={active ? '#fff' : MUTED}
              >
                {label}
              </text>
            )}
          </g>
        );
      })}
      {!overlay && (
        <text x={CX} y={CY + 4} textAnchor="middle" fontSize={10} fill={MUTED} opacity={0.7}>
          12 demi-tons
        </text>
      )}
    </svg>
  );
}
