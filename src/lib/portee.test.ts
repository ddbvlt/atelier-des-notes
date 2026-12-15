import { describe, expect, it } from 'vitest';
import { parseNote } from './music';
import { cheminDepuis, expliquer, lignesEtInterlignes, ouEstElle, surLigneSupplementaire } from './portee';

describe('lecture de la portée', () => {
  it('donne les lignes et les interlignes de chaque clé', () => {
    expect(lignesEtInterlignes('sol')).toEqual({ lignes: ['mi', 'sol', 'si', 'ré', 'fa'], interlignes: ['fa', 'la', 'do', 'mi'] });
    expect(lignesEtInterlignes('fa')).toEqual({ lignes: ['sol', 'si', 'ré', 'fa', 'la'], interlignes: ['la', 'do', 'mi', 'sol'] });
  });
  it('situe une note', () => {
    expect(ouEstElle('sol', parseNote('G4'))).toBe('sur la deuxième ligne');
    expect(ouEstElle('sol', parseNote('C5'))).toBe('dans le troisième interligne');
    expect(ouEstElle('fa', parseNote('F3'))).toBe('sur la quatrième ligne');
    expect(ouEstElle('sol', parseNote('C4'))).toBe('sous la portée, sur une ligne supplémentaire');
    expect(ouEstElle('sol', parseNote('D4'))).toBe('sous la portée');
    expect(ouEstElle('fa', parseNote('C4'))).toBe('au-dessus de la portée, sur une ligne supplémentaire');
  });
  it('repère les lignes supplémentaires', () => {
    expect(surLigneSupplementaire('sol', parseNote('A5'))).toBe(true);
    expect(surLigneSupplementaire('sol', parseNote('G5'))).toBe(false);
    expect(surLigneSupplementaire('fa', parseNote('E2'))).toBe(true);
  });
  it('compte dans les deux sens', () => {
    expect(cheminDepuis(parseNote('G4'), parseNote('C4'))).toEqual(['sol', 'fa', 'mi', 'ré', 'do']);
    expect(cheminDepuis(parseNote('B3'), parseNote('D4'))).toEqual(['si', 'do', 'ré']);
  });
  it('explique depuis la ligne la plus proche hors de la portée', () => {
    expect(expliquer('sol', parseNote('C4'))).toBe(
      'En clé de sol, la ligne du bas est un mi. En descendant depuis la ligne du bas : mi, ré, do. Elle est écrite sur une ligne supplémentaire.',
    );
    expect(expliquer('fa', parseNote('D3'))).toBe(
      'En clé de fa, les lignes portent, de bas en haut, sol, si, ré, fa, la. Cette note est sur la troisième ligne : c’est un ré.',
    );
  });
});
