import { describe, expect, it } from 'vitest';
import { sceneToMidi } from './midi';
import { keyboardRange } from './Keyboard';
import { sceneFromSpec } from '../lib/scene';

describe('export MIDI', () => {
  it('écrit un fichier de type 0 à 480 ticks par noire', () => {
    const bytes = sceneFromSpec('t', [['C4', 0, 0, 1], ['E4', 1, 1, 1]]);
    const b = sceneToMidi(bytes);
    expect(String.fromCharCode(...b.slice(0, 4))).toBe('MThd');
    expect([b[8], b[9]]).toEqual([0, 0]); // type 0
    expect([b[10], b[11]]).toEqual([0, 1]); // une piste
    expect((b[12] << 8) | b[13]).toBe(480);
    expect(String.fromCharCode(...b.slice(14, 18))).toBe('MTrk');
    const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    expect(hex).toContain('ff510307a120'); // tempo 120
    expect(hex).toContain('903c58'); // do4 enfoncé
    expect(hex.endsWith('ff2f00')).toBe(true);
  });
});

describe('keyboardRange', () => {
  it('garde do4–si5 par défaut', () => expect(keyboardRange([60, 64, 67])).toEqual([60, 83]));
  it('descend pour la clé de fa', () => expect(keyboardRange([43, 53, 57])).toEqual([36, 59]));
  it('couvre la grande portée', () => expect(keyboardRange([43, 77])).toEqual([36, 83]));
});
