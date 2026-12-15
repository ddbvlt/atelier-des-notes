/**
 * Lecture et écriture de fichiers MIDI standard (SMF, formats 0 et 1).
 * Logique pure, sans navigateur : testée dans smf.test.ts.
 * Les temps sont convertis en secondes grâce à la carte des tempos du fichier.
 */

export interface MNote {
  midi: number;
  /** Début et durée, en secondes. */
  start: number;
  dur: number;
  /** Vélocité, de 0 à 1. */
  vel: number;
}

export interface MTrack {
  name: string;
  channel: number;
  /** Canal 10 (9 en partant de 0) : batterie, sans hauteur à analyser. */
  isDrum: boolean;
  /** Numéro d'instrument General MIDI (0 = piano). */
  program: number;
  notes: MNote[];
}

export interface Song {
  title: string;
  /** Durée totale, en secondes. */
  duration: number;
  /** Chiffrage de la mesure (le premier du fichier) : [4, 4], [3, 4], [6, 8]… */
  timeSig: [number, number];
  /** Tempo de départ, en noires par minute. */
  bpm: number;
  /** Début de chaque temps, en secondes (le temps suit le dénominateur ; en 6/8, une noire pointée). */
  beats: number[];
  /** Nombre de temps par mesure (4 en 4/4, 2 en 6/8). */
  beatsPerBar: number;
  /** Armure lue dans le fichier, si elle y est : nombre de dièses (positif) ou de bémols (négatif). */
  keySig?: { fifths: number; minor: boolean };
  tracks: MTrack[];
}

const GM_DRUM_CHANNEL = 9;

class Reader {
  pos = 0;
  constructor(private b: Uint8Array) {}
  get eof() {
    return this.pos >= this.b.length;
  }
  u8() {
    if (this.pos >= this.b.length) throw new Error('Fichier MIDI tronqué.');
    return this.b[this.pos++];
  }
  u16() {
    return (this.u8() << 8) | this.u8();
  }
  u32() {
    return ((this.u8() << 24) >>> 0) + (this.u8() << 16) + (this.u8() << 8) + this.u8();
  }
  str(n: number) {
    const s = this.b.slice(this.pos, this.pos + n);
    this.pos += n;
    return s;
  }
  vlq() {
    let n = 0;
    for (let i = 0; i < 4; i++) {
      const c = this.u8();
      n = (n << 7) | (c & 0x7f);
      if (!(c & 0x80)) return n;
    }
    return n;
  }
}

interface RawNote {
  midi: number;
  on: number;
  off: number;
  vel: number;
  channel: number;
}
interface RawTrack {
  name: string;
  notes: RawNote[];
  programs: Map<number, number>;
}

const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8', { fatal: false }) : null;
const text = (bytes: Uint8Array) => (decoder ? decoder.decode(bytes) : String.fromCharCode(...bytes)).replace(/\0/g, '').trim();

/** Lit un fichier MIDI. Lève une erreur en français si le fichier n'en est pas un. */
export function parseMidi(bytes: Uint8Array, fallbackTitle = 'Morceau sans titre'): Song {
  const r = new Reader(bytes);
  if (bytes.length < 14 || text(r.str(4)) !== 'MThd') throw new Error('Ce fichier n’est pas un fichier MIDI.');
  const hlen = r.u32();
  const format = r.u16();
  const ntracks = r.u16();
  const division = r.u16();
  r.pos = 8 + hlen;
  if (format > 1) throw new Error('Ce format de fichier MIDI (type 2) n’est pas pris en charge.');
  if (division & 0x8000) throw new Error('Ce fichier MIDI compte le temps en images (SMPTE) : ce n’est pas pris en charge.');
  const ppq = division;

  const tempos: { tick: number; uspq: number }[] = [];
  const sigs: { tick: number; num: number; den: number }[] = [];
  let keySig: Song['keySig'];
  let title = '';
  const raws: RawTrack[] = [];
  let lastTick = 0;

  for (let t = 0; t < ntracks && !r.eof; t++) {
    const id = text(r.str(4));
    const len = r.u32();
    const end = r.pos + len;
    if (id !== 'MTrk') {
      r.pos = end;
      continue;
    }
    const raw: RawTrack = { name: '', notes: [], programs: new Map() };
    const open = new Map<number, { on: number; vel: number }[]>();
    let tick = 0;
    let status = 0;
    while (r.pos < end) {
      tick += r.vlq();
      let b = r.u8();
      if (b === 0xff) {
        const type = r.u8();
        const l = r.vlq();
        const data = r.str(l);
        if (type === 0x51 && l === 3) tempos.push({ tick, uspq: (data[0] << 16) | (data[1] << 8) | data[2] });
        else if (type === 0x58 && l >= 2) sigs.push({ tick, num: data[0], den: 2 ** data[1] });
        else if (type === 0x59 && l >= 2 && !keySig) keySig = { fifths: (data[0] << 24) >> 24, minor: data[1] === 1 };
        else if (type === 0x03 && !raw.name) raw.name = text(data);
        else if (type === 0x01 && !title && t === 0) title = text(data);
        else if (type === 0x2f) break;
        continue;
      }
      if (b === 0xf0 || b === 0xf7) {
        r.pos += r.vlq();
        continue;
      }
      if (b & 0x80) status = b;
      else r.pos--; // statut courant (running status)
      b = status;
      const kind = b & 0xf0;
      const ch = b & 0x0f;
      if (kind === 0xc0 || kind === 0xd0) {
        const v = r.u8();
        if (kind === 0xc0) raw.programs.set(ch, v);
        continue;
      }
      const d1 = r.u8();
      const d2 = r.u8();
      const key = ch * 128 + d1;
      if (kind === 0x90 && d2 > 0) {
        const list = open.get(key) ?? [];
        list.push({ on: tick, vel: d2 / 127 });
        open.set(key, list);
      } else if (kind === 0x80 || (kind === 0x90 && d2 === 0)) {
        const list = open.get(key);
        const o = list?.shift();
        if (o) raw.notes.push({ midi: d1, on: o.on, off: Math.max(tick, o.on + 1), vel: o.vel, channel: ch });
      }
    }
    // Notes jamais relâchées : on les coupe à la fin de la piste.
    for (const [key, list] of open) for (const o of list) raw.notes.push({ midi: key % 128, on: o.on, off: Math.max(tick, o.on + 1), vel: o.vel, channel: Math.floor(key / 128) });
    lastTick = Math.max(lastTick, tick);
    raws.push(raw);
    r.pos = end;
  }

  // Carte des tempos : tick → secondes.
  tempos.sort((a, b) => a.tick - b.tick);
  if (!tempos.length || tempos[0].tick > 0) tempos.unshift({ tick: 0, uspq: 500000 });
  const segs: { tick: number; sec: number; spt: number }[] = [];
  let sec = 0;
  for (let i = 0; i < tempos.length; i++) {
    if (i > 0) sec += (tempos[i].tick - tempos[i - 1].tick) * segs[i - 1].spt;
    segs.push({ tick: tempos[i].tick, sec, spt: tempos[i].uspq / 1e6 / ppq });
  }
  const toSec = (tick: number) => {
    let s = segs[0];
    for (const g of segs) if (g.tick <= tick) s = g;
    return s.sec + (tick - s.tick) * s.spt;
  };

  // Pistes : une par canal utilisé dans chaque piste du fichier.
  const tracks: MTrack[] = [];
  for (const raw of raws) {
    const channels = [...new Set(raw.notes.map((n) => n.channel))].sort((a, b) => a - b);
    for (const ch of channels) {
      const notes = raw.notes
        .filter((n) => n.channel === ch)
        .map((n) => ({ midi: n.midi, start: toSec(n.on), dur: toSec(n.off) - toSec(n.on), vel: n.vel }))
        .sort((a, b) => a.start - b.start || a.midi - b.midi);
      const isDrum = ch === GM_DRUM_CHANNEL;
      const program = raw.programs.get(ch) ?? 0;
      const base = raw.name || (isDrum ? 'Batterie' : `Piste ${tracks.length + 1}`);
      const name = channels.length > 1 ? `${base} (canal ${ch + 1})` : base;
      tracks.push({ name, channel: ch, isDrum, program, notes });
    }
  }

  const sig = sigs.sort((a, b) => a.tick - b.tick)[0] ?? { tick: 0, num: 4, den: 4 };
  // En 6/8, 9/8, 12/8 : le temps est une noire pointée (trois croches).
  const compound = sig.den === 8 && sig.num % 3 === 0 && sig.num > 3;
  const beatTicks = compound ? (ppq * 4 * 3) / sig.den : (ppq * 4) / sig.den;
  const beatsPerBar = compound ? sig.num / 3 : sig.num;
  const notesEnd = tracks.reduce((m, t) => t.notes.reduce((mm, n) => Math.max(mm, n.start + n.dur), m), 0);
  const beats: number[] = [];
  for (let k = 0; ; k++) {
    const s = toSec(k * beatTicks);
    if (s > notesEnd + 1e-6 && k % beatsPerBar === 0) break;
    beats.push(s);
    if (k > 100000) break;
  }
  const duration = Math.max(notesEnd, toSec(lastTick) > notesEnd + 8 ? notesEnd : toSec(lastTick));

  return {
    title: title || raws.find((x) => x.name)?.name || fallbackTitle,
    duration,
    timeSig: [sig.num, sig.den],
    bpm: Math.round(60e6 / tempos[0].uspq),
    beats,
    beatsPerBar,
    keySig,
    tracks: tracks.filter((t) => t.notes.length),
  };
}

// ——— Écriture (exemples du site, et tests) ———

function vlq(n: number): number[] {
  const bytes = [n & 0x7f];
  while ((n >>= 7)) bytes.unshift((n & 0x7f) | 0x80);
  return bytes;
}
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u16 = (n: number) => [(n >>> 8) & 255, n & 255];

export interface WriteTrack {
  name: string;
  channel?: number;
  program?: number;
  /** Notes en temps (noires) : [hauteur MIDI, début, durée, vélocité 0–1 ?]. */
  notes: [number, number, number, number?][];
}

/** Écrit un fichier MIDI de type 1 : une piste de tempo, puis une piste par instrument. */
export function writeMidi(opts: {
  title: string;
  bpm: number;
  timeSig?: [number, number];
  keySig?: { fifths: number; minor: boolean };
  tracks: WriteTrack[];
}): Uint8Array {
  const PPQ = 480;
  const enc = (s: string) => Array.from(new TextEncoder().encode(s));
  const chunk = (data: number[]) => [0x4d, 0x54, 0x72, 0x6b, ...u32(data.length), ...data];
  const [num, den] = opts.timeSig ?? [4, 4];
  const uspq = Math.round(60e6 / opts.bpm);
  const t = enc(opts.title);
  const meta = [
    0x00, 0xff, 0x03, ...vlq(t.length), ...t,
    0x00, 0xff, 0x51, 0x03, (uspq >> 16) & 255, (uspq >> 8) & 255, uspq & 255,
    0x00, 0xff, 0x58, 0x04, num, Math.log2(den), 24, 8,
  ];
  if (opts.keySig) meta.push(0x00, 0xff, 0x59, 0x02, opts.keySig.fifths & 255, opts.keySig.minor ? 1 : 0);
  meta.push(0x00, 0xff, 0x2f, 0x00);
  const chunks = [chunk(meta)];
  for (const tr of opts.tracks) {
    const ch = tr.channel ?? 0;
    const name = enc(tr.name);
    const data = [0x00, 0xff, 0x03, ...vlq(name.length), ...name, 0x00, 0xc0 | ch, tr.program ?? 0];
    const evs: { tick: number; order: number; d: number[] }[] = [];
    for (const [m, s, d, v] of tr.notes) {
      evs.push({ tick: Math.round(s * PPQ), order: 1, d: [0x90 | ch, m, Math.round((v ?? 0.7) * 127)] });
      evs.push({ tick: Math.round((s + d) * PPQ), order: 0, d: [0x80 | ch, m, 0] });
    }
    evs.sort((a, b) => a.tick - b.tick || a.order - b.order);
    let last = 0;
    for (const e of evs) {
      data.push(...vlq(e.tick - last), ...e.d);
      last = e.tick;
    }
    data.push(0x00, 0xff, 0x2f, 0x00);
    chunks.push(chunk(data));
  }
  const header = [0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(1), ...u16(chunks.length), ...u16(PPQ)];
  return new Uint8Array([...header, ...chunks.flat()]);
}
