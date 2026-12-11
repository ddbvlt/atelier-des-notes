/**
 * Logique musicale pure : notes écrites, intervalles, triades.
 * Aucune dépendance au navigateur : tout est testé avec vitest (music.test.ts).
 */

/** Une note écrite : lettre (0 = do … 6 = si), altération (−2 … +2), octave (do4 = do central). */
export interface Note {
  letter: number;
  alt: number;
  oct: number;
}

export const LETTERS_FR = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'] as const;
const LETTERS_EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
/** Demi-tons depuis do pour chaque lettre naturelle. */
export const LETTER_PC = [0, 2, 4, 5, 7, 9, 11] as const;

const ALT_SIGNS: Record<number, string> = { [-2]: '♭♭', [-1]: '♭', 0: '', 1: '♯', 2: '×' };

export const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Hauteur MIDI : do4 = 60. */
export function midiOf(n: Note): number {
  return 12 * (n.oct + 1) + LETTER_PC[n.letter] + n.alt;
}

/** Classe de hauteur (0 = do … 11 = si), c'est-à-dire l'heure sur l'horloge. */
export function pcOf(n: Note): number {
  return mod(midiOf(n), 12);
}

/** Position diatonique : une unité par lettre (sert à placer la note sur la portée). */
export function diaOf(n: Note): number {
  return n.letter + 7 * n.oct;
}

export function altSign(alt: number): string {
  return ALT_SIGNS[alt] ?? '';
}

/** Nom français écrit, sans octave : « mi♭ », « fa♯ », « si♭♭ ». */
export function noteName(n: Note): string {
  return LETTERS_FR[n.letter] + altSign(n.alt);
}

/** Nom avec octave : « mi♭4 ». */
export function noteLabel(n: Note): string {
  return noteName(n) + n.oct;
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Lit une note en notation anglaise : C4, Eb4, F#4, Bbb4, Fx4, F##4.
 * Lève une erreur explicite si l'écriture est invalide.
 */
export function parseNote(s: string): Note {
  const m = /^([A-Ga-g])(bb|b|##|#|x|)(-?\d)$/.exec(s.trim());
  if (!m) throw new Error(`Note illisible : « ${s} » (exemples valides : C4, Eb4, F#4, Bbb4, Fx4)`);
  const letter = LETTERS_EN.indexOf(m[1].toUpperCase());
  const alt = { bb: -2, b: -1, '': 0, '#': 1, '##': 2, x: 2 }[m[2]] as number;
  return { letter, alt, oct: Number(m[3]) };
}

/** Écrit une note en notation anglaise (inverse de parseNote). */
export function formatNote(n: Note): string {
  const a = { [-2]: 'bb', [-1]: 'b', 0: '', 1: '#', 2: 'x' }[n.alt] ?? '';
  return LETTERS_EN[n.letter] + a + n.oct;
}

export function sameNote(a: Note, b: Note): boolean {
  return a.letter === b.letter && a.alt === b.alt && a.oct === b.oct;
}

export function isBlackKey(midi: number): boolean {
  return [1, 3, 6, 8, 10].includes(mod(midi, 12));
}

/**
 * Écrit une hauteur MIDI. Les touches blanches sont toujours naturelles ;
 * les touches noires prennent un dièse (pref '#') ou un bémol (pref 'b').
 */
export function spell(midi: number, pref: '#' | 'b' = '#'): Note {
  const pc = mod(midi, 12);
  const oct = Math.floor(midi / 12) - 1;
  const natural = LETTER_PC.indexOf(pc as (typeof LETTER_PC)[number]);
  if (natural >= 0) return { letter: natural, alt: 0, oct };
  if (pref === '#') {
    const letter = LETTER_PC.indexOf((pc - 1) as (typeof LETTER_PC)[number]);
    return { letter, alt: 1, oct };
  }
  const up = pc + 1;
  const letter = LETTER_PC.indexOf((up % 12) as (typeof LETTER_PC)[number]);
  return { letter, alt: -1, oct: oct + (up === 12 ? 1 : 0) };
}

/**
 * La note située `steps` lettres et `semis` demi-tons au-dessus de `base`, correctement écrite.
 * Exemple : above(do4, 2, 3) = mi♭4 (une tierce mineure).
 */
export function above(base: Note, steps: number, semis: number): Note {
  const d = diaOf(base) + steps;
  const letter = mod(d, 7);
  const oct = Math.floor(d / 7);
  const target = midiOf(base) + semis;
  const alt = target - midiOf({ letter, alt: 0, oct });
  if (alt < -2 || alt > 2) {
    throw new Error(`Écriture impossible : ${steps} lettres et ${semis} demi-tons au-dessus de ${noteLabel(base)}`);
  }
  return { letter, alt, oct };
}

/* ------------------------------------------------------------------ */
/* Intervalles                                                        */
/* ------------------------------------------------------------------ */

const NUMBER_NAMES: Record<number, string> = {
  1: 'unisson',
  2: 'seconde',
  3: 'tierce',
  4: 'quarte',
  5: 'quinte',
  6: 'sixte',
  7: 'septième',
  8: 'octave',
  9: 'neuvième',
  10: 'dixième',
  11: 'onzième',
  12: 'douzième',
  13: 'treizième',
  14: 'quatorzième',
  15: 'double octave',
};

/** Nombre de demi-tons de référence (majeur ou juste) pour chaque numéro simple. */
const REF: Record<number, number> = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12 };

export type Quality = 'diminuée' | 'mineure' | 'juste' | 'majeure' | 'augmentée';

export interface IntervalInfo {
  /** Numéro : écart de lettres + 1 (3 = tierce). */
  number: number;
  /** Nombre de demi-tons entre les deux notes. */
  semis: number;
  quality: Quality | null;
  /** Nom complet : « tierce majeure », « seconde augmentée »… */
  name: string;
}

/**
 * Nomme l'intervalle entre deux notes (de la plus grave à la plus aiguë).
 * Le numéro vient des noms de notes, la qualité vient des demi-tons.
 */
export function intervalName(a: Note, b: Note): IntervalInfo {
  let lo = a;
  let hi = b;
  if (diaOf(b) < diaOf(a) || (diaOf(b) === diaOf(a) && midiOf(b) < midiOf(a))) {
    lo = b;
    hi = a;
  }
  const number = diaOf(hi) - diaOf(lo) + 1;
  const semis = midiOf(hi) - midiOf(lo);
  const octaves = Math.floor((number - 1) / 7);
  const simple = number === 8 || number === 15 ? 8 : ((number - 1) % 7) + 1;
  const extraOct = number === 15 ? 1 : number === 8 ? 0 : octaves;
  const ref = REF[simple] + 12 * extraOct;
  const diff = semis - ref;
  const perfect = [1, 4, 5, 8].includes(simple);
  let quality: Quality | null = null;
  if (perfect) {
    quality = diff === 0 ? 'juste' : diff === -1 ? 'diminuée' : diff === 1 ? 'augmentée' : null;
  } else {
    quality =
      diff === 0 ? 'majeure' : diff === -1 ? 'mineure' : diff === -2 ? 'diminuée' : diff === 1 ? 'augmentée' : null;
  }
  const base = NUMBER_NAMES[number] ?? `intervalle de ${number}`;
  let name = base;
  if (quality) {
    // « unisson » est masculin : unisson juste, unisson augmenté.
    const q = number === 1 ? quality.replace(/ée$/, 'é') : quality;
    name = `${base} ${q}`;
  }
  return { number, semis, quality, name };
}

const NUMBER_WORDS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];

/** « un ton et demi », « deux tons »… */
export function semisInTones(semis: number): string {
  if (semis === 0) return 'le même son';
  if (semis === 1) return 'un demi-ton';
  const t = Math.floor(semis / 2);
  const half = semis % 2 === 1;
  const word = NUMBER_WORDS[t] ?? String(t);
  return `${word} ton${t > 1 ? 's' : ''}${half ? ' et demi' : ''}`;
}

export function semisLabel(semis: number): string {
  return `${semis} demi-ton${Math.abs(semis) > 1 ? 's' : ''}`;
}

/* ------------------------------------------------------------------ */
/* Triades                                                            */
/* ------------------------------------------------------------------ */

export type TriadQuality = 'majeur' | 'mineur' | 'diminué' | 'augmenté';

/** Demi-tons fondamentale→tierce et tierce→quinte. */
export const TRIAD_STACKS: Record<TriadQuality, [number, number]> = {
  majeur: [4, 3],
  mineur: [3, 4],
  diminué: [3, 3],
  augmenté: [4, 4],
};

export const INVERSION_NAMES = ['position fondamentale', '1er renversement', '2e renversement'];

/**
 * Construit une triade correctement écrite.
 * Renvoie les notes de la plus grave à la plus aiguë, avec le rôle de chacune
 * (0 = fondamentale, 1 = tierce, 2 = quinte).
 */
export function triad(root: Note, quality: TriadQuality, inversion = 0): { note: Note; role: 0 | 1 | 2 }[] {
  const [a, b] = TRIAD_STACKS[quality];
  const third = above(root, 2, a);
  const fifth = above(root, 4, a + b);
  const chord: { note: Note; role: 0 | 1 | 2 }[] = [
    { note: root, role: 0 },
    { note: third, role: 1 },
    { note: fifth, role: 2 },
  ];
  for (let i = 0; i < inversion; i++) {
    const first = chord.shift()!;
    chord.push({ note: { ...first.note, oct: first.note.oct + 1 }, role: first.role });
  }
  return chord;
}

/** Reconnaît la qualité d'une triade à partir des demi-tons de ses deux tierces. */
export function triadQualityFromSemis(lower: number, upper: number): TriadQuality | null {
  for (const [q, [a, b]] of Object.entries(TRIAD_STACKS) as [TriadQuality, [number, number]][]) {
    if (a === lower && b === upper) return q;
  }
  return null;
}

/** Transpose une note d'un nombre d'octaves. */
export function shiftOct(n: Note, by: number): Note {
  return { ...n, oct: n.oct + by };
}

/* ------------------------------------------------------------------ */
/* Les deux comptes d'un intervalle                                   */
/* ------------------------------------------------------------------ */

export interface DeuxComptes {
  /** Noms de notes comptés, de la note grave à la note aiguë, avec leur colonne (en demi-tons depuis la note grave). */
  noms: { nom: string; col: number }[];
  /** Nombre de demi-tons entre les deux notes. */
  semis: number;
  info: IntervalInfo;
}

/**
 * Prépare la figure « les deux comptes » : les noms de notes (pour le numéro)
 * et les demi-tons (pour la qualité), alignés sur la même échelle.
 * Les notes intermédiaires sont comptées sans altération (do, ré, mi).
 */
export function deuxComptes(a: Note, b: Note): DeuxComptes {
  const [lo, hi] = midiOf(b) < midiOf(a) ? [b, a] : [a, b];
  const base = midiOf(lo);
  const semis = midiOf(hi) - base;
  const noms: { nom: string; col: number }[] = [];
  for (let d = diaOf(lo); d <= diaOf(hi); d++) {
    const n: Note =
      d === diaOf(lo) ? lo : d === diaOf(hi) ? hi : { letter: mod(d, 7), alt: 0, oct: Math.floor(d / 7) };
    const col = Math.max(0, Math.min(semis, midiOf(n) - base));
    noms.push({ nom: noteName(n), col });
  }
  return { noms, semis, info: intervalName(lo, hi) };
}
