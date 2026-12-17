# Ligne éditoriale

Ce document fixe la manière d’écrire et de construire les leçons de L’Atelier des notes. Il reprend les principes de départ du projet et les règles tirées des corrections faites depuis le passage à la v2. Avant de publier une leçon, relis la [liste de vérification](#avant-de-publier-une-leçon).

## Ce qu’on cherche

L’Atelier des notes s’adresse à des personnes qui débutent, souvent habituées à un piano roll. Une leçon doit leur permettre de **voir, entendre et refaire** une relation entre des notes, puis de la nommer. Le texte accompagne les visuels : il dit quoi regarder et quoi écouter, et il donne le mot juste au moment où la personne en a besoin.

## Principes de départ

- **Un objectif observable par leçon.** Formuler ce que la personne pourra distinguer, expliquer ou refaire après avoir manipulé les exemples. Garder les précisions secondaires dans un court encadré repliable.
- **Montrer la relation avant de l’expliquer.** Mettre les exemples et le schéma au premier plan. Le texte attire l’attention sur ce qu’il faut regarder ou écouter.
- **Comparer avec une intention.** Faire varier une note à la fois pour isoler l’effet, puis donner un exemple sur un autre point de départ pour retrouver la même relation (do–mi♭, puis ré–fa).
- **Faire manipuler directement la notion.** Les interactions servent à déplacer, écouter, comparer ou reconstruire un exemple.
- **Écrire pour la lecture à l’écran.** Des titres qui nomment l’idée, des consignes brèves, des noms de notes en français et des couleurs associées à des rôles visibles.
- **Garder une navigation libre.** Chaque leçon a son propre lien et se lit à son rythme.

## Règles d’écriture

### 1. Jamais une notion avant sa définition

Un mot technique n’apparaît, ni dans le texte, ni dans les visuels, ni dans les ateliers, ni dans le quiz, qu’après avoir été expliqué dans cette leçon ou dans une leçon précédente. Vérifie aussi ce que **l’interface affiche toute seule** : la lecture au-dessus des vues, la légende des couleurs, les boutons de l’atelier.

- Si une leçon vient avant les intervalles, règle `readingMode: distance` dans son en-tête : la lecture affiche alors « mi → fa : 1 demi-ton » et non « Seconde mineure ».
- Si un atelier peut afficher un nom pas encore vu (par exemple « quarte » quand on choisit des notes éloignées), ajoute une ligne qui prévient que ce sera expliqué plus tard.
- La [liste des notions déjà vues](#notions-déjà-expliquées) dit ce qu’on peut utiliser sans le redéfinir.

### 2. Définir à partir de ce qu’on connaît déjà

Une nouvelle notion se présente à partir d’une notion connue, avec ce qu’il faut compter ou regarder. Si la définition en suppose une autre, on présente d’abord celle-là.

> Avant : « Comme elle a un demi-ton de plus qu’une seconde majeure, on l’appelle seconde augmentée. » (sans avoir jamais vu les secondes)
>
> Après : une étape « Les secondes » (do–ré = seconde majeure, mi–fa = seconde mineure, en rappelant la leçon sur les demi-tons), puis : « Elle mesure maintenant 3 demi-tons, un de plus que la seconde majeure do–ré. Une seconde agrandie d’un demi-ton s’appelle une seconde augmentée. »

### 3. Des phrases complètes et naturelles

Écrire comme un professeur qui parle à une personne, pas comme une liste de mots-clés. En cas de doute, partir de la définition du manuel source (Open Music Theory) et la dire simplement en français.

À éviter :
- les phrases télégraphiques construites autour de deux-points : « Puis ensemble : un intervalle harmonique. » ;
- les formules qui sonnent comme des slogans ou des rythmes à trois temps : « Tu écoutes, tu manipules, tu comprends. » ;
- les métaphores qui remplacent l’explication : « Transposer, c’est faire tourner la forme. » ;
- les points-virgules qui juxtaposent deux idées sans les relier ;
- le gras partout. Le gras sert seulement au **mot nouveau**, au moment où il est défini.

> Avant : « Joue les deux notes l’une après l’autre : c’est un intervalle mélodique. Puis ensemble : un intervalle harmonique. Sur la portée, les têtes s’empilent ; sur le piano roll, les barres se superposent. »
>
> Après : « Quand on joue les deux notes l’une après l’autre, comme dans une mélodie, on parle d’intervalle mélodique. Quand on les joue en même temps, on parle d’intervalle harmonique. Sur la portée, les deux notes sont alors écrites l’une au-dessus de l’autre, et sur le piano roll leurs barres commencent au même moment. »

### 4. Pas de mot à double sens

Un mot qui est aussi un terme musical ne s’emploie pas dans son sens courant. « Seconde », « tierce », « quinte », « mesure », « temps », « juste » et « majeure » sont réservés à leur sens musical.

> Avant : « La première tierce devient mineure et la seconde majeure. »
>
> Après : « La tierce du bas devient mineure et celle du haut majeure. »

### 5. Des questions et des consignes entières

- Une question de quiz est une vraie question : « Écoute ces deux notes. Sont-elles à un demi-ton ou à un ton ? », pas « Écoute : demi-ton ou ton ? ».
- Une consigne dit quoi faire et où : « Clique sur une note du clavier, de l’horloge ou du piano roll. Ce sera la note de départ. »
- Les messages de réussite restent courts (« Défi réussi ! ») et ne recopient pas la consigne.
- Une explication de quiz dit pourquoi, en une phrase : « Entre do et ré, il y a la touche noire do♯ : deux demi-tons. »

### 6. Exactitude musicale

Chaque phrase qui décrit une écriture, un nombre de demi-tons ou un nom de note se vérifie sur les vues de la leçon.

- ré4 s’écrit dans un interligne, sous la portée : on ne dit pas « sur la ligne de ré ».
- Un dièse ou un bémol s’écrit **devant** la note, à la place de la note naturelle.
- Les noms d’intervalles et d’accords affichés viennent de `src/lib/music.ts`, qui est testé : ne pas les recopier à la main dans un texte sans vérifier.

### 7. Ton et forme

- Tutoiement, phrases courtes, une idée par phrase.
- Noms de notes en français (do, ré, mi…), altérations avec les vrais signes (♯, ♭).
- Titres d’étape qui nomment l’idée (« Le demi-ton », « Les secondes »), sans deux-points.
- Dans l’en-tête d’un fichier `.mdx`, mettre `intro`, `takeaway` et `kicker` entre guillemets : un « : » dans le texte casse sinon le fichier.

## Les visuels et le texte

- **Le texte parle de ce qui est affiché.** Si une étape dit « sur l’horloge… », l’horloge doit montrer ce qui est décrit.
- **Sur téléphone, une seule vue est affichée à la fois**, collée en haut de l’écran au-dessus du texte. Chaque leçon choisit sa vue principale (`mainView`) : celle qui explique le mieux la notion. Une étape qui parle d’une autre vue la demande avec `vue` (par exemple `vue: 'staff'` quand le texte dit « seule la portée montre la différence »).
- **Dans le quiz**, une question « à l’œil » montre une seule vue ; les vues voilées sont cachées aussi aux lecteurs d’écran, et la lecture ne donne pas la réponse.
- **Les leçons de rythme ont leur propre scène, la frise** (`stage: rythme` dans l’en-tête) : chaque point est un temps posé sur une échelle en secondes, les temps forts en corail, la mélodie en violet au-dessus, les tapes de l’élève en vert. Une étape donne ses lignes avec `rythme` à la place de `notes`.
- **La scène garde ses quatre vues.** Une représentation propre à une notion (figure, outil d’atelier, fiche mémo) se place ailleurs : voir [`representations.md`](representations.md), qui recense aussi les idées pour les leçons à venir.
- **Les couleurs gardent leur rôle** dans tout le site : corail pour la fondamentale, le départ ou la note grave ; violet pour la tierce, l’arrivée ou la note aiguë ; vert pour la quinte ; gris pour les notes neutres.

## Notions déjà expliquées

À mettre à jour à chaque nouvelle leçon. Une notion qui n’est pas dans cette liste doit être définie avant d’être utilisée.

Les numéros sont ceux du plan du cursus, dans l’ordre où on lit les leçons.

| Leçon | Notions définies |
| --- | --- |
| 1. Un demi-ton à la fois | horloge (cercle chromatique), gamme chromatique, octave, demi-ton, ton, portée (en une phrase), dièse, bémol, notes enharmoniques |
| 2. Lire la portée | portée (définition complète : cinq lignes, quatre interlignes), plus haut = plus aigu, clé, clé de sol, clé de fa, note repère d’une clé, lignes supplémentaires, do central, grande portée |
| 3. Clavier et octaves | groupes de deux et de trois touches noires, place de chaque note sur le clavier, numéro d’octave (do4 = do central, notation internationale ; do3 dans la numérotation française), le numéro change sur do, registre (grave, médium, aigu) |
| 4. Pulsation et tempo | pulsation, temps (un battement de la pulsation), métronome, tempo, pulsations par minute (BPM), tempo lent ou rapide, temps fort, temps faible |
| 12. Entendre les tierces | intervalle, nombre d’un intervalle, qualité, tierce, tierce majeure, tierce mineure, interligne, intervalle mélodique, intervalle harmonique, seconde, seconde majeure, seconde mineure, seconde augmentée |
| 13. Trois notes, un triangle | triade (accord de trois notes), fondamentale, tierce et quinte d’un accord, position fondamentale, accords majeur, mineur, diminué et augmenté, transposer, premier et deuxième renversement |

Pas encore expliqués : la clé d’ut (alto et ténor), la quarte, la quinte en tant qu’intervalle, la qualité « juste », les intervalles diminués, les gammes, les degrés, les armures, les durées (noire, croche…) et les mesures.

## Avant de publier une leçon

- [ ] Chaque mot technique est défini avant d’être utilisé, ou figure dans la liste des notions déjà vues.
- [ ] La lecture au-dessus des vues, la légende, l’atelier et le quiz n’affichent aucun mot pas encore vu (sinon : `readingMode: distance` ou une ligne de prévention).
- [ ] Chaque phrase se lit à voix haute sans buter : phrases complètes, pas de formule télégraphique, gras seulement sur le mot défini.
- [ ] Aucun mot musical employé dans son sens courant.
- [ ] Ce que dit le texte se voit sur les vues (écriture sur la portée, nombre de demi-tons, nom de la note).
- [ ] Sur téléphone, la vue affichée à chaque étape est celle dont parle le texte.
- [ ] Les questions du quiz sont des phrases entières, et leur explication dit pourquoi.
- [ ] La liste des notions déjà expliquées est mise à jour.
- [ ] Chaque lien « Pour aller plus loin » ouvre la bonne page, et sa note dit la langue du site.
- [ ] `npm test` et `npm run build` passent.

## Journal des corrections

Les corrections faites depuis la v2 (décembre 2026), et la règle qu’elles ont fait naître.

| Correction | Règle |
| --- | --- |
| Les explications des trois leçons, de l’accueil, des ateliers et du quiz sont réécrites en phrases complètes, à partir des définitions d’Open Music Theory (par exemple l’étape « Mélodique, puis harmonique », devenue « Successives ou simultanées »). | 3. Des phrases complètes et naturelles |
| Une étape « Les secondes » est ajoutée avant la seconde augmentée, qui est maintenant définie à partir de la seconde majeure. | 2. Définir à partir de ce qu’on connaît déjà |
| Dans la leçon sur les demi-tons, la lecture au-dessus des vues n’affiche plus de noms d’intervalles (« Seconde mineure ») : elle donne seulement les demi-tons. | 1. Jamais une notion avant sa définition |
| L’octave et la portée sont définies dans la leçon 1 ; l’interligne dans la leçon 2 ; la tierce et la quinte d’un accord, la position fondamentale et le deuxième renversement dans la leçon 3. | 1. Jamais une notion avant sa définition |
| L’atelier des intervalles prévient que les noms affichés pour des notes éloignées (quarte, quinte…) seront expliqués plus tard. | 1. Jamais une notion avant sa définition |
| « La première tierce devient mineure et la seconde majeure » devient « la tierce du bas… celle du haut ». | 4. Pas de mot à double sens |
| « do♯ s’écrit sur la ligne de do » est corrigé : ré4 est dans un interligne, et l’altération s’écrit devant la note. | 6. Exactitude musicale |
| Les questions du quiz deviennent des questions entières ; les messages « Défi réussi : Trouve… » deviennent « Défi réussi ! ». | 5. Des questions et des consignes entières |
| Sur téléphone, le texte de l’étape suit directement les visuels : scène compacte collée en haut, une vue à la fois, choisie selon la leçon et l’étape. | Les visuels et le texte |
| Dans le quiz, les vues voilées et la lecture ne donnent plus la réponse aux lecteurs d’écran. | Les visuels et le texte |
| Les guillemets sont ajoutés autour de `intro`, `takeaway` et `kicker` dans l’en-tête des leçons, après un fichier cassé par un « : ». | 7. Ton et forme |
| Liens « Pour aller plus loin » vérifiés un par un : musictheory.net pointait sur « La gamme majeure » au lieu de « Steps and Accidentals » ; les tutoriels teoria n’existent qu’en anglais (les liens `/fr/` renvoyaient une erreur) ; la page Puget Sound sur les triades avait changé d’adresse. | Avant de publier une leçon |
| Le mot « horloge » est défini dans la leçon 1 : un cadran de douze notes, do en haut ; un terme d’usage, pas officiel (on dit aussi cercle chromatique). « Cercle » est réservé au cercle des quintes. | 1. Jamais une notion avant sa définition |
| Figure « les deux comptes » ajoutée à la leçon sur les intervalles (étapes et atelier) : noms de notes et demi-tons sur la même échelle. | Les visuels et le texte |
| Leçon 4 « Lire la portée » : le do central est présenté comme « le do placé au milieu d’un piano », sans numéro d’octave. En France on l’appelle souvent do3, ailleurs C4 (le site affiche do4) : la leçon « Clavier et octaves » devra expliquer les deux usages avant d’employer un numéro. | 1. Jamais une notion avant sa définition |
| Dans l’atelier et le quiz de lecture, l’explication d’une erreur nomme la ligne ou l’interligne (« les lignes portent mi, sol, si, ré, fa ») au lieu de compter une longue suite de notes depuis la clé. | 3. Des phrases complètes et naturelles |
| Le cursus n’annonçait que 10 leçons, toutes tirées des fondamentaux d’Open Music Theory. Il devient un plan de 63 leçons en 10 parties, construit à partir d’OMT, de MT21C et d’Ableton Learning Music : rythme tôt, forme des chansons avant les formes classiques, pop et jazz à côté du classique (voir [`cursus.md`](cursus.md)). | Avant de publier une leçon |
| Le cursus devient un plan de 72 leçons en 13 parties, avec la chanson comme premier chemin : degrés et accords, rôle des accords, mélodie, puis une partie « Composer une chanson ». Le jazz, les modes et l’écriture classique viennent ensuite. Les idées générales de *Hooktheory I* (livre commercial) sont reprises et adaptées, sans en copier les textes, les figures ni les exemples (voir [`analyse-hooktheory.md`](analyse-hooktheory.md)). | Avant de publier une leçon |
| Ajout du lecteur MIDI (`/lecteur/`) : accords en chiffres romains, notes colorées selon la gamme ou l’accord, une phrase qui explique la note de la mélodie. Ajout de la leçon « Improviser sur une grille » (73 leçons), inspirée du cours Learn Music Theory de ThinkSpace (voir [`cursus.md`](cursus.md)). | Avant de publier une leçon |
| Leçon 3 « Clavier et octaves » : le numéro d’octave est enfin expliqué (do4 dans la notation internationale, do3 en France), ainsi que le désaccord entre logiciels (C3, C4 ou C5 pour le do central). Les numéros sous les do du clavier, affichés depuis la leçon 1, sont annoncés dès l’étape 2 et expliqués à l’étape 5. | 1. Jamais une notion avant sa définition |
| Leçon 4 « Pulsation et tempo », première leçon de rythme : les quatre vues des notes ne montrent pas le temps qui passe, d’où une scène à part, la frise. Le mot « temps » n’est employé qu’au sens musical (un battement), jamais dans « en même temps » ou « à temps ». Les durées en noires et croches attendent la leçon suivante : la leçon dit « un temps, deux temps ». | 4. Pas de mot à double sens |
| « Au clair de la lune » est remplacé dans la leçon 4 par « Néons », une boucle pop écrite pour le site (batterie, basse, accords, mélodie) : la chanson est le premier chemin du cursus. On ne transcrit pas de chansons existantes, protégées par le droit d’auteur ; l’atelier propose plutôt de taper sur une chanson de son choix, jouée sur un autre appareil, pour trouver son tempo. | Ce qu’on cherche |
