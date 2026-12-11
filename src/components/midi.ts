/**
 * Export MIDI (type 0, 480 ticks par noire, tempo 120) de la scène courante.
 */
import type { Scene } from '../lib/scene';

const PPQ = 480;

function vlq(n: number): number[] {
  const bytes = [n & 0x7f];
  while ((n >>= 7)) bytes.unshift((n & 0x7f) | 0x80);
  return bytes;
}

const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u16 = (n: number) => [(n >>> 8) & 255, n & 255];

export function sceneToMidi(scene: Scene, title = 'L’Atelier des notes'): Uint8Array {
  type Ev = { tick: number; order: number; data: number[] };
  const events: Ev[] = [];
  for (const n of scene.notes) {
    const on = Math.round(n.start * PPQ);
    const off = Math.round((n.start + n.dur) * PPQ);
    events.push({ tick: on, order: 1, data: [0x90, n.midi, 88] });
    events.push({ tick: off, order: 0, data: [0x80, n.midi, 0] });
  }
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);

  const name = Array.from(new TextEncoder().encode(title));
  const track: number[] = [
    0x00, 0xff, 0x03, ...vlq(name.length), ...name,
    0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20, // 500 000 µs par noire = 120 à la noire
    0x00, 0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08, // 4/4
    0x00, 0xc0, 0x00, // piano acoustique
  ];
  let last = 0;
  for (const e of events) {
    track.push(...vlq(e.tick - last), ...e.data);
    last = e.tick;
  }
  track.push(0x00, 0xff, 0x2f, 0x00);

  const header = [0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(0), ...u16(1), ...u16(PPQ)];
  const trk = [0x4d, 0x54, 0x72, 0x6b, ...u32(track.length), ...track];
  return new Uint8Array([...header, ...trk]);
}

export function downloadSceneMidi(scene: Scene, slug: string) {
  const bytes = sceneToMidi(scene);
  const blob = new Blob([bytes as BlobPart], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atelier-des-notes-${slug}.mid`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
