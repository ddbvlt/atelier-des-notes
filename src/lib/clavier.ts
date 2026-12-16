/**
 * Se repérer sur le clavier : où se trouve une note par rapport aux groupes de touches noires,
 * numéros d'octave (notation internationale et numérotation française), verdict de l'atelier.
 * Logique pure, testée.
 */
import { capitalize, midiOf, mod, noteLabel, noteName, pcOf, spell, type Note } from './music';

/** Place de chaque note (par classe de hauteur) dans le motif des touches noires. */
const PLACE = [
  'juste à gauche du groupe de deux touches noires',
  'la première touche noire du groupe de deux',
  'entre les deux touches noires du groupe de deux',
  'la deuxième touche noire du groupe de deux',
  'juste à droite du groupe de deux touches noires',
  'juste à gauche du groupe de trois touches noires',
  'la première touche noire du groupe de trois',
  'entre la première et la deuxième touche noire du groupe de trois',
  'la deuxième touche noire du groupe de trois',
  'entre la deuxième et la troisième touche noire du groupe de trois',
  'la troisième touche noire du groupe de trois',
  'juste à droite du groupe de trois touches noires',
] as const;

/** « Ré est entre les deux touches noires du groupe de deux. » */
export function ouSurLeClavier(n: Note): string {
  return `${capitalize(noteName(n))} est ${PLACE[pcOf(n)]}.`;
}

/** Numérotation française : une octave plus bas que la notation internationale (do central = do3). */
export function labelFrancais(n: Note): string {
  return noteName(n) + (n.oct - 1);
}

export interface Verdict {
  juste: boolean;
  /** Même nom de note (même touche dans le motif), mais pas la bonne octave. */
  memeNom: boolean;
  /** La note jouée, écrite comme la note cherchée (dièse ou bémol). */
  jouee: Note;
  message: string;
}

/** Compare la touche jouée à la note cherchée et explique l'écart. */
export function verdict(cible: Note, midi: number): Verdict {
  const jouee = spell(midi, cible.alt < 0 ? 'b' : '#');
  const ecart = midi - midiOf(cible);
  if (ecart === 0) return { juste: true, memeNom: false, jouee: cible, message: `Oui, c’est ${noteLabel(cible)}.` };
  if (mod(ecart, 12) === 0) {
    const k = Math.abs(ecart) / 12;
    const sens = ecart > 0 ? 'plus bas, plus à gauche' : 'plus haut, plus à droite';
    return {
      juste: false,
      memeNom: true,
      jouee,
      message: `C’est bien un ${noteName(cible)}, mais celui-ci est ${noteLabel(jouee)}. ${capitalize(noteLabel(cible))} est ${k === 1 ? 'une octave' : `${k} octaves`} ${sens}.`,
    };
  }
  const octave = jouee.oct !== cible.oct ? ` ${capitalize(noteLabel(cible))} se trouve dans l’octave qui commence à do${cible.oct}.` : '';
  return { juste: false, memeNom: false, jouee, message: `Tu as joué ${noteLabel(jouee)}. ${ouSurLeClavier(cible)}${octave}` };
}
