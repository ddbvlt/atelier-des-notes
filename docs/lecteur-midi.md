# Le lecteur MIDI

Page `/lecteur/`. On ouvre un fichier MIDI (ou un exemple du site), on l’écoute, et le lecteur montre à chaque instant l’accord qui sonne et le rôle de chaque note : par rapport à la gamme, ou par rapport à l’accord.

Il sert à faire le lien entre les leçons et la musique que l’élève écoute : après « Le I, la maison » ou « Notes stables, notes instables », on ouvre une chanson et on retrouve les mêmes idées.

## Ce que l’écran montre

De haut en bas :

1. **Ouvrir** : un bouton « Ouvrir un fichier MIDI », une liste d’exemples, et le dépôt d’un fichier par glisser-déposer. Le fichier est lu dans le navigateur ; rien n’est envoyé.
2. **En-tête du morceau** : titre, tonalité (modifiable), mesure, tempo, durée.
3. **Les options d’affichage** :
   - la couleur des notes : « Selon la gamme » ou « Selon l’accord » ;
   - « Surligner l’accord et la gamme » (activé par défaut) : dans le piano roll, les lignes des notes de l’accord du moment sont surlignées en jaune, comme au surligneur ; celles des autres notes de la gamme restent claires ; celles hors de la gamme sont grisées.
4. **Le piano roll qui défile**, la tête de lecture fixe à un peu plus d’un quart de la largeur : on voit ce qui vient d’être joué et ce qui arrive.
   - En haut, le **ruban d’accords** : chiffre romain, nom de l’accord, et un trait de couleur qui donne sa fonction (repos, préparation, tension). L’accord qui sonne est encadré.
   - À gauche, un **clavier vertical** dont les touches s’allument quand elles sonnent.
   - La **mélodie** est en couleur pleine, l’accompagnement en clair.
   - Une **ligne de tension** en bas : une barre plus haute quand la mélodie joue une note hors de l’accord, encore plus haute sur un temps fort.
   - Toucher ou cliquer le piano roll déplace la lecture à cet endroit. Faire glisser le doigt (ou la souris) fait défiler la musique, aussi souplement qu’avec la barre de position : vers la gauche on avance, vers la droite on recule. Pendant le glissement le son se coupe, et la lecture reprend au lâcher. Un glissement vertical fait toujours défiler la page.
5. **Le panneau « maintenant »** : l’accord du moment en grand (chiffre romain, nom français et anglais, fonction), une petite horloge des 12 notes avec la tonique en haut, la gamme et l’accord dessinés, et une **phrase** qui explique la note de la mélodie :
   « Mi : tierce de Do. Note stable, sur un temps fort. »
   « Ré : n’est pas dans Do. Note instable, sur un temps moyen : elle crée une tension, qui se résout sur do. »
6. **La légende** du mode choisi, juste sous la phrase.
7. **Le transport** : lecture / pause, mesure précédente / suivante, barre de position, temps écoulé, vitesse (×0,5, ×0,75, ×1), zoom.
8. Deux volets repliés : **Pistes** (voir, entendre, choisir la piste de la mélodie) et **Résumé du morceau** (part de chaque accord, enchaînements fréquents, part de notes stables dans la mélodie).

## Les couleurs

Elles gardent le sens qu’elles ont dans tout le site.

| Mode | Corail | Violet | Vert | Autres |
| --- | --- | --- | --- | --- |
| Selon la gamme | degré 1 | degré 3 | degré 5 | autres degrés en gris ; notes hors de la gamme en blanc, contour gris en pointillés |
| Selon l’accord | fondamentale | tierce | quinte | septième en bleu ; notes hors de l’accord en blanc, contour gris en pointillés |

Une seule règle pour les notes : **le pointillé veut dire « en dehors »** (de la gamme ou de l’accord, selon le mode). Le reste est dit par le fond.

Le nom de la note et son degré (ou son rôle) sont écrits sur la note quand elle est assez grande : la couleur n’est jamais la seule information.

## Pédagogie

- **Voir la mélodie par rapport aux deux à la fois.** Les couleurs des notes répondent à une question (gamme ou accord), et le surlignage répond à l’autre : une note de la mélodie sur une ligne surlignée est une note de l’accord (stable) ; sur une ligne claire, elle reste dans la gamme mais crée une tension ; sur une ligne grisée, elle sort de la gamme. La ligne de tension, en bas, le confirme. Les bandes changent quand l’accord change : on voit la même note passer d’une ligne surlignée à une ligne claire.
- **Une question à la fois.** Le mode de couleur pose une seule question : « où est cette note dans la gamme ? » ou « quel rôle joue-t-elle dans l’accord ? ». Passer de l’un à l’autre sur le même passage montre qu’une même note change de rôle quand l’accord change.
- **Les degrés avant les noms.** Le chiffre romain est en grand, le nom de l’accord en petit : c’est ce qui permet de reconnaître la même suite dans une autre tonalité.
- **Une phrase plutôt qu’un code.** Le panneau dit en mots ce que les couleurs montrent. À la pause, la phrase est lue par les lecteurs d’écran.
- **Ralentir et revenir en arrière.** La vitesse ×0,5 et les flèches de mesure servent à écouter un passage plusieurs fois.
- **Des exemples écrits pour le site** : une boucle pop I–V–vi–IV, *Au clair de la lune* harmonisé, une suite en la mineur, un blues en douze mesures.

## Ergonomie et téléphone

- Sur ordinateur, le piano roll et le panneau « maintenant » sont côte à côte ; la hauteur du piano roll dépend de l’étendue des notes, pour que chaque note reste lisible.
- En dessous de 900 px, le panneau passe sous le piano roll, l’horloge à droite de l’accord.
- En dessous de 640 px, le transport reste collé en bas de l’écran sur une ligne (le zoom est masqué, la barre de position passe en dessous), et les boutons font au moins 40 px de côté.
- Raccourcis clavier : Espace (lecture / pause), ← et → (mesure précédente / suivante), Début (retour au début).

## Comment l’analyse est faite

Le code est dans `src/lib/smf.ts` (lecture et écriture des fichiers) et `src/lib/harmonie.ts` (analyse), avec des tests.

- **Tonalité** : l’armure du fichier quand il en a une ; sinon les profils de Krumhansl et Kessler, pondérés par la durée des notes. L’élève peut toujours choisir une autre tonalité.
- **Accords** : à chaque temps, les notes qui sonnent sont comparées aux modèles (majeur, mineur, diminué, augmenté, 7, maj7, m7, m7♭5, sus4), la basse compte davantage. On garde l’accord précédent s’il est presque aussi bon, ou si la nouvelle note n’est qu’une note de passage ajoutée.
- **Mélodie** : la piste la plus aiguë, ou celle que l’élève choisit ; quand plusieurs notes sonnent ensemble, on prend la plus haute.
- **Note instable** : une note hors de l’accord ; le lecteur dit si c’est une note de passage, une broderie ou une note d’appui sur un temps fort, et sur quelle note elle se résout.
- **Les percussions** (canal 10) sont ignorées.

### Limites

- Une analyse automatique se trompe parfois : accords implicites, mélodie seule, arpèges rapides, changements de tonalité (une seule tonalité pour tout le morceau).
- Les fichiers MIDI de format 2 et ceux qui comptent le temps en SMPTE sont refusés.
- Tout est joué au piano, quel que soit l’instrument du fichier.

## Pour la suite

- Faire boucler une mesure ou un passage.
- Une vue manche de guitare à la place du clavier.
- Corriger un accord à la main et réécouter.
- Proposer des fichiers d’œuvres du domaine public.
- Ouvrir le lecteur depuis une leçon, sur un passage précis.
