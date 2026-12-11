import { isBlack, noteName, pitchClass, spell } from '../lib/music';
import { color, foreground, NoteTarget, type ViewProps } from './views';

const RANGE = Array.from({length:24}, (_,i) => 60+i);
const WHITES = RANGE.filter(m => !isBlack(pitchClass(m)));
const BLACKS = RANGE.filter(m => isBlack(pitchClass(m)));
const KEY_WIDTH = 704 / WHITES.length;

export default function Keyboard({notes,sounding,onPick}: ViewProps) {
  return <svg viewBox="0 0 704 150" role="group" aria-label="Clavier de do 4 à si 5" data-view="keys">
    {[...WHITES,...BLACKS].map(midi => {
      const black = isBlack(pitchClass(midi));
      const whiteIndex = WHITES.indexOf(black ? midi-1 : midi);
      const width = black ? 28 : KEY_WIDTH-2;
      const x = whiteIndex*KEY_WIDTH + (black ? KEY_WIDTH-width/2 : 1);
      const height = black ? 73 : 118;
      const events = notes.filter(item => item.note.midi === midi);
      const event = events[0];
      const note = event?.note ?? spell(midi);
      const label = [...new Set(events.map(item=>noteName(item.note)))].join('/') || noteName(note);
      const playing = sounding.has(midi);
      return <NoteTarget key={midi} label={`${label} ${note.octave}`} pitch={midi} onPick={onPick} className={`key ${playing ? 'sounding' : ''}`} data-active={event ? 'true' : undefined}>
        <rect x={x} y={26} width={width} height={height} rx={4} fill={event ? color(event.role) : black ? '#2A2538' : 'white'} stroke={playing ? 'var(--ink)' : 'var(--line-2)'} strokeWidth={playing ? 2 : 1}/>
        {event && black && <rect x={x+width/2-Math.max(14,label.length*4.2)} y={4} width={Math.max(28,label.length*8.4)} height={18} rx={9} fill={color(event.role)}/>}
        {event && <text x={x+width/2} y={black ? 13 : 128} fontSize={black ? 11.5 : 13} fontWeight={700} fill={foreground(event.role)}>{label}</text>}
        {!event && note.pc === 0 && <text x={x+width/2} y={130} fontSize={11} fill="var(--ink-2)">{`do${note.octave}`}</text>}
      </NoteTarget>;
    })}
  </svg>;
}
