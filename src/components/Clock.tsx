import { distinctNotes, isBlack, noteName, PC_NAMES, pitchClass } from '../lib/music';
import { color, foreground, NoteTarget, type ViewProps } from './views';

const CENTER = 125;
const CY = 128;
const RADIUS = 92;
function point(hour: number, radius = RADIUS) {
  const angle = (hour * 30 - 90) * Math.PI / 180;
  return [CENTER + radius * Math.cos(angle), CY + radius * Math.sin(angle)] as const;
}

export default function Clock({notes, sounding, onPick}: ViewProps) {
  const distinct = distinctNotes(notes, note => note.pc).sort((a,b) => a.note.pc - b.note.pc);
  const ordered = distinctNotes(notes,note=>note.midi).sort((a,b) => a.note.midi - b.note.midi);
  const first = ordered.at(0)?.note;
  const last = ordered.at(-1)?.note;
  const gap = first && last ? last.midi - first.midi : 0;
  const arc = ordered.length === 2 && first && last && gap > 0 && gap <= 24 ? {from:first.pc, distance:gap} : null;
  const laps = arc ? Array.from({length:Math.ceil(arc.distance/12)},(_,index)=>({radius:64-index*22, length:Math.min(12,arc.distance-index*12)})) : [];
  return <svg viewBox="0 0 250 250" role="group" aria-label="Horloge des douze notes" data-view="clock">
    <circle cx={CENTER} cy={CY} r={RADIUS} fill="none" stroke="var(--line-2)" />
    {arc && <g aria-label={`${arc.distance} demi-tons`}>
      {laps.map(({radius,length},lap) => <g key={lap} fill="none" stroke="var(--ink-3)" strokeWidth={2}>
        {length === 12 ? <circle cx={CENTER} cy={CY} r={radius}/> : <path d={`M${point(arc.from,radius)} A${radius},${radius} 0 ${length > 6 ? 1 : 0} 1 ${point(arc.from+length,radius)}`}/>}
      </g>)}
      {Array.from({length:arc.distance}, (_,index) => {
        const [x,y] = point(arc.from + index + .5,laps[Math.floor(index/12)].radius);
        return <g key={index}><circle cx={x} cy={y} r={8} fill="var(--card)" stroke="var(--ink-3)"/><text x={x} y={y} fontSize="10">{index + 1}</text></g>;
      })}
    </g>}
    {distinct.length >= 3 && <g>
      <polygon points={distinct.map(({note}) => point(note.pc).join(',')).join(' ')} fill="var(--r1-soft)" fillOpacity={.75} stroke="var(--r1)" strokeWidth={2} strokeLinejoin="round" />
      {distinct.map(({note},index) => {
        const next = distinct[(index+1) % distinct.length].note;
        const [ax,ay] = point(note.pc);
        const [bx,by] = point(next.pc);
        const x = CENTER + ((ax+bx)/2-CENTER)*.65;
        const y = CY + ((ay+by)/2-CY)*.65;
        return <g key={note.pc}><circle cx={x} cy={y} r={9} fill="white" stroke="var(--r1)"/><text x={x} y={y} fontSize="11">{pitchClass(next.pc-note.pc)}</text></g>;
      })}
    </g>}
    {PC_NAMES.map((fallback,pc) => {
      const active = distinct.find(item => item.note.pc === pc);
      const written = [...new Set(notes.filter(item => item.note.pc === pc).map(item => noteName(item.note)))];
      const label = written.join('/') || fallback;
      const playing = [...sounding].some(midi => pitchClass(midi) === pc);
      const [x,y] = point(pc);
      return <NoteTarget key={pc} label={label} pitch={active?.note.midi ?? 60+pc} onPick={onPick} className={`hour ${playing ? 'sounding' : ''}`} data-active={active ? 'true' : undefined}>
        <circle cx={x} cy={y} r={active ? 17 : 14} fill={active ? color(active.role) : isBlack(pc) ? 'var(--soft)' : 'white'} stroke={playing ? 'var(--ink)' : 'var(--line-2)'} strokeWidth={playing ? 2 : 1}/>
        <text x={x} y={y} fontSize={label.length > 4 ? 8.5 : 11.5} fontWeight={active ? 700 : 500} fill={active ? foreground(active.role) : 'var(--ink-2)'}>{label}</text>
      </NoteTarget>;
    })}
  </svg>;
}
