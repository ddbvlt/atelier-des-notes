# Les représentations

Ce document recense les façons de montrer la musique dans L’Atelier des notes : celles qui existent, et les idées pour les leçons à venir. Il complète la [ligne éditoriale](ligne-editoriale.md).

## Principe : la scène, et le reste ailleurs

La **scène** montre toujours les mêmes notes de quatre façons reliées : l’horloge, la portée, le clavier et le piano roll. Elle reste à quatre vues. Une cinquième surchargerait l’écran, surtout sur téléphone, où une seule vue est affichée à la fois.

Une représentation propre à une notion se place ailleurs, à l’un de ces trois endroits :

1. **Une figure dans le texte** d’une étape : un petit schéma sous le paragraphe qui l’explique, comme dans un manuel. Elle suit l’étape et ne change pas quand on clique.
2. **Un outil dans l’atelier** (onglet Expérimenter) : la figure suit les notes que l’élève choisit.
3. **Une fiche mémo** en fin de leçon : un tableau qui résume la leçon, à garder ou à imprimer.

Une représentation n’est utile que si le texte s’en sert : l’étape doit dire ce qu’il faut y regarder.

## Les quatre vues de la scène

| Vue | Ce qu’elle montre | Ce qu’elle ne montre pas |
| --- | --- | --- |
| **Horloge** | Les douze notes de l’octave placées comme les heures d’un cadran, do en haut, en montant dans le sens des aiguilles d’une montre. Un demi-ton = une heure. Les accords y dessinent des polygones. | L’octave (un do grave et un do aigu tombent sur la même heure) et l’écriture (ré♯ et mi♭ sont la même heure). |
| **Portée** | L’écriture : nom de note, altérations, empilement des notes jouées ensemble. En clé de sol par défaut, en clé de fa ou en grande portée selon la scène (`cle`). | Le nombre de demi-tons. |
| **Clavier** | Les touches, blanches et noires, et donc les demi-tons. Deux octaves (do4 à si5) par défaut ; il s’étend vers le grave ou l’aigu quand les notes de la scène en sortent. | L’écriture (ré♯ ou mi♭ ?). |
| **Piano roll** | Le temps : quand chaque note commence et combien elle dure. | L’écriture. |

**Sur le mot « horloge ».** Ce n’est pas un terme officiel en français : on dit aussi *cercle chromatique*. L’image vient des manuels anglophones, où l’on parle de *clock face*. Open Music Theory l’utilise ainsi dans son chapitre 8 (*Pitch and Pitch Class*, *Intervals in Integer Notation*) et compare le calcul des intervalles au calcul des heures : de 9 h à 5 h, il y a 8 heures, jamais 4. Le site garde « horloge » et le définit dans la leçon 1. Le mot « cercle » est réservé au **cercle des quintes**, pour ne pas confondre les deux.

## Représentations en place

| Représentation | Leçon | Où | Ce qu’elle apporte |
| --- | --- | --- | --- |
| **Clé de fa et grande portée** (vue Portée, `cle: 'fa'` ou `cle: 'deux'`) | 4. Lire la portée | Dans la scène, à la place de la clé de sol | La même vue, avec une autre clé : rien de nouveau à apprendre à l’écran. Sur la grande portée, le do central va en clé de sol, sauf si la note impose sa portée. |
| **Atelier de lecture** (`LabPortee.tsx`) | 4. Lire la portée | Atelier | Une note sur la portée, les autres vues voilées ; après la réponse, la note repère de la clé s’affiche à côté et l’explication nomme la ligne ou l’interligne. |
| **Les deux comptes** (`DeuxComptes.tsx`) | 2. Entendre les tierces | Figure sous le texte des étapes (champ `comptes`), et atelier | En haut, les noms de notes comptés (ils donnent le nombre : tierce, seconde…). En bas, les demi-tons comptés touche par touche (ils donnent la qualité). Les deux lignes partagent la même échelle, une colonne par demi-ton : on voit que mi–fa est serré, et que do–ré♯ et do–mi♭ ont les mêmes demi-tons mais pas les mêmes noms. |

Pour ajouter la figure à une étape :

```js
{
  titre: 'Même son, autre intervalle',
  texte: `…`,
  notes: puisEnsemble('C4', 'D#4'),
  comptes: [['C4', 'D#4'], ['C4', 'Eb4']],   // une figure par paire [note grave, note aiguë]
}
```

## Idées pour les leçons existantes

| Leçon | Représentation | Où | Ce qu’elle apporterait |
| --- | --- | --- | --- |
| 1. Un demi-ton à la fois | **Échelle des demi-tons** : une marche par demi-ton, les tons en marches doubles | Figure dans le texte | Montre que mi–fa et si–do sont des demi-tons sans touche noire entre eux. Prépare l’échelle de la gamme majeure. |
| 3. Trois notes, un triangle | **Blocs empilés** : 4 + 3, 3 + 4, 3 + 3, 4 + 4 | Atelier | Le « bonhomme de neige » de l’accord : on voit la taille de chaque tierce. |
| 3. Trois notes, un triangle | **Tableau des quatre sortes d’accords** (tierces, demi-tons, forme sur l’horloge, son) | Fiche mémo | Résume la leçon d’un coup d’œil. |

## Idées pour les leçons à venir

Dans l’ordre du cursus (`src/data/cursus.ts`).

| Leçon à venir | Représentation | Où | Pourquoi |
| --- | --- | --- | --- |
| Clavier et octaves | **Clavier entier numéroté** (do1 à do7), avec l’étendue de la scène encadrée | Figure | Situe le do4 utilisé partout ailleurs. Attention : en France, le do central est souvent appelé do3 ; la leçon doit expliquer les deux numérotations. |
| Durées et mesures simples | **Arbre des durées** : une ronde = 2 blanches = 4 noires = 8 croches | Figure, fiche mémo | Les quatre vues montrent mal le rythme : c’est le plus gros manque actuel. |
| Durées et mesures simples | **Grille de pulsations** : une case par temps, les notes posées dessus, temps fort marqué | Scène des leçons de rythme (en ligne depuis la leçon 4) | Réalisée sous le nom de **frise** (`RhythmStage`) : les temps sont posés sur une échelle en secondes, si bien qu’un tempo plus rapide serre les points. À compléter pour construire un rythme case par case. Proche du piano roll, mais centré sur les temps plutôt que sur les hauteurs. |
| Mesures composées | **Grille 2 × 3 contre 3 × 2** : 6/8 et 3/4 avec les mêmes six croches groupées autrement | Figure, atelier | La différence se voit tout de suite et s’entend en accentuant les groupes. |
| Gammes majeures et degrés | **Échelle ton-ton-demi-ton-ton-ton-ton-demi-ton**, degrés numérotés | Figure, atelier (choisir la tonique) | Prolonge l’échelle de la leçon 1. Sur l’horloge, la gamme dessine un polygone à 7 côtés toujours de même forme. |
| Armures | **Cercle des quintes** | Atelier ou figure, jamais dans la scène | Indispensable pour les armures. On peut animer le passage de l’horloge au cercle : en sautant de 7 heures en 7 heures sur l’horloge, on parcourt le cercle des quintes. |
| Gammes mineures | **Les trois formes superposées** (naturelle, harmonique, mélodique), degrés modifiés en couleur | Figure, fiche mémo | Montre la différence sans la décrire longuement. |
| Intervalles (complet) | **Les deux comptes**, étendus à tous les intervalles, et **tableau nombre × qualité** | Atelier, fiche mémo | La figure existe déjà ; le tableau range tous les noms. |
| Triades sur les degrés | **Grille des 7 accords de la gamme**, colorés selon leur sorte (majeur, mineur, diminué) | Figure, fiche mémo | Prépare les chiffres romains. |
| Accords de septième | **Blocs empilés** à quatre étages | Atelier | Suite directe des blocs des triades. |
| Renversements et chiffrage | **Intervalles au-dessus de la basse**, avec le chiffrage à côté (6, 6/4, 7, 6/5…) | Figure | Explique d’où viennent les chiffres. |

## Plus loin dans Open Music Theory

| Partie | Représentation | Pourquoi |
| --- | --- | --- |
| Harmonie, enchaînements d’accords | **Tonnetz** : un réseau où chaque accord est un triangle, et où deux accords voisins partagent deux notes | Suite naturelle des triangles déjà dessinés sur l’horloge. Montre pourquoi certains enchaînements sont « doux ». |
| Écriture à quatre voix | **Lignes de conduite des voix** : chaque voix relie sa note d’un accord à la suivante | Rend visibles les mouvements parallèles, contraires, et les notes communes. |
| Orchestration (chapitre 10) | **Tessitures des instruments** sur le clavier, et **une couleur par instrument** dans le piano roll | C’est ce que le chapitre décrit avec des mots : comment répartir un accord entre les instruments, et dans quels registres. |

## Inspirées de Hooktheory, et plus loin

L'analyse complète est dans [`analyse-hooktheory.md`](analyse-hooktheory.md). Hooktheory montre tout dans une seule figure : un piano roll en degrés, avec une couleur fixe par degré. Le site va plus loin de quatre façons.

| Représentation | Où | Ce qu'elle apporte |
| --- | --- | --- |
| **Couleur selon le rôle dans l'accord du moment** : corail pour la fondamentale, violet pour la tierce, vert pour la quinte, gris hors de l'accord, avec le numéro du degré écrit sur la note | Les quatre vues, à partir de la partie 5 | On voit si une note de mélodie est stable sans faire le calcul. La couleur change quand l'accord change, même si la note reste la même. |
| **Horloge relative** : la tonique en haut, la gamme toujours de la même forme, les accords de la gamme en triangles à l'intérieur | Vue horloge, réglage « par rapport à la tonique » | Rend visible la notation relative : transposer, c'est faire tourner les noms autour d'une forme fixe. |
| **Ruban d'accords** sous le piano roll : un bloc par accord, en chiffres romains et avec son nom, coloré selon sa fonction (repos, préparation, cadence) | Piano roll, parties 4 à 6 | Relie la mélodie aux accords qui sont dessous. |
| **Courbe de tension** sous la mélodie : elle monte quand une note est instable, et plus encore sur un temps fort ; elle redescend à la résolution | Figure et atelier, partie 5 | Montre où une phrase se tend et où elle se résout. |
| **Carte des enchaînements** : les accords de la gamme en nœuds, une flèche plus épaisse pour un enchaînement plus fréquent dans un corpus ouvert | Atelier, partie 4 | On entend les suites possibles en cliquant ; les fréquences sont des tendances mesurées, pas des règles. |
| **Motifs reliés** : les passages semblables d'une mélodie encadrés et reliés, avec le décalage indiqué (« même motif, un degré plus bas ») | Figure, partie 5 | Rend visibles la répétition, la répétition modifiée et la marche. |
| **Plan de chanson** : une frise des sections, une ligne par instrument, une courbe d'énergie | Atelier, partie 6 | Montre l'arrangement en couches et l'effet d'un pré-refrain. |

### Le lecteur MIDI

Un outil à part, accessible depuis toutes les leçons à partir de la partie 3.

- **Ouvrir** un fichier MIDI : les exemples du site, des œuvres du domaine public, ou un fichier de l'élève. Le fichier est lu dans le navigateur et n'est envoyé nulle part.
- **Jouer** le morceau avec le piano échantillonné. La tête de lecture fait défiler la scène : horloge, portée, clavier et piano roll montrent les notes qui sonnent.
- **Reconnaître** la tonalité (profil des degrés sur tout le morceau) et les accords (comparaison des notes de chaque temps aux modèles de triades et de septièmes). Ils s'affichent dans le ruban d'accords, en noms et en chiffres romains. L'élève peut corriger la tonalité si la détection se trompe.
- **Colorer les notes** au choix :
  - *par rapport à la gamme* : chaque note porte son degré, les notes hors de la gamme sont marquées ;
  - *par rapport à l'accord* : fondamentale, tierce, quinte, septième, ou note étrangère à l'accord du moment.
- **Choisir les pistes** : afficher la mélodie seule, la basse seule ou tout ensemble, et couper le son d'une piste.
- **Résumer** le morceau : les accords les plus fréquents, les enchaînements, la part de notes stables dans la mélodie.

Une première version est en ligne à l’adresse `/lecteur/`. Ce qu’elle fait, ses choix d’interface et ses limites sont décrits dans [`lecteur-midi.md`](lecteur-midi.md).

### Le manche de guitare

Une vue à ajouter à côté du clavier pour les leçons d’accords et de gammes : six cordes, les cases, les notes colorées selon leur rôle. Idée reprise du cours Learn Music Theory de ThinkSpace, qui double chaque module d’une piste guitare.

## Règles pour une nouvelle représentation

- Elle garde le **code couleur** du site : corail pour la note de départ ou la fondamentale, violet pour l’arrivée ou la tierce, vert pour la quinte, gris pour le reste.
- Elle **n’emploie aucun mot pas encore vu** (voir la [liste des notions déjà expliquées](ligne-editoriale.md#notions-déjà-expliquées)), ou elle a un réglage pour le cacher (comme `qualite={false}` pour les deux comptes).
- Elle est lisible **sur téléphone** à 360 px de large.
- Ce qu’elle dit est aussi écrit en **texte** à côté du dessin, pour les lecteurs d’écran (le dessin est alors `aria-hidden`).
- Le calcul est dans `src/lib/music.ts` et a un **test** ; le composant ne fait que dessiner.
