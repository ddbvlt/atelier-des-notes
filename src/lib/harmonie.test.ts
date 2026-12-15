import { describe, expect, it } from 'vitest';
import { parseMidi, writeMidi } from './smf';
import {
  analyse,
  bestChord,
  chordName,
  degreeOf,
  describeMelodyNote,
  keyFromSignature,
  keyName,
  rankKeys,
  readMelodyNote,
  roleIn,
  romanOf,
  spellInKey,
  summarize,
} from './harmonie';
import { noteName } from './music';
import { loadExemple } from './exemples-midi';

const C = { tonic: 0, minor: false };
const Am = { tonic: 9, minor: true };

/** Boucle do–sol–la m–fa, une mesure chacun, avec une mélodie. */
function popLoop() {
  const chords = [
    [48, 52, 55],
    [43, 47, 50],
    [45, 48, 52],
    [41, 45, 48],
  ];
  const harmony = chords.flatMap((c, i) => c.map((m) => [m + 12, i * 4, 4] as [number, number, number]));
  // mi (tierce de do), ré–si (quinte, tierce de sol), do (tierce de la m), fa passage…
  const melody: [number, number, number][] = [
    [76, 0, 2], [74, 2, 1], [72, 3, 1],
    [74, 4, 2], [71, 6, 2],
    [72, 8, 2], [76, 10, 2],
    [77, 12, 2], [76, 14, 1], [74, 15, 1],
  ];
  return parseMidi(writeMidi({ title: 'Boucle', bpm: 120, tracks: [{ name: 'Mélodie', notes: melody }, { name: 'Accords', notes: harmony }] }));
}

describe('fichiers MIDI', () => {
  it('relit ce qu’il écrit : notes, tempo, mesure, armure', () => {
    const bytes = writeMidi({ title: 'Test', bpm: 90, timeSig: [3, 4], keySig: { fifths: -1, minor: false }, tracks: [{ name: 'Piano', notes: [[60, 0, 1], [64, 1, 2]] }] });
    const s = parseMidi(bytes);
    expect(s.title).toBe('Test');
    expect(s.bpm).toBe(90);
    expect(s.timeSig).toEqual([3, 4]);
    expect(s.keySig).toEqual({ fifths: -1, minor: false });
    expect(s.tracks).toHaveLength(1);
    expect(s.tracks[0].notes.map((n) => n.midi)).toEqual([60, 64]);
    expect(s.tracks[0].notes[1].start).toBeCloseTo(60 / 90);
    expect(s.tracks[0].notes[1].dur).toBeCloseTo(120 / 90);
    expect(s.beats.slice(0, 3).map((b) => +b.toFixed(3))).toEqual([0, 0.667, 1.333]);
  });
  it('compte un temps par noire pointée en 6/8', () => {
    const s = parseMidi(writeMidi({ title: 'x', bpm: 120, timeSig: [6, 8], tracks: [{ name: 'a', notes: [[60, 0, 6]] }] }));
    expect(s.beatsPerBar).toBe(2);
    expect(s.beats[1]).toBeCloseTo(0.75);
  });
  it('refuse un fichier qui n’est pas du MIDI', () => {
    expect(() => parseMidi(new TextEncoder().encode('bonjour, ceci est un texte'))).toThrow(/pas un fichier MIDI/);
  });
});

describe('tonalité et degrés', () => {
  it('reconnaît do majeur sur une gamme de do', () => {
    const notes = [60, 62, 64, 65, 67, 69, 71, 72, 67, 64, 60].map((midi, i) => ({ midi, start: i, dur: midi % 12 === 0 || midi % 12 === 7 ? 2 : 1, vel: 0.7 }));
    expect(rankKeys(notes)[0]).toMatchObject({ tonic: 0, minor: false });
  });
  it('lit l’armure du fichier', () => {
    expect(keyFromSignature(-1, false)).toEqual({ tonic: 5, minor: false });
    expect(keyFromSignature(0, true)).toEqual({ tonic: 9, minor: true });
    expect(keyName(keyFromSignature(-3, true))).toBe('do mineur');
    expect(keyName({ tonic: 6, minor: false })).toBe('fa♯ majeur');
  });
  it('écrit les notes avec la bonne lettre dans la tonalité', () => {
    expect(noteName(spellInKey(10, { tonic: 5, minor: false }))).toBe('si♭');
    expect(noteName(spellInKey(6, { tonic: 2, minor: false }))).toBe('fa♯');
    expect(noteName(spellInKey(8, Am))).toBe('sol♯'); // la sensible de la mineur
  });
  it('donne les degrés, avec les notes hors de la gamme', () => {
    expect(degreeOf(4, C)).toEqual({ label: '3', num: 3, inScale: true });
    expect(degreeOf(10, C)).toEqual({ label: '♭7', num: 7, inScale: false });
    expect(degreeOf(0, Am).label).toBe('3');
  });
});

describe('accords', () => {
  const w = (pcs: number[]) => {
    const a = new Array(12).fill(0);
    pcs.forEach((p) => (a[p] += 1));
    return a;
  };
  it('reconnaît triades et septièmes', () => {
    expect(bestChord(w([0, 4, 7]), 0, C, null)).toEqual({ root: 0, kind: 'maj' });
    expect(bestChord(w([9, 0, 4]), 9, C, null)).toEqual({ root: 9, kind: 'min' });
    expect(bestChord(w([7, 11, 2, 5]), 7, C, null)).toEqual({ root: 7, kind: '7' });
  });
  it('note le renversement quand la basse n’est pas la fondamentale', () => {
    const c = bestChord(w([4, 0, 7]), 4, C, null)!;
    expect(c).toEqual({ root: 0, kind: 'maj', bass: 4 });
    expect(romanOf(c, C)).toBe('I⁶');
    expect(chordName(c, C)).toEqual({ fr: 'Do / mi', en: 'C/E' });
  });
  it('écrit les chiffres romains selon la tonalité', () => {
    expect(romanOf({ root: 9, kind: 'min' }, C)).toBe('vi');
    expect(romanOf({ root: 10, kind: 'maj' }, C)).toBe('♭VII');
    expect(romanOf({ root: 11, kind: 'dim' }, C)).toBe('vii°');
    expect(romanOf({ root: 4, kind: '7' }, Am)).toBe('V7');
    expect(chordName({ root: 9, kind: 'min' }, C)).toEqual({ fr: 'La m', en: 'Am' });
  });
  it('donne le rôle d’une note dans l’accord', () => {
    expect(roleIn(4, { root: 0, kind: 'maj' })).toBe('tierce');
    expect(roleIn(5, { root: 7, kind: '7' })).toBe('septième');
    expect(roleIn(2, { root: 0, kind: 'maj' })).toBe('étrangère');
  });
});

describe('analyse d’un morceau', () => {
  const song = popLoop();
  const an = analyse(song);
  it('trouve la tonalité, la mélodie et la grille I–V–vi–IV', () => {
    expect(an.key).toEqual(C);
    expect(an.keySource).toBe('détectée');
    expect(song.tracks[an.melodyTrack].name).toBe('Mélodie');
    expect(an.chords.map((s) => romanOf(s.chord!, an.key))).toEqual(['I', 'V', 'vi', 'IV']);
  });
  it('décrit chaque note de la mélodie', () => {
    const first = readMelodyNote(an, 0)!;
    expect(first.role).toBe('tierce');
    expect(describeMelodyNote(an, first, 'accord')).toBe('Mi : tierce de Do. Note stable, sur un temps fort.');
    expect(describeMelodyNote(an, first, 'gamme')).toBe('Mi : degré 3 de do majeur.');
    // ré sur do, au 3e temps, se résout sur do.
    const re = readMelodyNote(an, 1)!;
    expect(re.stable).toBe(false);
    expect(re.resolvesTo?.midi).toBe(72);
    expect(describeMelodyNote(an, re, 'accord')).toBe('Ré : n’est pas dans Do. Note instable, sur un temps moyen : elle crée une tension, qui se résout sur do.');
  });
  it('résume les accords et les enchaînements', () => {
    const s = summarize(an);
    expect(s.chords.map((c) => c.roman).sort()).toEqual(['I', 'IV', 'V', 'vi']);
    expect(s.moves[0].count).toBe(1);
    expect(s.stable).toBeGreaterThan(0.5);
  });
});

describe('exemples du lecteur', () => {
  const romans = (id: string) => {
    const an = analyse(loadExemple(id));
    return { key: keyName(an.key), src: an.keySource, chords: an.chords.map((s) => (s.chord ? romanOf(s.chord, an.key) : '—')).join(' ') };
  };
  it('analyse chaque exemple comme prévu', () => {
    expect(romans('pop')).toEqual({ key: 'do majeur', src: 'détectée', chords: 'I V vi IV I V vi IV I' });
    expect(romans('lune')).toEqual({ key: 'do majeur', src: 'fichier', chords: 'I V I V I V I V I' });
    expect(romans('mineur')).toEqual({ key: 'la mineur', src: 'fichier', chords: 'i VI III VII i' });
    expect(romans('blues').chords).toBe('I7 IV7 I7 IV7 I7 V7 IV7 I7 V7');
  });
});
