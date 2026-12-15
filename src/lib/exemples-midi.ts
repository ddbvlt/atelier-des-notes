/**
 * Morceaux d'exemple du lecteur MIDI, écrits pour le site (ou du domaine public).
 * Ils passent par writeMidi puis parseMidi, comme un fichier ouvert par l'élève.
 * Notes : [hauteur MIDI, début en temps, durée en temps].
 */
import { parseMidi, writeMidi, type Song, type WriteTrack } from './smf';

type N = [number, number, number];

/** Accords plaqués en blanches, et basse en noires sur la fondamentale. */
function accompany(chords: { at: number; len: number; notes: number[] }[]): WriteTrack[] {
  const piano: N[] = [];
  const bass: N[] = [];
  for (const c of chords) {
    for (let t = 0; t < c.len; t += 2) for (const m of c.notes) piano.push([m, c.at + t, Math.min(2, c.len - t)]);
    for (let t = 0; t < c.len; t++) bass.push([c.notes[0] - 12, c.at + t, 0.9]);
  }
  return [
    { name: 'Accords', channel: 1, notes: piano.map(([m, s, d]) => [m, s, d, 0.5]) },
    { name: 'Basse', channel: 2, program: 32, notes: bass.map(([m, s, d]) => [m, s, d, 0.6]) },
  ];
}

const C = [48, 52, 55];
const G = [43, 47, 50];
const Am = [45, 48, 52];
const F = [41, 45, 48];
const bars = (list: number[][], len = 4) => list.map((notes, i) => ({ at: i * len, len, notes }));

function popLoop(): Uint8Array {
  const melody: N[] = [
    [76, 0, 1], [74, 1, 0.5], [72, 1.5, 0.5], [76, 2, 2],
    [74, 4, 1], [71, 5, 1], [74, 6, 2],
    [72, 8, 1], [76, 9, 1], [81, 10, 1], [79, 11, 1],
    [77, 12, 1], [76, 13, 1], [74, 14, 2],
    [76, 16, 1], [77, 17, 0.5], [76, 17.5, 0.5], [72, 18, 2],
    [71, 20, 1], [72, 21, 0.5], [74, 21.5, 0.5], [74, 22, 2],
    [72, 24, 1], [71, 25, 1], [69, 26, 2],
    [69, 28, 1], [71, 29, 1], [74, 30, 2],
    [72, 32, 4],
  ];
  return writeMidi({
    title: 'Boucle pop en do',
    bpm: 96,
    tracks: [{ name: 'Mélodie', notes: melody }, ...accompany(bars([C, G, Am, F, C, G, Am, F, C]))],
  });
}

function auClairDeLaLune(): Uint8Array {
  const phrase = (at: number): N[] => [
    [72, at, 1], [72, at + 1, 1], [72, at + 2, 1], [74, at + 3, 1],
    [76, at + 4, 2], [74, at + 6, 2],
    [72, at + 8, 1], [76, at + 9, 1], [74, at + 10, 1], [74, at + 11, 1],
    [72, at + 12, 4],
  ];
  const harmony = [
    { at: 0, len: 4, notes: C }, { at: 4, len: 2, notes: C }, { at: 6, len: 2, notes: G },
    { at: 8, len: 2, notes: C }, { at: 10, len: 2, notes: G }, { at: 12, len: 4, notes: C },
  ];
  return writeMidi({
    title: 'Au clair de la lune (traditionnel)',
    bpm: 100,
    keySig: { fifths: 0, minor: false },
    tracks: [
      { name: 'Mélodie', notes: [...phrase(0), ...phrase(16)] },
      ...accompany([...harmony, ...harmony.map((h) => ({ ...h, at: h.at + 16 }))]),
    ],
  });
}

function bluesEnDo(): Uint8Array {
  const C7 = [48, 52, 55, 58];
  const F7 = [41, 45, 48, 51];
  const G7 = [43, 47, 50, 53];
  const riff = (at: number, root: number): N[] => [
    [root + 12, at, 0.5], [root + 15, at + 0.5, 0.5], [root + 16, at + 1, 1], [root + 19, at + 2, 1.5],
    [root + 16, at + 4, 0.5], [root + 15, at + 4.5, 0.5], [root + 12, at + 5, 2],
  ];
  const melody: N[] = [...riff(0, 60), ...riff(8, 65).map(([m, s, d]): N => [m - 12, s, d]), ...riff(16, 60), [67, 24, 2], [65, 26, 2], [64, 28, 1], [63, 29, 1], [60, 30, 2], [62, 32, 2], [67, 34, 2], [72, 36, 4], [67, 44, 4]];
  return writeMidi({
    title: 'Blues en do',
    bpm: 110,
    tracks: [{ name: 'Mélodie', notes: melody }, ...accompany(bars([C7, F7, C7, C7, F7, F7, C7, C7, G7, F7, C7, G7]))],
  });
}

function boucleMineure(): Uint8Array {
  const melody: N[] = [
    [69, 0, 1.5], [72, 1.5, 0.5], [71, 2, 1], [69, 3, 1],
    [69, 4, 1], [72, 5, 1], [76, 6, 2],
    [79, 8, 1.5], [76, 9.5, 0.5], [74, 10, 1], [72, 11, 1],
    [71, 12, 1], [74, 13, 1], [71, 14, 2],
    [69, 16, 4],
  ];
  return writeMidi({
    title: 'Boucle en la mineur',
    bpm: 84,
    keySig: { fifths: 0, minor: true },
    tracks: [{ name: 'Mélodie', notes: melody }, ...accompany(bars([Am, F, C, G, Am]))],
  });
}

export const EXEMPLES: { id: string; title: string; what: string; build: () => Uint8Array }[] = [
  { id: 'pop', title: 'Boucle pop en do', what: 'Quatre accords qui tournent : I, V, vi, IV.', build: popLoop },
  { id: 'lune', title: 'Au clair de la lune', what: 'Une chanson traditionnelle sur deux accords.', build: auClairDeLaLune },
  { id: 'mineur', title: 'Boucle en la mineur', what: 'La même famille d’accords, avec le la comme maison.', build: boucleMineure },
  { id: 'blues', title: 'Blues en do', what: 'Douze mesures, des accords de septième et des notes bleues.', build: bluesEnDo },
];

export function loadExemple(id: string): Song {
  const ex = EXEMPLES.find((e) => e.id === id) ?? EXEMPLES[0];
  return parseMidi(ex.build(), ex.title);
}
