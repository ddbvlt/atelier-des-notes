/**
 * Plan du cursus : les leçons à venir, dans l'ordre d'Open Music Theory 2e (partie Fondamentaux).
 * Les leçons déjà publiées viennent automatiquement de src/content/lessons (triées par `order`).
 *
 * Pour annoncer une leçon : ajoute une ligne ici.
 * Quand tu la publies (fichier .mdx), retire-la de cette liste.
 */
export interface UpcomingLesson {
  title: string;
  part: string;
  note: string;
}

export const upcoming: UpcomingLesson[] = [
  { title: 'Portée et clés', part: 'Fondamentaux', note: 'Lire les notes en clé de sol et en clé de fa.' },
  { title: 'Clavier et octaves', part: 'Fondamentaux', note: 'Se repérer sur le clavier et numéroter les octaves.' },
  { title: 'Durées et mesures simples', part: 'Fondamentaux', note: 'Rondes, blanches, noires, croches ; compter en 2, 3 ou 4.' },
  { title: 'Mesures composées', part: 'Fondamentaux', note: '6/8, 9/8, 12/8 : des temps qui se divisent en trois.' },
  { title: 'Gammes majeures et degrés', part: 'Fondamentaux', note: 'Ton, ton, demi-ton, ton, ton, ton, demi-ton.' },
  { title: 'Armures', part: 'Fondamentaux', note: 'Les dièses et les bémols posés à la clé.' },
  { title: 'Gammes mineures', part: 'Fondamentaux', note: 'Naturelle, harmonique, mélodique.' },
  { title: 'Intervalles (complet)', part: 'Fondamentaux', note: 'Tous les intervalles, de l’unisson à l’octave.' },
  { title: 'Triades', part: 'Fondamentaux', note: 'Les accords construits sur chaque degré de la gamme.' },
  { title: 'Accords de septième', part: 'Fondamentaux', note: 'Une tierce de plus au-dessus de la triade.' },
  { title: 'Renversements et chiffrage', part: 'Fondamentaux', note: 'Lire 6, 6/4, 7, 6/5… sous la basse.' },
];
