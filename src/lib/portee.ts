/**
 * Lire une note sur la portée : où elle est écrite, et comment le dire.
 * Sert à l'atelier et au quiz de la leçon « Lire la portée ».
 */
import { diaOf, LETTERS_FR, type Note } from './music';
import type { StaffName } from './scene';

/** Note repère de chaque clé : sol sur la 2e ligne, fa sur la 4e ligne. */
export const REPERE: Record<StaffName, Note> = {
  sol: { letter: 4, alt: 0, oct: 4 },
  fa: { letter: 3, alt: 0, oct: 3 },
};

/** Position diatonique de la ligne du bas : mi4 en clé de sol, sol2 en clé de fa. */
export const LIGNE_DU_BAS: Record<StaffName, number> = { sol: 30, fa: 18 };

const ORDINAUX = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième'];
const ORDINAUX_M = ['premier', 'deuxième', 'troisième', 'quatrième'];
const nomDia = (d: number) => LETTERS_FR[((d % 7) + 7) % 7];

/** Position sur la portée : 0 = ligne du bas, 1 = premier interligne… 8 = ligne du haut. */
export const positionSur = (staff: StaffName, note: Note) => diaOf(note) - LIGNE_DU_BAS[staff];

/** true si la note s'écrit sur une ligne supplémentaire de cette portée. */
export function surLigneSupplementaire(staff: StaffName, note: Note): boolean {
  const p = positionSur(staff, note);
  return (p < 0 || p > 8) && p % 2 === 0;
}

/** Les noms des lignes et des interlignes, de bas en haut. */
export function lignesEtInterlignes(staff: StaffName): { lignes: string[]; interlignes: string[] } {
  const b = LIGNE_DU_BAS[staff];
  return {
    lignes: [0, 2, 4, 6, 8].map((p) => nomDia(b + p)),
    interlignes: [1, 3, 5, 7].map((p) => nomDia(b + p)),
  };
}

/** « sol, la, si » : les noms de notes d'une note à l'autre, dans l'ordre. */
export function cheminDepuis(depart: Note, arrivee: Note): string[] {
  const a = diaOf(depart);
  const b = diaOf(arrivee);
  const dir = b >= a ? 1 : -1;
  const out: string[] = [];
  for (let d = a; d !== b + dir; d += dir) out.push(nomDia(d));
  return out;
}

/** Où la note est écrite, en peu de mots : « sur la troisième ligne », « sous la portée »… */
export function ouEstElle(staff: StaffName, note: Note): string {
  const p = positionSur(staff, note);
  if (p >= 0 && p <= 8) return p % 2 === 0 ? `sur la ${ORDINAUX[p / 2]} ligne` : `dans le ${ORDINAUX_M[(p - 1) / 2]} interligne`;
  const sup = surLigneSupplementaire(staff, note) ? ', sur une ligne supplémentaire' : '';
  return `${p < 0 ? 'sous' : 'au-dessus de'} la portée${sup}`;
}

/**
 * Explique comment lire la note : par les noms des lignes ou des interlignes,
 * ou, hors de la portée, en comptant depuis la ligne la plus proche.
 */
export function expliquer(staff: StaffName, note: Note): string {
  const cle = `En clé de ${staff}`;
  const nom = LETTERS_FR[note.letter];
  const p = positionSur(staff, note);
  const { lignes, interlignes } = lignesEtInterlignes(staff);
  if (p >= 0 && p <= 8) {
    return p % 2 === 0
      ? `${cle}, les lignes portent, de bas en haut, ${lignes.join(', ')}. Cette note est ${ouEstElle(staff, note)} : c’est un ${nom}.`
      : `${cle}, les interlignes portent, de bas en haut, ${interlignes.join(', ')}. Cette note est ${ouEstElle(staff, note)} : c’est un ${nom}.`;
  }
  const bord = p < 0 ? 0 : 8;
  const depart: Note = { letter: ((LIGNE_DU_BAS[staff] + bord) % 7 + 7) % 7, alt: 0, oct: Math.floor((LIGNE_DU_BAS[staff] + bord) / 7) };
  const sens = p < 0 ? 'En descendant depuis la ligne du bas' : 'En montant depuis la ligne du haut';
  const sup = surLigneSupplementaire(staff, note) ? ' Elle est écrite sur une ligne supplémentaire.' : '';
  return `${cle}, la ligne ${p < 0 ? 'du bas' : 'du haut'} est un ${lignes[bord / 2]}. ${sens} : ${cheminDepuis(depart, note).join(', ')}.${sup}`;
}
