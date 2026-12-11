# L’Atelier des notes

L’Atelier des notes est un cours visuel et interactif de théorie musicale en français. Il s’adresse aux personnes qui débutent, notamment celles qui composent ou produisent déjà avec un piano roll et veulent comprendre ce qu’elles voient et entendent. Le projet adapte des notions d’*Open Music Theory*, version 2, en leçons de quelques minutes où chaque notion se joue, s’écoute et se compare. [Ouvrir le cours](https://atelier-des-notes.pages.dev/)

## Le parcours actuel

| Leçon | Ce que la démonstration fait comprendre |
| --- | --- |
| [Demi-tons](https://atelier-des-notes.pages.dev/#demi-tons) | Chaque passage à la touche voisine vaut un demi-ton. Comparer mi–fa et do–ré montre pourquoi les touches blanches peuvent être séparées par des distances différentes. |
| [Intervalles](https://atelier-des-notes.pages.dev/#intervalles) | Le nombre de noms écrits et le nombre de demi-tons répondent à deux questions différentes. Do–mi♭ et do–ré♯ sonnent pareil sur le clavier, mais se nomment différemment. On peut écouter les notes successivement ou ensemble. |
| [Triades](https://atelier-des-notes.pages.dev/#triades) | Les qualités majeure, mineure, diminuée et augmentée se lisent dans les deux tierces empilées. Les exemples se jouent en accord ou en arpège. |

Le piano roll montre la hauteur et le temps. Les schémas ajoutent les informations qui se lisent moins bien sur cette grille, comme les noms de notes, le comptage des demi-tons et le rôle de chaque note dans l’accord. Les cases jouables font entendre la hauteur correspondante et la signalent sur la grille. Les exemples peuvent être téléchargés en MIDI pour être repris dans un logiciel de musique.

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
| [Ableton Learning Music · Triades majeures](https://learningmusic.ableton.com/fr/chords/major-triads.html) | La construction d’un accord par manipulation sur une grille inspire les comparaisons entre triades. Les schémas, les exemples MIDI et le son du site sont réalisés pour le projet. |

Une source complémentaire entre dans le cours quand elle apporte une meilleure manière de montrer une notion, un exemple qui éclaire une difficulté ou une manipulation utile. Son apport prend forme dans la leçon et sa référence figure dans les crédits.

L’adaptation pédagogique en français et ses exemples sont publiés sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Le manuel de référence est signé Mark Gotham, Kyle Gullings, Chelsey Hamm, Bryn Hughes, Brian Jarvis, Megan Lavengood et John Peterson, avec Erin K. Maher à l’édition. Chaque leçon crédite son chapitre source. Les médias externes peuvent avoir leurs propres licences, à vérifier avant toute réutilisation.

## Faire évoluer le site

Le prototype tient dans [`index.html`](index.html). Les leçons et leurs exemples sont décrits dans `const lessons`. Le piano roll et les schémas sont générés en JavaScript, l’écoute utilise Web Audio et les fichiers MIDI sont produits dans le navigateur. Ouvrir `index.html` suffit pour essayer le site en local.

Pour préparer une leçon, choisir d’abord la relation à faire observer, puis les exemples qui la rendent évidente. Vérifier que les étiquettes, les hauteurs, le schéma, la lecture et le MIDI décrivent le même exemple. Sur téléphone, vérifier que les boutons et les noms de notes restent lisibles. Un bon test pédagogique est de pouvoir retrouver la relation sur une autre note de départ après avoir observé la démonstration.

Cloudflare Pages publie automatiquement les changements de la branche `main`. Le site est statique, avec `index.html` à la racine du dépôt et aucune commande de compilation.
