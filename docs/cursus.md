# Le plan du cursus

Le plan est dans [`src/data/cursus.ts`](../src/data/cursus.ts) : 73 leçons en 13 parties. C’est lui qui décide de l’ordre des leçons, de leur numéro, de la partie affichée et des liens « précédente / suivante ». Ce document explique comment il a été construit.

## Les sources comparées

| Source | Ce qu’on en retient |
| --- | --- |
| [*Open Music Theory*, 2e édition](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_%28Gotham_et_al.%29) (OMT) | La source principale des contenus : 14 chapitres, environ 130 sections, des fondamentaux à l’orchestration. Chaque leçon du plan indique les sections dont elle s’inspire (champ `omt`). |
| [*Music Theory for the 21st-Century Classroom*](https://musictheory.pugetsound.edu/mt21c/MusicTheory.html) (MT21C, Robert Hutchinson) | Un ordre différent : la forme des chansons pop arrive tôt (chapitre 12), avant la basse chiffrée (16) ; l’écriture à quatre voix et le contrepoint arrivent tard (26 à 30). Il traite aussi l’impressionnisme et le minimalisme. |
| [Ableton Learning Music](https://learningmusic.ableton.com/fr/) | On commence par le rythme (les « beats »), puis notes et gammes, accords, lignes de basse, mélodies, structure. On apprend en fabriquant, sur des morceaux connus. |
| [musictheory.net](https://www.musictheory.net/lessons) | Des leçons très courtes, une notion à la fois. |
| [Learn Music Theory](https://thinkspace.ac.uk/courses/learn-music-theory/) (ThinkSpace Education, Guy Michelmore ; cours vidéo payant) | Une théorie tournée vers la pratique : on improvise et on compose dès la deuxième partie, les accords empruntés et les modes viennent après. Beaucoup d’exercices : oreille par niveaux, questions tirées au hasard, clavier où l’on construit gammes et accords, une piste guitare en parallèle. Analyse ci-dessous. |
| *Hooktheory I* (Miyakawa, Carlton, Anderson, 2016 ; livre commercial) | Penser en degrés et en chiffres romains, le rôle de chaque accord dans une chanson, la mélodie lue par rapport à l’accord du moment. Analyse détaillée dans [`analyse-hooktheory.md`](analyse-hooktheory.md). |

Seuls l’ordre et les idées générales de ces sources sont repris : les textes, exemples et schémas sont écrits pour ce projet.

## Deux chemins : la chanson d’abord, l’écriture savante ensuite

| Parties | Chemin | Ce qu’on sait faire à la fin |
| --- | --- | --- |
| 1. Les hauteurs · 2. Le rythme | Les bases | Se repérer entre les notes, lire une portée, sentir et lire un rythme. |
| 3. Degrés et accords · 4. Les accords d’une chanson · 5. La mélodie | La chanson | Analyser une chanson en degrés : ses accords, leur rôle, et ce que fait la mélodie dessus. |
| 6. Composer une chanson | La chanson | Écrire une chanson complète : boucle, groove, accroche, sections, arrangement. |
| 7. Blues et jazz · 8. Couleurs et modes | Élargir | Septièmes, blues, ii–V–I, modes, emprunts, modulations. |
| 9. L’harmonie classique · 10. Écrire à plusieurs voix · 11. La forme classique | L’écriture savante | Basse chiffrée, conduite des voix, contrepoint, grandes formes. |
| 12. Au-delà de la tonalité · 13. Orchestrer | Prolongements | Analyser la musique atonale ; répartir une musique entre les instruments de l’orchestre. |

Les parties 1 à 6 forment un parcours complet : on peut s’arrêter là et savoir composer une chanson. La suite reprend les mêmes idées (repos, tension, préparation) avec le vocabulaire et les règles de la musique écrite.

## Les principes

1. **Le son d’abord.** Chaque notion s’entend avant de s’écrire : chaque leçon commence par écouter, et chaque quiz a des questions à l’oreille. L’annexe d’entraînement de l’oreille d’OMT (chapitre 14) n’est donc pas une partie à part : elle est répartie dans toutes les leçons.
2. **La pop comme premier chemin.** C’est la musique que la plupart des élèves écoutent et veulent jouer. Ses règles sont simples (sept accords, quelques fonctions) et on les entend partout. Le classique arrive ensuite, comme un approfondissement des mêmes fonctions plutôt que comme un point de départ. C’est l’ordre de Hooktheory et d’Ableton ; OMT fait l’inverse.
3. **Penser en degrés.** Dès la partie 3, notes et accords sont désignés par leur place dans la gamme (1 à 7, I à vi). Une chanson garde les mêmes numéros dans toutes les tonalités, et deux chansons se comparent directement. Les noms de notes restent affichés à côté.
4. **La fonction avant la règle.** Un accord se présente par ce qu’il fait (maison, préparation, cadence) et par ce qui le suit le plus souvent, mesuré sur un corpus. Les règles d’écriture classiques viennent après, dans la partie 9.
5. **Le rythme tôt.** Le rythme forme la partie 2, juste après les notes : pas de groove ni de mélodie sans lui. Hooktheory lui consacre une page, OMT le place au milieu des fondamentaux.
6. **Composer, pas seulement analyser.** La partie 6 a un atelier dans chaque leçon. On y écrit une boucle, un groove, une mélodie, des sections, et on les entend tout de suite.
7. **Une notion par leçon, en spirale.** Une notion revient plus tard, plus complète : les fonctions des accords en pop (partie 4) puis les cadences classiques (partie 9) ; les notes de passage (partie 5) puis toutes les notes étrangères (partie 9) ; « Lignes de basse » (partie 4) puis la basse chiffrée (partie 9) ; l’horloge des douze notes (leçon 1) puis l’horloge en nombres (partie 12).
8. **Analyser sa propre musique.** Un lecteur MIDI, prévu à partir de la partie 3, montre les accords et le rôle de chaque note dans n’importe quel morceau (voir [`representations.md`](representations.md#le-lecteur-midi)).

## Ce qui est regroupé

Plusieurs sections d’OMT forment une seule leçon quand elles traitent la même idée sous plusieurs angles. Par exemple :

- les cinq espèces de contrepoint (2.03 à 2.06) deviennent une leçon, « Le contrepoint fleuri » ;
- les sections sur la prolongation de la tonique (4.06, 4.08, 4.09, 4.10) deviennent « Prolonger la tonique » ;
- les marches harmoniques, éparpillées entre les schémas galants (2.13) et le chromatisme (5.10 à 5.12), sont réunies en une leçon ;
- les grilles pop (7.07, 7.09 à 7.11) deviennent « Quatre accords pour mille chansons » ;
- les accords du 6e et du 3e degré (4.11 à 4.13) sont vus en pop, dans « Le vi, la couleur mineure » et « Préparer la cadence : ii et iii », et ne forment plus une leçon classique à part ;
- « Tonique, dominante, sous-dominante » rejoint « Les cadences classiques » : les fonctions ont déjà été vues en pop (partie 4), la partie 9 leur donne leurs noms classiques.

## Ce que l’on retient de Learn Music Theory

Le cours de ThinkSpace suit un ordre classique pour les fondamentaux (hauteurs, gammes, accords, rythme, puis l’écriture), mais il met tout de suite la théorie au service du jeu : une partie entière s’appelle « la théorie en action » et commence par improviser. Seule la page de présentation a été lue ; les vidéos sont payantes.

| Idée du cours | Ce qu’on en fait ici |
| --- | --- |
| La notation arrive après le rythme et les accords | Déjà le cas pour l’essentiel : la portée est vue tôt, mais seulement en clé de sol ; les autres clés et la notation détaillée restent optionnelles. |
| Improviser sur ce qu’on vient d’apprendre | Nouvelle leçon « Improviser sur une grille » dans la partie Blues et jazz, et des défis d’improvisation dans les ateliers de la partie « Composer une chanson » (pentatonique sur une boucle). |
| Exercices d’oreille par niveaux (intervalles, rythmes, accords) | Les quiz des leçons ont déjà une partie à l’oreille. À ajouter plus tard : un entraînement libre, par niveaux, qui reprend les notions des leçons terminées. |
| Des questions tirées au hasard à chaque fois | Les quiz tirent déjà leurs questions ; à étendre aux défis. |
| Construire une gamme ou un accord sur un clavier cliquable | C’est le geste des ateliers (clavier et horloge cliquables). À garder pour chaque leçon d’accords. |
| Des vidéos sur les idées reçues, dont la réponse décide de la suite | Une question « vrai ou faux ? » en tête de certaines leçons, avec une explication selon la réponse. |
| Une piste guitare en parallèle | Une vue « manche de guitare » pour les accords et les gammes, à côté du clavier (voir [`representations.md`](representations.md)). |
| Badges et certificat | Laissé de côté : la progression enregistrée suffit. |

## Ce qui est ajouté

| Leçon | Source |
| --- | --- |
| Transposer | Hooktheory I ch. 1, OMT 1.12 |
| Le I, la maison · IV et V, les accords de cadence · Le vi, la couleur mineure · Préparer la cadence : ii et iii | Hooktheory I ch. 2 et 4, OMT 4.01, 7.07 |
| Lignes de basse | Hooktheory I ch. 5, Ableton (Lignes de basse), MT21C 14 |
| Notes stables, notes instables · Tension et résolution · Répéter, varier, décaler · Le rythme des paroles · Harmoniser une mélodie | Hooktheory I ch. 3, OMT 7.03, MT21C 11, Ableton (Mélodies) |
| Partie « Composer une chanson » (9 leçons) | Hooktheory I, Ableton (Accords, Lignes de basse, Structure), MT21C 12 et 15, OMT 7.04 à 7.06 |
| La musique répétitive | MT21C 35 |
| Improviser sur une grille | OMT 6.07, Learn Music Theory (ThinkSpace) module 6 |

## Ce qui est laissé de côté

| Sections d’OMT | Pourquoi |
| --- | --- |
| 1.01, 1.07 (introduction, autres aspects de la notation) | Repris au fil des leçons, là où on en a besoin. |
| 2.07, 2.08 (exercices du *Gradus ad Parnassum*, style du XVIe siècle) | Des exercices d’écriture très spécialisés. |
| 4.13 (accords de septième de préparation) | Regroupé avec « Préparer la cadence : ii et iii ». |
| 5.05 (élision harmonique) | Une notion d’analyse fine, peu utile pour entendre ou jouer. |
| 6.07 (théorie accord-gamme) | Utile à l’improvisation jazz ; pourra s’ajouter à la partie « Blues et jazz ». |
| 7.14 (toniques fragiles, absentes, émergentes) | Suppose une bonne pratique de l’analyse pop ; pourra s’ajouter plus tard. |
| 9.04, 9.05 (analyses de Webern, histoire du sérialisme) | Des exemples et du contexte, à citer dans la leçon sur la série plutôt qu’en leçons à part. |
| 11.05 (hypermesure) | Notion avancée ; on l’abordera dans « Couplet, refrain, pont » (des groupes de 4 ou 8 mesures). |
| Chapitres 11 à 13 (doublons du rythme, anthologie, cahier d’exercices) | Le chapitre 11 reprend des sections déjà comptées ; l’anthologie et le cahier sont des réservoirs d’exemples. |
| Chapitre 14 (entraînement de l’oreille) | Réparti dans toutes les leçons (principe 1). |

## Les leçons déjà publiées

Les quatre premières leçons ont été écrites avant ce plan. Elles y trouvent leur place : 1 (demi-tons), 2 (portée), 12 (tierces) et 13 (triades). La leçon 3 (clavier et octaves) est la première écrite d’après le plan. Elles restent accessibles dans l’ordre où elles ont été écrites : chacune n’utilise que des notions vues dans les précédentes (voir la [ligne éditoriale](ligne-editoriale.md#notions-déjà-expliquées)). Quand une leçon du plan est écrite plus tard, vérifie qu’elle ne suppose rien qui n’ait été expliqué avant elle.

## Ajouter ou déplacer une leçon

- Pour publier une leçon prévue : écris son fichier `.mdx`, puis ajoute `slug: '<slug>'` à sa ligne dans `src/data/cursus.ts`.
- Pour déplacer ou ajouter une leçon : modifie le plan. Les numéros, les parties et les liens précédente / suivante suivent tout seuls.
- Un test (`src/data/cursus.test.ts`) vérifie que chaque leçon publiée figure une fois dans le plan, et le build échoue sinon.
