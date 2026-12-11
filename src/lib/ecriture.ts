/**
 * Petits raccourcis pour écrire les notes des leçons sans tout détailler.
 * Chaque note est écrite [note, rôle, début en temps, durée en temps].
 * Rôles : 0 = corail, 1 = violet, 2 = vert, 3 = gris neutre.
 */
import type { NoteSpec } from './scene';

/** Deux notes l'une après l'autre : la première en corail, la seconde en violet. */
export function deuxNotes(a: string, b: string): NoteSpec[] {
  return [
    [a, 0, 0, 1],
    [b, 1, 1, 1],
  ];
}

/** Deux notes l'une après l'autre, puis ensemble. */
export function puisEnsemble(a: string, b: string): NoteSpec[] {
  return [...deuxNotes(a, b), [a, 0, 2, 2], [b, 1, 2, 2]];
}

/**
 * Une triade jouée en arpège puis plaquée.
 * Donne les notes du grave à l'aigu et, si l'accord est renversé, les rôles dans le même ordre
 * (par défaut : fondamentale, tierce, quinte).
 */
export function arpegePuisAccord(notes: [string, string, string], roles: [number, number, number] = [0, 1, 2]): NoteSpec[] {
  return [
    ...notes.map((n, i) => [n, roles[i], i, 1] as NoteSpec),
    ...notes.map((n, i) => [n, roles[i], 3, 2] as NoteSpec),
  ];
}
