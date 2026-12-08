# AI Architect Academy

*Learn. Build. Think. Architect.*

[![Vidéo de présentation d'AI Architect Academy (50 s) : clique pour la regarder](docs/video/apercu.jpg)](docs/video/AI-Architect-Academy-presentation.mp4)

▶ **[Regarder la vidéo de présentation](docs/video/AI-Architect-Academy-presentation.mp4)** (50 s, 1080p, musique originale)

**Interface en ligne : https://maxime-sudo13.github.io/AI-Architect-Academy-/**
(sans le professeur IA local : pour Gemma 4 avec Ollama, lance l'académie sur ton ordinateur avec `npm start`).

Ce dépôt réunit deux projets :

- **L'application AI Architect Academy.** Un seul chemin à travers 9 mondes, de l'informatique de base au métier d'architecte IA.
  - **Un vrai cours pour chaque chapitre** (84 chapitres) : expliqué simplement, avec des exemples de l'usine Atlas, du code à essayer et un peu d'humour. On peut l'**écouter** à voix haute.
  - **D'abord le cours, ensuite les questions** : 627 exercices qui portent uniquement sur le cours, chacun relié à la partie qui l'explique. On choisit sa réponse, puis on la **valide**.
  - Un **défi**, une **explication avec tes mots**, une **répétition espacée** et une maîtrise prouvée par 4 preuves.
  - Un **Boss** et un **projet guidé pas à pas** à la fin de chaque monde.
  - Le **professeur IA** (Gemma 4 en local, avec Ollama) et le **Code Lab** (Python dans la page) s'ouvrent dans un panneau latéral, là où on en a besoin.
  - **Une académie en 3D :** la Tour Atlas, où chaque monde est un portail relié à ta progression réelle, et trois laboratoires où l'on manipule pour apprendre (salle des machines, atelier Python, labo neuronal).
  - Un **manuel** qui réunit tous les cours, aussi exporté en Markdown dans `manuel/`.
- **Le guide « Devenir architecte IA ».** 25 chapitres sur le métier, 34 schémas, 31 formules et 4 photos pédagogiques.

## Démarrage rapide

```bash
npm start            # ou : python3 tools/serve.py 8000
# puis ouvrir http://localhost:8000
```

La progression est enregistrée dans le navigateur (elle est propre à chaque adresse : celle de `localhost` et celle de GitHub Pages sont distinctes ; « Copier ma sauvegarde », dans Profil, permet de passer de l'une à l'autre).

**Le professeur IA local.** Installe [Ollama](https://ollama.com), puis le modèle : `ollama pull gemma4`. Inutile de laisser Ollama tourner : le serveur de l'académie le démarre quand tu ouvres le professeur, et l'arrête après 15 minutes sans question (seulement s'il l'a démarré lui-même). Sans Ollama, tout fonctionne : les défis et les explications passent en auto-évaluation. Sur claude.ai, l'académie utilise le modèle de Claude.

La 3D (Three.js, chargé à la demande depuis jsDelivr) demande WebGL 2. Sans WebGL 2, ou si on choisit « 2D classique » dans Profil, puis Affichage, tout fonctionne en 2D, labos compris.

## Tests

```bash
npm test             # unitaires (node --test), contrôle des cours et des exercices, bout en bout (Playwright)
```

## Structure

```
app/              application déployable (index.html, app.js, js/, data/*.json)
  js/core/        moteur pédagogique, état et migrations, professeur IA, voix, rendu des cours
  js/ui/          parcours, lecteur de cours et manuel, panneau du professeur et du Code Lab
  js/world/       univers 3D : rendu, outils, Tour Atlas
  js/labs/        laboratoires : stations, scènes 3D
content-src/      sources des contenus
  cours/          un cours par chapitre, en Markdown (<compétence>.md)
  lecons/         les exercices, défis et révisions de chaque monde (monde1.py … monde9.py)
  projets.py      les 9 projets, pas à pas
manuel/           les cours exportés en Markdown, un fichier par monde
tools/            serveur local (Python hors ligne, relais vers Ollama), contrôle des contenus
tests/            tests unitaires (tests/unit) et de bout en bout (Playwright)
deploy/           identifiants des artefacts Claude et capacités déclarées
guide/            guide illustré : page publiée, sources, chaîne de construction
docs/             spécification, vision 3D, architecture 3D, visuel de référence, captures
```

Chaque `git push` sur `main` republie l'interface sur GitHub Pages (`.github/workflows/pages.yml`).

Pour aller plus loin :
- `PROJECT_HANDOFF.md` : le moteur, les contenus et l'historique des versions ;
- `docs/architecture-3d.md` : la version 3D ;
- `CLAUDE.md` : les consignes pour Claude Code.
