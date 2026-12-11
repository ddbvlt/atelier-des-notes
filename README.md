# L’Atelier des notes

L’Atelier des notes est un cours visuel et interactif de théorie musicale en français. Il s’adresse aux personnes qui débutent, notamment celles qui composent ou produisent déjà avec un piano roll et veulent comprendre ce qu’elles voient et entendent. Le projet adapte des notions d’*Open Music Theory*, version 2, en leçons de quelques minutes où chaque notion se joue, s’écoute et se compare. [Ouvrir le cours](https://atelier-des-notes.pages.dev/)

## Le parcours actuel

| Leçon | Ce que la démonstration fait comprendre |
| --- | --- |
| [Demi-tons](https://atelier-des-notes.pages.dev/lecons/demi-tons/) | Chaque passage à la touche voisine vaut un demi-ton. Compare mi–fa, mi–fa♯ et si–do. |
| [Intervalles](https://atelier-des-notes.pages.dev/lecons/intervalles/) | Compte les noms écrits, puis les demi-tons. Do–mi♭ et do–ré♯ sonnent pareil sur le clavier et s’écrivent différemment sur la portée. |
| [Triades](https://atelier-des-notes.pages.dev/lecons/triades/) | Les deux tierces empilées dessinent un triangle. La transposition le fait tourner et le renversement change la basse sans changer le triangle. |

Le piano roll montre la hauteur et le temps, la portée montre l’écriture, l’horloge rend les distances visibles et le clavier relie les notes aux touches. Les quatre vues partagent la même scène. Les notes se jouent dans chaque vue et s’exportent en MIDI. La progression se conserve dans le navigateur. Une leçon est terminée lorsque toutes ses étapes ont été vues, que ses trois défis sont réussis et que le quiz atteint 4/5.

## Ligne éditoriale

- **Un objectif observable par leçon.** Formuler ce que la personne pourra distinguer, expliquer ou refaire après avoir manipulé les exemples. Garder les précisions secondaires dans un court encadré repliable.
- **Montrer la relation avant de l’expliquer.** Mettre les exemples et le schéma au premier plan. Quand une note descend, la grille se déplace avec elle, le trajet se raccourcit et le son change. Le texte attire l’attention sur ce qu’il faut regarder ou écouter.
- **Comparer avec une intention.** Faire varier une note à la fois pour isoler l’effet, puis donner un exemple sur un autre point de départ pour retrouver la même relation. Dans la leçon sur les tierces, do–mi♭ et ré–fa permettent ce deuxième geste.
- **Faire manipuler directement la notion.** Les interactions servent à déplacer, écouter, comparer ou reconstruire un exemple. Le parcours actuel privilégie ces démonstrations et réserve les exercices à des gestes qui apporteraient une pratique nouvelle.
- **Écrire pour la lecture à l’écran.** Des titres qui nomment l’idée, des consignes brèves, des noms de notes en français et des couleurs associées à des rôles visibles. Les libellés, les positions et les nombres portent aussi l’information. L’interface se lit sur téléphone et les commandes principales sont accessibles au clavier.
- **Garder une navigation libre.** Chaque leçon a son propre lien et se lit à son rythme. Storylingua est une référence pour le rythme de lecture, la hiérarchie visuelle et l’usage des couleurs. Ici, le format est celui d’un atelier consultable par notion.

## Sources et usage

| Source | Apport au projet |
| --- | --- |
| [*Open Music Theory*, version 2 · Pressbooks](https://viva.pressbooks.pub/openmusictheory/) et [édition LibreTexts](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_%28Gotham_et_al.%29) | Manuel de référence pour la progression et le vocabulaire. Le pilote adapte les chapitres sur les [demi-tons, tons et altérations](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_%28Gotham_et_al.%29/01%3A_Fundamentals/1.05%3A_Half_Steps_Whole_Steps_and_Accidentals), les [intervalles](https://viva.pressbooks.pub/openmusictheory/chapter/intervals/) et les [triades](https://viva.pressbooks.pub/openmusictheory/chapter/triads/). |
| [Robert Hutchinson · *Music Theory for the 21st-Century Classroom*](https://musictheory.pugetsound.edu/mt21c/IntervalsIntroduction.html) | La distinction entre le nombre et la qualité d’un intervalle prend la forme de deux schémas synchronisés. La distinction mélodique et harmonique se manipule directement sur le piano roll. |
| [Ableton Learning Music · Triades majeures](https://learningmusic.ableton.com/fr/chords/major-triads.html) | La construction d’un accord par manipulation sur une grille inspire les comparaisons entre triades. |
| [musictheory.net · Leçons](https://www.musictheory.net/lessons) | Le découpage court inspire les étapes et la formulation des consignes. |

Une source complémentaire entre dans le cours quand elle apporte une meilleure manière de montrer une notion, un exemple qui éclaire une difficulté ou une manipulation utile. Son apport prend forme dans la leçon et sa référence figure dans les crédits.

L’adaptation pédagogique en français et ses exemples sont publiés sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Le manuel de référence est signé Mark Gotham, Kyle Gullings, Chelsey Hamm, Bryn Hughes, Brian Jarvis, Megan Lavengood et John Peterson, avec Erin K. Maher à l’édition. Chaque leçon crédite son chapitre source. Les médias externes peuvent avoir leurs propres licences, à vérifier avant toute réutilisation.

Les échantillons [Salamander Grand Piano](https://github.com/Tonejs/audio/tree/master/salamander) d’Alexander Holm sont sous [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Ils sont chargés via Tone.js après activation de l’audio. Le synthétiseur Web Audio prend le relais pendant le chargement ou si les échantillons sont indisponibles.

## Lancer le site en local

Utiliser la version Node indiquée dans [`.node-version`](.node-version). Le projet utilise Astro en sortie statique, React et TypeScript. Les dépendances sont verrouillées dans `package-lock.json`.

```bash
npm ci
npm run dev
```

```bash
npm test
npm run check
npm run build
npm run preview
```

## Ajouter une leçon

Copier un fichier dans [`src/data/lessons/`](src/data/lessons/) et le renommer selon le slug souhaité. La collection Astro valide ces fichiers. Pour publier la leçon et l’intégrer aux liens précédent et suivant, ajouter le même slug à [`src/data/curriculum.json`](src/data/curriculum.json) avec `"available": true`. L’ordre du fichier définit celui de la navigation.

```jsonc
{
  "nav": "Une quinte",
  "time": "3 min",
  "kicker": "Fondamentaux · 3 min",
  "title": "Entendre la quinte juste",
  "intro": "Compare la position des deux notes sur la portée et l’horloge.",
  "legend": ["Départ", "Arrivée"],
  "takeaway": "Une quinte juste couvre sept demi-tons.",
  "steps": [
    {
      "title": "De do à sol",
      "text": "Repère do et sol, puis écoute les deux notes.",
      // Chaque ligne contient la note écrite, son rôle (0–2), son départ et sa durée en temps.
      "notes": [["C4", 0, 0, 2], ["G4", 1, 2, 2]]
    }
  ],
  "resources": [
    ["Open Music Theory · Intervals", "https://viva.pressbooks.pub/openmusictheory/chapter/intervals/", "Chapitre source."]
  ]
}
```

Retirer le commentaire avant d’enregistrer le fichier JSON. Les notes s’écrivent avec une lettre de `C` à `B`, une octave et, au besoin, `b`, `bb`, `#` ou `x`. Écrire `Eb4` pour mi♭ et `D#4` pour ré♯ préserve leur différence sur la portée. Une étape peut aussi fournir une `caption` et une rangée `namePath`. Le champ `activity` associe la leçon à un atelier et à un quiz existants. Pour créer de nouveaux défis, partir des modèles de [`Lab.tsx`](src/components/Lab.tsx) et [`Quiz.tsx`](src/components/Quiz.tsx).

Pour préparer une leçon, choisir d’abord la relation à faire observer, puis les exemples qui la rendent évidente. Vérifier que les étiquettes, les hauteurs, le schéma, la lecture et le MIDI décrivent le même exemple. Sur téléphone, vérifier que les boutons et les noms de notes restent lisibles. Un bon test pédagogique est de pouvoir retrouver la relation sur une autre note de départ après avoir observé la démonstration.

## Cloudflare Pages

| Réglage | Valeur |
| --- | --- |
| Branche de production | `main` |
| Préréglage | Astro |
| Commande de construction | `npm run build` |
| Dossier de sortie | `dist` |
| Dossier racine | Racine du dépôt |
| Node | [`.node-version`](.node-version) |

Une mise à jour de `main` lance automatiquement le déploiement. Exécuter les tests et le build avant de pousser un changement.
