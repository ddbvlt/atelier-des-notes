import { accidentalSign, noteName } from '../lib/music';
import { color, NoteTarget, type ViewProps } from './views';

const LINE_GAP = 15;
const W = 440;

export default function Staff({notes,sounding,onPick}: ViewProps) {
  const maxDiatonic = Math.max(38, ...notes.map(event => event.note.diatonic));
  const bottom = Math.max(128, 24 + (maxDiatonic-30)*LINE_GAP/2);
  const yAt = (diatonic:number) => bottom - (diatonic-30)*LINE_GAP/2;
  const times = [...new Set(notes.map(item => item.start))].sort((a,b) => a-b);
  const slot = times.length > 1 ? Math.min(70, 318/(times.length-1)) : 0;
  return <svg viewBox={`0 0 ${W} ${bottom+58}`} role="group" aria-label="Portée en clé de sol" data-view="staff">
    {Array.from({length:5}, (_,index) => <line key={index} x1={14} x2={W-10} y1={bottom-index*LINE_GAP} y2={bottom-index*LINE_GAP} stroke="var(--ink-2)"/>)}
    <line x1={W-10} x2={W-10} y1={bottom-4*LINE_GAP} y2={bottom} stroke="var(--ink-2)" />
    <g transform={`translate(20,${bottom-78}) scale(1.16)`} fill="none" stroke="var(--ink)" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 74 C13 74 7 69 7 62 C7 56 12 52 17 52 C22 52 25 55 25 59 C25 63 22 65 19 65 M21 74 C30 74 36 67 35 58 C34 48 25 44 17 47 C8 50 4 57 5 65 C6 75 13 81 22 80 M18 70 L25 -4 C27 -12 34 -14 35 -6 C36 1 30 7 23 14 C15 22 8 30 9 41 C10 50 17 57 27 57"/>
      <path d="M26 70 30 92c1 6-3 10-8 10-4 0-6-3-6-5"/><circle cx={16} cy={97} r={3.2} fill="var(--ink)"/>
    </g>
    {times.map((time,index) => {
      const x = 245 + (index - (times.length-1)/2)*slot;
      const group = notes.filter(item => item.start === time).sort((a,b) => a.note.diatonic-b.note.diatonic);
      let previous = -99;
      let shifted = false;
      let previousAccidental = -99;
      let accidentalColumn = 0;
      const labels = group.map(item => noteName(item.note));
      return <g key={time}>
        {group.map(({note, role}, noteIndex) => {
          const d = note.diatonic;
          shifted = d - previous <= 1 && !shifted;
          previous = d;
          const nx = x + (shifted ? 17 : 0);
          const y = yAt(d);
          const ledger:number[] = [];
          for(let k=28;k>=d;k-=2) ledger.push(k);
          for(let k=40;k<=d;k+=2) ledger.push(k);
          if (note.accidental) {
            accidentalColumn = d - previousAccidental < 3 ? accidentalColumn + 1 : 0;
            previousAccidental = d;
          }
          return <NoteTarget key={note.str+noteIndex} label={`${noteName(note)} ${note.octave}`} pitch={note.midi} onPick={onPick} className={`head ${sounding.has(note.midi) ? 'sounding' : ''}`} data-active="true">
            {ledger.map(line => <line key={line} x1={nx-15} x2={nx+15} y1={yAt(line)} y2={yAt(line)} stroke="var(--ink-2)" strokeWidth={1.3}/>)}
            <ellipse cx={nx} cy={y} rx={9.6} ry={7} transform={`rotate(-20 ${nx} ${y})`} fill={color(role)} stroke="var(--ink)" strokeWidth={1.2}/>
            {note.accidental !== 0 && <text x={x-19-accidentalColumn*13} y={y-(note.accidental < 0 ? 3 : 0)} fontSize={note.accidental === -2 ? 18 : 23} fill="var(--ink)">{accidentalSign(note)}</text>}
          </NoteTarget>;
        })}
        <text x={x} y={bottom+44} fontSize={times.length > 10 ? 10 : 13} fontWeight={600} fill="var(--ink-2)">{labels.join(' · ')}</text>
      </g>;
    })}
  </svg>;
}
