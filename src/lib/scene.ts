/**
 * La « scène » : les notes que les quatre vues montrent en même temps.
 * Logique pure (testée) : construction à partir des données des leçons et lecture du contenu.
 */
import {
  type Note,
  capitalize,
  intervalName,
  midiOf,
  mod,
  noteName,
  parseNote,
  pcOf,
  sameNote,
  semisInTones,
  semisLabel,
  triadQualityFromSemis,
  INVERSION_NAMES,
} from './music';

/** Rôle d'une note : 0 corail, 1 violet, 2 vert, 3 neutre (gris). */
export type Role = 0 | 1 | 2 | 3;

export interface SceneNote {
  note: Note;
  midi: number;
  role: Role;
  /** Début, en temps (1 temps = 0,5 s). */
  start: number;
  /** Durée, en temps. */
  dur: number;
  /** Sur la grande portée : portée imposée (sinon do central et au-dessus en clé de sol, le reste en clé de fa). */
  staff?: StaffName;
}

/** Les deux portées de la grande portée. */
export type StaffName = 'sol' | 'fa';
/** Clé de la vue Portée : clé de sol, clé de fa, ou grande portée (les deux). */
export type Clef = StaffName | 'deux';

export type ViewName = 'clock' | 'staff' | 'keyboard' | 'roll' | 'reading';

export interface Scene {
  /** Identifiant stable (sert à relancer les animations). */
  id: string;
  notes: SceneNote[];
  /** Texte imposé pour la lecture du contenu. */
  caption?: { title: string; sub?: string };
  /** Vues voilées par un « ? » (quiz). */
  veil?: Partial<Record<ViewName, boolean>>;
  /** Noms des rôles (légende). */
  legend?: string[];
  /**
   * Vue à montrer en priorité sur mobile, où une seule vue est affichée à la fois.
   * 'main' = la vue principale de la leçon. Absent = on garde la vue choisie.
   */
  focus?: Exclude<ViewName, 'reading'> | 'main';
  /** Clé de la vue Portée (clé de sol par défaut). */
  clef?: Clef;
  /** false = la portée n'écrit pas le nom des notes sous les têtes (questions de lecture). */
  labels?: boolean;
}

/**
 * Format auteur : [note, rôle, début, durée], par exemple ["Eb4", 1, 1, 1].
 * Un cinquième élément facultatif impose la portée sur la grande portée : ["C4", 0, 1, 1, "fa"].
 */
export type NoteSpec = [string, number, number, number] | [string, number, number, number, StaffName];

export function makeSceneNote(note: Note, role: number, start: number, dur: number): SceneNote {
  return { note, midi: midiOf(note), role: (role as Role) ?? 0, start, dur };
}

export function sceneFromSpec(id: string, specs: NoteSpec[], extra: Partial<Scene> = {}): Scene {
  const notes = specs.map(([n, role, start, dur, staff]) => {
    const sn = makeSceneNote(parseNote(n), role, start, dur);
    return staff ? { ...sn, staff } : sn;
  });
  return { id, notes, ...extra };
}

export const emptyScene: Scene = { id: 'vide', notes: [] };

/** Durée totale de la scène, en temps. */
export function sceneLength(scene: Scene): number {
  return scene.notes.reduce((m, n) => Math.max(m, n.start + n.dur), 0);
}

/** Notes écrites distinctes (même écriture et même octave = une seule note). */
export function distinctNotes(scene: Scene): SceneNote[] {
  const out: SceneNote[] = [];
  for (const n of scene.notes) if (!out.some((o) => sameNote(o.note, n.note))) out.push(n);
  return out;
}

/** Hauteurs distinctes (do♯ et ré♭ comptent pour une seule hauteur). */
export function distinctMidis(scene: Scene): number[] {
  return [...new Set(scene.notes.map((n) => n.midi))].sort((a, b) => a - b);
}

export function distinctPcs(scene: Scene): number[] {
  return [...new Set(scene.notes.map((n) => pcOf(n.note)))];
}

/** Note de référence : la fondamentale (rôle 0) si elle existe, sinon la plus grave. */
export function rootOf(scene: Scene): SceneNote | undefined {
  if (!scene.notes.length) return undefined;
  const sorted = [...scene.notes].sort((a, b) => a.midi - b.midi);
  return sorted.find((n) => n.role === 0) ?? sorted[0];
}

/**
 * Ordre des classes de hauteur pour le polygone de l'horloge :
 * à partir de la fondamentale, dans le sens des aiguilles d'une montre.
 */
export function polygonOrder(scene: Scene): number[] {
  const root = rootOf(scene);
  const pcs = distinctPcs(scene);
  if (!root) return pcs;
  const r = pcOf(root.note);
  return pcs.sort((a, b) => mod(a - r, 12) - mod(b - r, 12));
}

/** Demi-tons de chaque côté du polygone (le dernier referme sur la fondamentale). */
export function polygonSides(order: number[]): number[] {
  return order.map((pc, i) => mod(order[(i + 1) % order.length] - pc, 12));
}

export interface TriadReading {
  name: string;
  stack: [number, number];
  inversion: number;
  ordered: SceneNote[];
}

/** Reconnaît une triade quand la scène contient exactement une note de chaque rôle 0, 1, 2. */
export function readTriad(scene: Scene): TriadReading | null {
  const notes = distinctNotes(scene);
  if (notes.length !== 3) return null;
  const byRole = [0, 1, 2].map((r) => notes.find((n) => n.role === r));
  if (byRole.some((n) => !n)) return null;
  const [root, third, fifth] = byRole as SceneNote[];
  const lower = mod(third.midi - root.midi, 12);
  const upper = mod(fifth.midi - third.midi, 12);
  const q = triadQualityFromSemis(lower, upper);
  const ordered = [...notes].sort((a, b) => a.midi - b.midi);
  const inversion = ordered[0].role as number;
  const name = q ? `${capitalize(noteName(root.note))} ${q}` : 'Accord de trois sons';
  return { name, stack: [lower, upper], inversion, ordered };
}

/**
 * Niveau de lecture : « distance » compte seulement les demi-tons (avant la leçon sur les intervalles),
 * « intervalle » nomme aussi l'intervalle et l'accord.
 */
export type ReadingMode = 'distance' | 'intervalle';

/** Lecture du contenu affichée au-dessus des vues. */
export function readScene(scene: Scene, mode: ReadingMode = 'intervalle'): { title: string; sub?: string } {
  if (scene.caption) return scene.caption;
  const notes = distinctNotes(scene);
  if (notes.length === 0) return { title: 'Choisis des notes', sub: 'Clique sur le clavier ou l’horloge.' };
  if (notes.length === 1) return { title: noteName(notes[0].note) };
  if (notes.length === 2) {
    const [a, b] = [...notes].sort((x, y) => x.midi - y.midi || x.note.letter - y.note.letter);
    const info = intervalName(a.note, b.note);
    if (mode === 'distance') {
      return { title: `${noteName(a.note)} → ${noteName(b.note)} : ${semisLabel(info.semis)}`, sub: capitalize(semisInTones(info.semis)) };
    }
    return {
      title: `${noteName(a.note)} → ${noteName(b.note)} : ${semisLabel(info.semis)}`,
      sub: `${capitalize(info.name)} · ${semisInTones(info.semis)}`,
    };
  }
  const t = readTriad(scene);
  if (t) {
    return {
      title: `${t.name} : ${t.stack[0]} + ${t.stack[1]}`,
      sub: `${t.ordered.map((n) => noteName(n.note)).join(' – ')} · ${INVERSION_NAMES[t.inversion]}`,
    };
  }
  const ordered = [...notes].sort((a, b) => a.midi - b.midi);
  return { title: ordered.map((n) => noteName(n.note)).join(' – '), sub: `${notes.length} notes` };
}
