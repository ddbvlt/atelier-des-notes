import { describe, expect, it } from 'vitest';
import { parseNote } from './music';
import { labelFrancais, ouSurLeClavier, verdict } from './clavier';

describe('se repérer sur le clavier', () => {
  it('situe une note par rapport aux touches noires', () => {
    expect(ouSurLeClavier(parseNote('C4'))).toBe('Do est juste à gauche du groupe de deux touches noires.');
    expect(ouSurLeClavier(parseNote('D5'))).toBe('Ré est entre les deux touches noires du groupe de deux.');
    expect(ouSurLeClavier(parseNote('F3'))).toBe('Fa est juste à gauche du groupe de trois touches noires.');
    expect(ouSurLeClavier(parseNote('Ab4'))).toBe('La♭ est la deuxième touche noire du groupe de trois.');
    expect(ouSurLeClavier(parseNote('B4'))).toBe('Si est juste à droite du groupe de trois touches noires.');
  });
  it('donne la numérotation française', () => {
    expect(labelFrancais(parseNote('C4'))).toBe('do3');
    expect(labelFrancais(parseNote('A4'))).toBe('la3');
    expect(labelFrancais(parseNote('Bb5'))).toBe('si♭4');
  });
  it('explique une réponse', () => {
    expect(verdict(parseNote('D5'), 74)).toMatchObject({ juste: true, message: 'Oui, c’est ré5.' });
    expect(verdict(parseNote('D5'), 62)).toMatchObject({ juste: false, memeNom: true, message: 'C’est bien un ré, mais celui-ci est ré4. Ré5 est une octave plus haut, plus à droite.' });
    expect(verdict(parseNote('Eb4'), 75).message).toBe('C’est bien un mi♭, mais celui-ci est mi♭5. Mi♭4 est une octave plus bas, plus à gauche.');
    expect(verdict(parseNote('D5'), 76).message).toBe('Tu as joué mi5. Ré est entre les deux touches noires du groupe de deux.');
    expect(verdict(parseNote('C5'), 71).message).toBe('Tu as joué si4. Do est juste à gauche du groupe de deux touches noires. Do5 se trouve dans l’octave qui commence à do5.');
  });
});
