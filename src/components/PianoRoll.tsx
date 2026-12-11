import { isBlack, noteName, pitchClass, spell } from '../lib/music';
import { color, foreground, NoteTarget, type ViewProps } from './views';

export default function PianoRoll({notes,sounding,onPick,beat}: ViewProps & {beat:number | null}) {
  const lowest = notes.length ? Math.min(...notes.map(item=>item.note.midi))-2 : 60;
  const highest = notes.length ? Math.max(...notes.map(item=>item.note.midi))+2 : 72;
  const low = Math.max(0, lowest - Math.floor(Math.max(0,9-highest+lowest)/2));
  const high = Math.min(127, Math.max(low+9,highest));
  const rows = high-low+1;
  const height = Math.max(9,Math.min(16,150/rows));
  const top = 23;
  const left = 49;
  const width = 649;
  const bottom = top + rows*height;
  const beats = Math.ceil(Math.max(4,...notes.map(item=>item.start+item.duration)));
  const unit = width/beats;
  return <svg viewBox={`0 0 704 ${bottom+6}`} role="group" aria-label="Piano roll" data-view="roll">
    {Array.from({length:rows},(_,index) => {
      const midi = high-index;
      const y = top+index*height;
      const active = notes.filter(item=>item.note.midi === midi);
      const note = active[0]?.note ?? spell(midi);
      const label = [...new Set(active.map(item=>noteName(item.note)))].join('/') || noteName(note);
      return <NoteTarget key={midi} label={`${label} ${note.octave}`} pitch={midi} onPick={onPick} className="rowhit">
        <rect x={0} y={y} width={left+width} height={height} fill={sounding.has(midi) ? 'var(--r1-soft)' : isBlack(pitchClass(midi)) ? 'var(--soft)' : 'var(--card)'}/>
        <line x1={left} x2={left+width} y1={y+height} y2={y+height} stroke="var(--line)"/>
        <text x={left-6} y={y+height/2} textAnchor="end" fontSize={Math.min(label.length>6 ? 8 : 10.5,height-1)} fill="var(--ink-2)">{label}{note.pc === 0 && !note.accidental ? note.octave : ''}</text>
      </NoteTarget>;
    })}
    <g pointerEvents="none">{Array.from({length:beats+1},(_,index) => <g key={index}>
      <line x1={left+index*unit} x2={left+index*unit} y1={top} y2={bottom} stroke="var(--line-2)" strokeWidth={index%4===0 ? 1.2 : .6}/>
      {index < beats && <text x={left+index*unit+10} y={top-9} fontSize={10.5} fill="var(--ink-2)">{index+1}</text>}
    </g>)}</g>
    {notes.map(({note, role, start, duration},index) => {
      const x = left+start*unit+2;
      const y = top+(high-note.midi)*height;
      return <NoteTarget key={index} label={`${noteName(note)}, temps ${start+1}`} pitch={note.midi} onPick={onPick} className="rowhit" data-active="true">
        <rect x={x} y={y+1.5} width={Math.max(8,duration*unit-4)} height={height-3} rx={4} fill={color(role)} stroke={sounding.has(note.midi) ? 'var(--ink)' : 'none'} strokeWidth={1.5}/>
        {duration*unit>40 && <text x={x+8} y={y+height/2} textAnchor="start" fontSize={Math.min(11,height-2)} fontWeight={700} fill={foreground(role)}>{noteName(note)}</text>}
      </NoteTarget>;
    })}
    {beat !== null && <line data-playhead="true" x1={left+Math.min(beat,beats)*unit} x2={left+Math.min(beat,beats)*unit} y1={top-4} y2={bottom} stroke="var(--ink)" strokeWidth={1.5} pointerEvents="none"/>}
  </svg>;
}
