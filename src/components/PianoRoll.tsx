import type React from 'react';
import { useStore } from '@nanostores/react';
import { useScene } from './useScene';
import { $playhead, $scene, $sounding } from '../lib/store';
import { sceneLength } from '../lib/scene';
import { isBlackKey, noteName, spell } from '../lib/music';
import { INK, LINE, MUTED, ROLE } from './theme';

const WIDTH = 560;
const LABEL_W = 46;
const ROW_H = 12;
const HEAD = 16;

interface Props {
  onPlay: (midi: number) => void;
}

/** Piano roll : lignes = demi-tons, colonnes = temps. */
export default function PianoRoll({ onPlay }: Props) {
  const scene = useScene();
  const playhead = useStore($playhead);
  const sounding = useStore($sounding);

  const midis = scene.notes.map((n) => n.midi);
  let lo = midis.length ? Math.min(...midis) - 2 : 60;
  let hi = midis.length ? Math.max(...midis) + 2 : 71;
  while (hi - lo + 1 < 10) {
    if ((hi - lo) % 2) lo--;
    else hi++;
  }
  const rows = hi - lo + 1;
  const cols = Math.max(4, Math.ceil(sceneLength(scene)));
  const bw = (WIDTH - LABEL_W) / cols;
  const height = HEAD + rows * ROW_H;
  const yOf = (m: number) => HEAD + (hi - m) * ROW_H;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} className="view-svg roll" role="group" aria-label="Piano roll : hauteur et temps">
      {Array.from({ length: rows }, (_, i) => {
        const m = hi - i;
        const black = isBlackKey(m);
        const isC = m % 12 === 0;
        const play = () => onPlay(m);
        return (
          <g key={m}>
            <rect x={LABEL_W} y={yOf(m)} width={WIDTH - LABEL_W} height={ROW_H} fill={black ? '#F3EFE8' : '#fff'} />
            <line x1={LABEL_W} x2={WIDTH} y1={yOf(m) + ROW_H} y2={yOf(m) + ROW_H} stroke={LINE} strokeWidth={isC ? 1.2 : 0.6} />
            <g
              className="roll-label"
              role="button"
              tabIndex={0}
              aria-label={`Jouer ${noteName(spell(m))}${Math.floor(m / 12) - 1}`}
              onClick={play}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  play();
                }
              }}
            >
              <rect x={0} y={yOf(m)} width={LABEL_W - 2} height={ROW_H} fill={black ? INK : '#fff'} stroke={LINE} strokeWidth={0.6} />
              {!black && (
                <text x={LABEL_W - 7} y={yOf(m) + ROW_H - 4} textAnchor="end" fontSize={9.5} fontWeight={isC ? 700 : 400} fill={MUTED}>
                  {noteName(spell(m))}
                  {isC ? Math.floor(m / 12) - 1 : ''}
                </text>
              )}
            </g>
          </g>
        );
      })}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <g key={i}>
          <line x1={LABEL_W + i * bw} x2={LABEL_W + i * bw} y1={HEAD} y2={height} stroke={LINE} strokeWidth={1} />
          {i < cols && (
            <text x={LABEL_W + i * bw + 4} y={11} fontSize={9} fill={MUTED}>
              {i + 1}
            </text>
          )}
        </g>
      ))}
      {scene.notes.map((n, i) => {
        const x = LABEL_W + n.start * bw + 1.5;
        const w = Math.max(4, n.dur * bw - 3);
        const on = sounding.includes(n.midi) && playhead !== null && playhead >= n.start && playhead < n.start + n.dur;
        return (
          <g key={i}>
            <rect x={x} y={yOf(n.midi) + 1.5} width={w} height={ROW_H - 3} rx={3} fill={ROLE[n.role]} opacity={on ? 1 : 0.88} stroke={on ? INK : 'none'} strokeWidth={1.5} />
            {w > 26 && (
              <text x={x + 5} y={yOf(n.midi) + ROW_H - 4.5} fontSize={9.5} fontWeight={700} fill="#fff">
                {noteName(n.note)}
              </text>
            )}
          </g>
        );
      })}
      {playhead !== null && (
        <line x1={LABEL_W + playhead * bw} x2={LABEL_W + playhead * bw} y1={HEAD - 4} y2={height} stroke={INK} strokeWidth={2} />
      )}
    </svg>
  );
}
