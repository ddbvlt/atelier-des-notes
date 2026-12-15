# Le plan du cursus

Le plan est dans [`src/data/cursus.ts`](../src/data/cursus.ts) : 63 leçons en 10 parties. C’est lui qui décide de l’ordre des leçons, de leur numéro, de la partie affichée et des liens « précédente / suivante ». Ce document explique comment il a été construit.

## Les sources comparées

| Source | Ce qu’on en retient |
| --- | --- |
| [*Open Music Theory*, 2e édition](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_%28Gotham_et_al.%29) (OMT) | La source principale des contenus : 14 chapitres, environ 130 sections, des fondamentaux à l’orchestration. Chaque leçon du plan indique les sections dont elle s’inspire (champ `omt`). |
| [*Music Theory for the 21st-Century Classroom*](https://musictheory.pugetsound.edu/mt21c/MusicTheory.html) (MT21C, Robert Hutchinson) | Un ordre différent : la forme des chansons pop arrive tôt (chapitre 12), avant la basse chiffrée (16) ; l’écriture à quatre voix et le contrepoint arrivent tard (26 à 30). Il traite aussi l’impressionnisme et le minimalisme. |
| [Ableton Learning Music](https://learningmusic.ableton.com/fr/) | On commence par le rythme (les « beats »), puis notes et gammes, accords, lignes de basse, mélodies, structure. On apprend en fabriquant, sur des morceaux connus. |
| [musictheory.net](https://www.musictheory.net/lessons) | Des leçons très courtes, une notion à la fois. |

Seuls l’ordre et les idées de ces sources sont repris : les textes, exemples et schémas sont écrits pour ce projet.

## Les principes

1. **Le son d’abord.** Chaque notion s’entend avant de s’écrire : chaque leçon commence par écouter, et chaque quiz a des questions à l’oreille. L’annexe d’entraînement de l’oreille d’OMT (chapitre 14) n’est donc pas une partie à part : elle est répartie dans toutes les leçons.
2. **Le rythme tôt.** OMT et la plupart des manuels commencent par les hauteurs et placent le rythme au milieu des fondamentaux. Ableton commence par lui. Ici, le rythme forme la partie 2, juste après les trois leçons pour se repérer entre les notes.
3. **La chanson avant la sonate.** La forme couplet-refrain arrive dès la fin de la partie rythme (compter les mesures d’une chanson, c’est déjà repérer ses sections), comme dans MT21C. Les formes classiques (binaire, ternaire, rondo, sonate) viennent bien plus tard.
4. **Pop, jazz et classique ensemble.** Dans la partie « Les enchaînements », la grille à quatre accords, le blues et le ii–V–I sont étudiés à côté des cadences classiques : ce sont les mêmes fonctions (repos, tension, préparation), entendues dans des styles différents.
5. **Une notion par leçon, en spirale.** Une notion revient plus tard, plus complète : les tierces (leçon 17) puis tous les intervalles (18) ; l’horloge des douze notes (leçon 1) puis l’horloge en nombres pour la musique atonale (partie 9) ; les triades (19) puis les médiantes et le Tonnetz (partie 8).
6. **L’écriture savante plus tard.** L’écriture à quatre voix et le contrepoint servent surtout à qui compose ou passe un examen. Ils forment la partie 6, après qu’on a entendu et utilisé les accords.
7. **Finir par arranger.** La dernière partie réunit les voicings et l’orchestration (chapitre 10 d’OMT) : répartir une musique entre plusieurs instruments, l’aboutissement concret de tout le reste.

## Ce qui est regroupé

Plusieurs sections d’OMT forment une seule leçon quand elles traitent la même idée sous plusieurs angles. Par exemple :

- les cinq espèces de contrepoint (2.03 à 2.06) deviennent une leçon, « Le contrepoint fleuri » ;
- les sections sur la prolongation de la tonique (4.06, 4.08, 4.09, 4.10) deviennent « Prolonger la tonique » ;
- les marches harmoniques, éparpillées entre les schémas galants (2.13) et le chromatisme (5.10 à 5.12), sont réunies en une leçon ;
- les grilles pop (7.07, 7.09 à 7.11) deviennent « Quatre accords pour mille chansons ».

## Ce qui est ajouté

| Leçon | Source |
| --- | --- |
| Lignes de basse | Ableton (Lignes de basse), MT21C 14 |
| Une mélodie sur des accords | Ableton (Mélodies), MT21C 11, OMT 7.03 |
| La musique répétitive | MT21C 35 |

## Ce qui est laissé de côté

| Sections d’OMT | Pourquoi |
| --- | --- |
| 1.01, 1.07 (introduction, autres aspects de la notation) | Repris au fil des leçons, là où on en a besoin. |
| 2.07, 2.08 (exercices du *Gradus ad Parnassum*, style du XVIe siècle) | Des exercices d’écriture très spécialisés. |
| 4.13 (accords de septième de préparation) | Regroupé avec « Sixte et médiante ». |
| 5.05 (élision harmonique) | Une notion d’analyse fine, peu utile pour entendre ou jouer. |
| 6.07 (théorie accord-gamme) | Utile à l’improvisation jazz ; pourra s’ajouter à la partie « Arranger ». |
| 7.14 (toniques fragiles, absentes, émergentes) | Suppose une bonne pratique de l’analyse pop ; pourra s’ajouter plus tard. |
| 9.04, 9.05 (analyses de Webern, histoire du sérialisme) | Des exemples et du contexte, à citer dans la leçon sur la série plutôt qu’en leçons à part. |
| 11.05 (hypermesure) | Notion avancée ; on l’abordera dans « Couplet, refrain, pont » (des groupes de 4 ou 8 mesures). |
| Chapitres 11 à 13 (doublons du rythme, anthologie, cahier d’exercices) | Le chapitre 11 reprend des sections déjà comptées ; l’anthologie et le cahier sont des réservoirs d’exemples. |
| Chapitre 14 (entraînement de l’oreille) | Réparti dans toutes les leçons (principe 1). |

## Les leçons déjà publiées

Les quatre premières leçons ont été écrites avant ce plan. Elles y trouvent leur place : 1 (demi-tons), 2 (portée), 17 (tierces) et 19 (triades). Elles restent accessibles dans l’ordre où elles ont été écrites : chacune n’utilise que des notions vues dans les précédentes (voir la [ligne éditoriale](ligne-editoriale.md#notions-déjà-expliquées)). Quand une leçon du plan est écrite plus tard, vérifie qu’elle ne suppose rien qui n’ait été expliqué avant elle.

## Ajouter ou déplacer une leçon

- Pour publier une leçon prévue : écris son fichier `.mdx`, puis ajoute `slug: '<slug>'` à sa ligne dans `src/data/cursus.ts`.
- Pour déplacer ou ajouter une leçon : modifie le plan. Les numéros, les parties et les liens précédente / suivante suivent tout seuls.
- Un test (`src/data/cursus.test.ts`) vérifie que chaque leçon publiée figure une fois dans le plan, et le build échoue sinon.
