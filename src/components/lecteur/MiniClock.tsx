/**
 * Horloge du lecteur : la tonique en haut (horloge relative).
 * La gamme dessine toujours la même forme ; l'accord du moment est un polygone à l'intérieur.
 */
import { chordPcs, degreeOf, roleIn, scaleOf, spellInKey, type Chord, type Key } from '../../lib/harmonie';
import { mod, noteName } from '../../lib/music';
import { INK, LINE, MUTED } from '../theme';
import { OUTSIDE, SEVENTH, NEUTRAL } from './couleurs';
import { ROLE } from '../theme';
import type { Mode } from './couleurs';

interface Props {
  keyInfo: Key;
  chord: Chord | null;
  sounding: number[];
  melodyPc: number | null;
  mode: Mode;
}

const S = 220;
const C = S / 2;
const R = 74;

export default function MiniClock({ keyInfo, chord, sounding, melodyPc, mode }: Props) {
  // Position 0 (en haut) = la tonique.
  const at = (pc: number, r = R) => {
    const a = ((mod(pc - keyInfo.tonic, 12) * 30 - 90) * Math.PI) / 180;
    return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
  };
  const scale = scaleOf(keyInfo);
  const soundPcs = new Set(sounding.map((m) => mod(m, 12)));
  const chordList = chord ? chordPcs(chord) : [];
  const roleColor = (pc: number) => {
    const r = roleIn(pc, chord);
    return r === 'fondamentale' ? ROLE[0] : r === 'tierce' || r === 'quarte' ? ROLE[1] : r === 'quinte' ? ROLE[2] : r === 'septième' ? SEVENTH : NEUTRAL;
  };
  const scalePts = scale.map((pc) => at(pc, R)).map((p) => `${p.x},${p.y}`).join(' ');
  const chordPts = chordList.map((pc) => at(pc, R)).map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="lecteur-clock" aria-hidden="true">
      <circle cx={C} cy={C} r={R} fill="none" stroke={LINE} strokeWidth={1.5} />
      <polygon points={scalePts} fill={mode === 'gamme' ? '#F3EFE7' : 'none'} stroke={mode === 'gamme' ? '#CFC6B6' : LINE} strokeWidth={1} />
      {chordList.length > 1 && <polygon points={chordPts} fill={mode === 'accord' ? '#E6E3FB' : 'none'} fillOpacity={0.7} stroke={ROLE[1]} strokeWidth={mode === 'accord' ? 2 : 1} strokeOpacity={mode === 'accord' ? 1 : 0.4} />}
      {Array.from({ length: 12 }, (_, pc) => {
        const p = at(pc);
        const lbl = at(pc, R + 24);
        const deg = degreeOf(pc, keyInfo);
        const inScale = scale.includes(pc);
        const inChord = chordList.includes(pc);
        const fill =
          mode === 'accord'
            ? inChord
              ? roleColor(pc)
              : '#FFFFFF'
            : !inScale
              ? '#FFFFFF'
              : ['1', '3', '5'].includes(deg.label)
                ? ROLE[['1', '3', '5'].indexOf(deg.label)]
                : NEUTRAL;
        const on = soundPcs.has(pc);
        return (
          <g key={pc}>
            {on && <circle cx={p.x} cy={p.y} r={13} fill="none" stroke={mode === 'gamme' && !deg.inScale ? OUTSIDE : INK} strokeWidth={1.5} opacity={0.5} />}
            {melodyPc === pc && <circle cx={p.x} cy={p.y} r={16} fill="none" stroke={INK} strokeWidth={2.5} />}
            <circle cx={p.x} cy={p.y} r={inScale || inChord ? 9 : 4} fill={fill} stroke={inScale || inChord ? fill : LINE} strokeWidth={1.5} />
            {(inScale || inChord) && (
              <text x={p.x} y={p.y + 3.5} fontSize={9.5} fontWeight={700} textAnchor="middle" fill={fill === '#FFFFFF' ? INK : '#FFFFFF'}>
                {mode === 'gamme' ? deg.label : inChord ? (roleIn(pc, chord) === 'fondamentale' ? 'F' : roleIn(pc, chord) === 'tierce' ? '3' : roleIn(pc, chord) === 'quinte' ? '5' : roleIn(pc, chord) === 'septième' ? '7' : '4') : ''}
              </text>
            )}
            <text x={lbl.x} y={lbl.y + 4} fontSize={13} textAnchor="middle" fill={inScale ? INK : MUTED} fontWeight={pc === keyInfo.tonic ? 700 : 400}>
              {noteName(spellInKey(pc, keyInfo))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
