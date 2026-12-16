import { describe, expect, it } from 'vitest';
import { allure, isStrong, jugerTape, rowDuration, rowStarts, secondes, secondsPerBeat, tempoDesTapes, tempsLePlusProche } from './rythme';

describe('pulsation et tempo', () => {
  it('relie le tempo à la durée d’un temps', () => {
    expect(secondsPerBeat(60)).toBe(1);
    expect(secondsPerBeat(120)).toBe(0.5);
    expect(rowDuration({ bpm: 90, beats: 6 })).toBeCloseTo(4);
    expect(rowStarts([{ bpm: 60, beats: 4 }, { bpm: 120, beats: 8 }])).toEqual([0, 4.9]);
    expect(secondes(0.5)).toBe('0,5 s');
    expect(secondes(60 / 90)).toBe('0,67 s');
  });
  it('place les temps forts', () => {
    expect([0, 1, 2, 3, 4].map((i) => isStrong(i, 2))).toEqual([true, false, true, false, true]);
    expect(isStrong(3, 3)).toBe(true);
    expect(isStrong(0, 0)).toBe(false);
  });
  it('lit l’allure', () => {
    expect(allure(60)).toBe('lent');
    expect(allure(100)).toBe('modéré');
    expect(allure(140)).toBe('rapide');
  });
  it('trouve le tempo des tapes', () => {
    expect(tempoDesTapes([0, 0.5])).toBeNull();
    const r = tempoDesTapes([0, 0.5, 1.0, 1.52, 2.0, 2.49])!;
    expect(r.bpm).toBe(120);
    expect(r.ecart).toBeLessThan(0.05);
    expect(tempoDesTapes([0, 1, 2, 3])!.bpm).toBe(60);
  });
  it('juge une tape par rapport au temps le plus proche', () => {
    expect(tempsLePlusProche(1.04, 120)).toEqual({ index: 2, ecart: expect.closeTo(0.04) });
    expect(tempsLePlusProche(0.7, 60).index).toBe(1);
    expect(jugerTape(0.04)).toEqual({ ok: true, texte: 'avec la pulsation' });
    expect(jugerTape(-0.18)).toEqual({ ok: false, texte: 'en avance de 0,18 s' });
    expect(jugerTape(0.25).texte).toBe('en retard de 0,25 s');
  });
});
