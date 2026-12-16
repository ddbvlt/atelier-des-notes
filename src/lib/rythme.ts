/**
 * Le rythme : pulsation, tempo, temps forts, et lecture des tapes de l'élève.
 * Logique pure, testée. La frise (RhythmStage) et le lecteur (rythme-audio) s'en servent.
 */

/** Une ligne de la frise : des temps réguliers, avec éventuellement une mélodie posée dessus. */
export interface RhythmRow {
  /** Tempo, en pulsations par minute. */
  bpm: number;
  /** Nombre de temps de la ligne. */
  beats: number;
  /** Un temps fort tous les `accent` temps (0 ou absent : aucun). */
  accent?: number;
  /** Mélodie : [note en notation anglaise, début en temps, durée en temps]. */
  notes?: [string, number, number][];
  /** Le clic du métronome sur chaque temps (par défaut : oui). */
  clic?: boolean;
}

export interface RhythmSpec {
  id: string;
  rows: RhythmRow[];
  /** La première ligne recommence sans fin (atelier). */
  loop?: boolean;
  caption?: { title: string; sub?: string };
  /** Frise cachée par un « ? » (questions à l'oreille). */
  voile?: boolean;
  /** Ne pas écrire le tempo au-dessus des lignes (questions de lecture). */
  cacherTempo?: boolean;
}

/** Durée d'un temps, en secondes. */
export const secondsPerBeat = (bpm: number) => 60 / bpm;

/** Durée d'une ligne, en secondes. */
export const rowDuration = (row: RhythmRow) => row.beats * secondsPerBeat(row.bpm);

/** Silence entre deux lignes jouées l'une après l'autre, en secondes. */
export const ROW_GAP = 0.9;

/** Début de chaque ligne, en secondes depuis le début de la lecture. */
export function rowStarts(rows: RhythmRow[]): number[] {
  const out: number[] = [];
  let t = 0;
  for (const r of rows) {
    out.push(t);
    t += rowDuration(r) + ROW_GAP;
  }
  return out;
}

export const isStrong = (i: number, accent?: number) => !!accent && accent > 0 && i % accent === 0;

/** « 0,5 s », « 1 s », « 0,67 s ». */
export function secondes(s: number): string {
  const r = Math.round(s * 100) / 100;
  return `${String(r).replace('.', ',')} s`;
}

/** Tempo lu en mots, pour les débutants. */
export function allure(bpm: number): 'lent' | 'modéré' | 'rapide' {
  if (bpm < 80) return 'lent';
  if (bpm < 120) return 'modéré';
  return 'rapide';
}

/**
 * Tempo d'une suite de tapes (instants en secondes), à partir des 8 dernières au plus.
 * `ecart` : écart moyen entre un intervalle et l'intervalle médian, en part de celui-ci (0 = parfaitement régulier).
 */
export function tempoDesTapes(times: number[]): { bpm: number; ecart: number } | null {
  const t = times.slice(-8);
  if (t.length < 3) return null;
  const iv = t.slice(1).map((x, i) => x - t[i]);
  const sorted = [...iv].sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)];
  if (med <= 0) return null;
  const ecart = iv.reduce((s, x) => s + Math.abs(x - med), 0) / iv.length / med;
  return { bpm: Math.round(60 / med), ecart };
}

/** Le temps le plus proche d'un instant (secondes depuis le premier temps), et l'écart en secondes. */
export function tempsLePlusProche(t: number, bpm: number): { index: number; ecart: number } {
  const spb = secondsPerBeat(bpm);
  const index = Math.max(0, Math.round(t / spb));
  return { index, ecart: t - index * spb };
}

/** Comment dire l'écart d'une tape : « juste à temps », « un peu en avance »… */
export function jugerTape(ecart: number, tolerance = 0.1): { ok: boolean; texte: string } {
  const a = Math.abs(ecart);
  if (a <= tolerance) return { ok: true, texte: 'avec la pulsation' };
  const ms = Math.round(a * 100) / 100;
  return { ok: false, texte: `${ecart < 0 ? 'en avance' : 'en retard'} de ${String(ms).replace('.', ',')} s` };
}

/** « Au clair de la lune » (chanson traditionnelle), un temps par noire : 16 temps. */
export const AU_CLAIR: [string, number, number][] = [
  ['C4', 0, 1], ['C4', 1, 1], ['C4', 2, 1], ['D4', 3, 1],
  ['E4', 4, 2], ['D4', 6, 2],
  ['C4', 8, 1], ['E4', 9, 1], ['D4', 10, 1], ['D4', 11, 1],
  ['C4', 12, 4],
];
