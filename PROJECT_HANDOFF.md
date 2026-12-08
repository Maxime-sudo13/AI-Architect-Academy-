# AI Architect Academy : dossier de transfert vers Claude Code

> **Mise à jour du 8 décembre 2026, version 0.3.0 : des cours, un seul chemin, un professeur IA local.** Ce dossier décrit d'abord la version 0.1.0, transférée depuis Claude ; il reste la référence pour le moteur pédagogique. La 0.2.0 (l'académie en 3D) est résumée en section 10 et détaillée dans `docs/architecture-3d.md`. La 0.3.0 est décrite en section 11, qui prime sur les sections précédentes en cas de différence. Les versions sont conservées dans Git (étiquettes `v0.1.0`, `v0.2.0`).

**Date** : 7 décembre 2026. **Version** : 0.1.0, identique à l'artefact publié (version `1796643423-c9f7`).

Ce dossier contient tout le travail réalisé dans Claude :

- **L'application AI Architect Academy**, une application d'apprentissage gamifiée qui mène de zéro au métier d'architecte IA.
- **Le guide illustré « Devenir architecte IA »** (25 chapitres, 38 figures), auquel l'application renvoie depuis chaque monde.

Les deux fonctionnent et ont été vérifiés avant le transfert (section 8). Le code n'a pas été modifié pour le transfert. Seuls les scripts d'outillage (générateurs, tests, construction du guide) ont reçu des chemins relatifs à la place des chemins de l'environnement d'origine.

---

## 1. Inventaire des fichiers

### Application (dossier `app/`, déployable tel quel)

| Fichier | Rôle | Source de vérité |
| --- | --- | --- |
| `app/index.html` | Coquille HTML, tout le CSS, les symboles SVG (robot Archi, 9 icônes de monde, icônes d'interface), la barre de navigation | Éditer directement |
| `app/app.js` | Interface, professeur IA, exécution Python, routeur et vues (environ 1 000 lignes, JavaScript sans framework) ; le moteur, l'IA, la voix et les écrans communs sont dans `app/js/` | Éditer directement |
| `app/data/curriculum.json` | Programme : 9 mondes, 84 compétences dans l'ordre du chemin, semaine type, 9 projets pas à pas, 22 badges, 40 mots techniques | **Généré** par `content-src/gen_curriculum.py` (et `content-src/projets.py`) |
| `app/data/lessons.json` | 84 leçons : un cours par compétence (787 parties), 627 exercices dont 203 de code, 84 défis, 84 explications, des cartes de révision | **Généré** par `content-src/gen_lessons.py`, depuis `content-src/cours/` et `content-src/lecons/` |

### Contenus, outils et tests

| Fichier | Rôle |
| --- | --- |
| `content-src/gen_curriculum.py` | Source éditable du programme ; écrit `app/data/curriculum.json` |
| `content-src/gen_lessons.py` | Assemble les cours (`content-src/cours/<id>.md`) et les exercices (`content-src/lecons/mondeN.py`) ; écrit `app/data/lessons.json` et le manuel `manuel/monde-N.md` |
| `content-src/projets.py` | Les 9 projets, pas à pas |
| `tools/check_lessons.py` | Vérifie chaque exercice de code (la solution passe les tests, le code de départ échoue), les exemples Python des cours et la présence des termes clés dans les cours |
| `tools/serve.py` | Serveur local : application sans cache, Pyodide hors ligne, relais vers Ollama démarré à la demande |
| `tests/e2e_test.py` | Test de bout en bout avec Playwright : `offline` (sans IA) et `ai` (IA et base simulées) |
| `deploy/artifact.json` | Identifiants des artefacts Claude, fichiers publiés, capacités déclarées, chemins en base |
| `package.json` | Scripts (`npm start`, `npm run content:build`, `npm run test:e2e`, `npm run guide:build`…) et dépendances de développement |
| `requirements-dev.txt` | Dépendances Python de développement (l'application n'en a aucune) |
| `CLAUDE.md` | Consignes de travail pour Claude Code |

### Guide « Devenir architecte IA » (dossier `guide/`)

| Fichier | Rôle |
| --- | --- |
| `guide/site/index.html` et `guide/site/img/*.webp` | Page publiée du guide : texte, 34 schémas en SVG, 31 formules KaTeX, 4 photos |
| `guide/source/guide-export.html` | Export HTML complet du document Claude Docs (texte de référence) |
| `guide/source/guide.md` | Le même texte en Markdown, le plus pratique à lire et à réutiliser (les figures y sont remplacées par des repères) |
| `guide/source/widgets/*.jsx` | Sources des 34 schémas et graphiques, un module JSX par figure |
| `guide/source/images/` | Les 4 photos pédagogiques (PNG) et leur générateur `make_images.py` |
| `guide/build/` | Chaîne de construction : `extract_tex.py` → `render.mjs` (JSX vers SVG, LaTeX vers HTML) → `build.py` (page finale) ; `check.py` (contrôle visuel) ; `convert_images.py` |

### Documents de référence (dossier `docs/`)

| Fichier | Contenu |
| --- | --- |
| `docs/specification-initiale.md` | Le plan de l'académie que tu as fourni (9 mondes, session de 60 minutes, répétition espacée, professeur IA, usine intelligente) |
| `docs/vision-3d.md` | Ta mission suivante : faire évoluer l'académie vers une expérience 3D immersive |
| `docs/reference-visuel.jpg` | Le visuel d'inspiration (tableau de bord néon) |
| `docs/screenshots/*.png` | 8 captures de l'interface actuelle, sur téléphone et sur ordinateur |

`FILES.txt` liste chaque fichier du dossier avec sa taille et son empreinte SHA-256 (régénéré par `python3 tools/inventaire.py`).

---

## 2. Architecture actuelle

### 2.1 Vue d'ensemble

L'application est une **page web statique** : HTML, CSS et JavaScript, sans framework ni étape de compilation. Elle charge ses deux fichiers JSON au démarrage, puis tout se passe dans le navigateur.

```
navigateur
 ├─ index.html (CSS, SVG, navigation) ──► app.js
 │                                          ├─ moteur pédagogique (sessions, révisions, maîtrise, XP, série, badges)
 │                                          ├─ stockage : localStorage  ⇄  base de l'artefact Claude (si disponible)
 │                                          ├─ professeur IA : capacité « sample » de Claude (si disponible)
 │                                          ├─ Python : Pyodide 0.26.4 chargé à la demande depuis jsDelivr
 │                                          └─ voix : lecture (tts) et dictée (dictation), si disponibles
 ├─ data/curriculum.json, data/lessons.json (fetch au démarrage)
 └─ CDN : Google Fonts (Chakra Petch, Inter, JetBrains Mono), Pyodide
```

Elle est conçue pour tourner comme **artefact Claude**. Les fonctions avancées passent par `window.claude.use(nom)`, qui n'existe que sur claude.ai. Chaque capacité absente renvoie `null` et l'application bascule sur un repli ; elle reste donc utilisable en local, sans IA (section 6).

### 2.2 Organisation de `app.js`

Le fichier est découpé en sections commentées, dans cet ordre :

1. **Utilitaires** : dates locales (`today`, `addDays`, `daysBetween`), échappement HTML (`esc`), mélange, icônes.
2. **Capacités** : `cap(nom)` enveloppe `window.claude.use` et renvoie `null` hors de claude.ai.
3. **Contenus** : `C` (programme), `LESSONS` (leçons rédigées), `GEN` (leçons générées), index `SK` (compétences) et `WORLD` (mondes).
4. **État** : `S` (progression) et `R` (mission en cours), sauvegarde locale et dans le cloud.
5. **Moteur pédagogique** : états des compétences, répétition espacée, maîtrise, déblocages, XP, série, badges.
6. **Professeur IA** : personnalités, prompts, évaluation des réponses, génération et validation de leçons.
7. **Python dans la page** : chargement de Pyodide, harnais d'exécution, explication des erreurs.
8. **Voix** : lecture et dictée.
9. **Interface commune** : messages, fenêtre modale, barre du haut, plan de l'usine Atlas en SVG.
10. **Routeur**, puis une fonction par vue dans `VIEWS` : QG, exercices, missions, carte, monde, Boss, projet, Code Lab, professeur, profil, accueil, démarrage.

### 2.3 Routes (adresse après `#`)

| Route | Écran |
| --- | --- |
| `#qg` | QG : niveau, série, et « Ton parcours » (bouton « Continuer », puis les étapes du monde dans l'ordre) ; en 3D, la Tour Atlas |
| `#carte` | Les 9 mondes dans l'ordre du chemin : contenu (chapitres, labo, projet) et progression |
| `#monde-N` | Un monde : compétences, états, 4 preuves de maîtrise, Boss, projet, liens vers le guide |
| `#entrainement` | Entraînement du jour (60 ou 25 minutes) |
| `#mission-<idCompétence>` | Mission ciblée sur une compétence |
| `#revision` | Review Mission : uniquement les révisions dues |
| `#boss-N` | Boss Battle du monde N |
| `#projet-N` | Projet du monde N, pas à pas |
| `#manuel`, `#manuel-<idCompétence>` | Le manuel : tous les cours, à lire ou à écouter |
| `#labo-N`, `#labo-N-<station>` | Laboratoire 3D d'un monde, ou une de ses stations |
| `#codelab` | Ouvre le Code Lab dans le panneau latéral |
| `#prof`, `#prof-<personnalité>` | Ouvre le professeur IA dans le panneau latéral : `professeur`, `developpeur`, `examinateur`, `architecte` |
| `#profil` | Statistiques, badges, semaine type, réglages, sauvegarde |

### 2.4 Données de progression

Tout l'état de l'apprenant tient dans un objet JSON `S`, de version `v: 1` :

| Champ | Contenu |
| --- | --- |
| `profile` | `name`, `start` (date), `minutes` (60 ou 25), `level0` (point de départ choisi) |
| `xp` | Total d'XP |
| `skills[id]` | `st` (bleu, vert ou orange ; absent = gris), `step` et `due` (révisions), `learned`, `ex` (meilleur résultat par exercice : 2 sans indice, 1 avec indice, 0 raté), `kinds`, `score`, `solo`, `teach`, `transfer`, `reviews`, `lapses` |
| `worlds[n].open` | Monde ouvert d'avance par le point de départ choisi |
| `boss[n]` | `passed`, `score`, `date` |
| `projects[n]` | `ticks` (livrables cochés), `done`, `date` |
| `badges[id]` | Date d'obtention |
| `stats` | sessions, minutes, révisions, exécutions de code, réussites diverses |
| `streak` | `count`, `best`, `last`, `joker` (semaine du joker utilisé) |
| `log` | Journal des sessions (150 au plus) : date, durée, XP, difficultés, humeur, note |
| `run` | Mission en cours, pour la reprendre après une interruption |

**Où l'état est enregistré** :

- dans le navigateur, sous la clé `localStorage` `aaa-progress-v1`, à chaque changement ;
- dans la base de l'artefact, au document `data/users/<uid>/progress`, une seconde après la dernière modification ; ce sous-arbre est privé, même pour le propriétaire de l'artefact.

**Au démarrage**, la version la plus récente (champ `updatedAt`) l'emporte. Les leçons générées par l'IA sont rangées à part : clé locale `aaa-l-<id>` et document `data/users/<uid>/lesson-<id>`.

### 2.5 Format des contenus

**Une leçon** (`lessons.json`, clé = identifiant de la compétence) :

| Clé | Contenu |
| --- | --- |
| `s`, `t`, `p` | Les trois niveaux d'explication : simple, technique, professionnel |
| `a` | Une analogie |
| `k` | Termes clés, sous la forme `[français, anglais]` |
| `x` | Exercices, voir les types plus bas |
| `c` | Défi : `q`, `type` (`texte` ou `code`), `pts` (critères), `m` (réponse modèle) ; pour un défi de code, aussi `start`, `tests`, `sol` |
| `e` | Teach the AI : `q` (consigne) et `pts` (points clés attendus) |
| `r` | Cartes de révision, sous la forme `[question, réponse]` |
| `l` | Depuis la 0.3.0 : le cours, une liste de parties `{id, h, md}` (Markdown simple) |
| `duree` | Durée de lecture estimée du cours, en minutes |

Depuis la 0.3.0, chaque exercice porte aussi `src` : l'id de la partie du cours qui donne la réponse.

**Les types d'exercices** :

| Type | Champs |
| --- | --- |
| `qcm` | `o` (choix), `a` (index de la bonne réponse) |
| `vf` | `a` (booléen) |
| `trou` | `a` (réponses acceptées ; casse, accents et espaces ignorés) |
| `assoc` | `o` (paires) |
| `ordre` | `o` (étapes dans le bon ordre, mélangées à l'affichage) |
| `code` et `debug` | `start`, `tests` (des `assert`), `sol`, `h` (indices) |

Le **programme** (`curriculum.json`) contient : `worlds` (couleur, thème, description, chapitres du guide, module de l'usine, projet, liste des compétences), `skills` (`id`, `w`, `t`, `d`, `pre`, `deps`), `week`, `badges` et `words`. Un projet : `title`, `desc`, `why`, `steps` (`t`, `d`), `ex`, `deliverables`, `alt`.

### 2.6 Moteur pédagogique

- **Sessions** :
  - 60 minutes : Memory Training, New Knowledge, Interactive Learning, Challenge Mode, Teach the AI, Mission Report ;
  - 25 minutes : les mêmes sans le défi ni l'explication, avec 3 exercices ;
  - mission ciblée : du New Knowledge au Mission Report, sur une compétence choisie ;
  - Review Mission : uniquement les révisions dues.
- **Choix de la notion du jour** : d'abord une compétence commencée mais pas encore validée, sinon la suivante dont les prérequis sont validés. Depuis la 0.3.0, le prérequis d'une compétence est la précédente de son monde : un seul chemin.
- **Répétition espacée** : intervalles de 1, 3, 7, 14, 30 et 60 jours, puis 60 × 1,6ⁿ. L'auto-évaluation fait évoluer l'intervalle :
  - « À revoir » : retour au jour 1 ;
  - « Difficile » : même intervalle ;
  - « Bien » : intervalle suivant ;
  - « Facile » : saut de deux intervalles.
- **États** : gris (non découvert), bleu (en apprentissage), vert (maîtrisé), orange (une compétence maîtrisée en retard de révision, ou ratée en révision).
- **Validation** : au moins 80 % des exercices de la compétence réussis.
- **Maîtrise**, quand les 4 preuves sont réunies :
  1. au moins deux types d'exercices réussis, avec un score d'au moins 80 % ;
  2. le défi réussi sans indice ;
  3. l'explication notée au moins 70 sur 100 ;
  4. une réutilisation plus tard : révision réussie au moins 3 jours après l'apprentissage, question de Boss réussie ou projet livré.
- **Déblocages** : le Boss d'un monde est disponible quand toutes ses compétences sont validées. Il pose 10 questions sans aide, tirées des exercices du monde, et demande 80 %. Le vaincre ouvre le monde suivant et allume le module correspondant de l'usine Atlas.
- **XP gagnés** :
  - leçon : 20 ;
  - exercice : 15, ou 8 avec indice ;
  - révision réussie : 5 ;
  - défi : 50, ou 10 en cas d'échec ;
  - explication : jusqu'à 30 ;
  - rapport : 10, plus 2 par jour de série (20 au plus) ;
  - compétence maîtrisée : 40 ; badge : 25 ; Boss : 150 ; projet : 200 ;
  - Debug Mission : 10 (le quiz éclair a disparu en 0.3.0).
- **Niveau et rang** : le niveau n est atteint à 50 × (n − 1) × n XP. Le rang dépend du nombre de mondes conquis.
- **Série** : le dimanche ne compte jamais comme un jour manqué, et un joker par semaine couvre automatiquement un jour manqué. Au-delà, la série repart à 1, sans perte d'XP.

### 2.7 Professeur IA

- **Quatre personnalités** : professeur, développeur, examinateur et architecte senior.
- **Le prompt** décrit le rôle, l'usine Atlas et le contexte de l'apprenant (monde, prochaine compétence, compétences validées, difficultés récentes). Il impose : indice avant solution, type d'erreur (syntaxe, raisonnement ou compréhension), pas de pénalité. La capacité n'ayant pas de rôle « système », ce prompt est envoyé comme premier message.
- **L'historique du chat** reste en mémoire, avec au plus 12 messages envoyés ; il n'est pas sauvegardé.
- **L'évaluation des défis écrits et des explications** se fait par une demande JSON : `score`, `valides`, `manquants`, `erreurs`, `conseil`. La réponse de l'apprenant est encadrée et présentée au modèle comme une donnée.
- **La génération de leçons** : pour une compétence sans leçon rédigée, l'IA produit une leçon au format de la section 2.5. La fonction `cleanLesson` la valide (au moins 3 exercices valides, 6 au plus) avant de la mettre en cache. Ses exercices de code sont vérifiés avec Pyodide avant d'être proposés ; ceux qui échouent sont écartés.

### 2.8 Exécution de Python

Pyodide 0.26.4 est chargé à la première exécution (environ 10 Mo). Le harnais exécute le code de l'apprenant, puis les `assert` de l'exercice, dans un espace de noms neuf. Il limite le programme à 2 millions d'étapes pour couper les boucles infinies, alimente `input()` avec les lignes du champ « Entrées », et classe chaque échec :

- erreur de syntaxe ;
- erreur à l'exécution, avec une explication en français ;
- erreur de raisonnement, quand un test échoue.

---

## 3. Fonctionnalités terminées

- [x] Accueil : pseudo, point de départ (Monde 1, 2 ou 3) et rythme
- [x] QG au style néon, avec Archi décliné dans la couleur de chaque monde
- [x] Entraînement du jour en 6 étapes, session courte de 25 minutes, missions ciblées, reprise d'une session interrompue
- [x] Explications en 3 niveaux, analogie, termes français et anglais, liens vers le guide
- [x] 7 types d'exercices, dont code et débogage exécutés pour de vrai
- [x] Répétition espacée adaptative, 4 états de couleur, 4 preuves de maîtrise visibles
- [x] Boss Battles, déblocage des mondes, projets du samedi avec livrables à cocher
- [x] XP, niveaux, rangs, série avec joker, 21 badges, journal et humeur
- [x] Usine Atlas : fil rouge visuel qui s'allume à chaque monde conquis
- [x] Code Lab : Python dans la page, exemples, saisies, Debug Missions
- [x] Professeur IA (4 personnalités), évaluation des défis et des explications, génération des leçons manquantes
- [x] Lecture à voix haute et dictée, quand Claude les fournit
- [x] Sauvegarde dans le compte Claude, sauvegarde manuelle (copier et restaurer), remise à zéro
- [x] Mise en page pour téléphone et ordinateur, navigation au clavier, `prefers-reduced-motion` respecté
- [x] Contenu : programme complet (9 mondes, 84 compétences), Monde 1 entier, 5 leçons sur 11 du Monde 2

---

## 4. Ce qui reste à faire

### 4.1 Contenu : 71 leçons à rédiger

**Fait en 0.3.0** : les 84 leçons sont rédigées, chacune avec son cours (section 11). Le tableau ci-dessous décrit la situation de la 0.2.0.

| Monde | Rédigées | Compétences sans leçon |
| --- | --- | --- |
| 1 · Computer Science | 8 / 8 | aucune |
| 2 · Python Developer | 5 / 11 | `py-listes`, `py-dicts`, `py-fichiers`, `py-erreurs`, `py-modules`, `py-poo` |
| 3 · Software Engineering | 0 / 10 | `se-git`, `se-github`, `se-http-api`, `se-fastapi`, `se-sql`, `se-bdd`, `se-tests`, `se-archi`, `se-docker`, `se-deploiement` |
| 4 · Mathematics & Data | 0 / 8 | `ma-vecteurs`, `ma-derivees`, `ma-probas`, `ma-stats`, `ma-numpy`, `ma-pandas`, `ma-visu`, `ma-preparation` |
| 5 · Machine Learning | 0 / 9 | `ml-intro`, `ml-regression`, `ml-classification`, `ml-validation`, `ml-metriques`, `ml-surapprentissage`, `ml-arbres`, `ml-clustering`, `ml-pipeline` |
| 6 · Deep Learning & LLM | 0 / 10 | `dl-neurone`, `dl-entrainement`, `dl-pytorch`, `dl-cnn`, `dl-sequences`, `dl-attention`, `dl-tokens`, `dl-llm`, `dl-inference`, `dl-finetuning` |
| 7 · AI Engineering | 0 / 9 | `ae-prompts`, `ae-api-llm`, `ae-vecteurs`, `ae-rag`, `ae-agents`, `ae-mcp`, `ae-orchestration`, `ae-evaluation`, `ae-gardefous` |
| 8 · AI Architecture & MLOps | 0 / 10 | `ar-cloud`, `ar-microservices`, `ar-kubernetes`, `ar-cicd`, `ar-monitoring`, `ar-scalabilite`, `ar-couts`, `ar-securite`, `ar-gouvernance`, `ar-fiabilite` |
| 9 · Architect's Lab | 0 / 9 | `lab-besoin`, `lab-methode`, `lab-adr`, `lab-cas-rag`, `lab-cas-vision`, `lab-cas-fraude`, `lab-robotique`, `lab-projet`, `lab-soutenance` |

Le guide (`guide/source/guide.md`) couvre déjà l'essentiel des Mondes 4 à 9 : chapitres 3 à 25, avec quiz, exercices et études de cas. C'est la matière première naturelle de ces leçons.

### 4.2 Points de la spécification initiale pas encore réalisés

- **Avatar évolutif.** Aujourd'hui, seuls le rang et Archi changent de couleur selon le monde.
- **Difficulté adaptative.** L'IA ne génère pas encore d'exercices supplémentaires selon les erreurs commises.
- **Test de positionnement.** Le choix du point de départ ouvre simplement des mondes.
- **Compétences transversales en piste dédiée** : anglais technique, documentation, communication. Elles sont seulement réparties dans les mondes et dans le mot du jour.
- **Intégration du cursus Jedha** : décision laissée de côté (programme complet retenu).
- **Rappels quotidiens**, mode hors ligne (application installable) et vrai glisser-déposer : l'ordre et les associations se font par boutons, plus fiables sur téléphone.

### 4.3 Vision 3D (`docs/vision-3d.md`)

Commencée en 0.2.0 : l'atrium (la Tour Atlas) et deux laboratoires (Monde 1 et Monde 6). Voir la section 10 et `docs/architecture-3d.md`.

---

## 5. Problèmes connus et limites

1. **Python sur claude.ai.** Pyodide n'a été testé qu'en local, pas sous la politique de sécurité réelle de l'application Claude. S'il ne se charge pas, l'application affiche « Python ne peut pas s'exécuter dans cette vue » et propose de comparer son code avec la solution.
2. ~~**Sans IA, la progression bloque après la 13e compétence**~~ : résolu en 0.3.0, toutes les leçons sont rédigées.
3. **Les leçons générées ne sont pas dans la sauvegarde manuelle.** « Copier ma sauvegarde » ne contient que la progression `S`. Elles restent dans le navigateur et dans la base de l'artefact.
4. **Synchronisation entre appareils.** La version la plus récente remplace l'autre en entier, sans fusion : deux appareils utilisés en même temps peuvent s'écraser mutuellement.
5. **Auto-évaluation sans IA.** Les défis écrits et les explications reposent sur l'honnêteté de l'apprenant. Un défi généré sans critères compte automatiquement 70 sur 100 en auto-évaluation.
6. **Révisions des leçons générées.** Une compétence dont la leçon générée n'a pas de cartes de révision est sautée en Memory Training, mais reste due chaque jour.
7. **Choix de la notion du jour.** Le moteur fait reprendre une compétence commencée tant qu'elle n'est pas validée ; on peut en changer depuis la carte, par une mission ciblée.
8. **Session de 25 minutes.** Elle ne propose que 3 exercices, donc ne suffit pas seule à valider une compétence de 5 exercices ; la mission ciblée complète.
9. **Dates.** Elles reposent sur l'horloge locale de l'appareil.
10. **Liens vers le guide.** Le lien vers l'artefact du guide est écrit en dur dans `gen_curriculum.py` (variable `G`). Il ne s'ouvre qu'avec le compte propriétaire, sauf partage.
11. **Code.** `app.js` est un seul fichier de 890 lignes, sans tests unitaires du moteur ; seuls les tests de bout en bout existent. Il n'y a pas encore de code de migration pour un futur `S.v = 2`.
12. **Accessibilité.** L'audit est incomplet : pas de test avec un lecteur d'écran, ni de vérification systématique des contrastes des textes secondaires.
13. **Aperçu.** L'artefact n'a pas d'image d'aperçu, ce qui est normal pour une page qui utilise la base : on peut en définir une depuis le menu Partager.

---

## 6. Éléments non exportables ou à configurer

| Élément | Pourquoi | Que faire |
| --- | --- | --- |
| **Ta progression réelle** (XP, compétences, série) | Elle vit dans la base privée de l'artefact sur claude.ai ; elle n'est pas dans ce dossier | Dans l'application : Profil, puis « Copier ma sauvegarde ». Colle le texte obtenu dans un fichier gardé hors du dépôt. « Restaurer » le recharge dans n'importe quelle version |
| **Leçons générées par l'IA** | Même base privée, documents `lesson-<id>`, plus le cache du navigateur | Elles se régénèrent ; mieux vaut rédiger les leçons dans `content-src` |
| **Professeur IA, sauvegarde en ligne, voix et dictée** | Ces capacités (`sample`, `db`, `user`, `tts`, `dictation`) ne sont fournies que par claude.ai | En local, l'application passe en mode sans IA et stockage local. Hors de claude.ai, il faudra un serveur qui appelle un fournisseur d'IA |
| **Déclaration des capacités** | Elle est liée à l'artefact, pas aux fichiers | Pour publier un nouvel artefact, publier les 4 fichiers de `app/`, puis déclarer `{"db":{},"user":{},"sample":{},"tts":{},"dictation":{}}` (voir `deploy/artifact.json`) |
| **Le document maître du guide** | Il est éditable dans Claude Docs | Le dossier contient ses exports HTML et Markdown ainsi que la page publiée. Pour de nouvelles modifications, éditer le document puis réexporter, ou partir de `guide.md` |
| **Polices et Pyodide** | Chargés depuis Google Fonts et jsDelivr | Connexion Internet nécessaire ; on peut les héberger soi-même plus tard |
| **Secrets** | Il n'y en a aucun dans ce dossier, aucune clé d'API n'existe | Pour un futur fournisseur d'IA, mettre la clé côté serveur, dans un fichier `.env` (déjà ignoré par Git), jamais dans le code du navigateur |

---

## 7. Lancer le projet

Il faut Python 3.10 ou plus. Node 18 ou plus n'est nécessaire que pour les tests et le guide.

```bash
# Application (et professeur IA local si Ollama est installé, avec le modèle gemma4)
npm start                                        # ou : python3 tools/serve.py 8000
# puis ouvrir http://localhost:8000  (pas en file:// : le navigateur bloque la lecture des JSON)

# Outillage (une fois)
npm install
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium

# Contenus : régénérer les JSON après une modification de content-src, puis contrôler
npm run content:build

# Tests de bout en bout (sans IA, puis avec IA et base simulées)
npm run test:e2e

# Guide : reconstruire la page à partir des sources
npm run guide:build
```

## 8. Vérifications faites avant le transfert

- Les 4 fichiers de `app/` sont identiques, octet pour octet, à la version publiée.
- `gen_curriculum.py` et `gen_lessons.py` régénèrent des JSON identiques aux fichiers publiés.
- `tools/check_lessons.py` passe : 13 leçons, 60 exercices, toutes les solutions passent leurs tests et aucun code de départ ne les passe.
- `tests/e2e_test.py offline` et `tests/e2e_test.py ai` passent sans erreur de page. Le parcours couvre l'accueil, une session complète de 6 étapes, le rapport, toutes les vues, l'exécution réelle de Python (affichage, erreur de syntaxe, boucle infinie coupée), la génération d'une leçon, le chat et les écritures en base.
- La chaîne `guide:build` reconstruit une page du guide identique à la page publiée.

---

## 9. Prochaines étapes recommandées

1. **Créer le dépôt Git et un point de départ** (`git init`, puis un premier commit `v0.1.0`) avant toute modification.
2. **Rédiger les 71 leçons manquantes** dans `content-src/gen_lessons.py`, en commençant par les 6 du Monde 2. S'appuyer sur `guide/source/guide.md` et contrôler chaque lot avec `npm run content:build`. Au-delà d'une trentaine de leçons, découper `lessons.json` par monde, chargé à la demande.
3. **Sécuriser le moteur avant la 3D** : extraire de `app.js` le moteur (révisions, maîtrise, série, XP), le stockage et l'IA en modules séparés, avec des tests unitaires, sans changer le comportement. Ajouter une fonction de migration de `S` par version.
4. **Choisir la cible de la version 3D.** Deux options :
   - **Rester un artefact Claude.** Three.js est autorisé depuis les CDN listés. On garde gratuitement l'IA, la base et les voix, mais il faut tenir dans 16 Mo par page et 32 Mo par fichier.
   - **Une application autonome** : Vite et TypeScript, React avec React Three Fiber pour la 3D, un serveur (par exemple FastAPI) pour l'authentification, la base (PostgreSQL) et un adaptateur de fournisseur d'IA. Pyodide reste dans le navigateur, ce qui fournit l'exécution isolée du code sans serveur dédié.

   La spécification 3D (assets, fournisseur d'IA interchangeable, sauvegarde hors de claude.ai) penche vers l'application autonome. Le plus sûr est de garder l'interface 2D actuelle comme mode de secours et comme référence de comportement.
5. **Commencer la 3D petit et utile.** D'abord un hub (l'atrium de l'académie, avec les 9 portes des mondes reliées à la progression réelle). Ensuite un premier laboratoire relié au monde où tu te trouves, par exemple « la salle des machines » du Monde 1, où l'on suit un paquet de données du CPU au réseau. Puis le laboratoire du réseau de neurones pour le Monde 6. Chaque laboratoire doit valider une preuve de maîtrise, pas seulement décorer.
6. **Créer une interface de fournisseur d'IA** (`chat(messages)` et `json(prompt)`), avec trois implémentations : la capacité Claude, une API via le serveur, et le repli sans IA déjà en place.
7. **Ajouter les éléments de la spécification initiale encore absents** (section 4.2), en priorité la difficulté adaptative et l'avatar évolutif, qui serviront aussi l'univers 3D.

Le fichier `CLAUDE.md` résume les commandes et les règles à respecter pour que Claude Code reprenne le projet sans rien casser.

---

## 10. Version 0.2.0 : l'académie en 3D

**Ce qui change** (le détail est dans `docs/architecture-3d.md`) :

- **Le QG devient la Tour Atlas.** Neuf portails sur un escalier en spirale, reliés à la progression réelle :
  - état de chaque monde, orbes de compétences, condition d'ouverture des mondes verrouillés ;
  - rampe allumée jusqu'à ta position, couronne Atlas qui s'allume à chaque Boss vaincu.
- **Deux laboratoires.** La salle des machines (Monde 1, 5 stations) et le labo neuronal (Monde 6, 3 stations, en aperçu tant que le monde est verrouillé). Une station réussie sans indice, avec au plus une erreur, allume la 4e preuve de maîtrise de sa compétence. La première réussite rapporte 30 XP, et le badge « Laborantin » récompense 3 stations.
- **Le moteur est extrait** dans `app/js/core/` (modules ES) et couvert par 24 tests unitaires (`npm run test:unit`), avec ceux des labos. `app.js` est devenu un module.
- **Schéma `S` v2.** Ajout de `S.labs` ; `migrate()` reprend les sauvegardes v1 sans perte, et « Restaurer » accepte v1 et v2. Les sections 2.4 et 5.11 sont donc à lire avec cette évolution.
- **Repli complet en 2D.** Choix dans Profil, puis Affichage. Il s'active aussi automatiquement sans WebGL 2. En 2D, Three.js n'est pas téléchargé.
- **Qualité 3D adaptative.** Haute, moyenne ou économe, avec une baisse automatique si les images par seconde chutent. La mémoire GPU est libérée en quittant un labo.
- **Outillage.**
  - `npm start` utilise `tools/serve.py`, sans cache et avec un type MIME correct pour les modules ;
  - `npm test` enchaîne tout ;
  - les tests de bout en bout couvrent l'atrium, deux stations complètes, l'aperçu du labo neuronal et le repli 2D.

**Publication.** La 0.2.0 a été publiée le 7 décembre 2026 sur le même artefact Claude : version `1796650686-240c`, en privé comme avant. Les capacités sont inchangées. Les 18 fichiers modifiés ou nouveaux ont été vérifiés par empreinte après publication, et `data/lessons.json` est resté le même.

Three.js vient de `cdn.jsdelivr.net/npm`, autorisé par les artefacts. Le chargement sous la politique de sécurité réelle de claude.ai reste à confirmer en ouvrant l'artefact. S'il échoue, l'application passe d'elle-même en 2D.

---

## 11. Version 0.3.0 : des cours, un seul chemin, un professeur IA local

**Pourquoi.** Les retours après la 0.2.0 : des questions sans cours pour les préparer, des liens vers le guide du métier qui ne correspondaient pas au chapitre, plusieurs chemins concurrents (mondes, quiz éclair, usine…), un projet incompris (« Le plan réseau de l'usine »), pas de bouton pour valider une réponse, un professeur IA à brancher sur Gemma 4 en local, et l'envie d'écouter les cours.

**Ce qui change :**

- **Un vrai cours pour chaque compétence (84 cours, environ 116 000 mots).** Un fichier par compétence dans `content-src/cours/`, découpé en parties (`## Titre {#id}`) : explications pour débutant, exemples de l'usine Atlas, encadrés (à retenir, astuce, attention, le mot d'Archi…), code à essayer, une pointe d'humour. Dans une session, le cours se lit partie par partie, puis « l'essentiel en trois niveaux », **avant** les exercices. Le manuel (`#manuel`) réunit tous les cours ; `manuel/monde-N.md` les exporte en Markdown.
- **Des exercices qui portent sur le cours.** 627 exercices, dont 203 de code contrôlés, dans `content-src/lecons/monde1.py` à `monde9.py`. Chaque exercice pointe (`src`) la partie du cours qui donne la réponse : en cas d'erreur, « Revoir le cours » l'ouvre dans une fenêtre. Le contrôle vérifie aussi que chaque terme clé figure dans le cours et que les exemples Python des cours tournent.
- **Valider sa réponse.** QCM, vrai ou faux et associations : on choisit, on peut changer d'avis, puis on valide. Une erreur de touche ne coûte plus rien.
- **Un seul chemin.** Le QG montre « Ton parcours » : le bouton « Continuer », puis, dans l'ordre, chaque compétence (cours, exercices, défi, explication, réutilisation), sa station de labo, le Boss et le projet. Dans chaque monde, le prérequis d'une compétence est la précédente (`pre`) ; les dépendances de fond (`deps`) sont gardées et vérifiées par le générateur. Une compétence déjà commencée reste ouverte, pour ne bloquer personne. Le quiz éclair, les panneaux de missions et l'usine séparée ont disparu. Le chemin se compte en mondes, plus en mois : la feuille de route en 12 étapes (0.3.0) a été fondue dans la carte, pour garder un seul repère, « Monde N ».
- **Des projets guidés pas à pas** (`content-src/projets.py`) : la mission, pourquoi ce projet, 5 à 7 étapes, un exemple pour démarrer, les livrables à cocher et une relecture par l'architecte senior. Chaque projet ne réutilise que ce qui a été enseigné ; celui du Monde 1, « Le plan réseau de l'usine », a été entièrement réécrit.
- **Le professeur IA en local** (`app/js/core/ia.js`, `tools/serve.py`) : Ollama avec Gemma 4, relayé par le serveur de l'académie sur la même origine. Ollama est démarré à la demande et arrêté après 15 minutes sans question, s'il a été démarré par le serveur. Sur claude.ai, la capacité `sample` reste utilisée ; sans l'un ni l'autre, auto-évaluation.
- **Le professeur IA et le Code Lab dans un panneau latéral** (`app/js/ui/drawer.js`), ouvert par des boutons flottants là où il sert : sessions, cours, manuel, labos, projets. Il connaît le contexte (la partie du cours lue, l'exercice, le projet). La barre de navigation se réduit à Parcours, Carte et Profil.
- **Écouter le cours** (`app/js/core/voix.js`) : synthèse vocale du navigateur, en français, vitesse réglable ; la lecture tourne les pages du cours.
- **Python hors ligne** : `tools/serve.py` sert Pyodide depuis `node_modules/pyodide` ; ailleurs (GitHub Pages), le CDN.
- **Publication sur GitHub Pages** : https://maxime-sudo13.github.io/AI-Architect-Academy-/ , republiée à chaque `git push` sur `main` (`.github/workflows/pages.yml`). Sans serveur local, le professeur IA n'y est pas disponible ; la progression est propre à chaque adresse.
- **Tests** : 33 tests unitaires (dont le programme réel : chemin linéaire, projets pas à pas), contrôle des 84 leçons, et tests de bout en bout mis à jour (lecteur de cours, Valider, panneau latéral, projets, relecture du projet).
- **Labos : toutes les stations visibles.** Les onglets des stations passent à la ligne au lieu de défiler hors de vue (sur téléphone, seules 2 ou 3 des 5 stations de la salle des machines apparaissaient). Un test de bout en bout le vérifie.
- **Profil réorganisé.** L'essentiel reste visible (niveau, XP, série, compétences maîtrisées, monde en cours, sauvegarde) ; réglages, professeur IA, affichage, sauvegarde, badges, statistiques et semaine type sont dans des cartes dépliables, qui gardent leur état pendant la visite.
- **Le point de sauvegarde.** À côté du niveau : cyan quand la progression est enregistrée sur cet appareil, vert dans le compte Claude, gris si le navigateur bloque le stockage. Il pulse à chaque enregistrement ; un clic dit où et à quelle heure.
- **Publication** : l'artefact Claude est à jour (0.3.1 : version `1796721372-1821`, 28 fichiers vérifiés par empreinte), comme GitHub Pages.

**Sans changement** : le schéma `S` (version 2), la clé `aaa-progress-v1`, les chemins en base et les clés des leçons (`l` et `duree` s'y ajoutent).
