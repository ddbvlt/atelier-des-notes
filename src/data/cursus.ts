/**
 * Le plan du cursus : treize parties, dans l'ordre où on les apprend.
 * Le chemin principal passe par la chanson (parties 1 à 6) ; le jazz, les modes, l'harmonie
 * classique, le contrepoint, les grandes formes et l'atonalité viennent ensuite.
 * Sources et raisons des choix : docs/cursus.md et docs/analyse-hooktheory.md.
 *
 * Une leçon publiée a un `slug` : celui de son fichier src/content/lessons/<slug>.mdx.
 * Une leçon sans `slug` est annoncée « bientôt » sur la carte du cursus.
 * Le plan décide de la numérotation, de la partie affichée et des liens précédente / suivante.
 */
export interface PlanLesson {
  title: string;
  note: string;
  /** Sections d'Open Music Theory 2e dont s'inspire la leçon (ex. '1.12'). Vide si elle vient d'ailleurs. */
  omt: string[];
  /** Autres sources : « Ableton », « MT21C 35 » (Music Theory for the 21st-Century Classroom, chapitre 35), « Hooktheory I, ch. 3 »… */
  autres?: string[];
  /** Fichier de la leçon, quand elle est publiée. */
  slug?: string;
}

export interface PlanPart {
  title: string;
  /** Ce que la partie permet de faire, en une phrase. */
  goal: string;
  lessons: PlanLesson[];
}

export const plan: PlanPart[] = [
  {
    title: 'Les hauteurs',
    goal: 'Se repérer entre les notes : à l’oreille, sur le clavier et sur la portée.',
    lessons: [
      { slug: 'demi-tons', title: 'Un demi-ton à la fois', note: 'Demi-tons, tons, dièses et bémols.', omt: ['1.05'] },
      { slug: 'portee', title: 'Lire la portée', note: 'Clé de sol, clé de fa, lignes supplémentaires.', omt: ['1.02', '1.03'] },
      { slug: 'clavier', title: 'Clavier et octaves', note: 'Trouver les notes, numéroter les octaves : do4, ou do3 en France.', omt: ['1.04', '1.06'] },
    ],
  },
  {
    title: 'Le rythme',
    goal: 'Sentir la pulsation et les temps forts, lire les durées : de quoi poser un groove.',
    lessons: [
      { slug: 'pulsation', title: 'Pulsation et tempo', note: 'Taper la pulsation, sentir les temps forts.', omt: ['1.09'], autres: ['Ableton : Beats', 'Hooktheory I, ch. 3'] },
      { title: 'Les durées', note: 'Ronde, blanche, noire, croche, et leurs silences.', omt: ['1.08'] },
      { title: 'Mesures à deux, trois et quatre temps', note: 'Lire 2/4, 3/4, 4/4, et trouver les temps forts.', omt: ['1.09'], autres: ['Hooktheory I, ch. 3'] },
      { title: 'Rythmes de batterie', note: 'Grosse caisse, caisse claire, charleston : le groove.', omt: ['7.02'], autres: ['Ableton : Beats'] },
      { title: 'Mesures composées', note: '6/8 et 12/8 : des temps qui se divisent en trois.', omt: ['1.10'], autres: ['Hooktheory I, ch. 3'] },
      { title: 'Points, liaisons, syncopes', note: 'Des notes qui débordent du temps.', omt: ['1.11', '7.01'] },
    ],
  },
  {
    title: 'Degrés et accords',
    goal: 'Penser en degrés plutôt qu’en noms de notes : une chanson garde ses numéros dans toutes les tonalités.',
    lessons: [
      { title: 'La gamme majeure et ses degrés', note: 'Ton, ton, demi-ton… et les numéros de 1 à 7.', omt: ['1.12'], autres: ['Hooktheory I, ch. 1'] },
      { title: 'Transposer', note: 'Changer de tonalité sans changer la chanson ; armures et cercle des quintes.', omt: ['1.12'], autres: ['Hooktheory I, ch. 1'] },
      { slug: 'intervalles', title: 'Entendre les tierces', note: 'Nombre et qualité d’un intervalle.', omt: ['1.15'] },
      { slug: 'triades', title: 'Trois notes, un triangle', note: 'Accords majeur, mineur, diminué, augmenté.', omt: ['1.16'] },
      { title: 'Les accords de la gamme', note: 'Un accord sur chaque degré : I, ii, iii, IV, V, vi.', omt: ['1.16', '1.19'], autres: ['Hooktheory I, ch. 1'] },
      { title: 'Les symboles d’accords', note: 'Lire C, Am, G7 sur une grille, et passer des chiffres romains aux noms.', omt: ['6.02'] },
    ],
  },
  {
    title: 'Les accords d’une chanson',
    goal: 'Savoir quel accord peut venir après tel autre, et pourquoi.',
    lessons: [
      { title: 'Le I, la maison', note: 'Reconnaître à l’oreille l’accord de repos.', omt: ['4.01'], autres: ['Hooktheory I, ch. 2'] },
      { title: 'IV et V, les accords de cadence', note: 'Finir une phrase pour mieux repartir.', omt: ['4.01', '4.02'], autres: ['Hooktheory I, ch. 2'] },
      { title: 'Le vi, la couleur mineure', note: 'Un accord mineur qui va presque partout.', omt: ['7.07'], autres: ['Hooktheory I, ch. 2'] },
      { title: 'Quatre accords pour mille chansons', note: 'Les boucles qui reviennent dans la pop, et ce qui les distingue.', omt: ['7.07', '7.09', '7.10', '7.11'], autres: ['Hooktheory I, ch. 2'] },
      { title: 'Préparer la cadence : ii et iii', note: 'Deux accords plus lointains, et ce qui les suit.', omt: ['4.11', '4.12', '4.13'], autres: ['Hooktheory I, ch. 4'] },
      { title: 'Lignes de basse', note: 'Renversements, basse qui marche, note pédale.', omt: ['1.18'], autres: ['Hooktheory I, ch. 5', 'Ableton : Lignes de basse', 'MT21C 14'] },
    ],
  },
  {
    title: 'La mélodie',
    goal: 'Écrire une mélodie qui tient sur ses accords et qu’on retient.',
    lessons: [
      { title: 'Notes stables, notes instables', note: 'Ce que fait chaque note de la mélodie sur l’accord du moment.', omt: ['7.03'], autres: ['Hooktheory I, ch. 3', 'MT21C 11'] },
      { title: 'Tension et résolution', note: 'Notes de passage, et notes instables sur les temps forts.', omt: ['4.04'], autres: ['Hooktheory I, ch. 3'] },
      { title: 'Répéter, varier, décaler', note: 'Répétition, répétition modifiée, marche : les motifs qu’on retient.', omt: ['3.01'], autres: ['Hooktheory I, ch. 3', 'Ableton : Mélodies'] },
      { title: 'Le rythme des paroles', note: 'Poser les syllabes sur les temps ; motifs rythmiques AAAB.', omt: [], autres: ['Hooktheory I, ch. 3'] },
      { title: 'Harmoniser une mélodie', note: 'Trouver les accords qui vont sous une mélodie donnée.', omt: [], autres: ['Hooktheory I, ch. 3 et 4'] },
    ],
  },
  {
    title: 'Composer une chanson',
    goal: 'Assembler boucle, groove, mélodie et sections en une chanson complète.',
    lessons: [
      { title: 'Écrire sa boucle', note: 'Choisir, ordonner et varier quatre accords.', omt: ['7.09'], autres: ['Hooktheory I, ch. 2'] },
      { title: 'Accompagner', note: 'Accords plaqués, arpégés, en contretemps.', omt: [], autres: ['Ableton : Accords'] },
      { title: 'Basse et batterie', note: 'Le groove : la basse avec la grosse caisse.', omt: ['7.02'], autres: ['Ableton : Lignes de basse'] },
      { title: 'L’accroche', note: 'La phrase qu’on retient : courte, répétée, au bon endroit.', omt: ['7.03'], autres: ['Hooktheory I, ch. 3'] },
      { title: 'Couplet, refrain, pont', note: 'Des sections qui se répondent : retenir un accord pour le refrain.', omt: ['7.04', '7.05', '7.06'], autres: ['MT21C 12', 'MT21C 15', 'Ableton : Structure', 'Hooktheory I, ch. 2'] },
      { title: 'Pré-refrain et montée', note: 'Faire monter la tension avant le refrain.', omt: ['7.05'], autres: ['Hooktheory I, ch. 5'] },
      { title: 'Arranger en couches', note: 'Ajouter et retirer des instruments d’une section à l’autre.', omt: [], autres: ['Ableton : Structure'] },
      { title: 'Chansons en mineur', note: 'Quand le vi devient la maison.', omt: ['1.13'], autres: ['Hooktheory I, ch. 5'] },
      { title: 'Pentatonique et gamme blues', note: 'Cinq notes pour les riffs, puis la « blue note ».', omt: ['6.09', '7.13'] },
    ],
  },
  {
    title: 'Blues et jazz',
    goal: 'Les septièmes, la grille de blues et les enchaînements du jazz.',
    lessons: [
      { title: 'Le blues en douze mesures', note: 'La grille, et ses variantes.', omt: ['6.08', '7.08'] },
      { title: 'Le swing', note: 'Des croches inégales.', omt: ['6.01'] },
      { title: 'Accords de septième', note: 'Une tierce de plus au-dessus de l’accord.', omt: ['1.17'] },
      { title: 'Le ii–V–I', note: 'L’enchaînement de base du jazz.', omt: ['6.04'] },
      { title: 'Disposer un accord', note: 'Voicings serrés, ouverts, à la jazz.', omt: ['6.03'] },
      { title: 'Improviser sur une grille', note: 'Choisir ses notes accord par accord, puis s’en échapper.', omt: ['6.07'] },
      { title: 'Accords enrichis et substitutions', note: 'Neuvièmes, treizièmes, substitut tritonique.', omt: ['5.13', '6.05', '6.06'] },
    ],
  },
  {
    title: 'Couleurs et modes',
    goal: 'Sortir de la gamme : modes, emprunts, dominantes secondaires, modulations.',
    lessons: [
      { title: 'Les modes', note: 'Dorien, mixolydien… la gamme majeure vue depuis une autre note.', omt: ['1.14', '8.08'] },
      { title: 'Emprunts au mineur', note: 'Un accord du mode mineur dans une chanson majeure.', omt: ['5.01', '7.12'] },
      { title: 'Dominantes secondaires', note: 'Une dominante pour un autre accord que la tonique.', omt: ['4.14'] },
      { title: 'Moduler', note: 'Changer de tonalité en cours de morceau.', omt: ['4.15'] },
      { title: 'Médiantes et Tonnetz', note: 'Passer d’un accord à un accord lointain par une seule note.', omt: ['5.14', '5.15', '5.04'] },
    ],
  },
  {
    title: 'L’harmonie classique',
    goal: 'Les mêmes fonctions, avec les règles et la notation de la musique écrite.',
    lessons: [
      { title: 'Les gammes mineures', note: 'Naturelle, harmonique, mélodique.', omt: ['1.13'] },
      { title: 'Les cadences classiques', note: 'Tonique, sous-dominante, dominante ; parfaite, demi-cadence, plagale, rompue.', omt: ['4.01', '4.02', '4.03', '4.05', '4.07'] },
      { title: 'Renversements et basse chiffrée', note: 'Lire 6, 6/4, 7, 6/5… sous la basse.', omt: ['1.18'] },
      { title: 'Les notes étrangères', note: 'Broderies, appoggiatures, retards.', omt: ['4.04'] },
      { title: 'Prolonger la tonique', note: 'Rester sur place en changeant d’accord.', omt: ['4.06', '4.08', '4.09', '4.10'] },
      { title: 'Napolitaine et sixte augmentée', note: 'Deux accords de préparation très colorés.', omt: ['5.02', '5.03'] },
      { title: 'Moduler par le chromatisme', note: 'Septième diminuée, accord augmenté, note commune.', omt: ['5.06', '5.07', '5.08'] },
    ],
  },
  {
    title: 'Écrire à plusieurs voix',
    goal: 'Faire avancer plusieurs lignes mélodiques ensemble sans qu’elles se gênent.',
    lessons: [
      { title: 'Les textures', note: 'Mélodie accompagnée, polyphonie, unisson.', omt: ['1.20'] },
      { title: 'Écrire à quatre voix', note: 'Soprano, alto, ténor, basse.', omt: ['1.19'] },
      { title: 'Deux voix, note contre note', note: 'Le premier pas du contrepoint.', omt: ['2.01', '2.02'] },
      { title: 'Le contrepoint fleuri', note: 'Deux, quatre notes contre une, et les retards.', omt: ['2.03', '2.04', '2.05', '2.06'] },
      { title: 'Basse obstinée et fugue', note: 'Une ligne qui revient, des voix qui se répondent.', omt: ['2.09', '2.10'] },
      { title: 'Les schémas galants', note: 'Les formules toutes faites des compositeurs du XVIIIe siècle.', omt: ['2.11', '2.12'] },
      { title: 'Les marches harmoniques', note: 'Un motif répété un cran plus haut ou plus bas.', omt: ['2.13', '5.10', '5.11', '5.12'] },
    ],
  },
  {
    title: 'La forme classique',
    goal: 'De la phrase aux grandes formes : période, binaire, ternaire, rondo, sonate.',
    lessons: [
      { title: 'Phrase et période', note: 'Question et réponse, présentation et suite.', omt: ['3.02', '3.03', '3.04'] },
      { title: 'Formes binaire et ternaire', note: 'AB et ABA.', omt: ['3.05', '3.06', '3.07'] },
      { title: 'Rondo et forme sonate', note: 'Les grandes formes classiques.', omt: ['3.08', '3.09'] },
    ],
  },
  {
    title: 'Au-delà de la tonalité',
    goal: 'Analyser des musiques qui n’ont plus de tonique, avec l’horloge des douze notes.',
    lessons: [
      { title: 'L’horloge en nombres', note: 'Les classes de hauteurs, de 0 à 11.', omt: ['8.02', '8.03'] },
      { title: 'Ensembles de notes', note: 'Ordre normal, transposition, renversement.', omt: ['8.04', '8.05', '8.06'] },
      { title: 'Gammes par tons et octatonique', note: 'Les couleurs de Debussy et de Messiaen.', omt: ['8.09', '8.10', '5.09'], autres: ['MT21C 32'] },
      { title: 'Rythmes du XXe siècle', note: 'Mesures changeantes, rythmes superposés.', omt: ['8.01', '11.06'] },
      { title: 'La série de douze sons', note: 'Écrire et transformer une série.', omt: ['9.01', '9.02', '9.03'] },
      { title: 'La musique répétitive', note: 'Boucles, déphasages, processus : le minimalisme.', omt: [], autres: ['MT21C 35'] },
    ],
  },
  {
    title: 'Orchestrer',
    goal: 'Répartir une musique entre les instruments de l’orchestre.',
    lessons: [
      { title: 'Principes d’orchestration', note: 'Doubler, mélanger, équilibrer les registres.', omt: ['10.01'] },
      { title: 'Couleurs de l’orchestre', note: 'Faire évoluer le timbre au fil d’une phrase.', omt: ['10.02'] },
      { title: 'Du piano à l’orchestre', note: 'Traduire une pièce pour piano.', omt: ['10.03'] },
    ],
  },
];

/** Toutes les leçons du plan, dans l'ordre, avec leur numéro (1, 2, 3…) et leur partie. */
export const allLessons = plan.flatMap((part, p) =>
  part.lessons.map((lesson) => ({ ...lesson, part: part.title, partNumber: p + 1 })),
).map((l, i) => ({ ...l, number: i + 1 }));

/** Place d'une leçon publiée dans le plan. Erreur de build si elle n'y figure pas. */
export function placeOf(slug: string) {
  const found = allLessons.find((l) => l.slug === slug);
  if (!found) throw new Error(`La leçon « ${slug} » n’est pas dans le plan : ajoute-la dans src/data/cursus.ts.`);
  return found;
}
