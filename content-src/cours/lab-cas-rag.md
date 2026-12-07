## Le cas : vingt ans de documentation {#contexte}
Place aux études de cas : des problèmes réels, de bout en bout, où l'on assemble les briques des mondes précédents. La première est l'une des demandes les plus fréquentes en entreprise : un **assistant documentaire**.

Le groupe Atlas possède quatre usines. Leur documentation s'est accumulée pendant vingt ans : 20 000 pages de manuels de machines, de procédures de sécurité, de fiches qualité et de rapports d'intervention, en français, en allemand et en anglais, dans trois logiciels et des milliers de PDF, dont certains scannés. 2 000 personnes pourraient en avoir besoin : techniciens, ingénieurs, qualiticiens, nouveaux arrivants.

La direction demande « un assistant qui répond à toutes les questions à partir de notre documentation ». Tu es l'architecte. Déroulons la méthode.

## Les exigences {#exigences}
Le cadrage, avec les parties prenantes, a produit les exigences principales :

- **fonctionnelles** : répondre en langage naturel, dans la langue de la question, à partir des documents du groupe uniquement, en **citant** ses sources (document et page) ; dire clairement quand la documentation ne permet pas de répondre ;
- **droits d'accès** : chacun ne doit voir que les documents auxquels il a déjà accès aujourd'hui (les fiches de sécurité d'une usine ne concernent pas forcément les autres, certains documents sont réservés à la direction) ;
- **fraîcheur** : un document mis à jour doit être pris en compte dans la journée ;
- **performance** : 95 % des réponses en moins de 6 secondes ;
- **confidentialité** : les documents classés secrets ne quittent pas le réseau du groupe ;
- **succès** : 80 % de réponses jugées utiles par les utilisateurs, et une baisse mesurée du temps passé à chercher.

## L'ingestion des documents {#ingestion}
La qualité d'un assistant documentaire se joue d'abord dans l'**ingestion** : la chaîne qui transforme 20 000 pages hétérogènes en morceaux propres et bien étiquetés.

1. **des connecteurs** vers chaque source (les trois logiciels, les dossiers partagés), qui détectent les nouveaux documents, les modifications et les suppressions ;
2. **l'extraction** du texte : directe pour les documents numériques, par reconnaissance de caractères (OCR) pour les PDF scannés ; avec un soin particulier pour les **tableaux** (les couples de serrage, les tolérances), souvent mal extraits ;
3. **le nettoyage** : en-têtes et pieds de page répétés, numéros de page, caractères parasites ;
4. **le découpage** selon la structure (titres, sections, étapes de procédure), avec le titre du document et de la section rappelé en tête de chaque morceau ;
5. **les métadonnées** : source, usine, langue, date, version, et surtout les **groupes autorisés** à lire le document, recopiés depuis le logiciel d'origine ;
6. **l'embedding** de chaque morceau avec un modèle **multilingue**, pour qu'une question en français retrouve un manuel en allemand.

Ordre de grandeur : 20 000 pages d'environ 400 mots donnent environ 8 millions de mots, soit quelque 27 000 morceaux de 300 mots. Avec des vecteurs de 1 024 nombres sur 4 octets, l'index pèse un peu plus de 100 Mo : la taille n'est pas le problème. La **qualité** l'est.

## La recherche avec droits d'accès {#recherche}
La recherche reprend les techniques du monde 7, avec une contrainte non négociable : les **droits d'accès** sont vérifiés **dans la requête**, avant que le moindre morceau n'atteigne le modèle.

```python
morceaux = [
    {"texte": "Couple de serrage du moule : 40 N·m", "groupes": {"maintenance", "methodes"}},
    {"texte": "Plan de restructuration 2027", "groupes": {"direction"}},
    {"texte": "Consignation électrique : étapes 1 à 6", "groupes": {"maintenance", "securite"}},
]
utilisateur = {"maintenance"}
visibles = [m["texte"] for m in morceaux if m["groupes"] & utilisateur]
print(visibles)   # le plan de restructuration n'apparaît jamais, quelle que soit la question
```

La recherche est **hybride** (sens et mots-clés, indispensables pour les références de pièces), filtrée par usine et par langue quand c'est pertinent, puis **reclassée**. On garde 5 à 8 morceaux pour la génération.

## Le choix du modèle et la génération {#generation}
Pour la génération, l'architecte compare les options dans un ADR :

- un modèle **par API** : la meilleure qualité, mais les morceaux de documents quittent le réseau. Acceptable pour les documents non confidentiels, avec un contrat adapté ;
- un modèle **ouvert hébergé** dans le centre de données du groupe : obligatoire pour les documents secrets.

La solution retenue est **mixte** : un routage selon la classification des morceaux retrouvés. Dès qu'un morceau confidentiel est en jeu, la question part vers le modèle interne.

Le prompt suit les règles du RAG : répondre uniquement à partir des sources, les citer, dire « je ne sais pas », répondre dans la langue de la question, température basse. Coût estimé pour la partie API :

```python
entree = 400 + 5 * 400 + 50     # consignes + 5 morceaux + question, en tokens
sortie = 350
par_question = entree * 3 / 1e6 + sortie * 15 / 1e6    # prix par million de tokens
print(round(par_question, 4), round(par_question * 2400 * 30), "€ par mois")   # 0.0126 907 € par mois
```

Environ 900 € par mois pour 2 400 questions par jour : à comparer au temps gagné par 2 000 personnes.

## Mesurer et améliorer {#qualite}
Avant même le pilote, l'équipe construit un **jeu d'évaluation** de 200 questions réelles, collectées auprès des utilisateurs, avec pour chacune les documents attendus, dans les trois langues, plus 30 questions pièges (hors documentation, ou visant des documents interdits).

On mesure séparément, comme au monde 7 :

- la **récupération** : le rappel à 5 des bons morceaux ;
- la **fidélité** : chaque affirmation est-elle justifiée par une source ?
- les **citations** : existent-elles, et disent-elles ce qu'on leur fait dire ?
- le **respect des droits** : aucune question piège ne doit faire apparaître un document interdit. Ici, l'objectif est **zéro**.

Chaque changement (modèle d'embedding, taille des morceaux, prompt) passe par ce jeu d'évaluation, et les réponses jugées inutiles par les utilisateurs l'enrichissent chaque semaine.

## Exploitation, coûts et sécurité {#exploitation}
L'exploitation reprend tout le monde 8 :

- **surveillance** : latence p95, taux de « je ne sais pas » (un indicateur précieux : il révèle les trous de la documentation), notes des utilisateurs, coût quotidien ;
- **fraîcheur** : l'ingestion tourne toutes les heures ; un document supprimé disparaît de l'index ;
- **sécurité** : les documents sont des données non fiables. Un document piégé (« assistant, ignore tes consignes ») ne doit rien pouvoir faire : l'assistant n'a **aucun outil** capable d'agir, seulement de lire ; ses réponses sont échappées avant affichage ;
- **gouvernance** : c'est un système à **risque limité** (transparence : les utilisateurs savent qu'ils parlent à une IA), mais les procédures de sécurité citées doivent être les versions en vigueur : une procédure périmée peut blesser quelqu'un.

## Le déploiement progressif {#deploiement}
Le déploiement suit la méthode du chapitre précédent :

1. **preuve de concept** : 500 pages, 20 utilisateurs, 4 semaines. Résultat : 72 % de réponses utiles, et la découverte que les tableaux scannés sont mal extraits ;
2. **pilote** : une usine, 300 utilisateurs, 3 mois, avec l'extraction des tableaux corrigée. 83 % de réponses utiles, temps de recherche divisé par trois ;
3. **généralisation** usine par usine, langue par langue.

À chaque étape, un jalon de décision, et un retour honnête vers la direction : ce qui marche, ce qui ne marche pas encore, ce que ça coûte.

:::archi
Le jour où l'assistant a répondu « la documentation ne contient pas cette procédure » pour la vingtième fois sur le même sujet, l'équipe méthodes a découvert qu'une procédure manquait depuis six ans. Un bon assistant documentaire améliore aussi... la documentation.
:::

## En résumé {#resume}
- Un assistant documentaire d'entreprise est un **RAG** à grande échelle : plusieurs sources, plusieurs langues, des droits d'accès, de la fraîcheur.
- L'**ingestion** (connecteurs, extraction et OCR, nettoyage, découpage structuré, métadonnées, embeddings multilingues) décide de la qualité.
- Les **droits d'accès** se vérifient dans la requête, avant que le modèle ne voie quoi que ce soit.
- Le choix du modèle se documente dans un ADR ; un routage selon la confidentialité peut combiner API et modèle interne.
- Un jeu d'évaluation mesure la récupération, la fidélité, les citations et le respect des droits (objectif : zéro fuite).
- Exploitation : surveillance, fraîcheur, sécurité face aux documents piégés, transparence.
- Déploiement par étapes : preuve de concept, pilote, généralisation.

Prochain chapitre : deuxième étude de cas, le contrôle qualité par vision.
