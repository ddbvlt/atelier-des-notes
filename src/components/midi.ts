import type { MusicEvent } from '../lib/music';

const PPQ = 480;

function variableLength(value: number) {
  const bytes = [value & 127];
  while (value > 127) {
    value >>= 7;
    bytes.unshift((value & 127) | 128);
  }
  return bytes;
}

export function encodeMidi(notes: MusicEvent[]) {
  const track = [0,0xff,0x51,3,7,0xa1,0x20,0,0xc0,0];
  const edges = notes.flatMap(({note, start, duration}) => [
    {tick:Math.round(start * PPQ), status:0x90, pitch:note.midi, velocity:84},
    {tick:Math.round((start + duration) * PPQ), status:0x80, pitch:note.midi, velocity:0},
  ]).sort((a,b) => a.tick - b.tick || a.status - b.status);
  let last = 0;
  for (const {tick, status, pitch, velocity} of edges) {
    track.push(...variableLength(tick - last),status,pitch,velocity);
    last = tick;
  }
  track.push(0,0xff,0x2f,0);
  const size = track.length;
  return new Uint8Array([0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,1,224,0x4d,0x54,0x72,0x6b,(size >>> 24)&255,(size >>> 16)&255,(size >>> 8)&255,size&255,...track]);
}

export function downloadMidi(notes: MusicEvent[], slug: string) {
  const url = URL.createObjectURL(new Blob([encodeMidi(notes)], {type:'audio/midi'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}.mid`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
