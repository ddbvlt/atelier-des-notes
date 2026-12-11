import type React from 'react';
import { useStore } from '@nanostores/react';
import { useScene } from './useScene';
import { $scene, $sounding } from '../lib/store';
import type { SceneNote } from '../lib/scene';
import { isBlackKey, noteName } from '../lib/music';
import { INK, LINE, MUTED, ROLE } from './theme';

const LOW = 60; // do4
const HIGH = 83; // si5
const W = 40;
const TOP = 30;
const WH = 104;
const BW = 24;
const BH = 64;

interface Key {
  midi: number;
  black: boolean;
  x: number;
}

const KEYS: Key[] = (() => {
  const keys: Key[] = [];
  let white = 0;
  for (let m = LOW; m <= HIGH; m++) {
    if (isBlackKey(m)) keys.push({ midi: m, black: true, x: white * W - BW / 2 });
    else keys.push({ midi: m, black: false, x: white++ * W });
  }
  return keys;
})();
const WIDTH = KEYS.filter((k) => !k.black).length * W;

interface Props {
  onPlay: (midi: number) => void;
}

/** Clavier de deux octaves (do4 → si5). */
export default function Keyboard({ onPlay }: Props) {
  const scene = useScene();
  const sounding = useStore($sounding);
  const active = new Map<number, SceneNote[]>();
  for (const n of scene.notes) {
    const list = active.get(n.midi) ?? [];
    if (!list.some((o) => noteName(o.note) === noteName(n.note))) list.push(n);
    active.set(n.midi, list);
  }
  const label = (m: number) => active.get(m)!.map((n) => noteName(n.note)).join('/');

  const keyProps = (k: Key) => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `Jouer ${active.has(k.midi) ? label(k.midi) : ''} touche ${k.midi - LOW + 1}`.replace('  ', ' '),
    onClick: () => onPlay(k.midi),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        onPlay(k.midi);
      }
    },
    className: 'key',
  });

  return (
    <svg viewBox={`0 0 ${WIDTH} ${TOP + WH + 4}`} className="view-svg keyboard" role="group" aria-label="Clavier de do4 à si5">
      {KEYS.filter((k) => !k.black).map((k) => {
        const a = active.get(k.midi);
        const role = a?.[0].role ?? 0;
        const isC = k.midi % 12 === 0;
        return (
          <g key={k.midi} {...keyProps(k)}>
            <rect x={k.x + 1} y={TOP} width={W - 2} height={WH} rx={5} fill={a ? ROLE[role] : '#fff'} stroke={a ? ROLE[role] : LINE} strokeWidth={1.5} />
            {sounding.includes(k.midi) && <rect x={k.x + 3} y={TOP + 2} width={W - 6} height={WH - 4} rx={4} fill="none" stroke="#fff" strokeWidth={2.5} className="ring" />}
            {a ? (
              <text x={k.x + W / 2} y={TOP + WH - 12} textAnchor="middle" fontSize={label(k.midi).length > 4 ? 9.5 : 12} fontWeight={700} fill="#fff">
                {label(k.midi)}
              </text>
            ) : (
              isC && (
                <text x={k.x + W / 2} y={TOP + WH - 12} textAnchor="middle" fontSize={10} fill={MUTED}>
                  do{k.midi / 12 - 1}
                </text>
              )
            )}
          </g>
        );
      })}
      {KEYS.filter((k) => k.black).map((k) => {
        const a = active.get(k.midi);
        const role = a?.[0].role ?? 0;
        const text = a ? label(k.midi) : '';
        const pw = Math.max(30, text.length * 7 + 10);
        return (
          <g key={k.midi} {...keyProps(k)}>
            <rect x={k.x} y={TOP} width={BW} height={BH} rx={3} fill={a ? ROLE[role] : INK} stroke={INK} strokeWidth={1} />
            {sounding.includes(k.midi) && <rect x={k.x + 3} y={TOP + 3} width={BW - 6} height={BH - 6} rx={2} fill="none" stroke="#fff" strokeWidth={2} className="ring" />}
            {a && (
              <g>
                <rect x={k.x + BW / 2 - pw / 2} y={4} width={pw} height={20} rx={10} fill={ROLE[role]} />
                <text x={k.x + BW / 2} y={18} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
                  {text}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
