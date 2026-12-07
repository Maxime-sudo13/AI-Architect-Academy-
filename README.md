# AI Architect Academy

*Learn. Build. Think. Architect.*

**Interface en ligne : https://maxime-sudo13.github.io/AI-Architect-Academy-/**
(sans le professeur IA local : pour Gemma 4 avec Ollama, lance l'académie sur ton ordinateur avec `npm start`).

Ce dépôt réunit deux projets :

- **L'application AI Architect Academy.** Neuf mondes, de l'informatique de base au métier d'architecte IA.
  - Chaque jour, un entraînement de 60 minutes (ou 25) en 6 étapes.
  - Une répétition espacée et une maîtrise prouvée par 4 preuves.
  - Des Boss Battles, un Code Lab qui exécute Python dans la page, un professeur IA à 4 personnalités et l'usine Atlas comme fil rouge.
  - **Depuis la version 0.2.0, une académie en 3D :**
    - la Tour Atlas, où chaque monde est un portail relié à ta progression réelle ;
    - deux laboratoires où l'on manipule pour apprendre : la salle des machines (Monde 1) et le labo neuronal (Monde 6).
- **Le guide « Devenir architecte IA ».** 25 chapitres, 34 schémas, 31 formules et 4 photos pédagogiques.

## Démarrage rapide

```bash
npm start            # ou : python3 tools/serve.py 8000
# puis ouvrir http://localhost:8000
```

En local, l'application tourne sans IA et enregistre la progression dans le navigateur. Le professeur IA, la sauvegarde en ligne et les voix sont fournis par claude.ai quand l'application est publiée comme artefact Claude.

La 3D (Three.js, chargé à la demande depuis jsDelivr) demande WebGL 2. Sans WebGL 2, ou si on choisit « 2D classique » dans Profil, puis Affichage, tout fonctionne en 2D, labos compris.

## Tests

```bash
npm test             # unitaires (node --test), contrôle des exercices, bout en bout (Playwright)
```

## Structure

```
app/            application déployable (index.html, app.js, js/, data/*.json)
  js/core/      moteur pédagogique, état et migrations, bus d'événements
  js/world/     univers 3D : rendu, outils, Tour Atlas
  js/labs/      laboratoires : stations, réseau de neurones, scènes 3D
content-src/    sources des contenus (générateurs des JSON)
tools/          serveur de développement, contrôle des exercices
tests/          tests unitaires (tests/unit) et de bout en bout (Playwright)
deploy/         identifiants des artefacts Claude et capacités déclarées
guide/          guide illustré : page publiée, sources, chaîne de construction
docs/           spécification, vision 3D, architecture 3D, visuel de référence, captures
```

Pour aller plus loin :
- `docs/architecture-3d.md` : la version 3D ;
- `PROJECT_HANDOFF.md` : le moteur et les contenus ;
- `CLAUDE.md` : les consignes pour Claude Code.
