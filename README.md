# L’Atelier des notes

Un cours visuel et interactif de théorie musicale, en français. Chaque leçon montre **les mêmes notes en même temps sur quatre vues reliées** : l’horloge chromatique des 12 notes, la portée en clé de sol, un clavier de deux octaves et un piano roll. Les couleurs gardent toujours le même sens : corail pour la fondamentale (ou la note de départ, ou la note grave), violet pour la tierce (ou l’arrivée, ou la note aiguë), vert pour la quinte.

Chaque leçon a trois onglets :

- **Découvrir** : quelques étapes courtes, chacune avec ses notes à écouter et à regarder ;
- **Expérimenter** : un atelier à manipuler, avec trois défis ;
- **À toi de jouer** : un quiz de 5 questions, à l’oreille (vues voilées) et à l’œil (une seule vue visible).

La progression (étapes vues, défis réussis, meilleur score) est enregistrée dans le navigateur. Une leçon est terminée quand toutes les étapes ont été vues, les 3 défis réussis et le quiz obtenu avec au moins 4/5.

Le site est construit avec [Astro](https://astro.build/) (pages statiques) et des îlots [React](https://react.dev/) pour tout ce qui est interactif.

## Ligne éditoriale

Le plan du cursus (13 parties, 73 leçons, la chanson d’abord) et les raisons de ses choix sont dans [`docs/cursus.md`](docs/cursus.md) ; l’analyse de Hooktheory, qui a inspiré la partie « Composer une chanson », est dans [`docs/analyse-hooktheory.md`](docs/analyse-hooktheory.md).

Le lecteur MIDI (`/lecteur/`) est décrit dans [`docs/lecteur-midi.md`](docs/lecteur-midi.md).

Les représentations (les quatre vues, les figures, et les idées pour les leçons à venir) sont décrites dans [`docs/representations.md`](docs/representations.md).

La version complète, avec les règles d’écriture, la liste des notions déjà expliquées, la liste de vérification avant publication et le journal des corrections, est dans [`docs/ligne-editoriale.md`](docs/ligne-editoriale.md). En résumé :

- **Un objectif observable par leçon.** Formuler ce que la personne pourra distinguer, expliquer ou refaire après avoir manipulé les exemples. Garder les précisions secondaires dans un court encadré repliable.
- **Montrer la relation avant de l’expliquer.** Mettre les exemples et le schéma au premier plan. Quand une note descend, la grille se déplace avec elle, le trajet se raccourcit et le son change. Le texte attire l’attention sur ce qu’il faut regarder ou écouter.
- **Comparer avec une intention.** Faire varier une note à la fois pour isoler l’effet, puis donner un exemple sur un autre point de départ pour retrouver la même relation. Dans la leçon sur les tierces, do–mi♭ et ré–fa permettent ce deuxième geste.
- **Faire manipuler directement la notion.** Les interactions servent à déplacer, écouter, comparer ou reconstruire un exemple. Le parcours actuel privilégie ces démonstrations et réserve les exercices à des gestes qui apporteraient une pratique nouvelle.
- **Écrire pour la lecture à l’écran.** Des titres qui nomment l’idée, des consignes brèves, des noms de notes en français et des couleurs associées à des rôles visibles. Les libellés, les positions et les nombres portent aussi l’information. L’interface se lit sur téléphone et les commandes principales sont accessibles au clavier.
- **Garder une navigation libre.** Chaque leçon a son propre lien et se lit à son rythme. Storylingua est une référence pour le rythme de lecture, la hiérarchie visuelle et l’usage des couleurs. Ici, le format est celui d’un atelier consultable par notion.

## Lancer le site en local

Il faut [Node.js](https://nodejs.org/) 22 (voir `.node-version`).

```bash
npm install
```

```bash
npm run dev
```

Le site s’ouvre sur http://localhost:4321. Les autres commandes :

| Commande | Effet |
| --- | --- |
| `npm run build` | construit le site statique dans `dist/` |
| `npm run preview` | sert le contenu de `dist/` pour vérifier le build |
| `npm test` | lance les tests de la logique musicale (vitest) |

## Où se trouve quoi

```
src/
  content/lessons/*.mdx   ← les leçons (texte, étapes, quiz)
  data/cursus.ts          ← le plan du cursus : parties, ordre des leçons, leçons « bientôt » (testé)
  lib/music.ts            ← logique musicale pure : notes, intervalles, triades (testée)
  lib/scene.ts            ← la « scène » : notes affichées et lecture du contenu (testée)
  lib/portee.ts           ← lire une note sur la portée : lignes, interlignes, explications (testée)
  lib/ecriture.ts         ← raccourcis pour écrire les notes d’une leçon
  lib/store.ts            ← état partagé entre îlots (nanostores)
  lib/progress.ts         ← progression dans localStorage
  components/
    Scene.tsx             ← les 4 vues + Écouter / Arrêter / MIDI + lecture du contenu
    Clock.tsx Staff.tsx Keyboard.tsx PianoRoll.tsx
    Stepper.tsx           ← onglet Découvrir
    LabDemiTons.tsx LabIntervalles.tsx LabTriades.tsx LabPortee.tsx LabClavier.tsx LabPulsation.tsx  ← ateliers et défis
    RhythmStage.tsx rythme-audio.ts  ← la frise des leçons de rythme et son lecteur (métronome)
    Quiz.tsx              ← onglet À toi de jouer
    audio.ts midi.ts      ← son (Tone.js + synthé de secours) et export MIDI
    lecteur/              ← le lecteur MIDI (Lecteur, Roll, MiniClock, engine, couleurs)
  lib/clavier.ts          ← se repérer sur le clavier, numéros d’octave (testé)
  lib/rythme.ts           ← pulsation, tempo, temps forts, lecture des tapes (testé)
  lib/smf.ts              ← lire et écrire un fichier MIDI (testé)
  lib/harmonie.ts         ← tonalité, accords, chiffres romains, rôle des notes (testé)
  lib/exemples-midi.ts    ← les morceaux d’exemple du lecteur
  pages/                  ← accueil, /lecons/[slug]/, /lecteur/, /a-propos/
```

## Ajouter une leçon

1. Crée un fichier `src/content/lessons/mon-sujet.mdx`. Le nom de fichier n’a pas d’importance : l’adresse vient du champ `slug` (`/lecons/mon-sujet/`).
2. Remplis l’en-tête (entre les `---`), puis écris les trois onglets.
3. Dans `src/data/cursus.ts`, ajoute `slug: 'mon-sujet'` à la ligne de la leçon (ou ajoute la ligne dans la bonne partie). Le plan décide du numéro, de la partie et des liens précédente / suivante : voir [`docs/cursus.md`](docs/cursus.md).
4. Lance `npm run dev` et vérifie la leçon dans le navigateur.
5. Relis la [liste de vérification](docs/ligne-editoriale.md#avant-de-publier-une-leçon) de la ligne éditoriale, puis ajoute les notions de la leçon au tableau des notions déjà expliquées.

Les notes s’écrivent en notation anglaise : `C4` = do4 (do central), `Eb4` = mi♭4, `F#4` = fa♯4, `Bbb4` = si♭♭4, `Fx4` = fa double dièse. Chaque note d’une scène est une liste `[note, rôle, début, durée]`, avec le début et la durée en temps (1 temps = 0,5 s). Rôles : `0` corail, `1` violet, `2` vert, `3` gris neutre.

Exemple commenté :

```mdx
---
title: Les quintes                # titre affiché
slug: quintes                     # adresse : /lecons/quintes/
duration: 5 min
kicker: Sept demi-tons            # petite ligne au-dessus du titre
intro: "Une phrase qui présente la leçon."   # entre guillemets si le texte contient « : »
takeaway: "Ce qu’il faut retenir, en une ou deux phrases."
legend: [Note grave, Note aiguë]  # noms des couleurs : corail, violet, vert
steps: 2                          # nombre d’étapes de « Découvrir »
mainView: clock                   # vue montrée d’abord sur mobile : clock, staff, keyboard ou roll
readingMode: intervalle           # « distance » si les intervalles n’ont pas encore été vus : la lecture ne donne que les demi-tons
resources:
  - title: Un lien utile
    url: https://example.org/
    note: pourquoi il est utile
source:                           # chapitre d’Open Music Theory adapté
  title: Intervals
  url: https://viva.pressbooks.pub/openmusictheory/chapter/intervals/
---
import Stepper from '../../components/Stepper.tsx';
import Quiz from '../../components/Quiz.tsx';
import { deuxNotes, puisEnsemble } from '../../lib/ecriture';

{/* Onglet Découvrir : une liste d'étapes. */}
export const etapes = [
  {
    titre: 'Do et sol',
    texte: `Compte les noms : do, ré, mi, fa, sol. **Cinq** noms, c’est une quinte.`,
    notes: deuxNotes('C4', 'G4'),          // do puis sol
    vue: 'clock',                          // facultatif : vue montrée sur mobile pour cette étape
    comptes: [['C4', 'G4']],               // facultatif : figure « les deux comptes » sous le texte
    cle: 'sol',                            // facultatif : 'sol' (par défaut), 'fa' ou 'deux' (grande portée)
  },
  {
    titre: 'Ensemble',
    texte: `Les deux notes ensemble sonnent « vide » et stable.`,
    notes: [['C4', 0, 0, 2], ['G4', 1, 0, 2]],   // écrit à la main : ensemble, pendant 2 temps
    // sur la grande portée, un 5e élément impose la portée : ['C4', 0, 0, 2, 'fa']
    lecture: { titre: 'La quinte juste', sous: '7 demi-tons' },  // texte imposé (facultatif)
  },
];

{/* Onglet À toi de jouer : on tire 3 questions « oreille » et 2 questions « œil ». */}
export const oreille = [
  { notes: puisEnsemble('C4', 'G4'), question: 'Quinte ou quarte ?', choix: ['Quinte', 'Quarte'], reponse: 'Quinte' },
  { notes: puisEnsemble('C4', 'F4'), question: 'Quinte ou quarte ?', choix: ['Quinte', 'Quarte'], reponse: 'Quarte' },
  // … au moins 3 questions
];
export const oeil = [
  {
    notes: deuxNotes('D4', 'A4'),
    question: 'Combien de demi-tons ?',
    choix: ['5', '6', '7'],
    reponse: '7',
    montrer: ['clock'],        // vues visibles : clock, staff, keyboard, roll, reading
    explication: 'Compte les heures sur l’horloge.',
    // cle: 'fa',          // facultatif : clé de la portée
    // cacherNoms: true,   // facultatif : la portée n’écrit pas le nom des notes avant la réponse
  },
  // … au moins 2 questions
];

<Decouvrir>
  <Stepper client:load lesson="quintes" etapes={etapes} />
</Decouvrir>

<Experimenter>
  {/* Un atelier est un composant React (voir LabIntervalles.tsx pour un modèle). */}
</Experimenter>

<AToi>
  <Quiz client:visible lesson="quintes" oreille={oreille} oeil={oeil} />
</AToi>
```

Pour changer la répartition du quiz, passe `nbOreille` et `nbOeil` à `Quiz` (par exemple `nbOreille={2} nbOeil={3}` dans la leçon sur la portée, qui est surtout une leçon de lecture).

`Decouvrir`, `Experimenter` et `AToi` n’ont pas besoin d’être importés : la page de leçon les fournit. Dans les textes, `**gras**` et `*italique*` sont reconnus ; une ligne vide fait un nouveau paragraphe.

Un atelier (onglet Expérimenter) demande un peu de code : copie `src/components/LabIntervalles.tsx`, adapte la scène et les trois défis (chaque défi a un identifiant, un texte et une condition de réussite).

## Déploiement sur Cloudflare Pages

Le projet Pages est déjà relié au dépôt GitHub : chaque push sur `main` publie le site, et chaque branche ou pull request reçoit une adresse d’aperçu. Avec ce passage à Astro, les réglages de build du projet doivent être :

| Réglage | Valeur |
| --- | --- |
| Framework preset | **Astro** |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(vide)* |
| Variable d’environnement | `NODE_VERSION` = `22` *(seulement si le build ne lit pas `.node-version`)* |

Astro 7 demande Node 22.23.4 ou plus récent. Cloudflare lit normalement `.node-version` ; si le build échoue sur la version de Node, ajoute la variable `NODE_VERSION` (par exemple `22.23.5`) dans *Settings → Variables and Secrets* du projet Pages. Aucun adaptateur serveur n’est nécessaire : le site est entièrement statique.

## Sources et licences

- Contenu adapté d’[*Open Music Theory*, 2e édition](https://viva.pressbooks.pub/openmusictheory/) (Mark Gotham, Kyle Gullings, Chelsey Hamm, Bryn Hughes, Brian Jarvis, Megan Lavengood, John Peterson ; édition Erin K. Maher), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Le cursus s’en inspire sans suivre son ordre (voir [`docs/cursus.md`](docs/cursus.md)) ; chaque leçon cite son chapitre source.
- L’adaptation française, les exemples et les schémas sont publiés sous la même licence, CC BY-SA 4.0.
- Son : échantillons [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) (Alexander Holm, CC BY 3.0), servis par [Tone.js](https://tonejs.github.io/) (MIT). Si les échantillons ne se chargent pas, un petit synthé intégré prend le relais.
- Clé de sol : contour du glyphe de la police [Bravura](https://github.com/steinbergmedia/bravura) (Steinberg, SIL Open Font License 1.1).
- Inspirations pédagogiques : le découpage court de [musictheory.net](https://www.musictheory.net/), l’esprit « on manipule d’abord » d’[Ableton Learning Music](https://learningmusic.ableton.com/fr/), et la distinction numéro / qualité de [Music Theory for the 21st-Century Classroom](https://musictheory.pugetsound.edu/mt21c/). Aucun contenu de ces sites n’est repris.
