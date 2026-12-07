# AI Architect Academy : consignes pour Claude Code

Application d'apprentissage gamifiée, en français, qui mène de zéro au métier d'architecte IA (9 mondes, 84 compétences), plus le guide illustré « Devenir architecte IA ». Avant toute modification importante, lis `PROJECT_HANDOFF.md`. La suite prévue est décrite dans `docs/vision-3d.md`.

## Commandes

- `npm start` : sert `app/` sur http://localhost:8000. Ne pas ouvrir en `file://`, la lecture des JSON y est bloquée.
- `npm run content:build` : régénère `app/data/*.json` depuis `content-src/`, puis contrôle les exercices.
- `npm run content:check` : contrôle seul (`tools/check_lessons.py`).
- `npm run test:e2e` : tests Playwright, sans IA puis avec IA et base simulées. `CHROME_PATH` permet d'utiliser un Chrome installé.
- `npm run guide:build` : reconstruit `guide/site/index.html` depuis `guide/source/`.
- Première installation : `npm install`, `python3 -m pip install -r requirements-dev.txt`, `python3 -m playwright install chromium`.

## Règles à respecter

1. **Ne pas éditer `app/data/*.json` à la main.** Modifier `content-src/gen_curriculum.py` ou `content-src/gen_lessons.py`, puis lancer `npm run content:build`.
2. **Ne pas casser les données des apprenants.**
   - Garder la clé `localStorage` `aaa-progress-v1`, les chemins en base `data/users/<uid>/progress` et `data/users/<uid>/lesson-<id>`, les champs de l'état `S` et les clés des leçons (`s t p a k x c e r`).
   - Tout changement de schéma incrémente `S.v` et ajoute une migration.
3. **Toujours prévoir un repli.**
   - Les capacités Claude passent par `window.claude.use(nom)` (`db`, `user`, `sample`, `tts`, `dictation`) et peuvent renvoyer `null`.
   - Sans IA : auto-évaluation. Sans base : `localStorage`. Sans Python : comparaison avec la solution.
4. **Tant que l'application reste un artefact Claude** :
   - une seule page HTML, plus ses fichiers relatifs ;
   - des scripts uniquement inline ou depuis cdnjs, cdn.jsdelivr.net/npm, cdn.jsdelivr.net/pyodide ou unpkg ;
   - aucune requête vers d'autres hôtes ;
   - pas de `alert`, `confirm` ou `prompt` ;
   - 16 Mo au plus par page.
5. **Sécurité.**
   - Tout texte issu de l'IA, de la base ou de l'apprenant est échappé (`esc()` ou `textContent`).
   - Aucun secret ni clé d'API dans le dépôt : les clés vont côté serveur, dans `.env` (ignoré par Git).
6. **Pédagogie.**
   - Tutoiement, phrases courtes, terme anglais entre parenthèses la première fois.
   - Trois niveaux d'explication (simple, technique, professionnel).
   - Un indice avant la solution ; aucune pénalité pour une erreur.
   - La progression récompense la maîtrise démontrée, pas le temps passé.
7. **Interface.**
   - Thème sombre néon unique ; une couleur par monde, définie dans `curriculum.json`.
   - Polices Chakra Petch (interface), Inter (lecture), JetBrains Mono (code).
   - Vérifier à 390 px de large et sur ordinateur.
8. **Avant de livrer**, `npm run content:check` et `npm run test:e2e` doivent passer.

## Repères dans `app/app.js`

Le fichier est découpé en sections commentées `/* ===== … ===== */` :

1. utilitaires
2. capacités
3. contenus
4. état et sauvegarde (`save`, `pushCloud`, `initCloud`)
5. moteur (`stateOf`, `evidence`, `recordEx`, `review`, `dayDone`, `checkBadges`)
6. professeur IA (`PERSONAS`, `systemPrompt`, `evalAnswer`, `generateLesson`, `cleanLesson`)
7. Python (`loadPy`, `HARNESS`, `runPy`, `explainRun`)
8. voix
9. interface commune
10. routeur, puis une fonction par écran dans `VIEWS`
