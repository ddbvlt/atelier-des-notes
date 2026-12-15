/**
 * Couleurs et étiquettes des notes dans le lecteur, selon le mode choisi.
 * Elles reprennent le code du site : corail, violet, vert pour fondamentale, tierce, quinte.
 */
import { chordAt, degreeOf, roleIn, type Analysis, type NoteRole } from '../../lib/harmonie';
import { mod } from '../../lib/music';
import { ROLE, ROLE_LIGHT } from '../theme';

export type Mode = 'gamme' | 'accord';

export const SEVENTH = '#2F7FC1';
export const SEVENTH_LIGHT = '#DCEBF7';
export const OUTSIDE = '#C98712';
export const OUTSIDE_LIGHT = '#F8EBD2';
export const NEUTRAL = '#7E7896';
export const NEUTRAL_LIGHT = '#ECEAF1';
/** Fonds du piano roll : lignes de la gamme, lignes de l'accord du moment. */
export const SCALE_LANE = '#EEE9DF';
export const CHORD_LANE = '#FAEBB8';

export interface NoteStyle {
  fill: string;
  light: string;
  label: string;
  /** Note étrangère à l'accord ou hors de la gamme : contour en pointillé. */
  dashed: boolean;
  /** Texte pour les lecteurs d'écran et l'infobulle. */
  title: string;
}

const ROLE_SHORT: Record<NoteRole, string> = { fondamentale: 'F', tierce: '3', quarte: '4', quinte: '5', septième: '7', étrangère: '·' };

export function styleOf(midi: number, t: number, mode: Mode, an: Analysis): NoteStyle {
  const pc = mod(midi, 12);
  const deg = degreeOf(pc, an.key);
  if (mode === 'gamme') {
    if (!deg.inScale) return { fill: OUTSIDE, light: OUTSIDE_LIGHT, label: deg.label, dashed: true, title: `degré ${deg.label}, hors de la gamme` };
    const i = ['1', '3', '5'].indexOf(deg.label);
    if (i >= 0) return { fill: ROLE[i], light: ROLE_LIGHT[i], label: deg.label, dashed: false, title: `degré ${deg.label}` };
    return { fill: NEUTRAL, light: NEUTRAL_LIGHT, label: deg.label, dashed: false, title: `degré ${deg.label}` };
  }
  const span = chordAt(an.chords, t + 0.01);
  const role = roleIn(pc, span?.chord ?? null);
  const idx = { fondamentale: 0, tierce: 1, quarte: 1, quinte: 2 } as Partial<Record<NoteRole, number>>;
  if (role === 'septième') return { fill: SEVENTH, light: SEVENTH_LIGHT, label: '7', dashed: false, title: 'septième de l’accord' };
  if (role === 'étrangère') {
    if (!deg.inScale) return { fill: OUTSIDE, light: '#FFFFFF', label: ROLE_SHORT[role], dashed: true, title: 'hors de l’accord et hors de la gamme' };
    return { fill: NEUTRAL, light: '#FFFFFF', label: ROLE_SHORT[role], dashed: true, title: 'hors de l’accord, dans la gamme' };
  }
  const i = idx[role]!;
  return { fill: ROLE[i], light: ROLE_LIGHT[i], label: ROLE_SHORT[role], dashed: false, title: `${role} de l’accord` };
}

export const FONCTION_COLOR = { repos: ROLE[0], préparation: ROLE[2], tension: ROLE[1], ailleurs: OUTSIDE } as const;
export const FONCTION_LABEL = { repos: 'repos', préparation: 'préparation', tension: 'tension', ailleurs: 'hors de la tonalité' } as const;
