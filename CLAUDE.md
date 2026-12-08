# AI Architect Academy : consignes pour Claude Code

Application d'apprentissage gamifiée, en français, qui mène de zéro au métier d'architecte IA (9 mondes, 84 compétences, un seul chemin). Depuis la version 0.2.0, elle a un univers 3D : la Tour Atlas (l'atrium) et trois laboratoires. Depuis la 0.3.0, chaque compétence a un vrai cours, suivi d'exercices qui portent sur ce cours, et le professeur IA tourne en local avec Ollama (Gemma 4). Le dépôt contient aussi le guide illustré « Devenir architecte IA ».

Avant toute modification importante, lis :
- `PROJECT_HANDOFF.md` : le moteur pédagogique, les contenus et l'historique (section 11 pour la 0.3.0) ;
- `docs/architecture-3d.md` : la version 3D, ses choix, et comment ajouter une station.

## Commandes

- `npm start` : sert `app/` sur http://localhost:8000, sans cache (`tools/serve.py`). Ce serveur sert aussi Pyodide hors ligne et relaie le professeur IA vers Ollama. Ne pas ouvrir en `file://` : les modules ES et les JSON y sont bloqués. Éviter `python -m http.server`, dont le cache garde d'anciens modules.
- `npm test` : tests unitaires, contrôle des contenus, puis tests de bout en bout.
- `npm run test:unit` : moteur, labos et programme réel (`node --test`, sans dépendance).
- `npm run content:build` : régénère `app/data/*.json` et `manuel/` depuis `content-src/`, puis contrôle les contenus.
- `npm run content:check` : contrôle seul (`tools/check_lessons.py`).
- `npm run test:e2e` : tests Playwright, sans IA puis avec IA et base simulées. Ils couvrent aussi le lecteur de cours, les boutons « Valider », le panneau du professeur et du Code Lab, les projets, l'atrium, les labos et le repli 2D. `CHROME_PATH` permet d'utiliser un Chrome installé ; WebGL tourne alors en rendu logiciel (SwiftShader).
- `npm run guide:build` : reconstruit `guide/site/index.html` depuis `guide/source/`.
- Première installation : `npm install`, `python3 -m pip install -r requirements-dev.txt`, `python3 -m playwright install chromium`.
- Publication : chaque `git push` sur `main` republie `app/` sur GitHub Pages (`.github/workflows/pages.yml`).

## Où sont les contenus

- `content-src/cours/<compétence>.md` : le cours, découpé en parties `## Titre {#id}`. Encadrés `:::retenir`, `:::astuce`, `:::attention`, `:::archi`, `:::exemple`, `:::usine`, `:::essaie` ; blocs ```` ```python ```` exécutables (bouton « Essayer »), ```` ```python fichier.py ```` ou ```` ```python numpy ```` pour un exemple non exécutable dans la page, ```` ```text ````, ```` ```sql ````.
- `content-src/lecons/mondeN.py` : l'essentiel en trois niveaux, les exercices (avec `src=` : l'id de la partie du cours qui donne la réponse), le défi, l'explication et les cartes de révision. Aides : `qcm`, `vf`, `trou`, `assoc`, `ordre`, `code`.
- `content-src/projets.py` : les 9 projets, pas à pas (mission, pourquoi, étapes, exemple, livrables).
- `content-src/gen_curriculum.py` : mondes, compétences dans l'ordre du chemin, semaine type, badges, mots.

## Règles à respecter

1. **Ne pas éditer `app/data/*.json` ni `manuel/` à la main.** Modifier `content-src/`, puis lancer `npm run content:build`.
2. **Le cours d'abord, et des cours cohérents.**
   - Chaque exercice porte uniquement sur ce que dit le cours, et son `src` pointe la partie qui l'explique (le contrôle le vérifie).
   - Chaque terme clé (`k`) apparaît dans le cours, tel quel (apostrophes droites, pluriel compris).
   - Une notion n'est jamais utilisée avant d'avoir été enseignée : l'ordre des compétences dans `SKILLS` est l'ordre du chemin, et chaque compétence a pour prérequis la précédente (`pre`) ; `deps` garde les dépendances de fond, vérifiées par le générateur.
   - Les exemples ```` ```python ```` des cours sont exécutés par le contrôle : ils doivent tourner (ou lever l'erreur que le texte annonce). Les exercices de code : la solution passe les tests, le code de départ échoue ; bibliothèque standard seulement.
   - Les chiffres des commentaires (`# 26 minutes…`) doivent être ceux que le code affiche.
3. **Ne pas casser les données des apprenants.**
   - Garder la clé `localStorage` `aaa-progress-v1`, les chemins en base `data/users/<uid>/progress` et `data/users/<uid>/lesson-<id>`, les champs de l'état `S` et les clés des leçons (`s t p a k x c e r`, plus `l` et `duree` pour le cours).
   - Tout changement de schéma incrémente `VERSION` dans `js/core/engine.js` et complète `migrate()`. Ajouter un test de migration dans `tests/unit/engine.test.mjs`.
   - `S` en est à la version 2, qui a ajouté `S.labs`.
   - Les réglages propres à l'appareil ne vont jamais dans `S` : graphismes (`aaa-gfx`), professeur IA (`aaa-ia`), voix (`aaa-voix`).
4. **Toujours prévoir un repli.**
   - Le professeur IA passe par `js/core/ia.js` : Ollama en local (par `tools/serve.py`), ou la capacité `sample` de Claude sur claude.ai. Sans l'un ni l'autre : auto-évaluation.
   - **Ollama ne tourne qu'à la demande** : le serveur le démarre quand on ouvre le professeur et l'arrête après 15 minutes sans question, seulement s'il l'a démarré lui-même. Ne jamais le laisser tourner inutilement, ni arrêter un Ollama lancé à la main.
   - Les capacités Claude passent par `window.claude.use(nom)` (`db`, `user`, `sample`, `tts`, `dictation`) et peuvent renvoyer `null`. Sans base : `localStorage`. Sans Python : comparaison avec la solution. Sans synthèse vocale : pas de bouton « Écouter ».
   - Sans WebGL 2 ou en mode 2D : tout marche sans Three.js, labos compris. Une station ne doit jamais exiger `env.view`.
5. **Tant que l'application reste un artefact Claude** :
   - une seule page HTML, plus ses fichiers relatifs (les modules de `js/` en font partie) ;
   - des scripts uniquement inline ou depuis cdnjs, cdn.jsdelivr.net/npm, cdn.jsdelivr.net/pyodide ou unpkg. Three.js est épinglé (0.187.0) dans l'import map de `index.html`, et dans `package.json` pour les tests ;
   - aucune requête vers d'autres hôtes (le relais vers Ollama est sur la même origine, par `tools/serve.py`) ;
   - pas de `alert`, `confirm` ou `prompt` ;
   - 16 Mo au plus par page.
6. **Sécurité.**
   - Tout texte issu de l'IA, de la base ou de l'apprenant est échappé (`esc()`, `textContent`, ou `md()` qui échappe avant de mettre en forme). Cela vaut aussi pour les étiquettes 3D, qui sont du HTML.
   - Aucun secret ni clé d'API dans le dépôt : les clés vont côté serveur, dans `.env` (ignoré par Git).
   - Le serveur local n'écoute que 127.0.0.1.
7. **Pédagogie.**
   - Tutoiement, phrases courtes, terme anglais entre parenthèses la première fois, exemples de l'usine Atlas, une pointe d'humour (Archi).
   - D'abord le cours, puis les questions ; on choisit une réponse, puis on la valide.
   - Trois niveaux d'explication (simple, technique, professionnel).
   - Un indice avant la solution ; aucune pénalité pour une erreur ; une erreur renvoie vers la partie du cours qui explique.
   - La progression récompense la maîtrise démontrée, pas le temps passé : le chemin se compte en mondes, jamais en mois ; un seul repère de numérotation, « Monde N » (pas de second numéro d'étape).
   - Un projet par monde, guidé pas à pas, qui ne réutilise que ce qui a été enseigné.
   - Une station de labo doit valider une compétence précise. Elle n'est réussie que sans indice et avec au plus une erreur (`stationSuccess`). Elle allume la 4e preuve de maîtrise seulement si la notion a été étudiée.
   - Une mission de labo doit être faisable, et les mauvais réglages doivent échouer : le vérifier par un test unitaire.
8. **Interface.**
   - Un seul chemin : le QG montre « Ton parcours » et un bouton « Continuer ». Pas de chemins concurrents.
   - Profil : l'essentiel visible (niveau, XP, série, maîtrise, monde en cours, sauvegarde), le reste dans des cartes dépliables (`fold()` dans `app.js`).
   - Le point à côté du niveau dit où la progression est enregistrée : cyan (cet appareil), vert (compte Claude), gris (stockage bloqué) ; un clic l'explique.
   - Le professeur IA et le Code Lab s'ouvrent dans le panneau latéral (`js/ui/drawer.js`), là où ils servent : sessions, cours, labos, projets.
   - Thème sombre néon unique ; une couleur par monde, définie dans `curriculum.json`.
   - Polices Chakra Petch (interface), Inter (lecture), JetBrains Mono (code).
   - Vérifier à 390 px de large et sur ordinateur, en 3D et en 2D.
9. **3D.**
   - Pas de modèle ni de texture à télécharger : géométries générées par le code, textures dessinées en Canvas.
   - Libérer ce qu'on crée quand on quitte une scène : `disposeTree`, `dispose()` de la scène, étiquettes retirées. Vérifier que `renderer.info.memory` reste stable après plusieurs allers-retours.
   - Shaders sans NaN : `pow` sur une base positive, `atan` jamais en (0, 0), `smoothstep` avec bord0 < bord1, pas de division par zéro. Avec le flou lumineux, un seul pixel NaN noircit tout l'écran.
   - Mouvement réduit : caméra instantanée et ambiance figée ; les animations porteuses de sens (paquets, entraînement) restent.
   - Animations pilotées par le temps écoulé, jamais par un nombre fixe d'images : le rendu peut être lent.
   - Dans un gestionnaire d'événement asynchrone, garder `e.currentTarget` dans une variable avant le premier `await` : il redevient `null` ensuite.
10. **Avant de livrer**, `npm test` doit passer (unitaires, contrôle des contenus, bout en bout sans IA puis avec IA).

## Repères dans le code

- `app/app.js` est découpé en sections commentées `/* ===== … ===== */` :
  1. utilitaires d'interface ;
  2. capacités ;
  3. contenus ;
  4. état et sauvegarde (`save`, `pushCloud`, `initCloud`) ;
  5. professeur IA (`PERSONAS`, `systemPrompt`, `evalAnswer`, `generateLesson`, `cleanLesson`) ;
  6. Python (`loadPy`, `HARNESS`, `runPy`, `explainRun`) ;
  7. voix ;
  8. interface commune ;
  9. univers 3D (`W3`, `loadWorld`, `syncWorld`, `worldMode`) ;
  10. routeur, puis une fonction par écran dans `VIEWS` : `qg` (`homeView` et `pathPanel`), `entrainement`, `mission`, `revision`, `carte`, `monde`, `projet`, `boss`, `manuel`, `labo`, `profil` ; `prof` et `codelab` ouvrent le panneau latéral.
- `app/js/core/engine.js` : `fresh`, `migrate`, `stateOf`, `evidence`, `available`, `nextSkill`, `recordEx`, `review`, `dayDone`, `checkBadges` et `recordLab`.
- `app/js/core/ia.js` : le professeur IA (Ollama ou Claude), ses états et le réveil d'Ollama ; `voix.js` : la lecture à voix haute ; `md.js` : le rendu des cours.
- `app/js/ui/` : `parcours.js` (le chemin et le bouton « Continuer »), `cours.js` (lecteur de cours, manuel, « Revoir le cours »), `drawer.js` (panneau du professeur et du Code Lab).
- `app/js/world/` : `world.js` (façade), `stage.js` (rendu), `kit.js` (outils), `atrium.js` (Tour Atlas).
- `app/js/labs/` : `index.js` (registre et panneau), `scenario.js`, puis un fichier de logique et un fichier 3D par labo.
- `window.__aaa` expose en lecture l'état et l'univers 3D, pour les tests de bout en bout et le débogage.
