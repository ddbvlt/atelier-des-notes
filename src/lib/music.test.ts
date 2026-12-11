import { describe, expect, it } from 'vitest';
import {
  above, deuxComptes, formatNote, intervalName, midiOf, noteLabel, noteName, parseNote, pcOf, semisInTones, spell, triad,
} from './music';
import { polygonOrder, polygonSides, readScene, sceneFromSpec } from './scene';

const n = parseNote;

describe('notes', () => {
  it('calcule les hauteurs MIDI', () => {
    expect(midiOf(n('C4'))).toBe(60);
    expect(midiOf(n('Eb4'))).toBe(63);
    expect(midiOf(n('F#4'))).toBe(66);
    expect(midiOf(n('Bbb4'))).toBe(69);
    expect(midiOf(n('Fx4'))).toBe(67);
    expect(midiOf(n('Cb4'))).toBe(59);
    expect(midiOf(n('B#3'))).toBe(60);
  });
  it('écrit les noms français', () => {
    expect(noteName(n('Eb4'))).toBe('mi♭');
    expect(noteName(n('D#4'))).toBe('ré♯');
    expect(noteName(n('Bbb4'))).toBe('si♭♭');
    expect(noteName(n('Fx4'))).toBe('fa×');
    expect(noteLabel(n('G5'))).toBe('sol5');
  });
  it('relit ce qu’il écrit', () => {
    for (const s of ['C4', 'Eb4', 'F#4', 'Bbb4', 'Fx4']) expect(formatNote(n(s))).toBe(s);
  });
  it('refuse une note illisible', () => {
    expect(() => n('H4')).toThrow();
  });
  it('épelle les touches noires', () => {
    expect(noteLabel(spell(61, '#'))).toBe('do♯4');
    expect(noteLabel(spell(61, 'b'))).toBe('ré♭4');
    expect(noteLabel(spell(70, 'b'))).toBe('si♭4');
    expect(noteLabel(spell(64, 'b'))).toBe('mi4');
    expect(pcOf(spell(83))).toBe(11);
  });
  it('trouve la note au-dessus, bien écrite', () => {
    expect(noteLabel(above(n('C4'), 2, 3))).toBe('mi♭4');
    expect(noteLabel(above(n('C4'), 1, 3))).toBe('ré♯4');
    expect(noteLabel(above(n('B4'), 2, 4))).toBe('ré♯5');
    expect(() => above(n('C4'), 1, 8)).toThrow();
  });
});

describe('intervalles', () => {
  const name = (a: string, b: string) => intervalName(n(a), n(b)).name;
  it('distingue le numéro et la qualité', () => {
    expect(name('C4', 'D#4')).toBe('seconde augmentée');
    expect(name('C4', 'Eb4')).toBe('tierce mineure');
    expect(name('F4', 'G#4')).toBe('seconde augmentée');
    expect(name('C4', 'G4')).toBe('quinte juste');
    expect(name('C4', 'E4')).toBe('tierce majeure');
    expect(name('D4', 'F4')).toBe('tierce mineure');
    expect(name('F4', 'Ab4')).toBe('tierce mineure');
    expect(name('F4', 'B4')).toBe('quarte augmentée');
    expect(name('B4', 'F5')).toBe('quinte diminuée');
    expect(name('C4', 'C5')).toBe('octave juste');
    expect(name('C4', 'C4')).toBe('unisson juste');
    expect(name('C4', 'C#4')).toBe('unisson augmenté');
    expect(name('E4', 'F4')).toBe('seconde mineure');
    expect(name('C4', 'E5')).toBe('dixième majeure');
  });
  it('accepte les notes dans les deux sens', () => {
    expect(name('E4', 'C4')).toBe('tierce majeure');
    expect(intervalName(n('E4'), n('C4')).semis).toBe(4);
  });
  it('traduit les demi-tons en tons', () => {
    expect(semisInTones(1)).toBe('un demi-ton');
    expect(semisInTones(2)).toBe('un ton');
    expect(semisInTones(3)).toBe('un ton et demi');
    expect(semisInTones(4)).toBe('deux tons');
  });
});

describe('triades', () => {
  const t = (root: string, q: Parameters<typeof triad>[1], inv = 0) =>
    triad(n(root), q, inv).map((x) => noteName(x.note)).join(' – ');
  it('empile les tierces', () => {
    expect(t('C4', 'majeur')).toBe('do – mi – sol');
    expect(t('C4', 'mineur')).toBe('do – mi♭ – sol');
    expect(t('C4', 'diminué')).toBe('do – mi♭ – sol♭');
    expect(t('C4', 'augmenté')).toBe('do – mi – sol♯');
    expect(t('Ab4', 'diminué')).toBe('la♭ – do♭ – mi♭♭');
    expect(t('B4', 'diminué')).toBe('si – ré – fa');
  });
  it('renverse', () => {
    expect(t('C4', 'majeur', 1)).toBe('mi – sol – do');
    expect(t('C4', 'majeur', 2)).toBe('sol – do – mi');
    expect(triad(n('C4'), 'majeur', 1)[2].note.oct).toBe(5);
  });
});

describe('scène', () => {
  it('lit un intervalle', () => {
    const s = sceneFromSpec('a', [['C4', 0, 0, 1], ['E4', 1, 1, 1]]);
    expect(readScene(s)).toEqual({ title: 'do → mi : 4 demi-tons', sub: 'Tierce majeure · deux tons' });
  });
  it('se contente des demi-tons en mode « distance »', () => {
    const s = sceneFromSpec('a', [['E4', 0, 0, 1], ['F4', 1, 1, 1]]);
    expect(readScene(s, 'distance')).toEqual({ title: 'mi → fa : 1 demi-ton', sub: 'Un demi-ton' });
  });
  it('lit une triade renversée', () => {
    const s = sceneFromSpec('b', [['E4', 1, 0, 1], ['G4', 2, 0, 1], ['C5', 0, 0, 1]]);
    expect(readScene(s)).toEqual({ title: 'Do majeur : 4 + 3', sub: 'mi – sol – do · 1er renversement' });
  });
  it('ordonne le polygone depuis la fondamentale', () => {
    const s = sceneFromSpec('c', [['E4', 1, 0, 1], ['G4', 2, 0, 1], ['C5', 0, 0, 1]]);
    const order = polygonOrder(s);
    expect(order).toEqual([0, 4, 7]);
    expect(polygonSides(order)).toEqual([4, 3, 5]);
    const dim = sceneFromSpec('d', [['C4', 0, 0, 1], ['Eb4', 1, 0, 1], ['Gb4', 2, 0, 1]]);
    expect(polygonSides(polygonOrder(dim))).toEqual([3, 3, 6]);
  });
});

describe('deuxComptes', () => {
  it('do → ré♯ : deux noms, trois demi-tons', () => {
    const c = deuxComptes(parseNote('C4'), parseNote('D#4'));
    expect(c.noms).toEqual([{ nom: 'do', col: 0 }, { nom: 'ré♯', col: 3 }]);
    expect(c.semis).toBe(3);
    expect(c.info.name).toBe('seconde augmentée');
  });
  it('do → mi♭ : trois noms, trois demi-tons', () => {
    const c = deuxComptes(parseNote('C4'), parseNote('Eb4'));
    expect(c.noms.map((n) => n.nom)).toEqual(['do', 'ré', 'mi♭']);
    expect(c.noms.map((n) => n.col)).toEqual([0, 2, 3]);
    expect(c.info.name).toBe('tierce mineure');
  });
  it('si → ré : passe l’octave', () => {
    const c = deuxComptes(parseNote('B3'), parseNote('D4'));
    expect(c.noms.map((n) => n.nom)).toEqual(['si', 'do', 'ré']);
    expect(c.noms.map((n) => n.col)).toEqual([0, 1, 3]);
  });
});
