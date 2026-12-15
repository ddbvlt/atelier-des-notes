/**
 * Analyse d'un morceau pour le lecteur MIDI : tonalité, accords, degrés et rôle de chaque note.
 * Logique pure, testée dans harmonie.test.ts.
 *
 * Les méthodes sont volontairement simples et explicables :
 * - tonalité : profils de Krumhansl et Kessler, pondérés par la durée des notes ;
 * - accords : pour chaque temps, on compare les notes qui sonnent à des modèles d'accords
 *   (notes de l'accord comptées en plus, notes étrangères en moins, bonus si la basse est la fondamentale).
 * Elles peuvent se tromper : le lecteur laisse l'élève corriger la tonalité.
 */
import { LETTER_PC, capitalize, mod, noteName, spell, type Note } from './music';
import type { MNote, MTrack, Song } from './smf';

// ——— Tonalité ———

export interface Key {
  tonic: number;
  minor: boolean;
}

const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function correlation(a: number[], b: number[]) {
  const ma = a.reduce((s, x) => s + x, 0) / a.length;
  const mb = b.reduce((s, x) => s + x, 0) / b.length;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < a.length; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return da && db ? num / Math.sqrt(da * db) : 0;
}

/** Poids de chaque classe de hauteur (0 = do … 11 = si), selon la durée des notes. */
export function pcWeights(notes: MNote[]): number[] {
  const w = new Array(12).fill(0);
  for (const n of notes) w[mod(n.midi, 12)] += n.dur;
  return w;
}

/** Les 24 tonalités classées de la plus probable à la moins probable. */
export function rankKeys(notes: MNote[]): (Key & { score: number })[] {
  const w = pcWeights(notes);
  const out: (Key & { score: number })[] = [];
  for (let t = 0; t < 12; t++) {
    const rot = (p: number[]) => p.map((_, i) => p[mod(i - t, 12)]);
    out.push({ tonic: t, minor: false, score: correlation(w, rot(MAJOR_PROFILE)) });
    out.push({ tonic: t, minor: true, score: correlation(w, rot(MINOR_PROFILE)) });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Tonalité indiquée par l'armure du fichier. */
export function keyFromSignature(fifths: number, minor: boolean): Key {
  const majorTonic = mod(fifths * 7, 12);
  return { tonic: minor ? mod(majorTonic - 3, 12) : majorTonic, minor };
}

const MAJOR_FIFTHS: Record<number, number> = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 8: -4, 3: -3, 10: -2, 5: -1 };
const MINOR_FIFTHS: Record<number, number> = { 9: 0, 4: 1, 11: 2, 6: 3, 1: 4, 8: 5, 3: -6, 10: -5, 5: -4, 0: -3, 7: -2, 2: -1 };

/** Nombre de dièses (positif) ou de bémols (négatif) à la clé. */
export function keyFifths(k: Key): number {
  return (k.minor ? MINOR_FIFTHS : MAJOR_FIFTHS)[k.tonic];
}

/** Gamme de la tonalité : majeure, ou mineure naturelle. */
export function scaleOf(k: Key): number[] {
  const steps = k.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  return steps.map((s) => mod(k.tonic + s, 12));
}

function tonicNote(k: Key): Note {
  const f = keyFifths(k);
  return spell(60 + k.tonic, f < 0 ? 'b' : '#');
}

/** Écrit une classe de hauteur dans la tonalité : les notes de la gamme prennent la bonne lettre. */
export function spellInKey(pc: number, k: Key): Note {
  const t = tonicNote(k);
  const steps = k.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const rel = mod(pc - k.tonic, 12);
  let deg = steps.indexOf(rel);
  // En mineur, la sensible (7e degré haussé) et la sixte haussée gardent leur lettre.
  if (deg < 0 && k.minor && (rel === 11 || rel === 9)) deg = rel === 11 ? 6 : 5;
  if (deg >= 0) {
    const letter = mod(t.letter + deg, 7);
    let alt = mod(pc - LETTER_PC[letter], 12);
    if (alt > 6) alt -= 12;
    if (Math.abs(alt) <= 2) return { letter, alt, oct: 4 };
  }
  return spell(60 + pc, keyFifths(k) < 0 ? 'b' : '#');
}

export function keyName(k: Key): string {
  return `${noteName(tonicNote(k))} ${k.minor ? 'mineur' : 'majeur'}`;
}

// ——— Degrés ———

export interface Degree {
  /** « 1 » à « 7 », ou « ♭3 », « ♯4 »… pour une note hors de la gamme. */
  label: string;
  /** Numéro du degré le plus proche (1 à 7). */
  num: number;
  inScale: boolean;
}

const MAJOR_DEGREES = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
const MINOR_DEGREES = ['1', '♭2', '2', '3', '♯3', '4', '♯4', '5', '6', '♯6', '7', '♯7'];

export function degreeOf(pc: number, k: Key): Degree {
  const rel = mod(pc - k.tonic, 12);
  const label = (k.minor ? MINOR_DEGREES : MAJOR_DEGREES)[rel];
  const inScale = scaleOf(k).includes(mod(pc, 12)) || (k.minor && (rel === 11 || rel === 9));
  return { label, num: Number(label.replace(/[♭♯]/g, '')), inScale };
}

// ——— Accords ———

export type ChordKind = 'maj' | 'min' | 'dim' | 'aug' | '7' | 'maj7' | 'm7' | 'm7b5' | 'sus4';

interface Template {
  kind: ChordKind;
  /** Intervalles depuis la fondamentale, dans l'ordre fondamentale, tierce (ou quarte), quinte, septième. */
  iv: number[];
  /** Pénalité de complexité : à score égal, on préfère l'accord le plus simple. */
  cost: number;
}

const TEMPLATES: Template[] = [
  { kind: 'maj', iv: [0, 4, 7], cost: 0 },
  { kind: 'min', iv: [0, 3, 7], cost: 0 },
  { kind: 'dim', iv: [0, 3, 6], cost: 0.08 },
  { kind: 'aug', iv: [0, 4, 8], cost: 0.12 },
  { kind: '7', iv: [0, 4, 7, 10], cost: 0.06 },
  { kind: 'maj7', iv: [0, 4, 7, 11], cost: 0.08 },
  { kind: 'm7', iv: [0, 3, 7, 10], cost: 0.06 },
  { kind: 'm7b5', iv: [0, 3, 6, 10], cost: 0.1 },
  { kind: 'sus4', iv: [0, 5, 7], cost: 0.1 },
];

export interface Chord {
  root: number;
  kind: ChordKind;
  /** Classe de hauteur de la basse, si elle n'est pas la fondamentale (accord renversé). */
  bass?: number;
}

export const chordPcs = (c: Chord) => TEMPLATES.find((t) => t.kind === c.kind)!.iv.map((i) => mod(c.root + i, 12));
export const sameChord = (a: Chord | null, b: Chord | null) => !!a && !!b && a.root === b.root && a.kind === b.kind && a.bass === b.bass;

const FR_SUFFIX: Record<ChordKind, string> = { maj: '', min: ' m', dim: ' dim', aug: ' aug', '7': '7', maj7: ' maj7', m7: ' m7', m7b5: ' m7♭5', sus4: ' sus4' };
const EN_SUFFIX: Record<ChordKind, string> = { maj: '', min: 'm', dim: 'dim', aug: 'aug', '7': '7', maj7: 'maj7', m7: 'm7', m7b5: 'm7♭5', sus4: 'sus4' };
const EN_LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const enName = (n: Note) => EN_LETTERS[n.letter] + (n.alt > 0 ? '♯'.repeat(n.alt) : '♭'.repeat(-n.alt));

/** Nom français (« La m », « Sol7 ») et symbole international (« Am », « G7 »). */
export function chordName(c: Chord, k: Key): { fr: string; en: string } {
  const r = spellInKey(c.root, k);
  const b = c.bass !== undefined ? spellInKey(c.bass, k) : null;
  return {
    fr: capitalize(noteName(r)) + FR_SUFFIX[c.kind] + (b ? ` / ${noteName(b)}` : ''),
    en: enName(r) + EN_SUFFIX[c.kind] + (b ? `/${enName(b)}` : ''),
  };
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const MAJOR_ROOTS: [string, number][] = [['', 0], ['♭', 1], ['', 1], ['♭', 2], ['', 2], ['', 3], ['♯', 3], ['', 4], ['♭', 5], ['', 5], ['♭', 6], ['', 6]];
const MINOR_ROOTS: [string, number][] = [['', 0], ['♭', 1], ['', 1], ['', 2], ['♯', 2], ['', 3], ['♯', 3], ['', 4], ['', 5], ['♯', 5], ['', 6], ['♯', 6]];

/** Chiffre romain : majuscule pour un accord majeur, minuscule pour un accord mineur. */
export function romanOf(c: Chord, k: Key): string {
  const [acc, deg] = (k.minor ? MINOR_ROOTS : MAJOR_ROOTS)[mod(c.root - k.tonic, 12)];
  const lower = ['min', 'dim', 'm7', 'm7b5'].includes(c.kind);
  let s = acc + (lower ? ROMAN[deg].toLowerCase() : ROMAN[deg]);
  if (c.kind === 'dim') s += '°';
  if (c.kind === 'aug') s += '+';
  if (c.kind === '7' || c.kind === 'm7') s += '7';
  if (c.kind === 'maj7') s += 'maj7';
  if (c.kind === 'm7b5') s += 'ø7';
  if (c.kind === 'sus4') s += 'sus4';
  if (c.bass !== undefined) {
    const i = chordPcs(c).indexOf(c.bass);
    const four = chordPcs(c).length === 4;
    s += four ? ['', '⁶₅', '⁴₃', '²'][i] ?? '' : ['', '⁶', '⁶₄'][i] ?? '';
  }
  return s;
}

export type Fonction = 'repos' | 'préparation' | 'tension' | 'ailleurs';

/** Rôle de l'accord dans la tonalité, d'après sa fondamentale. */
export function fonctionOf(c: Chord, k: Key): Fonction {
  const rel = mod(c.root - k.tonic, 12);
  const table = k.minor
    ? { repos: [0, 3], préparation: [5, 2, 8], tension: [7, 10, 11] }
    : { repos: [0, 9, 4], préparation: [5, 2], tension: [7, 11] };
  for (const [f, list] of Object.entries(table)) if (list.includes(rel)) return f as Fonction;
  return 'ailleurs';
}

export type NoteRole = 'fondamentale' | 'tierce' | 'quarte' | 'quinte' | 'septième' | 'étrangère';

/** Rôle d'une note dans un accord. */
export function roleIn(pc: number, c: Chord | null): NoteRole {
  if (!c) return 'étrangère';
  const t = TEMPLATES.find((x) => x.kind === c.kind)!;
  const i = t.iv.findIndex((iv) => mod(c.root + iv, 12) === mod(pc, 12));
  if (i < 0) return 'étrangère';
  if (i === 1 && c.kind === 'sus4') return 'quarte';
  return (['fondamentale', 'tierce', 'quinte', 'septième'] as const)[i];
}

/** Meilleur accord pour un ensemble de notes pondérées. `prev` : accord précédent, gardé si presque aussi bon. */
export function bestChord(w: number[], bassPc: number | null, k: Key, prev: Chord | null): Chord | null {
  const total = w.reduce((s, x) => s + x, 0);
  if (total < 1e-6) return null;
  const scale = scaleOf(k);
  const score = (root: number, t: Template) => {
    let s = 0;
    for (let pc = 0; pc < 12; pc++) {
      const inChord = t.iv.some((iv) => mod(root + iv, 12) === pc);
      s += inChord ? w[pc] : -0.75 * w[pc];
    }
    // Chaque note de l'accord absente coûte un peu (la quinte, souvent omise, moins que les autres).
    t.iv.forEach((iv, i) => {
      if (w[mod(root + iv, 12)] < 0.05 * total) s -= (i === 2 ? 0.1 : 0.35) * total;
    });
    if (bassPc === root) s += 0.2 * total;
    if (t.iv.every((iv) => scale.includes(mod(root + iv, 12)))) s += 0.08 * total;
    return s - t.cost * total;
  };
  let best: { c: Chord; s: number } | null = null;
  for (let root = 0; root < 12; root++)
    for (const t of TEMPLATES) {
      const s = score(root, t);
      if (!best || s > best.s) best = { c: { root, kind: t.kind }, s };
    }
  if (!best || best.s <= 0) return null;
  if (prev) {
    const t = TEMPLATES.find((x) => x.kind === prev.kind)!;
    const sp = score(prev.root, t);
    // On garde l'accord précédent s'il est presque aussi bon, ou si le nouveau ne fait qu'y ajouter
    // une note (souvent une note de passage de la mélodie, pas un vrai changement d'accord).
    const prevPcs = chordPcs(prev);
    const adds = chordPcs(best.c).length > prevPcs.length && prevPcs.every((p) => chordPcs(best!.c).includes(p));
    if (adds || sp >= best.s - 0.1 * total) best = { c: { root: prev.root, kind: prev.kind }, s: sp };
  }
  const c = best.c;
  if (bassPc !== null && bassPc !== c.root && chordPcs(c).includes(bassPc)) c.bass = bassPc;
  return c;
}

// ——— Analyse complète ———

export interface ChordSpan {
  start: number;
  end: number;
  chord: Chord | null;
}

export type Strength = 'fort' | 'moyen' | 'faible' | 'contretemps';

export interface MelodyNote extends MNote {
  /** Index dans la mélodie (ordre chronologique). */
  index: number;
  strength: Strength;
}

export interface Analysis {
  key: Key;
  /** D'où vient la tonalité : l'armure du fichier, la détection, ou le choix de l'élève. */
  keySource: 'fichier' | 'détectée' | 'choisie';
  chords: ChordSpan[];
  /** Numéro de la piste qui porte la mélodie (-1 si aucune). */
  melodyTrack: number;
  melody: MelodyNote[];
}

/** La piste la plus aiguë (hors batterie) porte en général la mélodie. */
export function guessMelodyTrack(tracks: MTrack[]): number {
  let best = -1;
  let bestPitch = -Infinity;
  tracks.forEach((t, i) => {
    if (t.isDrum || t.notes.length < 4) return;
    const mean = t.notes.reduce((s, n) => s + n.midi, 0) / t.notes.length;
    if (mean > bestPitch) {
      bestPitch = mean;
      best = i;
    }
  });
  return best;
}

/** Ligne du dessus : à chaque attaque, la note la plus aiguë seulement. */
export function skyline(notes: MNote[]): MNote[] {
  const sorted = [...notes].sort((a, b) => a.start - b.start || b.midi - a.midi);
  const out: MNote[] = [];
  for (const n of sorted) {
    const last = out[out.length - 1];
    if (last && Math.abs(n.start - last.start) < 0.03) continue;
    out.push(n);
  }
  return out;
}

/** Index du temps qui contient l'instant t. */
export function beatIndexAt(beats: number[], t: number): number {
  let lo = 0;
  let hi = beats.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (beats[mid] <= t + 1e-6) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function strengthAt(song: Pick<Song, 'beats' | 'beatsPerBar'>, t: number): Strength {
  const { beats, beatsPerBar } = song;
  const i = beatIndexAt(beats, t);
  const len = (beats[i + 1] ?? beats[i] + (beats[i] - (beats[i - 1] ?? beats[i] - 0.5))) - beats[i];
  if (Math.abs(t - beats[i]) > Math.max(0.04, 0.12 * len)) return 'contretemps';
  const pos = i % beatsPerBar;
  if (pos === 0) return 'fort';
  if (beatsPerBar === 4 && pos === 2) return 'moyen';
  return 'faible';
}

/** Analyse le morceau. `key` impose la tonalité ; `melodyTrack` impose la piste de mélodie. */
export function analyse(song: Song, opts: { key?: Key; melodyTrack?: number } = {}): Analysis {
  const pitched = song.tracks.filter((t) => !t.isDrum);
  const all = pitched.flatMap((t) => t.notes);
  let key: Key;
  let keySource: Analysis['keySource'];
  if (opts.key) {
    key = opts.key;
    keySource = 'choisie';
  } else if (song.keySig) {
    key = keyFromSignature(song.keySig.fifths, song.keySig.minor);
    keySource = 'fichier';
  } else {
    const [k] = rankKeys(all);
    key = { tonic: k.tonic, minor: k.minor };
    keySource = 'détectée';
  }

  const melodyTrack = opts.melodyTrack ?? guessMelodyTrack(song.tracks);
  const melodySrc = melodyTrack >= 0 ? song.tracks[melodyTrack].notes : [];

  // Un accord par temps, à partir des notes qui sonnent pendant ce temps.
  const chords: ChordSpan[] = [];
  let prev: Chord | null = null;
  const beats = song.beats;
  for (let i = 0; i < beats.length; i++) {
    const a = beats[i];
    const b = beats[i + 1] ?? Math.max(a + 0.5, song.duration);
    if (a >= song.duration - 1e-6) break;
    const w = new Array(12).fill(0);
    let bass: MNote | null = null;
    song.tracks.forEach((t, ti) => {
      if (t.isDrum) return;
      // La mélodie compte moins : elle contient souvent des notes de passage.
      const factor = ti === melodyTrack && pitched.length > 1 ? 0.5 : 1;
      for (const n of t.notes) {
        const ov = Math.min(b, n.start + n.dur) - Math.max(a, n.start);
        if (ov <= 0.01) continue;
        w[mod(n.midi, 12)] += ov * factor * (0.5 + 0.5 * n.vel);
        if (!bass || n.midi < bass.midi) bass = n;
      }
    });
    const bassPc = bass ? mod((bass as MNote).midi, 12) : null;
    const c = bestChord(w, bassPc, key, prev);
    const last = chords[chords.length - 1];
    if (last && (sameChord(last.chord, c) || (!last.chord && !c))) last.end = b;
    else chords.push({ start: a, end: b, chord: c });
    prev = c;
  }

  const melody = skyline(melodySrc).map((n, index) => ({ ...n, index, strength: strengthAt(song, n.start) }));
  return { key, keySource, chords, melodyTrack, melody };
}

export function chordAt(chords: ChordSpan[], t: number): ChordSpan | null {
  let lo = 0;
  let hi = chords.length - 1;
  if (hi < 0 || t < chords[0].start) return null;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (chords[mid].start <= t + 1e-6) lo = mid;
    else hi = mid - 1;
  }
  return t < chords[lo].end ? chords[lo] : null;
}

// ——— Ce que fait une note de mélodie ———

export interface MelodyReading {
  note: MelodyNote;
  name: string;
  degree: Degree;
  role: NoteRole;
  stable: boolean;
  /** Note stable sur laquelle une note instable se résout (la suivante, à un ton au plus). */
  resolvesTo?: MelodyNote;
  /** Nom du type de note instable, quand il est clair. */
  kind?: 'note de passage' | 'broderie' | 'appui';
}

export function readMelodyNote(an: Analysis, i: number): MelodyReading | null {
  const n = an.melody[i];
  if (!n) return null;
  const span = chordAt(an.chords, n.start + 0.01);
  const role = roleIn(n.midi, span?.chord ?? null);
  const stable = role !== 'étrangère';
  const name = noteName(spellInKey(mod(n.midi, 12), an.key));
  const out: MelodyReading = { note: n, name, degree: degreeOf(mod(n.midi, 12), an.key), role, stable };
  if (stable || !span?.chord) return out;
  const next = an.melody[i + 1];
  const prevN = an.melody[i - 1];
  if (next) {
    const nextSpan = chordAt(an.chords, next.start + 0.01);
    if (Math.abs(next.midi - n.midi) <= 2 && roleIn(next.midi, nextSpan?.chord ?? null) !== 'étrangère') out.resolvesTo = next;
  }
  const strong = n.strength === 'fort' || n.strength === 'moyen';
  if (strong) out.kind = 'appui';
  else if (prevN && next && Math.abs(n.midi - prevN.midi) <= 2 && Math.abs(next.midi - n.midi) <= 2) {
    out.kind = Math.sign(n.midi - prevN.midi) === Math.sign(next.midi - n.midi) ? 'note de passage' : 'broderie';
  }
  return out;
}

/** Une phrase en français qui décrit la note de mélodie, selon le mode choisi. */
export function describeMelodyNote(an: Analysis, r: MelodyReading, mode: 'gamme' | 'accord'): string {
  const N = capitalize(r.name);
  if (mode === 'gamme') {
    if (!r.degree.inScale) return `${N} : hors de la gamme de ${keyName(an.key)} (${r.degree.label}).`;
    const home = r.degree.label === '1' ? ', la tonique : la note de repos' : '';
    return `${N} : degré ${r.degree.label} de ${keyName(an.key)}${home}.`;
  }
  const span = chordAt(an.chords, r.note.start + 0.01);
  if (!span?.chord) return `${N}, sans accord dessous.`;
  const c = chordName(span.chord, an.key).fr;
  const temps = r.note.strength === 'contretemps' ? 'à contretemps' : `sur un temps ${r.note.strength}`;
  if (r.stable) return `${N} : ${r.role} de ${c}. Note stable, ${temps}.`;
  let s = `${N} : n’est pas dans ${c}. Note instable, ${temps}`;
  if (r.kind === 'note de passage') s += ' : une note de passage';
  else if (r.kind === 'broderie') s += ' : une broderie';
  else if (r.kind === 'appui') s += ' : elle crée une tension';
  s += r.resolvesTo ? `, qui se résout sur ${noteName(spellInKey(mod(r.resolvesTo.midi, 12), an.key))}.` : '.';
  return s;
}

// ——— Résumé ———

export interface Summary {
  /** Accords classés par durée totale (part de 0 à 1). */
  chords: { roman: string; name: string; share: number }[];
  /** Enchaînements les plus fréquents. */
  moves: { from: string; to: string; count: number }[];
  /** Part des notes de mélodie stables, et part des notes sur les temps forts qui sont stables. */
  stable: number;
  stableStrong: number;
}

export function summarize(an: Analysis): Summary {
  const dur = new Map<string, { name: string; d: number }>();
  let total = 0;
  for (const s of an.chords) {
    if (!s.chord) continue;
    const base = { root: s.chord.root, kind: s.chord.kind };
    const roman = romanOf(base, an.key);
    const e = dur.get(roman) ?? { name: chordName(base, an.key).fr, d: 0 };
    e.d += s.end - s.start;
    total += s.end - s.start;
    dur.set(roman, e);
  }
  const chords = [...dur.entries()].map(([roman, e]) => ({ roman, name: e.name, share: total ? e.d / total : 0 })).sort((a, b) => b.share - a.share);
  const seq = an.chords.filter((s) => s.chord).map((s) => romanOf({ root: s.chord!.root, kind: s.chord!.kind }, an.key));
  const counts = new Map<string, number>();
  for (let i = 1; i < seq.length; i++) if (seq[i] !== seq[i - 1]) counts.set(`${seq[i - 1]}→${seq[i]}`, (counts.get(`${seq[i - 1]}→${seq[i]}`) ?? 0) + 1);
  const moves = [...counts.entries()].map(([k, count]) => ({ from: k.split('→')[0], to: k.split('→')[1], count })).sort((a, b) => b.count - a.count);
  const readings = an.melody.map((_, i) => readMelodyNote(an, i)!);
  const strong = readings.filter((r) => r.note.strength === 'fort' || r.note.strength === 'moyen');
  const ratio = (list: MelodyReading[]) => (list.length ? list.filter((r) => r.stable).length / list.length : 0);
  return { chords, moves, stable: ratio(readings), stableStrong: ratio(strong) };
}
