# AI Architect Academy : consignes pour Claude Code

Application d'apprentissage gamifiée, en français, qui mène de zéro au métier d'architecte IA (9 mondes, 84 compétences). Depuis la version 0.2.0, elle a un univers 3D : la Tour Atlas (l'atrium) et deux laboratoires. Le dépôt contient aussi le guide illustré « Devenir architecte IA ».

Avant toute modification importante, lis :
- `docs/architecture-3d.md` : la version 3D, ses choix, et comment ajouter une station ;
- `PROJECT_HANDOFF.md` : le moteur pédagogique, les contenus et l'historique.

## Commandes

- `npm start` : sert `app/` sur http://localhost:8000, sans cache (`tools/serve.py`). Ne pas ouvrir en `file://` : les modules ES et les JSON y sont bloqués. Éviter `python -m http.server`, dont le cache garde d'anciens modules.
- `npm test` : tests unitaires, contrôle des exercices, puis tests de bout en bout.
- `npm run test:unit` : moteur et labos (`node --test`, sans dépendance).
- `npm run content:build` : régénère `app/data/*.json` depuis `content-src/`, puis contrôle les exercices.
- `npm run content:check` : contrôle seul (`tools/check_lessons.py`).
- `npm run test:e2e` : tests Playwright, sans IA puis avec IA et base simulées. Ils couvrent aussi l'atrium, les labos et le repli 2D. `CHROME_PATH` permet d'utiliser un Chrome installé ; WebGL tourne alors en rendu logiciel (SwiftShader).
- `npm run guide:build` : reconstruit `guide/site/index.html` depuis `guide/source/`.
- Première installation : `npm install`, `python3 -m pip install -r requirements-dev.txt`, `python3 -m playwright install chromium`.

## Règles à respecter

1. **Ne pas éditer `app/data/*.json` à la main.** Modifier `content-src/gen_curriculum.py` ou `content-src/gen_lessons.py`, puis lancer `npm run content:build`.
2. **Ne pas casser les données des apprenants.**
   - Garder la clé `localStorage` `aaa-progress-v1`, les chemins en base `data/users/<uid>/progress` et `data/users/<uid>/lesson-<id>`, les champs de l'état `S` et les clés des leçons (`s t p a k x c e r`).
   - Tout changement de schéma incrémente `VERSION` dans `js/core/engine.js` et complète `migrate()`. Ajouter un test de migration dans `tests/unit/engine.test.mjs`.
   - `S` en est à la version 2, qui a ajouté `S.labs`.
   - Les réglages graphiques sont propres à l'appareil (clé `aaa-gfx`) : ils ne vont jamais dans `S`.
3. **Toujours prévoir un repli.**
   - Les capacités Claude passent par `window.claude.use(nom)` (`db`, `user`, `sample`, `tts`, `dictation`) et peuvent renvoyer `null`.
   - Sans IA : auto-évaluation. Sans base : `localStorage`. Sans Python : comparaison avec la solution.
   - Sans WebGL 2 ou en mode 2D : tout marche sans Three.js, labos compris. Une station ne doit jamais exiger `env.view`.
4. **Tant que l'application reste un artefact Claude** :
   - une seule page HTML, plus ses fichiers relatifs (les modules de `js/` en font partie) ;
   - des scripts uniquement inline ou depuis cdnjs, cdn.jsdelivr.net/npm, cdn.jsdelivr.net/pyodide ou unpkg. Three.js est épinglé (0.187.0) dans l'import map de `index.html`, et dans `package.json` pour les tests ;
   - aucune requête vers d'autres hôtes ;
   - pas de `alert`, `confirm` ou `prompt` ;
   - 16 Mo au plus par page.
5. **Sécurité.**
   - Tout texte issu de l'IA, de la base ou de l'apprenant est échappé (`esc()` ou `textContent`). Cela vaut aussi pour les étiquettes 3D, qui sont du HTML.
   - Aucun secret ni clé d'API dans le dépôt : les clés vont côté serveur, dans `.env` (ignoré par Git).
6. **Pédagogie.**
   - Tutoiement, phrases courtes, terme anglais entre parenthèses la première fois.
   - Trois niveaux d'explication (simple, technique, professionnel).
   - Un indice avant la solution ; aucune pénalité pour une erreur.
   - La progression récompense la maîtrise démontrée, pas le temps passé.
   - Une station de labo doit valider une compétence précise. Elle n'est réussie que sans indice et avec au plus une erreur (`stationSuccess`). Elle allume la 4e preuve de maîtrise seulement si la notion a été étudiée.
   - Une mission de labo doit être faisable, et les mauvais réglages doivent échouer : le vérifier par un test unitaire.
7. **Interface.**
   - Thème sombre néon unique ; une couleur par monde, définie dans `curriculum.json`.
   - Polices Chakra Petch (interface), Inter (lecture), JetBrains Mono (code).
   - Vérifier à 390 px de large et sur ordinateur, en 3D et en 2D.
8. **3D.**
   - Pas de modèle ni de texture à télécharger : géométries générées par le code, textures dessinées en Canvas.
   - Libérer ce qu'on crée quand on quitte une scène : `disposeTree`, `dispose()` de la scène, étiquettes retirées. Vérifier que `renderer.info.memory` reste stable après plusieurs allers-retours.
   - Shaders sans NaN : `pow` sur une base positive, `atan` jamais en (0, 0), `smoothstep` avec bord0 < bord1, pas de division par zéro. Avec le flou lumineux, un seul pixel NaN noircit tout l'écran.
   - Mouvement réduit : caméra instantanée et ambiance figée ; les animations porteuses de sens (paquets, entraînement) restent.
   - Animations pilotées par le temps écoulé, jamais par un nombre fixe d'images : le rendu peut être lent.
   - Dans un gestionnaire d'événement asynchrone, garder `e.currentTarget` dans une variable avant le premier `await` : il redevient `null` ensuite.
9. **Avant de livrer**, `npm test` doit passer (unitaires, contrôle des contenus, bout en bout sans IA puis avec IA).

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
  10. routeur, puis une fonction par écran dans `VIEWS`. Le QG existe en deux variantes : `qg2d` et `qg3d`, avec `portalCard`.
- `app/js/core/engine.js` : `fresh`, `migrate`, `stateOf`, `evidence`, `recordEx`, `review`, `dayDone`, `checkBadges` et `recordLab`.
- `app/js/world/` : `world.js` (façade), `stage.js` (rendu), `kit.js` (outils), `atrium.js` (Tour Atlas).
- `app/js/labs/` : `index.js` (registre et panneau), `scenario.js`, puis un fichier de logique et un fichier 3D par labo.
- `window.__aaa` expose en lecture l'état et l'univers 3D, pour les tests de bout en bout et le débogage.
