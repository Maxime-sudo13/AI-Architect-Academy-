# AI Architect Academy 0.2.0 : l'académie en 3D

Ce document explique les choix de la version 3D, son organisation et la façon de l'étendre. Il complète `PROJECT_HANDOFF.md` (version 0.1.0) et répond à la mission de `docs/vision-3d.md`.

## 1. Ce qui a été construit

- **L'atrium : la Tour Atlas.** Le QG devient un lieu. Un escalier en spirale monte autour d'une tour : 9 portails, un par monde, du Monde 1 au pied de la tour au Monde 9 au sommet. On « monte » en compétence au sens propre.
  - Chaque portail montre l'état réel du monde : barrière hexagonale (verrouillé), énergie qui tourbillonne (ouvert), éclat doré et module en service (conquis).
  - Au-dessus de chaque portail, une orbe par compétence, dans sa couleur d'état (gris, bleu, vert, orange). Au survol, le nom et l'état. Au clic, la mission ciblée.
  - La rampe s'illumine jusqu'au point où tu en es. La couronne Atlas, au sommet, allume un anneau par Boss vaincu : c'est le fil rouge de l'usine, rendu visible.
  - Un portail verrouillé affiche sa condition d'ouverture (« Bats le Boss du Monde 2 »).
  - Archi accompagne l'apprenant devant le portail sélectionné.
  - Le panneau « Ton parcours » flotte à côté de la tour : le bouton « Continuer », puis les étapes du monde sélectionné dans l'ordre (chaque notion, son éventuelle station de labo, le Boss et le projet). Depuis la 0.3.0, c'est le seul chemin : plus de panneaux concurrents (quiz éclair, missions, usine).
- **Trois laboratoires où la 3D sert à apprendre.** Chaque station entraîne une compétence dans un autre contexte. La réussir sans indice, avec au plus une erreur, allume la 4e preuve de maîtrise (« Réutilisée plus tard ou ailleurs »).
  - **La salle des machines (Monde 1)**, 5 stations :
    - le chemin d'un programme (SSD → RAM → CPU → écran, puis dimensionner la RAM et voir le swap) : `cs-ordi` ;
    - le registre binaire (allumer des bits pour coder 13, 90, la lettre « C », 255) : `cs-binaire` ;
    - les portes logiques (câbler alarme, tapis et robot, puis tester la table de vérité) : `cs-logique` ;
    - le réseau de l'usine (adresse IP, DNS, passerelle, ports, avec des paquets qui circulent) : `cs-reseau` ;
    - client et serveur (piloter l'API avec GET, POST, DELETE, lire les codes de réponse) : `cs-web`.
  - **L'atelier Python (Monde 2)**, 4 stations. On prédit l'état d'un programme court de l'usine (valeur d'une variable après N lignes, sortie affichée, nombre de tours), puis l'exécution est rejouée pas à pas, dans le panneau et dans la scène :
    - les casiers de la mémoire (affectation, une variable ne se recalcule pas seule, erreur de type « texte + entier », conversion avec `int()`) : `py-variables` ;
    - l'aiguillage des alertes (`if` / `elif` / `else` sur trois mesures de vibration, comparaison stricte, nombre de conditions testées) : `py-conditions` ;
    - le tapis des mesures (`for` sur une liste, compteur d'alertes, nombre de tours, `print` hors de la boucle, puis une boucle `while`) : `py-boucles` ;
    - la pile d'appels (cadres posés puis retirés, variable locale, valeur renvoyée par `return`) : `py-fonctions`.

    Les variables sont des casiers dont la couleur dit le type (entier, décimal, texte, booléen, fonction). La liste défile sur un tapis roulant, sous un portique qui compte les tours. Chaque appel pose une étagère (un cadre) sur la pile d'appels. Un écran montre ce que `print` affiche, et l'étiquette du haut, la ligne en cours et le résultat de chaque condition.
  - **Le labo neuronal (Monde 6)**, 3 stations :
    - régler un neurone à la main : `dl-neurone` ;
    - trouver un pas d'apprentissage qui converge : `dl-entrainement` ;
    - découvrir pourquoi il faut une couche cachée : `dl-neurone`.

    La table holographique montre la surface de décision, les pièces à la hauteur de leur vraie étiquette, la frontière à 50 % et le schéma du réseau, dont les liaisons suivent le signe et la force des poids.
  - **Mode aperçu.** Un labo d'un monde verrouillé s'ouvre en aperçu : tout se manipule, rien n'est enregistré, et un bandeau rappelle la condition d'ouverture. On a ainsi un objectif à long terme, sans tricher avec la progression.
- **Le reste de l'application est intact.** Sessions, leçons, exercices, révisions, Boss, projets, manuel et profil s'affichent par-dessus la tour, devenue une toile de fond floutée et figée (elle ne consomme plus rien). Depuis la 0.3.0, le professeur IA et le Code Lab s'ouvrent dans un panneau latéral, là où on en a besoin (sessions, cours, labos, projets).

## 2. Décisions d'architecture

### 2.1 Une application hybride, pas une réécriture

Le texte (leçons, exercices, chat) se lit mieux dans des panneaux HTML que dans une scène 3D. La 3D prend donc le rôle de lieu (navigation, progression visible) et de laboratoire (simulations). Le reste reste en HTML, par-dessus.

**Avantages :**
- aucune fonctionnalité existante n'a été réécrite ;
- l'interface 2D sert de repli complet ;
- l'accessibilité du HTML est conservée (clavier, lecteur d'écran, zoom).

### 2.2 Modules ES natifs et Three.js, sans React Three Fiber ni étape de compilation

`docs/vision-3d.md` proposait React Three Fiber et le handoff une application Vite autonome. J'ai choisi de rester sur une page statique en modules ES natifs, avec Three.js 0.187 chargé par une *import map* depuis `cdn.jsdelivr.net/npm`. Quatre raisons :

1. **Garder l'artefact Claude.** Le professeur IA, la sauvegarde en ligne, la voix et la dictée viennent gratuitement de `window.claude.use(...)`. Une application autonome exigerait un serveur et une clé d'API payante, alors que la spécification veut une application utilisable gratuitement.
2. **Ne rien casser.** Réécrire 890 lignes en React ne servait pas l'apprenant.
3. **Aucune compilation à maintenir.** Les modules ES suffisent à découper le code. Le moteur est testé directement par Node (`node --test`).
4. **Rester léger.** Toute la 3D est générée par le code : aucun modèle ni texture à télécharger. Les deux labos pèsent quelques dizaines de Ko ; Three.js (environ 600 Ko compressés) n'est chargé qu'en mode 3D.

Si l'application devient un jour autonome, ces modules se reprendront tels quels dans Vite.

### 2.3 Le moteur d'abord

Comme le recommandait le handoff, le moteur pédagogique a été extrait de `app.js` vers `js/core/engine.js`, sans changer son comportement. Il couvre révisions, maîtrise, série, XP, badges, migrations et labos.

- **Accès à l'état.** Le moteur lit l'état par un contexte lié une fois au démarrage (`bind`). L'interface peut donc remplacer `S` (restauration, synchronisation) sans le prévenir.
- **Effets visibles.** Les messages et les XP passent par un bus d'événements (`js/core/bus.js`). L'interface 2D et la 3D réagissent aux mêmes événements, sans dépendre l'une de l'autre.
- **Tests.** 16 tests unitaires couvrent le moteur.

### 2.4 Schéma de progression v2

`S.v` passe à 2. Le seul ajout est `S.labs[idStation] = { tries, ok, date }`.

- `migrate()` ramène toute sauvegarde v1 au schéma v2 sans rien perdre.
- Elle ne rétrograde jamais une sauvegarde venue d'une version plus récente.
- « Restaurer » accepte les sauvegardes v1 et v2.
- La clé `aaa-progress-v1` et les chemins en base sont inchangés.

Les réglages graphiques (mode 3D ou 2D, qualité) sont propres à l'appareil. Ils vivent dans la clé locale `aaa-gfx`, hors de `S` : un téléphone et un ordinateur n'ont pas les mêmes moyens.

### 2.5 L'atelier Python : des traces calculées en JavaScript

L'atelier ne lance pas Python : il rejoue des programmes prédéfinis dont la trace est calculée par un petit interpréteur JavaScript (`js/labs/pytrace.js`). Pyodide reste réservé au Code Lab.

**Pourquoi :**
- la trace est instantanée, sans télécharger les 10 Mo de Pyodide ;
- elle est déterministe et testable sous Node : les tests comparent les sorties de chaque programme à celles de CPython, et vérifient que chaque bonne réponse est celle de la trace, et aucune autre ;
- elle décrit chaque étape (ligne, nature, état complet après l'étape), ce qu'un vrai interpréteur ne donne pas simplement.

**Le sous-ensemble.** Entiers, décimaux (distingués de JavaScript : `19 / 1` vaut `19.0`), textes, booléens, `None`, listes ; opérateurs, comparaisons enchaînées, `if` / `elif` / `else`, `while`, `for`, `def` / `return`, `print`, f-strings simples et quelques fonctions natives. Les erreurs Python (`TypeError`, `NameError`…) terminent la trace avec leur message exact. Une boucle sans fin est coupée après 1 500 étapes. La portée est simplifiée : une fonction lit ses variables locales, puis les globales.

**Le rejeu.** Une station de l'atelier est une suite de questions (`scenario`). Après la bonne réponse, le « traceur » du panneau rejoue les étapes de la trace : il surligne la ligne, met à jour la mémoire, la sortie et le compteur de tours, et pilote la vue 3D (`load`, `snap`, `step`, `flush`, `reset`). Il sert de vue au scénario : la station marche donc à l'identique sans 3D. Le bouton « Passer l'animation » termine le rejeu, « Revoir l'exécution » le relance.

**Robustesse de la 3D.**
- Les animations avancent au temps réel écoulé : sur un appareil lent, un jeton met le même temps à voler, avec moins d'images.
- Si la scène ne reçoit plus d'images (onglet en arrière-plan), l'état est posé sans animation.
- Une étape dépassée (délai de garde de 3 s, ou nouvelle étape) s'arrête sans plus toucher à la scène.
- `snap(k)` pose toujours l'état exact de l'étape k : l'animation n'est qu'une transition.

## 3. Organisation du code

```
app/
  index.html            coquille, styles (dont ceux de la 3D), symboles SVG, import map de Three.js
  app.js                interface 2D, professeur IA, Python, routeur, vues, intégration de la 3D
  js/core/util.js       dates, échappement, petits outils (horloge remplaçable pour les tests)
  js/core/bus.js        bus d'événements (toast, xp, mastered, badge, change)
  js/core/engine.js     moteur pédagogique, schéma et migrations, labos (testé par Node)
  js/world/gfx.js       réglages de l'appareil et détection de WebGL 2, sans charger Three.js
  js/world/world.js     façade chargée à la demande : seule porte d'entrée de app.js vers la 3D
  js/world/stage.js     moteur de rendu, qualité adaptative, boucle, étiquettes HTML, pointeur, marges
  js/world/kit.js       matériaux, shaders, textures Canvas, ciel, particules, Archi, salle de labo
  js/world/atrium.js    la Tour Atlas
  js/labs/index.js      registre des labos, panneau des stations, validation des preuves
  js/labs/scenario.js   aide commune : questions à choix, réponse dans le panneau ou dans la 3D
  js/labs/machines.js   labo du Monde 1 : logique et commandes des 5 stations
  js/labs/machines3d.js labo du Monde 1 : scène 3D (4 maquettes)
  js/labs/pytrace.js    petit interpréteur Python (sous-ensemble) : trace d'exécution pas à pas
  js/labs/atelier.js    labo du Monde 2 : programmes, stations, rejeu dans le panneau, styles du labo
  js/labs/atelier3d.js  labo du Monde 2 : casiers, pile d'appels, tapis roulant, écran de sortie
  js/labs/mlp.js        petit réseau de neurones en JavaScript (rétropropagation, données)
  js/labs/neurones.js   labo du Monde 6 : logique, commandes, carte 2D, courbe de perte
  js/labs/neurones3d.js labo du Monde 6 : table holographique et schéma du réseau
tests/unit/             tests du moteur et des labos (node --test)
tools/serve.py          serveur de développement sans cache (npm start)
```

### 3.1 Cycle de vie de la 3D

1. Au démarrage, `want3D()` vérifie le réglage et WebGL 2. Si la 3D est possible, `app.js` importe `js/world/world.js` à la demande, avec un délai de garde de 30 s. En cas d'échec, un message s'affiche et l'application passe en 2D.
2. Une seule toile WebGL, fixe, derrière l'interface (`#world`). Trois états, posés par des classes sur `<body>` :
   - `w3d-live` : la 3D répond au pointeur ; c'est le cas sur le QG et dans les labos ;
   - `w3d-dim` : toile de fond figée et floutée ; la boucle de rendu est arrêtée ;
   - aucune classe : mode 2D.
3. `syncWorld()`, appelé après chaque changement de route, choisit la scène et l'état.
4. Un labo est chargé quand on y entre. Quand on en sort, il est libéré : géométries, matériaux, textures, environnement et étiquettes. Un test vérifie que les compteurs de mémoire GPU restent stables après plusieurs allers-retours.

### 3.2 Performance

- **Qualité.** Trois niveaux :
  - haute : flou lumineux et MSAA 4×, jusqu'à 2 pixels par point ;
  - moyenne : flou lumineux, 1,35 pixel par point ;
  - économe : sans post-traitement, 1,25 pixel par point, moins de particules.

  En mode automatique, un téléphone démarre en économe. Si la moyenne tombe sous 36 images par seconde, la qualité descend d'un cran et un message le signale.
- **Rendu.** On ne dessine que ce qui est au premier plan. Ailleurs, une seule image figée sert de fond.
- **Coût.** Les objets répétés sont instanciés (orbes, piliers, immeubles, pièces de données) : l'atrium tient en une centaine d'appels de dessin.
- **Shaders.** Ils sont écrits pour ne jamais produire de NaN (`pow` et `atan` protégés, `smoothstep` dans le bon sens). Un seul pixel NaN suffit à noircir tout l'écran après le flou lumineux : c'est le bug corrigé pendant le développement.

### 3.3 Accessibilité et repli

- **Stations utilisables sans 3D.** Toutes les stations se jouent au clavier, depuis le panneau HTML. La scène 3D n'est qu'un second moyen de répondre : on peut aussi cliquer sur les composants, avec des zones de clic élargies.
- **Atrium au clavier.** Les flèches gauche et droite changent de monde. Une liste des 9 mondes est lisible par les lecteurs d'écran, et la carte du monde sélectionné est annoncée (`aria-live`).
- **Mouvement réduit** (`prefers-reduced-motion`). Les déplacements de caméra deviennent instantanés et l'ambiance se fige. Les animations porteuses de sens restent : paquets de données, entraînement du réseau.
- **Repli 2D.** Il est complet : même application, mêmes labos, sans Three.js. On le choisit dans Profil, puis Affichage. Il s'active seul si WebGL 2 manque ou si la 3D ne se charge pas.

## 4. Ajouter une station ou un labo

1. **La station.** Dans un fichier de labo (par exemple `js/labs/machines.js`), ajoute un objet `{ id, skill, title, short, goal, mount }`.
   - `mount(box, env)` dessine ses commandes dans `box`, puis appelle `env.finish({ errors, hinted })` à la fin.
   - Elle renvoie une fonction de nettoyage.
   - Pour une suite de questions, `scenario(box, env, steps)` fait tout le travail.
2. **Sa vue 3D (facultative).** Dans le fichier 3D du labo, expose `ctl.views[idStation]` avec les méthodes que la station appelle, plus `onPick(cb)` pour renvoyer les clics de la scène.
   - La station doit marcher si `env.view` vaut `null` (mode 2D).
3. **Un nouveau labo.** Crée `monlabo.js` (avec `world`, `name`, `where`, `desc`, `stations`, `load3D`) et `monlabo3d.js` (avec `build(stage)`, qui renvoie `{ scene, update, focus, views, dispose }`).
   - Ajoute-le à la liste de `js/labs/index.js`.
   - La route `#labo-<monde>`, le bouton sur le portail, le panneau de la page du monde et la mission du QG suivent automatiquement.
4. **Les tests.** Ajoute un test dans `tests/unit/labs.test.mjs` : vérifie que la mission est faisable, et que les mauvais réglages échouent.
5. **Une station de l'atelier Python.** Ajoute le programme dans `PROGRAMS` (`js/labs/atelier.js`), puis une station dans `STATIONS`.
   - Chaque étape décrit `prog`, `q`, `until(trace)` (fin du rejeu), `probe(trace, i)` (ce qu'on observe), `choices` et `answer`. L'identifiant d'un choix est la valeur qu'il annonce, sous la forme que renvoie `probe`. Des repères tout faits sont dans `pytrace.js` (`afterLine`, `atCall`, `endOfTurn`, `loopDone`, `valueOf`, `output`…).
   - Les tests existants vérifient alors seuls que la bonne réponse est celle de la trace, que les autres ne le sont pas, et que chaque mauvais choix a son explication. Ajoute la sortie attendue du programme, relevée avec CPython, au test « les programmes donnent les mêmes résultats que Python ».

## 5. Limites connues et suite proposée

- **Trois labos sur neuf.** Les autres portails mènent à la page du monde. Candidats naturels, dans l'ordre d'utilité :
  - Monde 7 : laboratoire RAG, avec la recherche par similarité dans un espace de vecteurs ;
  - Monde 8 : infrastructure cloud, avec montée en charge et pannes ;
  - Monde 5 : surapprentissage et validation croisée.
- **Le Monde 6 en aperçu.** Le labo neuronal ne compte pour la maîtrise qu'une fois le Monde 6 ouvert, ce qui demande des mois. En attendant, il sert de vitrine et de motivation.
- **L'atelier Python, un sous-ensemble.** Ni dictionnaires, ni classes, ni fichiers : les stations `py-listes`, `py-dicts` ou `py-erreurs` demanderaient d'étendre `pytrace.js` (et ses tests). Sur téléphone, en mode aperçu, la bande 3D est basse : les casiers restent lisibles, mais le panneau réductible (▾) laisse mieux voir la scène.
- **Une seule mise en lumière.** La fête d'un module mis en service se limite à l'anneau de la couronne et à un message. Une cinématique plus riche viendrait naturellement.
- **Tests visuels.** Les tests de bout en bout tournent avec un rendu logiciel (SwiftShader) : ils vérifient la logique et l'absence d'erreur, pas le rendu. Les captures sont enregistrées dans `tests/output/` pour une relecture humaine.
- **Héritage de la 0.1.0.** Les limites listées dans `PROJECT_HANDOFF.md`, section 5, restent valables : 71 leçons à rédiger, synchronisation sans fusion, et le reste.
