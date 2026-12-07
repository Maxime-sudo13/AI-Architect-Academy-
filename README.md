# AI Architect Academy

*Learn. Build. Think. Architect.*

Ce dépôt réunit deux projets :

- **L'application AI Architect Academy.** Neuf mondes, de l'informatique de base au métier d'architecte IA. Chaque jour, un entraînement de 60 minutes (ou 25) en 6 étapes. S'y ajoutent la répétition espacée, une maîtrise prouvée par 4 preuves, des Boss Battles, un Code Lab qui exécute Python dans la page, un professeur IA à 4 personnalités et l'usine Atlas comme fil rouge.
- **Le guide « Devenir architecte IA ».** 25 chapitres, 34 schémas, 31 formules et 4 photos pédagogiques.

## Démarrage rapide

```bash
python3 -m http.server 8000 --directory app
# puis ouvrir http://localhost:8000
```

En local, l'application tourne sans IA et enregistre la progression dans le navigateur. Le professeur IA, la sauvegarde en ligne et les voix sont fournis par claude.ai quand l'application est publiée comme artefact Claude.

## Structure

```
app/            application déployable (index.html, app.js, data/*.json)
content-src/    sources des contenus (générateurs des JSON)
tools/          contrôle des exercices
tests/          test de bout en bout (Playwright)
deploy/         identifiants des artefacts Claude et capacités déclarées
guide/          guide illustré : page publiée, sources, chaîne de construction
docs/           spécification initiale, vision 3D, visuel de référence, captures
```

Pour l'architecture, les fonctionnalités, les limites et la suite, voir `PROJECT_HANDOFF.md`. Les consignes pour Claude Code sont dans `CLAUDE.md`.
