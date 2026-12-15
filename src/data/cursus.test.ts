import { describe, expect, it } from 'vitest';
import { allLessons, placeOf, plan } from './cursus';

describe('plan du cursus', () => {
  it('a des titres de leçon uniques', () => {
    const titles = allLessons.map((l) => l.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
  it('contient chaque leçon publiée, une seule fois', () => {
    // Les fichiers ne sont pas chargés : on ne lit que leurs noms.
    const slugs = Object.keys(import.meta.glob('../content/lessons/*.mdx')).map((p) => p.split('/').pop()!.replace('.mdx', ''));
    expect(slugs.length).toBeGreaterThan(0);
    for (const s of slugs) expect(placeOf(s).slug).toBe(s);
    expect(allLessons.filter((l) => l.slug).length).toBe(slugs.length);
  });
  it('numérote les leçons de 1 à n, partie après partie', () => {
    expect(allLessons[0].number).toBe(1);
    expect(allLessons.at(-1)!.number).toBe(plan.reduce((n, p) => n + p.lessons.length, 0));
  });
});
