# Devenir architecte IA — le guide complet

Dec 7, 2026 · @Max Ime

## Comment utiliser ce guide

Ce guide t'emmène de zéro au niveau d'architecte IA en six phases, sur environ 12 mois, à raison de 10 à 15 heures par semaine. À la fin, tu sauras choisir la bonne famille de modèles pour un besoin donné, concevoir le système complet autour et défendre tes choix chiffres à l'appui.

### À qui il s'adresse

À toi si tu sais un peu programmer, ou si tu es prêt à apprendre Python en parallèle. Aucune connaissance préalable en IA n'est requise : chaque notion s'appuie sur la précédente.

Un architecte IA ne se contente pas de connaître les modèles. Il traduit un besoin en système : données, modèle, infrastructure, évaluation, coûts et risques. Ce guide couvre ces six dimensions.

### Comment chaque chapitre est construit

1. **L'idée en une phrase**, en tête de chapitre.
2. **L'intuition**, avec une analogie ou un exemple concret.
3. **La mécanique**, avec un schéma, puis la formule ou le code quand ils aident.
4. **Un exemple chiffré**, pour vérifier que tu as compris.
5. **Les pièges classiques**, ceux qui coûtent cher en production.
6. **Un quiz et un exercice**, avec les réponses repliées sous le quiz.

### Par où commencer selon ton profil

| Ton point de départ | Commence par | Durée indicative |
| --- | --- | --- |
| Tu n'as jamais programmé | Phase 0 du chapitre 2, puis la Partie 2 | 13 à 15 mois |
| Développeur sans expérience en ML | Partie 2 (chapitre 3) | 12 mois |
| Développeur qui utilise déjà des API de LLM | Chapitres 10 et 11, puis 16 à 19, avec des retours ciblés aux fondations | 8 à 10 mois |
| Data scientist (ML classique) | Chapitre 5, puis la Partie 3 | 7 à 9 mois |
| Ingénieur ML (deep learning) | Chapitres 10 et 11, puis les Parties 4 et 5 | 4 à 6 mois |

Ces durées sont des estimations pour un rythme de 10 à 15 heures par semaine.

&#91;embedded content: Carte du guide · 6 parties, 25 chapitres et des annexes\]

Chaque partie s'appuie sur la précédente. Si ton objectif est de travailler sur les LLM, les chapitres 10, 11, 16 et 19 sont prioritaires.

### Conventions

- Les termes techniques sont donnés en français, avec l'anglais entre parenthèses la première fois : apprentissage par transfert (*transfer learning*). Le glossaire du chapitre 25 les reprend tous.
- Le code est en Python avec PyTorch, le framework de deep learning le plus utilisé aujourd'hui.
- Les informations qui évoluent vite (modèles, réglementation, outils) sont datées et sourcées. Celles du guide sont à jour en décembre 2026.

# Partie 1 — La feuille de route

## Chapitre 1 — Le métier d'ingénieur et d'architecte IA

L'architecte IA décide quel système construire, avec quelles données, quel modèle et quelle infrastructure, puis s'assure qu'il tient ses promesses en production. Ce chapitre situe ce rôle parmi les métiers voisins et liste les compétences à acquérir.

### Six métiers voisins, six questions différentes

| Métier | La question à laquelle il répond | Livrables typiques |
| --- | --- | --- |
| Data scientist | Que disent les données et quel modèle prédit le mieux ? | Analyses, prototypes, rapports |
| Ingénieur ML (*ML engineer*) | Comment entraîner et servir ce modèle de façon fiable ? | Pipelines d'entraînement, API de prédiction |
| Ingénieur IA (*AI engineer*) | Comment bâtir un produit sur des modèles de fondation ? | Applications LLM, RAG, agents, évaluations |
| Ingénieur MLOps | Comment industrialiser pour toute l'équipe ? | CI/CD, monitoring, plateforme GPU |
| Ingénieur de recherche | Comment inventer une meilleure méthode ? | Articles, nouvelles architectures, expériences |
| Architecte IA | Quel système, pour quel besoin, avec quels compromis ? | Dossiers d'architecture, choix techniques, revues de conception |

Les frontières varient selon les entreprises. Dans une start-up, une seule personne joue souvent les quatre premiers rôles. Dans un grand groupe, l'architecte coordonne plusieurs équipes.

### Les cinq piliers de compétences

&#91;embedded content: Compétences de l'architecte IA · 5 piliers, avec les chapitres qui les développent\]

Un bon architecte n'est pas le meilleur dans chaque pilier, mais il n'en néglige aucun : la plupart des projets échouent sur les données, l'infrastructure ou le cadrage, rarement sur le modèle seul.

### Le profil en T

Vise un profil en T : une culture large sur toutes les familles de modèles, et une expertise profonde dans un ou deux domaines. La barre horizontale te permet de bien choisir ; la barre verticale te rend crédible.

Exemples de domaines de spécialisation : systèmes à base de LLM (RAG, agents), vision par ordinateur, recommandation, prévision de séries temporelles, IA embarquée (*edge AI*), données de santé.

### Ce que fait un architecte IA au quotidien

- Cadrer un besoin avec les équipes métier et le traduire en métrique mesurable.
- Comparer deux options, par exemple RAG contre fine-tuning, avec un prototype rapide.
- Rédiger un dossier de décision d'architecture (*Architecture Decision Record*, ADR) qui justifie chaque choix.
- Estimer la latence, le coût par requête et la mémoire GPU avant de construire.
- Relire les conceptions des autres équipes et repérer les risques.
- Suivre les métriques de production et décider quand réentraîner.

### Ce qui distingue l'expert du débutant

| Le débutant | L'expert |
| --- | --- |
| Choisit le modèle le plus récent | Commence par la solution la plus simple qui pourrait suffire |
| Optimise la précision sur le jeu de test | Optimise la métrique métier sous contraintes de coût et de latence |
| Pense que le modèle est le produit | Sait que le code du modèle n'est qu'une petite partie du système |
| Évalue à la fin | Conçoit l'évaluation avant de construire |
| Met de l'IA partout | Sait dire « une règle métier suffit ici » |

Le troisième point vient d'un article célèbre de Google, [Hidden Technical Debt in Machine Learning Systems](https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems) (NeurIPS 2015). Il montre que la collecte de données, la configuration, le service et la surveillance pèsent bien plus lourd que le modèle lui-même.

### Quiz

1. Quelle est la différence principale entre un ingénieur ML et un ingénieur IA ?
2. Pourquoi l'architecte commence-t-il par la solution la plus simple ?
3. Que contient un dossier de décision d'architecture (ADR) ?

- Réponses
  1. L'ingénieur ML entraîne et sert ses propres modèles. L'ingénieur IA construit surtout des produits sur des modèles de fondation existants, par API ou en auto-hébergement.
  2. Elle sert de point de comparaison : un modèle complexe qui ne la bat pas nettement ne justifie pas son coût.
  3. Le contexte, la décision prise, les options écartées avec leurs raisons, et les conséquences attendues.

### Exercice

Rassemble cinq offres d'emploi « AI engineer » ou « ML engineer ». Range chaque compétence demandée dans l'un des cinq piliers du schéma. Le pilier le plus demandé et ton pilier le plus faible te disent où concentrer tes efforts.

## Chapitre 2 — Le plan d'apprentissage en 12 mois

Le parcours tient en six phases de deux mois, précédées d'une phase 0 optionnelle si tu débutes en programmation. Chaque phase se termine par un projet et un critère de validation : tu ne passes à la suivante qu'une fois ce critère atteint.

&#91;embedded content: Feuille de route · phase 0 optionnelle puis 6 phases de deux mois\]

Les losanges marquent les critères de passage : tant qu'un critère n'est pas atteint, prolonge la phase plutôt que de passer à la suivante.

### Le rythme qui marche

Compte 10 à 15 heures par semaine, réparties ainsi : 40 % de théorie, 50 % de pratique sur du code, 10 % à expliquer ce que tu as appris.

Exemple de semaine type :

- Deux soirs : 1 h 30 de cours ou de lecture.
- Un soir : 2 h de code sur les exercices du chapitre en cours.
- Le week-end : 4 à 6 h sur le projet de la phase.
- Le dimanche : 30 minutes pour écrire une note de synthèse ou un court article.

Trois règles accélèrent tout. Construis pour comprendre : réimplémente chaque notion clé de zéro au moins une fois. Reproduis avant d'innover : refais un résultat publié avant d'inventer le tien. Explique pour retenir : si tu ne sais pas l'expliquer simplement, tu ne l'as pas encore compris.

### Phase 0 — Python et outils (4 à 6 semaines, optionnelle)

- **Objectif** : être à l'aise avec Python, NumPy, pandas, Matplotlib, Git, Jupyter et le terminal.
- **Ressources** : le tutoriel officiel de Python en français, les micro-cours gratuits de Kaggle Learn.
- **Projet** : un script qui charge un fichier CSV public, le nettoie et trace trois graphiques.
- **Validation** : tu écris ce script sans tutoriel ouvert, en moins de deux heures.

### Phase 1 — Maths utiles et machine learning classique (mois 1 et 2)

- **Objectif** : comprendre ce qu'apprendre veut dire, évaluer honnêtement un modèle, battre une baseline.
- **Notions** : chapitres 3 et 4 ; régressions linéaire et logistique, arbres, forêts aléatoires, gradient boosting, validation croisée.
- **Ressources** : scikit-learn, le livre d'Aurélien Géron, le MOOC scikit-learn de l'Inria.
- **Projet** : prédire le prix de vente d'un logement à partir des données publiques DVF (Demandes de valeurs foncières, sur data.gouv.fr).
- **Validation** : ton modèle bat une baseline simple et tu sais expliquer pourquoi, chiffres à l'appui.

### Phase 2 — Deep learning fondamental (mois 3 et 4)

- **Objectif** : écrire et diagnostiquer une boucle d'entraînement PyTorch.
- **Notions** : chapitres 5 à 8 ; MLP, rétropropagation, optimiseurs, régularisation, CNN, apprentissage par transfert.
- **Ressources** : la formation FIDLE du CNRS (en français), le cours fast.ai, la série « Zero to Hero » d'Andrej Karpathy.
- **Projet** : un classifieur d'images entraîné sur tes propres photos par apprentissage par transfert.
- **Validation** : tu codes la boucle d'entraînement de mémoire et tu repères un surapprentissage sur les courbes.

### Phase 3 — Séquences, Transformers et LLM (mois 5 et 6)

- **Objectif** : comprendre un LLM jusqu'à la dernière ligne de code.
- **Notions** : chapitres 9 à 11 ; attention, Transformer, tokenisation, pré-entraînement, génération.
- **Ressources** : la vidéo « Let's build GPT » de Karpathy, le livre *Build a Large Language Model (From Scratch)* de Sebastian Raschka, le cours CS224n de Stanford.
- **Projet** : entraîner un mini-GPT sur un corpus d'auteurs français du domaine public.
- **Validation** : tu réimplémentes l'attention multi-têtes sans aide et ton modèle produit des phrases plausibles.

### Phase 4 — Construire avec les LLM (mois 7 et 8)

- **Objectif** : concevoir, évaluer et améliorer une application LLM complète.
- **Notions** : chapitres 16 et 19 ; prompts, RAG, agents, fine-tuning LoRA, évaluation.
- **Ressources** : les cours gratuits de Hugging Face (LLM et agents), le livre *AI Engineering* de Chip Huyen.
- **Projet** : un assistant RAG sur un vrai corpus (documentation technique, textes juridiques, cours), avec un jeu d'évaluation de 50 questions.
- **Validation** : tu mesures la qualité de la recherche et la fidélité des réponses, puis tu les améliores par au moins une itération chiffrée.

### Phase 5 — Production et MLOps (mois 9 et 10)

- **Objectif** : mettre un modèle en production et le garder en bonne santé.
- **Notions** : chapitres 17 et 20 ; API, conteneurs, CI/CD, monitoring, optimisation de l'inférence.
- **Ressources** : le livre *Designing Machine Learning Systems* de Chip Huyen, la documentation de vLLM.
- **Projet** : déployer un de tes modèles derrière une API, avec tests automatisés, tableau de bord et alertes.
- **Validation** : tu connais la latence au 95e centile et le coût par requête, et tu détectes une dérive que tu as simulée.

### Phase 6 — Architecture et spécialisation (mois 11 et 12)

- **Objectif** : raisonner en architecte sur des systèmes complets.
- **Notions** : chapitres 18 à 22 ; méthode de conception, compromis, IA responsable, études de cas.
- **Ressources** : les études de cas du chapitre 22, les articles fondateurs du chapitre 24, des revues de conception avec des pairs.
- **Projet** : un projet final (*capstone*) dans ton domaine de spécialisation, documenté par un dossier d'architecture.
- **Validation** : tu défends ce dossier devant un ingénieur expérimenté et tu réponds à ses objections.

### Après les 12 mois

Le domaine bouge vite : garde une heure par semaine pour la veille. Lis un article de recherche par mois en profondeur, et reproduis ses résultats principaux une fois par trimestre.

# Partie 2 — Les fondations

## Chapitre 3 — Les maths utiles, sans douleur

Quatre outils mathématiques suffisent pour comprendre l'essentiel du deep learning : les vecteurs et matrices, la dérivée et le gradient, les probabilités, et l'optimisation. Ce chapitre te donne l'intuition de chacun, avec un exemple chiffré que tu peux refaire à la main.

### 1. Vecteurs et matrices : la langue des données

Un vecteur est une liste de nombres qui décrit un objet. Un logement devient (72 m² ; 3 pièces ; construit en 1998). Dans un LLM, chaque mot devient un vecteur de plusieurs milliers de nombres, appelé *embedding*.

Le produit scalaire mesure à quel point deux vecteurs pointent dans la même direction. C'est l'opération de base de la similarité, de la recherche sémantique et de l'attention.

```latex
\mathbf{a} \cdot \mathbf{b} = \sum_{i=1}^{n} a_i b_i \qquad \cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a} \cdot \mathbf{b}}{\lVert \mathbf{a} \rVert \, \lVert \mathbf{b} \rVert}
```

Une couche de neurones n'est rien d'autre qu'une multiplication d'une matrice par un vecteur, plus un biais : y = Wx + b. Voici une couche qui transforme 3 nombres en 2 :

```latex
W\mathbf{x} = \begin{pmatrix} 0{,}5 & -1 & 0 \\ 1 & 0 & 2 \end{pmatrix} \begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix} = \begin{pmatrix} 0{,}5 \times 1 - 1 \times 2 + 0 \times 3 \\ 1 \times 1 + 0 \times 2 + 2 \times 3 \end{pmatrix} = \begin{pmatrix} -1{,}5 \\ 7 \end{pmatrix}
```

Les tenseurs généralisent les matrices à plus de deux dimensions. Un lot de 32 images couleur de 224 × 224 pixels est un tenseur de forme (32, 3, 224, 224). Une erreur de forme est le bug le plus fréquent en deep learning : vérifie les formes à chaque étape.

### 2. Dérivée, gradient et règle de la chaîne

La dérivée mesure une pente : de combien la sortie bouge quand l'entrée bouge un tout petit peu. Le gradient rassemble les dérivées par rapport à chaque paramètre ; il pointe vers la montée la plus raide. Pour réduire l'erreur, on fait donc un pas dans la direction opposée.

La règle de la chaîne dit comment dériver une composition de fonctions. C'est tout le secret de la rétropropagation, car un réseau est une longue composition de couches.

```latex
y = f(g(x)) \quad \Longrightarrow \quad \frac{dy}{dx} = f'(g(x)) \cdot g'(x)
```

**Exemple chiffré.** Un modèle à un seul paramètre prédit ŷ = w × x. Avec x = 2, une cible y = 10 et w = 3, il prédit 6. L'erreur quadratique vaut L = (6 − 10)² = 16.

```latex
\frac{\partial L}{\partial w} = 2\,(wx - y)\,x = 2 \times (6 - 10) \times 2 = -16
```

Le gradient est négatif : augmenter w réduit l'erreur. Avec un pas d'apprentissage de 0,05, w devient 3 − 0,05 × (−16) = 3,8. La prédiction passe à 7,6 et l'erreur tombe de 16 à 5,76 : tu viens de faire une itération de descente de gradient à la main.

### 3. Probabilités : raisonner dans l'incertain

Un classifieur ne répond pas « chat » : il donne une probabilité pour chaque classe. La fonction softmax transforme des scores bruts, appelés *logits*, en probabilités positives dont la somme vaut 1.

```latex
\operatorname{softmax}(z)_i = \frac{e^{z_i}}{\sum_j e^{z_j}}
```

Avec les scores (2 ; 1 ; 0,1) pour chat, chien et oiseau, on obtient les probabilités (0,66 ; 0,24 ; 0,10). Le modèle penche pour « chat » à 66 %.

L'entropie croisée mesure la qualité de ces probabilités : c'est moins le logarithme de la probabilité donnée à la bonne réponse.

```latex
L_{\text{CE}} = -\ln p_{\text{bonne classe}}
```

Si la bonne réponse est « chat », la perte vaut −ln(0,66) ≈ 0,42. Si le modèle n'avait donné que 1 % au chat, elle vaudrait 4,6 : les erreurs commises avec assurance coûtent très cher.

Entraîner un classifieur, c'est maximiser la vraisemblance : rendre les données observées les plus probables possible sous le modèle. Minimiser l'entropie croisée revient exactement à cela.

### 4. Optimisation : descendre la montagne dans le brouillard

Imagine-toi perdu en montagne, dans un brouillard épais. Tu ne vois pas la vallée, mais tu sens la pente sous tes pieds : tu fais un pas vers le bas, puis tu recommences. C'est la descente de gradient.

```latex
\theta \leftarrow \theta - \eta \, \nabla_\theta L(\theta)
```

θ désigne tous les paramètres du modèle, η le pas d'apprentissage (*learning rate*) et ∇L le gradient de la perte. Le choix de η est critique, comme le montre le graphique ci-dessous.

&#91;embedded content: Calculé pour ce guide · descente de gradient sur f(w) = (w − 3)² + 1, départ w = −1\]

Avec η = 1,05, chaque pas dépasse le minimum et rebondit plus haut de l'autre côté : l'erreur grandit au lieu de baisser. C'est exactement ce qui se passe quand ta perte d'entraînement explose.

En pratique, on calcule le gradient sur un petit lot d'exemples (*mini-batch*) plutôt que sur toutes les données : c'est la descente de gradient stochastique. Le gradient est bruité, mais chaque pas coûte beaucoup moins cher, et ce bruit semble même aider à trouver des solutions qui généralisent mieux.

### Ce dont tu n'as pas besoin au début

Les preuves de convergence et la théorie de la mesure peuvent attendre : apprends-les le jour où un article de recherche les utilise. Pour approfondir ce chapitre, le livre gratuit [Mathematics for Machine Learning](https://mml-book.github.io/) (Deisenroth, Faisal et Ong) couvre tout en détail.

### Quiz

1. Que représente une couche de neurones en algèbre linéaire ?
2. Pourquoi fait-on un pas dans la direction opposée au gradient ?
3. Un modèle donne 0,9 à la bonne classe, un autre 0,1. Lequel a la plus faible entropie croisée, et combien vaut-elle ?

- Réponses
  1. Une multiplication matrice × vecteur, suivie de l'ajout d'un biais puis d'une fonction d'activation.
  2. Le gradient indique la direction de la montée la plus raide ; son opposé fait baisser l'erreur le plus vite, localement.
  3. Le premier : −ln(0,9) ≈ 0,105, contre −ln(0,1) ≈ 2,30 pour le second.

### Exercice

Code en NumPy une régression linéaire entraînée par descente de gradient, en moins de 20 lignes. Génère des données y = 3x + 2 + bruit, pars de w = b = 0 et vérifie que tu retrouves w ≈ 3 et b ≈ 2. Essaie ensuite trois pas d'apprentissage différents et observe ce qui se passe.

## Chapitre 4 — Le machine learning en 10 idées

Le machine learning consiste à apprendre une fonction à partir d'exemples plutôt qu'à l'écrire à la main. Dix idées structurent tout le reste du parcours : garde-les en tête à chaque projet.

### Idée 1 — Apprendre, c'est ajuster des paramètres pour réduire une erreur

Un programme classique applique des règles écrites par un humain. Un modèle de ML part d'une fonction à trous, ses paramètres, et les règle pour que ses prédictions collent aux exemples. Toute la « connaissance » du modèle tient dans ces paramètres.

### Idée 2 — Quatre façons d'apprendre

| Paradigme | Ce qu'on fournit | Exemple |
| --- | --- | --- |
| Supervisé | Des exemples avec la bonne réponse (l'étiquette) | Photo d'une pièce → « défaut » ou « conforme » |
| Non supervisé | Des données sans étiquette | Regrouper des clients aux comportements proches |
| Auto-supervisé | Des données dont on cache une partie à deviner | Prédire le mot suivant : c'est ainsi que sont pré-entraînés les LLM |
| Par renforcement | Un environnement et une récompense | Un robot qui apprend à marcher, un LLM qui apprend à raisonner |

L'auto-supervisé a changé la donne : il permet d'apprendre sur des milliards d'exemples sans aucun étiquetage humain.

### Idée 3 — Chaque besoin correspond à une tâche type

Classification (quelle catégorie ?), régression (quelle valeur ?), regroupement (quels groupes ?), classement (dans quel ordre ?), détection d'anomalies (qu'est-ce qui sort de l'ordinaire ?) et génération (produire un texte, une image, un son). Nommer la tâche est le premier pas de toute architecture.

### Idée 4 — Les représentations comptent plus que l'algorithme

En ML classique, un humain fabrique les variables utiles (*features*) : surface, quartier, année de construction. Le deep learning apprend lui-même ses représentations à partir des données brutes : pixels, caractères, signaux. C'est sa force principale, et la raison pour laquelle il domine sur les images, le texte et le son.

### Idée 5 — Trois jeux de données, une règle sacrée

On découpe les données en trois : l'entraînement pour régler les paramètres, la validation pour choisir les réglages du modèle, et le test pour l'évaluation finale. Le jeu de test ne sert qu'une fois, à la fin. Si tu prends des décisions en le regardant, ton score n'est plus une mesure honnête.

Quand les données sont rares, la validation croisée à k plis (*k-fold*) découpe les données en k parts et fait tourner le rôle de validation. Pour des données temporelles, valide toujours sur une période postérieure à l'entraînement.

### Idée 6 — Sous-apprentissage et surapprentissage

Un modèle trop simple rate la structure des données : il sous-apprend. Un modèle trop flexible apprend aussi le bruit : il récite l'entraînement mais échoue sur des données nouvelles. Le graphique ci-dessous montre ce phénomène sur un cas d'école.

&#91;embedded content: Données simulées · y = sin(2πx) + bruit gaussien (σ = 0,3), 20 points d'entraînement, médiane sur 300 tirages\]

L'erreur d'entraînement baisse toujours quand la complexité augmente ; seule l'erreur de validation révèle le surapprentissage. Elle ne peut pas descendre sous le bruit irréductible des données.

### Idée 7 — Le compromis biais-variance et la régularisation

L'erreur d'un modèle mélange trois sources : le biais (des hypothèses trop rigides), la variance (une sensibilité excessive aux données d'entraînement) et le bruit irréductible. La régularisation réduit la variance en pénalisant la complexité : pénalité sur les poids, arrêt précoce, dropout, ou simplement plus de données.

Nuance d'expert : en deep learning, des modèles énormes généralisent pourtant très bien. Ce phénomène, appelé double descente, s'explique en partie par la régularisation implicite de l'entraînement et par la quantité de données.

### Idée 8 — Choisir la bonne métrique

La précision globale (*accuracy*) peut mentir. Prends un test de dépistage sur 100 000 personnes, dont 100 malades. Le modèle trouve 99 malades et déclenche 999 fausses alertes :

|  | Prédit malade | Prédit sain |
| --- | --- | --- |
| Réellement malade (100) | 99 vrais positifs | 1 faux négatif |
| Réellement sain (99 900) | 999 faux positifs | 98 901 vrais négatifs |

- **Rappel** (*recall*) = 99 / 100 = 99 % : presque tous les malades sont trouvés.
- **Précision** (*precision*) = 99 / 1 098 = 9 % : neuf alertes sur dix sont fausses.
- **Accuracy** = 99 000 / 100 000 = 99,0 % : un chiffre flatteur qui cache tout.

Le score F1 combine précision et rappel. L'aire sous la courbe précision-rappel convient mieux que l'aire sous la courbe ROC quand les positifs sont rares. Pour une régression, on utilise l'erreur absolue moyenne (MAE) ou la racine de l'erreur quadratique moyenne (RMSE).

Mais la métrique qui compte vraiment est la métrique métier : euros économisés, temps gagné, clients retenus. Une bonne métrique technique n'est qu'un moyen de l'atteindre.

### Idée 9 — Toujours commencer par une baseline

Avant tout modèle sophistiqué, mesure une solution triviale : prédire la moyenne, la classe majoritaire, ou appliquer une règle métier. Essaie ensuite une régression logistique ou un gradient boosting. Si ton réseau de neurones ne bat pas nettement cette baseline, il ne mérite pas sa complexité.

### Idée 10 — Se méfier des fuites et des changements de monde

Une fuite de données (*data leakage*) se produit quand une information indisponible au moment de la prédiction s'est glissée dans l'entraînement. Exemple classique : utiliser la « date de relance du dossier » pour prédire un défaut de paiement. Les scores sont excellents en test et catastrophiques en production.

Le monde change aussi : les données de production s'éloignent de celles de l'entraînement (*distribution shift*). Un modèle n'est jamais fini ; il se surveille (chapitre 20).

### Le déroulé d'un projet de machine learning

&#91;embedded content: Déroulé d'un projet de ML · 8 étapes et 2 boucles de retour\]

Deux boucles structurent tout projet : la boucle courte entraîner-évaluer, qui dure des jours, et la boucle longue surveiller-réentraîner, qui dure toute la vie du modèle.

### Quiz

1. Pourquoi le jeu de test ne doit-il servir qu'une seule fois ?
2. Sur une fraude rare, pourquoi l'accuracy est-elle trompeuse ? Quelles métriques préférer ?
3. Ton modèle a une erreur de 0,02 en entraînement et de 0,40 en validation. Quel diagnostic, quels remèdes ?

- Réponses
  1. Chaque décision prise en le regardant y adapte le modèle : le score cesse d'estimer la performance sur des données vraiment nouvelles.
  2. Répondre toujours « pas de fraude » donne une accuracy très élevée sans rien détecter. On préfère la précision, le rappel, le F1 ou l'aire sous la courbe précision-rappel.
  3. Un surapprentissage. Remèdes : plus de données, augmentation de données, régularisation, modèle plus simple, arrêt précoce.

### Exercice

Sur un jeu de données tabulaire, par exemple le *Titanic* de Kaggle, entraîne trois modèles : la classe majoritaire, une régression logistique et un gradient boosting. Compare-les en validation croisée sur deux métriques différentes, puis explique les écarts en trois phrases.

## Chapitre 5 — Le neurone artificiel et les réseaux de neurones

Un réseau de neurones est une chaîne de couches simples (multiplier, additionner, plier) dont on règle des millions de paramètres par descente de gradient. Ce chapitre construit un réseau pièce par pièce, du neurone seul jusqu'à la boucle d'entraînement complète.

### Le neurone : une somme pondérée suivie d'un pli

Un neurone reçoit des entrées, multiplie chacune par un poids, additionne le tout avec un biais, puis applique une fonction d'activation. Les poids disent quelle entrée compte et dans quel sens ; le biais déplace le seuil de déclenchement.

&#91;embedded content: Un neurone · l'exemple chiffré ci-dessous, étape par étape\]

Les poids se lisent sur les flèches : c'est eux, avec le biais, que l'entraînement ajuste. Un réseau en compte de quelques milliers à des milliers de milliards.

```latex
z = \sum_{i} w_i x_i + b \qquad a = \varphi(z)
```

**Exemple chiffré.** Entrées x = (0,5 ; 1 ; −1), poids w = (0,8 ; −0,2 ; 0,4), biais b = 0,1. La somme vaut z = 0,4 − 0,2 − 0,4 + 0,1 = −0,1. Avec une activation ReLU, la sortie vaut max(0 ; −0,1) = 0 : le neurone reste éteint. Avec une sigmoïde, elle vaut 0,475.

### Pourquoi une fonction d'activation ?

Sans elle, empiler des couches ne sert à rien : une suite de transformations linéaires reste une transformation linéaire. L'activation « plie » l'espace, ce qui permet au réseau de tracer des frontières courbes et de représenter des relations complexes.

&#91;embedded content: Calculé pour ce guide · 4 fonctions évaluées de −4 à 4 par pas de 0,25\]

La sigmoïde et tanh deviennent presque plates aux extrémités : leur dérivée y est quasi nulle, ce qui freine l'apprentissage des réseaux profonds. ReLU et GELU gardent une pente de 1 côté positif.

| Activation | Formule | Usage actuel |
| --- | --- | --- |
| ReLU | max(0, x) | Choix par défaut des couches cachées : simple et rapide |
| GELU | x · Φ(x), où Φ est la fonction de répartition de la loi normale | Transformers comme BERT, GPT-2 ou ViT |
| SiLU (ou Swish) | x · σ(x) | Brique de SwiGLU, utilisée par la plupart des LLM récents |
| Sigmoïde σ | 1 / (1 + e⁻ˣ) | Sortie d'une probabilité binaire, portes des LSTM |
| Tanh | (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ) | Réseaux récurrents |

### Le perceptron multicouche (MLP)

Empile des neurones en couches : une couche d'entrée, une ou plusieurs couches cachées, une couche de sortie. Chaque neurone d'une couche est relié à tous ceux de la suivante : on parle de couche dense, ou entièrement connectée.

Le théorème d'approximation universelle garantit qu'une seule couche cachée assez large peut approcher n'importe quelle fonction continue. En pratique, la profondeur est plus efficace : chaque couche réutilise les motifs détectés par la précédente pour en composer de plus complexes.

### Comment le réseau apprend : la rétropropagation

L'entraînement répète quatre étapes, des milliers ou des millions de fois :

1. **Passe avant** : les données traversent le réseau et produisent une prédiction.
2. **Calcul de la perte** : on mesure l'écart entre la prédiction et la bonne réponse.
3. **Passe arrière** : la règle de la chaîne remonte l'erreur couche par couche et calcule le gradient de chaque poids.
4. **Mise à jour** : chaque poids fait un petit pas dans le sens qui réduit l'erreur.

Vois la rétropropagation comme une répartition des responsabilités : chaque poids reçoit sa part de « blâme » dans l'erreur finale, selon son influence. Tu n'as jamais à calculer ces gradients toi-même : PyTorch les obtient automatiquement grâce à la différentiation automatique (*autograd*).

### Ton premier réseau en PyTorch

Ce code complet crée des données, définit un MLP de 5 634 paramètres et l'entraîne :

```python
import torch
from torch import nn

torch.manual_seed(0)

# 1. Données factices : 1 000 exemples de 20 variables, 2 classes
X = torch.randn(1000, 20)
y = (X[:, 0] + X[:, 1] > 0).long()

# 2. Le modèle : deux couches cachées de 64 neurones
model = nn.Sequential(
    nn.Linear(20, 64), nn.ReLU(),
    nn.Linear(64, 64), nn.ReLU(),
    nn.Linear(64, 2),              # 2 logits, un par classe
)
loss_fn = nn.CrossEntropyLoss()    # applique softmax + entropie croisée
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)

# 3. La boucle d'entraînement
for epoch in range(20):
    perm = torch.randperm(len(X))          # mélange à chaque époque
    for i in range(0, len(X), 32):         # mini-lots de 32 exemples
        idx = perm[i:i + 32]
        logits = model(X[idx])             # 1. passe avant
        loss = loss_fn(logits, y[idx])     # 2. perte
        opt.zero_grad()                    # remise à zéro des gradients
        loss.backward()                    # 3. passe arrière
        opt.step()                         # 4. mise à jour
    print(f"époque {epoch}  perte {loss.item():.3f}")
```

### Choisir la couche de sortie et la perte

| Tâche | Couche de sortie | Fonction de perte |
| --- | --- | --- |
| Régression | 1 neurone, sans activation | Erreur quadratique (MSE) ou absolue (MAE) |
| Classification binaire | 1 neurone + sigmoïde | Entropie croisée binaire |
| Classification à K classes | K neurones + softmax | Entropie croisée |
| Multi-étiquettes (plusieurs vraies à la fois) | K neurones + une sigmoïde chacun | Entropie croisée binaire par étiquette |

### Pièges classiques

- Oublier `opt.zero_grad()` : les gradients s'accumulent d'un lot à l'autre.
- Appliquer un softmax avant `nn.CrossEntropyLoss`, qui l'applique déjà : l'apprentissage se dégrade.
- Ne pas normaliser les entrées : des variables d'échelles très différentes ralentissent l'entraînement.
- Oublier `model.eval()` pour évaluer : le dropout et la BatchNorm se comportent alors comme à l'entraînement.

### Quiz

1. Que se passerait-il si on retirait toutes les fonctions d'activation d'un MLP de 10 couches ?
2. Quelles sont les quatre étapes d'une itération d'entraînement ?
3. Combien de paramètres compte une couche dense de 512 entrées vers 256 sorties ?

- Réponses
  1. Il deviendrait équivalent à une seule couche linéaire, incapable de représenter des relations non linéaires.
  2. Passe avant, calcul de la perte, passe arrière (rétropropagation), mise à jour des poids.
  3. 512 × 256 poids + 256 biais = 131 328 paramètres.

### Exercice

Regarde la vidéo d'Andrej Karpathy sur [micrograd](https://github.com/karpathy/micrograd), puis réimplémente un moteur de différentiation automatique d'une centaine de lignes. Entraîne-le sur un petit problème de classification et compare ses gradients à ceux de PyTorch.

## Chapitre 6 — L'art d'entraîner un réseau

La réussite d'un entraînement dépend moins de l'architecture que de six réglages : la perte, l'optimiseur, le pas d'apprentissage, la normalisation, la régularisation et les données. Ce chapitre donne les valeurs par défaut qui marchent, et la méthode pour diagnostiquer ce qui ne marche pas.

### L'optimiseur : comment faire chaque pas

- **SGD** : le pas de base, proportionnel au gradient. Simple, mais lent et sensible au réglage.
- **Momentum** : comme une bille qui roule, l'optimiseur garde son élan. Les oscillations se compensent et la descente accélère dans les vallées étroites.
- **Adam** : adapte le pas de chaque paramètre selon l'historique de ses gradients. Robuste et facile à régler.
- **AdamW** : Adam avec une pénalité sur les poids (*weight decay*) appliquée correctement. C'est le choix par défaut pour les Transformers et la plupart des réseaux modernes.

Point de départ raisonnable : AdamW, un pas d'apprentissage de 3 × 10⁻⁴ et un *weight decay* entre 0,01 et 0,1. Ajuste ensuite. À surveiller : l'optimiseur Muon, utilisé pour pré-entraîner certains LLM récents comme Kimi K2.

### Le pas d'apprentissage et son calendrier

Le pas d'apprentissage est l'hyperparamètre le plus important. On le garde rarement constant : une montée progressive (*warmup*) stabilise les premiers pas, puis une décroissance en cosinus affine la fin de l'entraînement.

&#91;embedded content: Calculé pour ce guide · montée linéaire sur 500 itérations, puis cosinus de 3 × 10⁻⁴ à 3 × 10⁻⁵ sur 10 000 itérations\]

Ce calendrier, ou une variante proche, est celui de la plupart des entraînements de Transformers. Le pic et la durée de la montée sont les deux réglages à ajuster en premier.

Pour trouver un bon pas initial, lance un test de plage (*learning rate finder*) : augmente le pas exponentiellement pendant quelques centaines d'itérations et repère la zone où la perte baisse le plus vite.

### Taille de lot, époques et arrêt précoce

Une époque est un passage complet sur les données. La taille de lot (*batch size*) se choisit d'abord selon la mémoire GPU : quelques dizaines à quelques centaines d'images en vision, des millions de tokens par lot pour les LLM.

Si tu multiplies la taille de lot par k, augmente aussi le pas d'apprentissage. Règle empirique : par k avec SGD, plutôt par √k avec Adam, et vérifie toujours sur une courte expérience.

L'arrêt précoce (*early stopping*) surveille la perte de validation et stoppe l'entraînement quand elle ne s'améliore plus depuis quelques époques. On conserve la meilleure version du modèle.

### Initialisation, normalisation et connexions résiduelles

Ces trois techniques ont rendu possible l'entraînement de réseaux de plus de 100 couches.

- **Initialisation** : des poids de départ ni trop grands ni trop petits (méthodes de Xavier ou de He) évitent que le signal explose ou s'éteigne en traversant les couches. Les frameworks s'en chargent par défaut.
- **Normalisation** : on recentre et on remet à l'échelle les activations pour stabiliser l'entraînement. BatchNorm normalise sur le lot et reste courante dans les CNN. LayerNorm normalise chaque exemple et domine dans les Transformers. RMSNorm, sa version allégée, est devenue la norme des LLM.
- **Connexions résiduelles** : chaque bloc calcule une correction qu'on ajoute à son entrée, y = x + F(x). Le gradient emprunte cette autoroute directe et atteint les premières couches sans s'affaiblir. Introduites par ResNet en 2015, elles sont présentes dans presque toutes les architectures modernes.

### La régularisation : apprendre sans réciter

- **Weight decay** : pénalise les grands poids et pousse vers des solutions plus simples.
- **Dropout** : éteint au hasard une fraction des neurones à l'entraînement, ce qui empêche le réseau de dépendre d'un seul chemin.
- **Arrêt précoce** : voir plus haut.
- **Lissage des étiquettes** (*label smoothing*) : remplace les cibles 0 et 1 par des valeurs moins tranchées, par exemple 0,05 et 0,95 en binaire, pour décourager l'excès de confiance.
- **Augmentation de données** : crée de nouveaux exemples en transformant ceux qui existent, sans changer leur étiquette. C'est souvent la régularisation la plus efficace en vision.

Voici six versions d'une même photo, toutes étiquetées « tasse de café ». Pour le réseau, ce sont six exemples différents qui lui apprennent à ignorer l'orientation, le cadrage et l'éclairage.

&#91;image: Augmentation de données : une photo et ses variantes par miroir, recadrage, rotation de 15°, couleurs modifiées et effacement aléatoire\]

### La précision numérique : FP32, BF16 et précision mixte

Par défaut, chaque nombre occupe 32 bits (FP32). L'entraînement en précision mixte calcule l'essentiel en 16 bits (BF16 ou FP16) et garde une copie des poids en 32 bits. On divise ainsi environ par deux la mémoire des activations et on accélère nettement les calculs sur les GPU modernes.

Avec PyTorch, une ligne suffit : `torch.autocast(device_type="cuda", dtype=torch.bfloat16)`.

### Diagnostiquer avec les courbes d'apprentissage

| Symptôme | Diagnostic probable | Remèdes |
| --- | --- | --- |
| La perte d'entraînement ne baisse pas | Bug, pas d'apprentissage mal réglé, données mal préparées | Faire surapprendre un seul lot ; vérifier données et étiquettes |
| La perte devient NaN ou explose | Pas trop grand, gradients explosifs, instabilité numérique | Baisser le pas, écrêter les gradients (*gradient clipping*), vérifier la précision |
| L'entraînement baisse, la validation remonte | Surapprentissage | Plus de données, augmentation, régularisation, arrêt précoce |
| Les deux restent hautes | Sous-apprentissage | Modèle plus grand, entraînement plus long, meilleures variables |
| La validation est meilleure que l'entraînement | Dropout et augmentation actifs seulement à l'entraînement, ou fuite de données | Comparer sans régularisation ; chercher une fuite |

### La recette d'Andrej Karpathy

Son billet [A Recipe for Training Neural Networks](https://karpathy.github.io/2019/04/25/recipe/) reste une excellente méthode de travail. En résumé :

1. Deviens intime avec les données : regarde des centaines d'exemples avant d'écrire du code.
2. Monte un squelette complet, de bout en bout, avec des baselines simples.
3. Fais surapprendre le modèle : vérifie qu'il peut mémoriser un petit jeu de données.
4. Régularise : ajoute données, augmentation et pénalités pour gagner en validation.
5. Ajuste les hyperparamètres, de préférence par recherche aléatoire plutôt qu'en grille.
6. Grappille les derniers points : ensembles de modèles, entraînement plus long.

### Quiz

1. Pourquoi ajoute-t-on un warmup au début de l'entraînement ?
2. Quel est le rôle d'une connexion résiduelle ?
3. Ta perte devient NaN après 200 itérations. Quelles sont tes premières actions ?

- Réponses
  1. Au départ, les poids sont aléatoires et les statistiques d'Adam pas encore fiables : de grands pas risquent de déstabiliser l'entraînement. Le warmup augmente le pas progressivement.
  2. Elle ajoute l'entrée du bloc à sa sortie. Le gradient passe directement, ce qui permet d'entraîner des réseaux très profonds.
  3. Baisser le pas d'apprentissage, activer l'écrêtage des gradients, chercher des valeurs aberrantes ou infinies dans les données et vérifier la précision numérique.

### Exercice

Reprends le MLP du chapitre 5. Entraîne-le avec trois pas d'apprentissage (10⁻², 10⁻³ et 10⁻⁴), puis avec et sans calendrier en cosinus. Trace les courbes de perte sur un même graphique et note tes conclusions.

# Partie 3 — Le catalogue des architectures

## Chapitre 7 — Penser en biais inductifs

Chaque architecture encode une hypothèse sur la structure des données : c'est son biais inductif. Choisir une architecture revient d'abord à identifier la structure de tes données, puis la famille qui l'exploite le mieux.

### L'idée

Un biais inductif est une hypothèse intégrée au modèle avant même qu'il voie la moindre donnée. Une bonne hypothèse fait économiser énormément de données ; une mauvaise empêche d'apprendre.

Exemple : dans une photo, un pixel ressemble surtout à ses voisins, et un chat reste un chat s'il se déplace de 10 pixels. Le CNN intègre ces deux hypothèses, la localité et l'invariance par translation. Il apprend donc la vision avec bien moins d'exemples qu'un MLP, qui ne suppose rien.

### Quelle structure, quelle architecture

&#91;embedded content: Biais inductifs · 6 structures de données et leurs familles d'architecture\]

Le tableau ci-dessous précise, pour chaque structure, l'hypothèse que l'architecture exploite et des exemples d'usage.

| Structure des données | Hypothèse exploitée | Famille adaptée | Exemples d'usage |
| --- | --- | --- | --- |
| Tableau de variables | Variables hétérogènes, sans ordre spatial | Arbres de décision boostés, MLP | Scoring de crédit, prix, résiliation |
| Grille (image, spectrogramme) | Localité, invariance par translation | CNN, Vision Transformer | Photo, imagerie médicale, contrôle qualité |
| Séquence (texte, audio, série temporelle) | Ordre, dépendances proches et lointaines | Transformer, RNN, modèles à espace d'états | Traduction, assistant conversationnel, prévision |
| Ensemble (nuage de points, collection) | L'ordre des éléments ne compte pas | Deep Sets, Transformer sans position | Nuages LiDAR, paniers d'achat |
| Graphe (réseau, molécule) | Les relations comptent autant que les objets | GNN, Graph Transformer | Molécules, fraude en réseau, réseaux sociaux |
| Interactions avec un environnement | Décisions séquentielles guidées par une récompense | Apprentissage par renforcement | Robotique, jeux, alignement des LLM |

### Les trois questions à se poser

1. Quelle est la structure naturelle des données : grille, séquence, graphe, tableau ?
2. Combien de données étiquetées as-tu ? Avec peu de données, un biais fort ou un modèle pré-entraîné aide énormément.
3. Existe-t-il un modèle pré-entraîné sur des données proches ? Si oui, pars de lui (chapitre 16).

### Le compromis fondamental : hypothèses contre données

Plus une architecture fait d'hypothèses, moins elle a besoin de données, mais plus elle est limitée si ses hypothèses sont fausses. Le Transformer en fait peu : il apprend lui-même quels éléments sont liés. Il excelle donc quand les données abondent, ce qui explique son expansion dans presque tous les domaines.

L'article fondateur du [Vision Transformer](https://arxiv.org/abs/2010.11929) (2020) l'a montré clairement. Entraîné sur ImageNet seul (1,3 million d'images), le ViT fait un peu moins bien qu'un ResNet de taille comparable. Pré-entraîné sur 300 millions d'images, il le dépasse.

### La tendance de fond : convergence vers le Transformer

Depuis 2020, le Transformer s'est étendu du texte aux images, à l'audio, à la vidéo, aux protéines et même aux données tabulaires. Les biais inductifs n'ont pas disparu pour autant : on les réintroduit par les données (augmentation), par le découpage de l'entrée (patchs, tokens) ou par des architectures hybrides. Et quand les données sont rares ou la latence critique, les architectures spécialisées gardent souvent l'avantage.

### Quiz

1. Qu'est-ce qu'un biais inductif ? Donne un exemple.
2. Pourquoi un ViT a-t-il besoin de plus de données qu'un CNN pour atteindre le même niveau ?
3. Quelle famille choisirais-tu pour prédire les propriétés d'une molécule, et pourquoi ?

- Réponses
  1. Une hypothèse sur la structure des données, intégrée au modèle avant l'apprentissage. Exemple : la localité et l'invariance par translation du CNN.
  2. Il ne suppose pas que les pixels voisins sont liés : il doit apprendre cette structure à partir des données, ce qui demande beaucoup plus d'exemples.
  3. Un réseau de neurones sur graphes (GNN) : une molécule est un graphe d'atomes reliés par des liaisons, et ses propriétés dépendent de ces relations.

### Exercice

Prends trois problèmes de ton entourage professionnel. Pour chacun, décris la structure des données et propose une famille d'architecture, en justifiant ton choix par son biais inductif.

## Chapitre 8 — Les réseaux convolutifs (CNN)

Un CNN fait glisser de petits filtres sur l'image pour détecter des motifs locaux, puis combine ces motifs couche après couche jusqu'à reconnaître des objets entiers. C'est l'architecture de référence de la vision par ordinateur depuis 2012, et elle reste le meilleur choix quand les données sont limitées ou la latence critique.

### L'intuition : une loupe qui balaie l'image

Imagine que tu cherches des moustaches de chat sur une photo avec une loupe. Tu balaies l'image case par case avec la même loupe, quelle que soit la position. Un filtre de convolution fait exactement cela : une petite grille de poids, par exemple 3 × 3, glisse sur toute l'image et réagit fort là où il reconnaît son motif.

Deux idées rendent le CNN si efficace :

- **Connexions locales** : chaque neurone ne regarde qu'un petit voisinage de pixels.
- **Partage des poids** : le même filtre sert partout dans l'image. Un motif appris en haut à gauche est reconnu en bas à droite.

### Ce que voit un filtre, sur une vraie photo

Les quatre filtres ci-dessous ont été écrits à la main pour l'exemple ; dans un vrai CNN, leurs valeurs sont apprises et la première couche en contient des dizaines. Chaque carte répond fort là où son motif apparaît : les contours horizontaux font ressortir les moustaches, les verticaux le bord des yeux et du nez.

&#91;image: Ce que voit un filtre de convolution : la photo d'origine, les cartes des filtres de bords verticaux, horizontaux et diagonaux, un filtre de netteté, puis ReLU et max-pooling 2 × 2\]

### La mécanique d'une couche de convolution

Une couche applique C\_out filtres à une entrée de C\_in canaux. Chaque filtre mesure k × k × C\_in, plus un biais.

```latex
\text{paramètres} = (k \times k \times C_{\text{in}} + 1) \times C_{\text{out}} \qquad \text{taille de sortie} = \left\lfloor \frac{W - k + 2P}{S} \right\rfloor + 1
```

P est le remplissage de bord (*padding*), S le pas de glissement (*stride*) et W la largeur d'entrée. Une convolution 3 × 3 de 64 vers 128 canaux compte (3 × 3 × 64 + 1) × 128 = 73 856 paramètres. Une couche dense reliant les mêmes cartes de 56 × 56 pixels en compterait environ 80 milliards : le partage des poids change tout.

Le *pooling* résume chaque petite zone, souvent un carré de 2 × 2, par son maximum ou sa moyenne. La résolution est divisée par deux dans chaque direction, ce qui réduit les calculs et rend le réseau tolérant aux petits décalages.

Le champ récepteur grandit avec la profondeur. Deux convolutions 3 × 3 empilées voient une zone de 5 × 5 pixels, trois en voient 7 × 7. C'est l'astuce de VGG (2014) : trois petites couches remplacent une grande, avec moins de paramètres et plus de non-linéarités.

### L'architecture complète : des pixels aux classes

&#91;embedded content: Architecture VGG-16 · tailles des cartes de caractéristiques après chaque bloc (hauteur × largeur × canaux)\]

Au fil des couches, la résolution diminue pendant que le nombre de canaux augmente. Les premières couches détectent des bords et des couleurs, les suivantes des textures et des motifs, les dernières des parties d'objets puis des objets entiers.

### Les grandes architectures, de LeNet à ConvNeXt

| Année | Modèle | Ce qu'il a apporté |
| --- | --- | --- |
| 1998 | LeNet-5 (Yann LeCun) | Un des premiers CNN en production : la lecture des montants sur les chèques |
| 2012 | AlexNet | Victoire écrasante sur ImageNet (15,3 % d'erreur top-5 contre 26,2 % pour le deuxième), grâce aux GPU et à ReLU : le déclic du deep learning |
| 2014 | VGG | Des blocs simples et répétés de convolutions 3 × 3 |
| 2014 | GoogLeNet (Inception) | Plusieurs tailles de filtres en parallèle dans un même bloc |
| 2015 | ResNet | Les connexions résiduelles : 152 couches entraînables |
| 2015 | U-Net | Encodeur-décodeur avec raccourcis pour la segmentation, d'abord médicale |
| 2019 | EfficientNet | Mise à l'échelle équilibrée de la profondeur, de la largeur et de la résolution |
| 2022 | ConvNeXt | Un CNN modernisé avec les recettes des Transformers, au niveau des ViT |

### Au-delà de la classification

- **Détection d'objets** : trouver et encadrer chaque objet. Familles YOLO (rapide, temps réel) et DETR (à base de Transformer).
- **Segmentation** : étiqueter chaque pixel. U-Net reste une référence en imagerie médicale ; SAM (*Segment Anything*, Meta, 2023) segmente n'importe quel objet sur simple indication.
- **Pose, profondeur, suivi d'objets** : mêmes briques, autres têtes de sortie.

### En pratique : l'apprentissage par transfert

On n'entraîne presque jamais un CNN de zéro. On part d'un modèle pré-entraîné sur des millions d'images, on remplace sa dernière couche et on l'ajuste sur ses propres données. Quelques centaines d'images par classe suffisent souvent pour un bon résultat.

```python
import torch
from torch import nn
from torchvision import models

# ResNet-50 pré-entraîné sur ImageNet
model = models.resnet50(weights=models.ResNet50_Weights.DEFAULT)
for p in model.parameters():
    p.requires_grad = False                        # on gèle le corps du réseau
model.fc = nn.Linear(model.fc.in_features, 3)     # nouvelle tête : 3 classes

# seuls les poids de la nouvelle tête sont entraînés
opt = torch.optim.AdamW(model.fc.parameters(), lr=1e-3)
```

Une fois la tête entraînée, dégèle progressivement les dernières couches avec un pas d'apprentissage dix fois plus faible.

### Quand choisir un CNN aujourd'hui

- Peu de données étiquetées, ou pas de grand modèle pré-entraîné adapté.
- Des contraintes de latence, de mémoire ou d'énergie : téléphone, caméra, microcontrôleur (familles MobileNet et EfficientNet).
- Des tâches très locales : défauts de surface, imagerie médicale, documents.

Pour les très grands volumes de données ou le multimodal, les Vision Transformers prennent le relais (chapitre 12).

### Pièges classiques

- Oublier de normaliser les images avec les mêmes statistiques que le modèle pré-entraîné.
- Utiliser des augmentations qui changent l'étiquette : retourner un 6 en fait un 9.
- Laisser des quasi-doublons des images d'entraînement dans le jeu de test.

### Quiz

1. Pourquoi une convolution a-t-elle bien moins de paramètres qu'une couche dense sur une image ?
2. Une image de 224 × 224 traverse une convolution 3 × 3 avec un pas de 2 et un remplissage de 1. Quelle est la taille de sortie ?
3. Pourquoi empiler deux convolutions 3 × 3 plutôt qu'une seule 5 × 5 ?

- Réponses
  1. Le même petit filtre est partagé sur toute l'image et ne regarde qu'un voisinage local.
  2. ⌊(224 − 3 + 2) / 2⌋ + 1 = 111 + 1 = 112, soit une carte de 112 × 112.
  3. Même champ récepteur de 5 × 5, moins de paramètres (2 × 9 = 18 poids par paire de canaux contre 25) et une non-linéarité de plus.

### Exercice

Avec torchvision, ajuste un ResNet-50 pré-entraîné pour classer trois catégories de tes propres photos, 50 à 100 par classe. Compare deux stratégies : la tête seule entraînée, puis le réseau entier dégelé.

## Chapitre 9 — Les réseaux récurrents : RNN, LSTM et GRU

Un réseau récurrent lit une séquence élément par élément, en gardant une mémoire, son état caché, qu'il met à jour à chaque pas. Il a dominé le traitement du langage jusqu'en 2017 ; ses limites expliquent pourquoi le Transformer l'a remplacé.

### L'intuition : lire avec une mémoire de travail

Quand tu lis cette phrase, tu ne retiens pas chaque mot : tu mets à jour un résumé mental à chaque nouveau mot. Un RNN fait pareil. À chaque pas t, il combine l'entrée x\_t et son état précédent h\_{t−1} pour produire un nouvel état h\_t.

```latex
h_t = \tanh\left(W_h \, h_{t-1} + W_x \, x_t + b\right)
```

Les mêmes poids W\_h et W\_x servent à chaque pas : c'est le partage des poids, cette fois dans le temps. Le réseau traite donc des séquences de n'importe quelle longueur.

&#91;embedded content: Un RNN · forme compacte et forme dépliée sur 4 pas\]

Déplié, un RNN ressemble à un réseau très profond, une couche par mot : c'est pour cela que le gradient doit traverser toute la séquence pour apprendre.

### Le problème : une mémoire qui s'efface

Pour apprendre, le gradient doit remonter toute la séquence, pas après pas : c'est la rétropropagation à travers le temps. À chaque pas, il est multiplié par des facteurs souvent inférieurs à 1. Avec un facteur de 0,9, il ne reste que 0,9⁵⁰ ≈ 0,005 du signal après 50 pas.

C'est l'évanouissement du gradient (*vanishing gradient*) : le réseau oublie ce qu'il a lu au début. À l'inverse, des facteurs supérieurs à 1 font exploser le gradient.

### La solution LSTM : des portes pour gérer la mémoire

Le LSTM (*Long Short-Term Memory*, 1997) ajoute une cellule mémoire c\_t et trois portes, des interrupteurs appris entre 0 et 1 :

| Porte | La question qu'elle tranche |
| --- | --- |
| Oubli (*forget*) | Que faut-il effacer de la mémoire ? |
| Entrée (*input*) | Que faut-il y écrire de nouveau ? |
| Sortie (*output*) | Que faut-il montrer à la couche suivante ? |

```latex
c_t = f_t \odot c_{t-1} + i_t \odot \tilde{c}_t \qquad h_t = o_t \odot \tanh(c_t)
```

La mémoire est mise à jour par addition plutôt que par multiplication. Le gradient circule le long de cette « bande transporteuse » sans s'éteindre, comme dans une connexion résiduelle. Le GRU (2014) simplifie le LSTM avec deux portes et donne souvent des résultats comparables.

### Seq2seq : l'encodeur-décodeur

Pour traduire, un premier RNN, l'encodeur, lit la phrase source et la résume dans un vecteur. Un second, le décodeur, génère la traduction mot à mot à partir de ce résumé. Problème : comprimer une longue phrase dans un seul vecteur perd de l'information.

En 2014, Bahdanau, Cho et Bengio ajoutent un mécanisme d'[attention](https://arxiv.org/abs/1409.0473) : à chaque mot généré, le décodeur regarde directement tous les mots source et choisit lesquels comptent. C'est le germe du Transformer.

### Pourquoi les RNN ont été détrônés

- Le calcul est séquentiel : chaque pas attend le précédent, ce qui exploite mal les GPU à l'entraînement.
- La mémoire à long terme reste fragile, même avec les LSTM.
- Le Transformer (2017) règle les deux problèmes : tout se calcule en parallèle, et chaque mot accède directement à tous les autres.

### Où les retrouve-t-on encore ?

- Dans les petits modèles embarqués et le traitement en flux, où les données arrivent un échantillon à la fois : capteurs, audio, détection de mots-clés.
- Dans certaines séries temporelles avec peu de données.
- Chez leurs héritiers modernes : les modèles à espace d'états comme Mamba (2023) et les attentions linéaires. Ils s'entraînent en parallèle mais génèrent comme un RNN, à coût constant par pas, et entrent dans des LLM hybrides récents (chapitre 11).

### Quiz

1. Pourquoi un RNN peut-il traiter des séquences de longueur variable ?
2. Qu'est-ce que l'évanouissement du gradient, et comment le LSTM le limite-t-il ?
3. Quel est le principal défaut des RNN face aux Transformers à l'entraînement ?

- Réponses
  1. Il applique les mêmes poids à chaque pas de temps, quel que soit le nombre de pas.
  2. Le gradient, multiplié à chaque pas par des facteurs inférieurs à 1, devient minuscule sur les longues séquences. Le LSTM met sa mémoire à jour par addition, sous le contrôle de portes, ce qui laisse passer le gradient.
  3. Le calcul est séquentiel : chaque pas attend le précédent, ce qui empêche de paralléliser sur GPU.

### Exercice

Entraîne un petit LSTM au niveau des caractères sur un roman de Victor Hugo, puis fais-le générer du texte. Compare-le plus tard au mini-GPT de la phase 3 : qualité du texte et temps d'entraînement.

## Chapitre 10 — L'attention et le Transformer

Le Transformer remplace la lecture pas à pas par un mécanisme d'attention : chaque élément d'une séquence regarde directement tous les autres et décide lesquels comptent pour lui. Introduit en 2017 par l'article [Attention Is All You Need](https://arxiv.org/abs/1706.03762), il est devenu la brique de base des LLM, de la vision moderne et du multimodal.

### L'intuition : chaque mot pose une question

Prends la phrase « Le chat a mangé la souris car il avait faim ». Pour comprendre « il », tu dois savoir qu'il désigne le chat, pas la souris. L'attention permet à « il » de regarder tous les autres mots et de donner plus de poids à « chat ».

Chaque mot joue trois rôles, comme dans une bibliothèque :

- **La requête** (*query*) : la question que pose le mot. « il » cherche à qui il renvoie.
- **La clé** (*key*) : l'étiquette que chaque mot affiche. « chat » affiche « animal, sujet de la phrase ».
- **La valeur** (*value*) : l'information que chaque mot transmet s'il est retenu.

La requête de « il » est comparée aux clés de tous les mots. Plus la correspondance est forte, plus la valeur du mot correspondant pèse dans la nouvelle représentation de « il ».

&#91;embedded content: Valeurs illustratives choisies pour l'exemple · 10 mots, poids dont la somme fait 100 %\]

Dans un vrai modèle, chaque couche et chaque tête d'attention produit sa propre répartition ; certaines têtes se spécialisent justement dans ces liens entre pronoms et noms.

### Le calcul, en une formule

```latex
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right) V
```

1. Chaque mot est projeté en trois vecteurs q, k et v par trois matrices apprises.
2. Le produit scalaire q · k mesure la compatibilité entre deux mots.
3. On divise par √d\_k pour garder des scores d'échelle raisonnable, puis la softmax les transforme en poids qui somment à 1.
4. La sortie de chaque mot est la moyenne des valeurs, pondérée par ces poids.

**Exemple minuscule.** La requête de « il » vaut (1 ; 0). Les clés valent (2 ; 0) pour « chat » et (0 ; 2) pour « souris », avec d\_k = 2. Les scores divisés par √2 valent 1,41 et 0 ; la softmax donne les poids 0,80 et 0,20. Si les valeurs sont (1 ; 0) pour « chat » et (0 ; 1) pour « souris », la nouvelle représentation de « il » vaut (0,80 ; 0,20) : elle contient surtout l'information du chat.

### Le code : l'attention en dix lignes

```python
import torch
import torch.nn.functional as F

def attention(x, Wq, Wk, Wv, causal=False):
    # x : (longueur, d_model) ; Wq, Wk, Wv : (d_model, d_k)
    q, k, v = x @ Wq, x @ Wk, x @ Wv
    scores = q @ k.T / k.shape[-1] ** 0.5         # (longueur, longueur)
    if causal:                                    # interdit de regarder le futur
        mask = torch.triu(torch.ones_like(scores), diagonal=1).bool()
        scores = scores.masked_fill(mask, float("-inf"))
    weights = F.softmax(scores, dim=-1)           # chaque ligne somme à 1
    return weights @ v                            # (longueur, d_k)
```

En production, on utilise `F.scaled_dot_product_attention`, qui fait le même calcul avec des noyaux optimisés comme FlashAttention.

### Plusieurs têtes pour plusieurs questions

Une seule attention ne capture qu'un type de relation à la fois. L'attention multi-têtes (*multi-head attention*) en calcule plusieurs en parallèle, chacune avec ses propres projections : une tête peut suivre la syntaxe, une autre les références, une autre la proximité. Leurs sorties sont concaténées puis recombinées.

Le Transformer original utilisait 8 têtes de dimension 64, soit une dimension de modèle de 512.

### L'ordre des mots : l'encodage de position

L'attention seule ignore l'ordre : « le chat mange la souris » et « la souris mange le chat » contiennent les mêmes mots. On injecte donc la position. Le Transformer original ajoutait aux embeddings des sinusoïdes de fréquences différentes.

Les LLM actuels utilisent surtout RoPE (*Rotary Position Embedding*). Il fait tourner les vecteurs q et k d'un angle proportionnel à leur position : leur produit scalaire dépend alors de la distance entre les deux mots.

### Le bloc Transformer

Un Transformer empile N blocs identiques. Chacun contient deux sous-couches, chacune entourée d'une normalisation et d'une connexion résiduelle.

&#91;embedded content: Bloc Transformer décodeur moderne · pré-normalisation RMSNorm, attention, FFN SwiGLU, deux raccourcis\]

1. **L'attention multi-têtes** : les tokens échangent de l'information entre eux.
2. **Le réseau feed-forward (FFN)** : un petit MLP appliqué à chaque token séparément, qui transforme l'information reçue. Il porte environ deux tiers des paramètres d'un bloc classique ; les travaux d'interprétabilité y voient une mémoire de type clé-valeur.

```latex
h = x + \operatorname{Attention}(\operatorname{Norm}(x)) \qquad y = h + \operatorname{FFN}(\operatorname{Norm}(h))
```

### Trois familles de Transformers

| Famille | Ce que voit chaque token | Entraînement typique | Exemples | Usages |
| --- | --- | --- | --- | --- |
| Encodeur seul | Toute la séquence, dans les deux sens | Deviner des mots masqués | BERT, RoBERTa, CamemBERT | Classification, extraction, embeddings pour la recherche |
| Décodeur seul | Seulement les tokens précédents (masque causal) | Prédire le token suivant | GPT, Llama, Mistral, Qwen, DeepSeek | Génération de texte, assistants, code |
| Encodeur-décodeur | L'encodeur voit tout ; le décodeur génère en le consultant | Traduire, reconstruire un texte | Transformer original, T5, Whisper | Traduction, résumé, transcription |

Le décodeur seul a gagné la course des grands modèles. Son objectif, prédire le token suivant, est simple et passe à l'échelle sur tout le texte disponible.

### Le prix à payer : un coût quadratique

Chaque token regarde tous les autres : pour n tokens, l'attention calcule n² scores. Doubler la longueur du contexte multiplie ce coût par quatre. Un contexte de 128 000 tokens représente plus de 16 milliards de scores par tête et par couche.

Les chapitres 11 et 17 présentent les parades : FlashAttention, fenêtre glissante, attention linéaire ou creuse, cache KV. Pour une explication visuelle complémentaire, lis [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) de Jay Alammar.

### Quiz

1. À quoi servent respectivement les requêtes, les clés et les valeurs ?
2. Pourquoi divise-t-on les scores par √d\_k ?
3. Pourquoi un LLM génératif utilise-t-il un masque causal ?

- Réponses
  1. La requête exprime ce que cherche un token, la clé ce que chaque token offre, la valeur l'information transmise si le token est retenu.
  2. Les produits scalaires grandissent avec la dimension ; des scores trop grands saturent la softmax et écrasent les gradients.
  3. Pour qu'à l'entraînement chaque token ne voie que les tokens précédents. Il apprend ainsi à prédire la suite sans tricher, dans les mêmes conditions qu'en génération.

### Exercice

Implémente l'attention multi-têtes en PyTorch à partir de la fonction ci-dessus. Vérifie ensuite que ta sortie coïncide avec `F.scaled_dot_product_attention` sur des entrées aléatoires.

## Chapitre 11 — Anatomie d'un LLM moderne

Un LLM est un Transformer décodeur entraîné à prédire le token suivant sur des milliers de milliards de tokens, puis affiné pour suivre des instructions et raisonner. Sous le capot, les modèles de 2026 ressemblent encore beaucoup à GPT-2 (2019) : les gains viennent surtout de raffinements, de l'échelle, des données et des recettes d'entraînement.

### Du texte aux tokens

Un LLM ne lit pas des mots mais des tokens : des morceaux de mots issus d'un découpage appris, le plus souvent par BPE (*Byte Pair Encoding*). L'algorithme part des caractères et fusionne de façon répétée les paires les plus fréquentes du corpus. Les mots courants deviennent un seul token, les mots rares se découpent en plusieurs.

Un vocabulaire compte généralement de 32 000 à plus de 200 000 tokens. En anglais, un token vaut environ trois quarts de mot ; le français en consomme souvent un peu plus. Conséquence très concrète pour un architecte : coût, latence et longueur de contexte se comptent en tokens.

### L'architecture d'un LLM actuel

1. Une table d'embeddings transforme chaque token en vecteur.
2. Une pile de blocs Transformer décodeurs, de quelques dizaines à une centaine, enrichit ces vecteurs.
3. Une dernière couche projette chaque vecteur sur tout le vocabulaire : un score par token possible, puis une distribution de probabilité sur le token suivant.

Depuis GPT-2, cinq raffinements sont devenus standards :

| Composant | Version 2017-2019 | Version actuelle | Pourquoi |
| --- | --- | --- | --- |
| Normalisation | LayerNorm après chaque sous-couche | RMSNorm avant chaque sous-couche (pré-normalisation) | Entraînement plus stable et moins coûteux |
| Activation du FFN | ReLU ou GELU | SwiGLU, avec une porte multiplicative | Meilleure qualité à paramètres égaux |
| Position | Embeddings absolus | RoPE | Meilleur comportement sur les contextes longs |
| Attention | Multi-têtes complète | GQA ou MLA, qui partagent ou compressent clés et valeurs | Cache KV bien plus petit à l'inférence |
| Couches FFN | Denses | Mélange d'experts (MoE) dans les grands modèles | Plus de capacité sans plus de calcul par token |

### Le mélange d'experts (MoE)

Dans un bloc MoE, le FFN unique est remplacé par de nombreux FFN « experts » et un routeur. Pour chaque token, le routeur choisit quelques experts seulement, typiquement 6 à 8 parmi 128 à 256. Le modèle stocke donc énormément de paramètres mais n'en active qu'une petite fraction par token.

&#91;embedded content: Mélange d'experts · exemple à 8 experts dont 2 actifs, scores du routeur illustratifs\]

Exemples récents : [DeepSeek-V4-Pro](https://huggingface.co/papers/2606.19348) (avril 2026) compte 1 600 milliards de paramètres, dont 49 milliards actifs par token. Qwen3.5 en compte 397 milliards, dont 17 milliards actifs ([source](https://magazine.sebastianraschka.com/p/a-dream-of-spring-for-open-weight)).

Le gain : la qualité d'un très gros modèle pour le coût de calcul d'un modèle moyen. Le prix : la mémoire pour stocker tous les experts, un entraînement plus délicat (il faut équilibrer la charge entre experts) et un déploiement plus complexe à répartir sur plusieurs GPU.

### Les étapes de l'entraînement

&#91;embedded content: Entraînement d'un LLM · 5 étapes et ce que devient le modèle après chacune\]

1. **Pré-entraînement** : prédire le token suivant sur des milliers de milliards de tokens de texte et de code. Le modèle y acquiert la langue, des connaissances et des capacités de raisonnement de base. C'est de loin l'étape la plus coûteuse.
2. **Entraînement intermédiaire** (*mid-training*) : des données de meilleure qualité, plus de mathématiques et de code, et un contexte allongé.
3. **Affinage supervisé** (SFT) : des dizaines à des centaines de milliers d'exemples de dialogues et d'instructions. Le modèle apprend le format d'un assistant.
4. **Alignement par préférences** : RLHF (renforcement à partir de retours humains) ou DPO (optimisation directe des préférences). Le modèle apprend quelles réponses sont préférées : utiles, honnêtes et sans danger.
5. **Renforcement sur récompenses vérifiables** : sur des problèmes de maths ou de code dont on peut vérifier la réponse, le modèle est récompensé quand il trouve juste, avec des algorithmes comme PPO ou GRPO. C'est ainsi que sont entraînés les modèles de raisonnement depuis 2024.

### Les lois d'échelle : combien de paramètres pour combien de données ?

La perte d'un LLM baisse de façon très prévisible avec trois facteurs : le nombre de paramètres N, le nombre de tokens d'entraînement D et le calcul C. Une règle simple estime ce calcul :

```latex
C \approx 6\,N\,D \quad \text{(opérations en virgule flottante)}
```

Exemple : un modèle de 8 milliards de paramètres entraîné sur 15 000 milliards de tokens demande environ 6 × 8 × 10⁹ × 15 × 10¹² = 7,2 × 10²³ opérations.

En 2022, l'étude [Chinchilla](https://arxiv.org/abs/2203.15556) de DeepMind a montré qu'à budget de calcul fixé, il faut augmenter paramètres et données dans les mêmes proportions : environ 20 tokens par paramètre. Mais cet optimum minimise le coût d'entraînement, pas celui d'utilisation. Un modèle plus petit, entraîné bien plus longtemps, coûte plus cher à créer mais beaucoup moins cher à servir des milliards de fois.

&#91;embedded content: Rapports techniques de GPT-3, Chinchilla, Llama 2, Llama 3 et Qwen3 · tokens d'entraînement divisés par la taille nominale du modèle\]

Qwen3-8B a vu environ 4 500 tokens par paramètre, plus de 200 fois l'optimum Chinchilla : ce surplus d'entraînement est payé une fois, pour un modèle compact qui coûte ensuite peu à chaque utilisation.

### Générer du texte : l'échantillonnage

À chaque pas, le modèle produit une distribution sur tout le vocabulaire ; on tire le token suivant, on l'ajoute au contexte et on recommence. La température T règle l'audace du tirage : on divise les logits par T avant la softmax.

| Température | Probabilités pour les logits (2 ; 1 ; 0,1) | Effet |
| --- | --- | --- |
| 0,5 | (0,86 ; 0,12 ; 0,02) | Plus déterministe, plus répétitif |
| 1 | (0,66 ; 0,24 ; 0,10) | La distribution apprise |
| 2 | (0,50 ; 0,30 ; 0,19) | Plus varié, plus risqué |

L'échantillonnage *top-p* ne garde que les tokens les plus probables dont la probabilité cumulée atteint p, par exemple 0,9. Pour de l'extraction ou du code, vise une température basse ; pour de la création, plus haute.

### Le contexte et le cache KV

Pendant la génération, le modèle garde en mémoire les clés et les valeurs de tous les tokens déjà vus : c'est le cache KV. Il évite de tout recalculer à chaque nouveau token, mais sa taille croît avec la longueur du contexte.

```latex
\text{cache KV par token} = 2 \times n_{\text{couches}} \times n_{\text{têtes KV}} \times d_{\text{tête}} \times \text{octets par valeur}
```

Pour un modèle de type Llama 3 8B (32 couches, 8 têtes clé-valeur de dimension 128, en 16 bits), on obtient 2 × 32 × 8 × 128 × 2 = 131 072 octets, soit 128 Kio par token. Un contexte de 128 000 tokens pèse alors environ 16,8 Go : autant que les poids du modèle eux-mêmes.

D'où la course à la réduction de ce cache : GQA (moins de têtes clé-valeur), MLA (cache compressé), fenêtres glissantes, ou couches d'attention linéaire dont l'état reste de taille fixe.

### Les tendances 2025-2026

- **Les MoE dominent les grands modèles à poids ouverts** : souvent 10 à 50 milliards de paramètres actifs, pour 200 à 1 600 milliards au total.
- **L'attention devient hybride** pour réduire le coût des longs contextes. Qwen3.5 alterne trois couches d'attention linéaire (Gated DeltaNet) pour une couche d'attention classique. DeepSeek-V4 combine deux attentions compressées ; à un million de tokens, il n'utilise que 27 % des opérations et 10 % du cache KV de son prédécesseur V3.2.
- **Les contextes d'un million de tokens** se banalisent dans les modèles de pointe.
- **La prédiction multi-tokens** entraîne le modèle à prévoir plusieurs tokens d'un coup, ce qui enrichit l'apprentissage et peut accélérer la génération.
- **Le multimodal natif** : texte et images dès le pré-entraînement, par exemple dans Kimi K2.5 et Qwen3.5.
- **Le raisonnement** : le modèle produit une longue réflexion avant de répondre. On échange du calcul à l'inférence contre de la qualité (*test-time compute*).

Pour suivre ces évolutions modèle par modèle, la référence est la [LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/) de Sebastian Raschka, accompagnée de son article [The Big LLM Architecture Comparison](https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison).

### Quiz

1. Pourquoi un MoE de 1 600 milliards de paramètres peut-il coûter moins cher par token qu'un modèle dense de 70 milliards ?
2. Combien de calcul faut-il pour entraîner un modèle de 1 milliard de paramètres sur 20 milliards de tokens ?
3. Pourquoi les modèles récents sont-ils entraînés bien au-delà de l'optimum Chinchilla ?

- Réponses
  1. Il n'active qu'une fraction de ses paramètres par token, par exemple 49 milliards : le calcul par token dépend des paramètres actifs, pas du total. Il faut en revanche assez de mémoire pour stocker tous les experts.
  2. C ≈ 6 × 10⁹ × 2 × 10¹⁰ = 1,2 × 10²⁰ opérations.
  3. Parce que le coût d'inférence domine sur la durée de vie du modèle : un modèle plus petit mais entraîné plus longtemps est moins cher à servir à qualité égale.

### Exercice

Suis la vidéo « Let's build GPT » d'Andrej Karpathy, puis ajoute à ton modèle trois raffinements modernes : RMSNorm, SwiGLU et RoPE. Compare les courbes de perte avant et après, à nombre de paramètres égal.

## Chapitre 12 — Vision moderne et multimodalité

Les modèles de vision modernes traitent une image comme une phrase : on la découpe en patchs, chaque patch devient un token, et un Transformer fait le reste. Cette idée simple a ouvert la voie aux modèles multimodaux, qui lisent texte, images et sons dans un même espace de représentation.

### Le Vision Transformer : une image vaut 16 × 16 mots

Le titre de l'article fondateur résume l'idée : *An Image is Worth 16x16 Words* (2020). On découpe l'image en petits carrés, on projette chacun en vecteur, on ajoute sa position et on envoie la séquence à un encodeur Transformer standard. Un jeton spécial \[CLS\], placé en tête, résume l'image pour la classification.

Voici le découpage d'une photo, tel que le voit un ViT-Base à patchs de 16 pixels. C'est le même chat qu'au chapitre 8 : même entrée, autre façon de la lire.

&#91;image: Une image de 224 × 224 pixels découpée en 196 patchs de 16 × 16, plus un jeton CLS : 197 jetons pour le Vision Transformer\]

### Forces et limites du ViT

- Chaque patch peut regarder tous les autres dès la première couche : le modèle capte d'emblée le contexte global de l'image.
- Il profite de toutes les recettes des Transformers et passe très bien à l'échelle.
- Sans biais de localité, il demande beaucoup de données ou un pré-entraînement massif (chapitre 7).
- Le coût de l'attention croît avec le carré du nombre de patchs : doubler la résolution multiplie les patchs par 4 et le coût de l'attention par 16.

### L'apprentissage auto-supervisé en vision

Plutôt que d'étiqueter des millions d'images, on apprend des représentations sans étiquettes. Deux grandes approches :

- **Masquer et reconstruire** : MAE (2021) cache 75 % des patchs et apprend à les reconstituer.
- **Comparer des vues** : DINOv2 (2023) puis DINOv3 (2025), chez Meta, apprennent qu'une image et ses versions augmentées doivent avoir des représentations proches. Leurs caractéristiques servent de base solide à de nombreuses tâches, sans réentraînement.

### CLIP : relier les images et le texte

CLIP (OpenAI, 2021) entraîne deux encodeurs en parallèle, l'un pour les images, l'autre pour le texte. Sur 400 millions de paires image-légende, il apprend à rapprocher chaque image de sa légende dans un espace commun, et à éloigner les paires qui ne vont pas ensemble : c'est l'apprentissage contrastif.

Résultat : une classification sans exemple (*zero-shot*). Pour reconnaître un chat, on compare l'image aux textes « une photo de chat », « une photo de chien », et on retient le plus proche. CLIP et ses successeurs comme SigLIP servent aussi à chercher des images par le texte, et d'« yeux » à de nombreux modèles multimodaux.

### Les modèles vision-langage (VLM)

Un VLM branche des « yeux » sur un LLM. L'architecture la plus courante tient en trois pièces :

1. Un **encodeur de vision**, souvent un ViT de type CLIP ou SigLIP, transforme l'image en une suite de vecteurs.
2. Un **projecteur**, un petit MLP, traduit ces vecteurs dans l'espace des embeddings du LLM : les patchs deviennent des « mots visuels ».
3. Le **LLM** lit ces mots visuels mêlés aux tokens de texte, puis génère la réponse.

&#91;embedded content: Modèle vision-langage · architecture la plus courante, avec un exemple de question et de réponse\]

On entraîne d'abord le projecteur seul, puis on affine l'ensemble sur des instructions mêlant images et texte. Les modèles les plus récents vont plus loin : ils sont multimodaux dès le pré-entraînement, comme Qwen3.5 ou Kimi K2.5.

### L'audio et la parole

Le son devient une image : on le convertit en spectrogramme, une carte temps × fréquence. Whisper (OpenAI, 2022) applique un encodeur-décodeur Transformer à ces spectrogrammes ; entraîné sur 680 000 heures d'audio, il transcrit et traduit de nombreuses langues.

Pour la synthèse vocale et les assistants vocaux en temps réel, on découpe l'audio en tokens discrets qu'un modèle génère comme du texte.

### Choisir une architecture de vision en 2026

| Besoin | Point de départ recommandé |
| --- | --- |
| Classification ou détection avec peu de données, en temps réel ou embarqué | CNN pré-entraîné (EfficientNet, ConvNeXt) ou détecteur YOLO |
| Représentations polyvalentes pour de nombreuses tâches | Encodeur auto-supervisé de type DINOv2 ou DINOv3 |
| Recherche d'images par le texte, classification sans exemples | CLIP ou SigLIP |
| Segmenter n'importe quel objet | SAM |
| Comprendre une image, lire un document, en discuter | Modèle vision-langage |

### Quiz

1. Combien de tokens produit un ViT à patchs de 16 pixels sur une image de 384 × 384 ?
2. Comment CLIP classe-t-il une image dans une catégorie qu'il n'a jamais vue à l'entraînement ?
3. Quel est le rôle du projecteur dans un VLM ?

- Réponses
  1. (384 / 16)² = 24² = 576 patchs, plus le jeton \[CLS\] : 577 tokens.
  2. Il compare l'embedding de l'image aux embeddings de textes décrivant chaque catégorie, puis retient la plus proche.
  3. Il traduit les vecteurs de l'encodeur de vision dans l'espace des embeddings du LLM, pour que celui-ci les lise comme des tokens.

### Exercice

Avec la bibliothèque `transformers` de Hugging Face, utilise un modèle CLIP pour classer sans entraînement 20 de tes photos parmi 5 catégories de ton choix. Mesure la précision, puis essaie de l'améliorer en reformulant le texte des catégories.

## Chapitre 13 — Les modèles génératifs

Un modèle génératif apprend la distribution des données pour en produire de nouvelles : images, sons, molécules, vidéos. Quatre familles dominent, avec des compromis différents entre qualité, vitesse et stabilité : les autoencodeurs variationnels, les GAN, les modèles de diffusion et les modèles autorégressifs.

### L'autoencodeur et sa version variationnelle (VAE)

Un autoencodeur compresse l'entrée en un petit vecteur, le code latent, puis la reconstruit. Le goulot d'étranglement force le réseau à ne garder que l'essentiel.

Le VAE (2013) impose en plus que les codes suivent une distribution simple, une loi normale. On peut alors tirer un code au hasard et le décoder pour créer une donnée nouvelle. Ses images sont un peu floues, mais son espace latent bien organisé en fait un composant précieux, notamment dans la diffusion latente.

### Les GAN : un faussaire contre un expert

Un GAN (2014) oppose deux réseaux. Le générateur fabrique des faux à partir de bruit ; le discriminateur tente de distinguer les faux des vrais. Chacun progresse contre l'autre, jusqu'à ce que les faux deviennent indiscernables.

Les GAN ont produit les premiers visages photoréalistes (StyleGAN, 2019) et restent très rapides : une seule passe suffit. Mais leur entraînement est instable, et ils peuvent s'effondrer sur quelques types de sorties (*mode collapse*).

### La diffusion : apprendre à débruiter

L'idée est contre-intuitive : pour apprendre à créer, on apprend à réparer. Le processus direct ajoute un peu de bruit gaussien à une image, pas après pas, jusqu'à obtenir du bruit pur. Un réseau apprend le processus inverse : prédire et retirer le bruit à chaque pas.

Voici le processus direct d'un modèle de diffusion classique (DDPM, 1 000 pas), calculé exactement sur la photo du chat. Au pas 500, il ne reste que 28 % du signal d'origine ; au pas 1 000, il ne reste que du bruit.

&#91;image: Bruitage progressif d'une photo dans un modèle de diffusion, aux étapes t = 0, 100, 200, 300, 500 et 1 000\]

```latex
x_t = \sqrt{\bar{\alpha}_t}\, x_0 + \sqrt{1 - \bar{\alpha}_t}\, \varepsilon, \qquad \varepsilon \sim \mathcal{N}(0, I)
```

À l'entraînement, on prend une image x₀, un pas t au hasard et un bruit ε ; le réseau doit retrouver ε à partir de l'image bruitée x\_t. C'est une simple régression, stable et facile à passer à l'échelle. Pour générer, on part de bruit pur et on applique le débruiteur de nombreuses fois.

### La diffusion latente : la recette de Stable Diffusion

Débruiter directement des centaines de milliers de pixels coûte cher. La diffusion latente (2022) travaille dans l'espace compressé d'un autoencodeur. Dans Stable Diffusion, une image de 512 × 512 × 3 valeurs devient un latent de 64 × 64 × 4 valeurs, 48 fois plus petit.

&#91;embedded content: Diffusion latente · génération d'une image de 512 × 512 pixels à partir d'une consigne\]

Le texte guide la génération : un encodeur de texte transforme la consigne en vecteurs, que le débruiteur consulte par attention croisée. Le guidage sans classifieur (*classifier-free guidance*) amplifie l'effet de la consigne en comparant une prédiction avec texte et une sans texte.

Le débruiteur était un U-Net ; les modèles récents utilisent des Transformers de diffusion (DiT), qui passent mieux à l'échelle. C'est le cas de Stable Diffusion 3, de FLUX et des générateurs de vidéo actuels.

### Flow matching et génération en quelques pas

Le *flow matching* apprend un champ de vitesses qui transporte le bruit vers les données, sur des trajectoires presque droites. Il simplifie l'entraînement et permet de générer en moins de pas ; Stable Diffusion 3 et FLUX l'utilisent. La distillation permet ensuite de descendre à quelques pas, voire un seul.

### Les modèles autorégressifs

Les LLM sont eux aussi génératifs : ils produisent un token après l'autre. La même idée s'applique aux images ou à l'audio découpés en tokens discrets. Les frontières se brouillent : certains systèmes multimodaux combinent un LLM autorégressif et un décodeur de diffusion.

### Comparatif des quatre familles

| Famille | Qualité | Vitesse de génération | Stabilité d'entraînement | Usage typique en 2026 |
| --- | --- | --- | --- | --- |
| VAE | Moyenne, un peu floue | Très rapide | Bonne | Compression latente au service d'autres modèles |
| GAN | Élevée sur un domaine étroit | Très rapide, une passe | Délicate | Super-résolution, temps réel, domaines spécialisés |
| Diffusion et flow matching | Excellente et variée | Lente, des dizaines de pas, accélérable par distillation | Bonne | Images, vidéo, audio, molécules |
| Autorégressif | Excellente sur les séquences | Un token à la fois | Bonne | Texte, code, parole, multimodal |

### Pièges et responsabilités

- Mesurer la qualité est difficile : les métriques automatiques comme le FID ne remplacent pas l'évaluation humaine.
- Les données d'entraînement soulèvent des questions de droit d'auteur, de consentement et de biais. En Europe, l'AI Act impose de signaler les contenus générés (chapitre 21).
- Un modèle peut mémoriser et recracher des images d'entraînement presque à l'identique.

### Quiz

1. Que doit prédire le réseau pendant l'entraînement d'un modèle de diffusion ?
2. Pourquoi la diffusion latente coûte-t-elle beaucoup moins cher que la diffusion sur les pixels ?
3. Quel est le principal défaut des GAN ?

- Réponses
  1. Le bruit ε ajouté à l'image, à partir de l'image bruitée x\_t et du numéro de pas t.
  2. Elle débruite un latent 48 fois plus petit que l'image ; un décodeur reconstruit les pixels une seule fois, à la fin.
  3. Un entraînement instable, avec un risque d'effondrement sur quelques types de sorties.

### Exercice

Implémente un modèle de diffusion minimal sur les chiffres manuscrits MNIST, en suivant le tutoriel [The Annotated Diffusion Model](https://huggingface.co/blog/annotated-diffusion) de Hugging Face. Génère 64 chiffres et observe l'effet du nombre de pas d'échantillonnage.

## Chapitre 14 — Graphes, données tabulaires, séries temporelles et recommandation

Une grande partie de l'IA en entreprise ne traite ni texte ni image, mais des tableaux, des séries temporelles, des réseaux de relations et des historiques de clics. Sur ces données, les architectures gagnantes ne sont pas toujours celles qui font la une, et l'architecte doit le savoir.

### Les données tabulaires : le royaume du gradient boosting

Les tableaux de variables hétérogènes (âge, montant, catégorie, date) restent le terrain favori des arbres de décision boostés : XGBoost, LightGBM et CatBoost. Ils sont rapides, demandent peu de préparation et gèrent bien les valeurs manquantes et les variables catégorielles.

Une [étude de l'Inria](https://arxiv.org/abs/2207.08815) présentée à NeurIPS 2022 a montré qu'ils battaient encore les réseaux de neurones sur des jeux tabulaires de taille moyenne. Une raison : les réseaux de neurones peinent avec les variables peu informatives et les fonctions irrégulières.

La nouveauté vient des modèles de fondation tabulaires. TabPFN, développé par Prior Labs, est un Transformer pré-entraîné uniquement sur des millions de jeux de données synthétiques. Il prédit sur un nouveau tableau sans entraînement, par apprentissage en contexte : on lui donne les lignes d'entraînement et il prédit les nouvelles en une passe. Sa [version 3](https://arxiv.org/abs/2605.13986), publiée en 2026, vise des jeux allant jusqu'à un million de lignes.

Conseil d'architecte : sur des données tabulaires, commence par un gradient boosting bien réglé et compare-le à TabPFN. Ne passe au deep learning que pour des besoins précis : très gros volumes, données mêlant texte ou images, apprentissage multitâche.

### Les séries temporelles

Prévoir des ventes, une consommation d'énergie ou un trafic est un problème à part. Quatre générations de méthodes coexistent :

| Approche | Exemples | Quand l'utiliser |
| --- | --- | --- |
| Statistique classique | Prévision naïve saisonnière, lissage exponentiel (ETS), ARIMA | Baseline indispensable ; peu de séries ; besoin d'interprétabilité |
| Gradient boosting sur variables décalées | LightGBM avec retards, moyennes mobiles et calendrier | Nombreuses séries avec variables externes (prix, météo, promotions) |
| Deep learning dédié | N-BEATS, PatchTST, TFT | Gros volumes, motifs complexes |
| Modèles de fondation | Chronos-2 (Amazon), TimesFM (Google), Moirai (Salesforce), TiRex | Prévision sans entraînement, démarrage à froid, séries très variées |

Sur les bancs d'essai publics, [Chronos-2](https://arxiv.org/abs/2510.15821) et ses concurrents directs devancent nettement la prévision naïve. Sur tes propres données, vérifie-le toujours : valide dans le temps (entraînement sur le passé, test sur le futur) et compare à la prévision naïve saisonnière, souvent étonnamment difficile à battre.

### Les graphes et les GNN

Un graphe décrit des entités, les nœuds, et leurs relations, les arêtes : atomes et liaisons, comptes et virements, utilisateurs et amis. Un réseau de neurones sur graphes (GNN) met à jour la représentation de chaque nœud en agrégeant les messages de ses voisins : c'est le passage de messages (*message passing*).

```latex
h_v^{(k+1)} = \phi\Big(h_v^{(k)},\ \bigoplus_{u \in \mathcal{N}(v)} \psi\big(h_v^{(k)}, h_u^{(k)}\big)\Big)
```

ψ fabrique le message envoyé par chaque voisin u, ⊕ les agrège (somme, moyenne ou maximum) et φ met à jour le nœud v. Après k couches, chaque nœud « connaît » son voisinage jusqu'à k sauts. Variantes classiques : GCN (moyenne pondérée des voisins), GraphSAGE (voisins échantillonnés, pour les très grands graphes) et GAT (attention sur les voisins).

Usages : propriétés de molécules, réseaux de fraude, recommandation sur le graphe clients-produits, prévision du trafic routier. Limite : au-delà de quelques couches, les représentations des nœuds deviennent toutes semblables (*over-smoothing*).

### Les systèmes de recommandation

Recommander 10 produits parmi 10 millions en moins de 100 millisecondes impose une architecture en entonnoir, en deux ou trois étages :

&#91;embedded content: Système de recommandation · entonnoir à plusieurs étages, schéma non à l'échelle\]

1. **Génération de candidats** : un modèle à deux tours (*two-tower*) encode séparément l'utilisateur et chaque produit en vecteurs. Les vecteurs des produits sont pré-calculés et indexés ; une recherche approximative des plus proches voisins sort quelques centaines de candidats en quelques millisecondes.
2. **Classement** (*ranking*) : un modèle plus riche, souvent un gradient boosting ou un réseau profond, note chaque candidat avec des centaines de signaux.
3. **Re-classement** : règles métier, diversité, fraîcheur, stock disponible.

Ces modèles apprennent sur des interactions implicites (clics, achats, temps de visionnage). On les juge en ligne par des tests A/B, car les métriques hors ligne prédisent mal l'effet réel. Tendance récente : des recommandeurs génératifs, inspirés des LLM, qui prédisent la prochaine interaction comme un prochain token.

### Quiz

1. Sur un jeu tabulaire de 50 000 lignes, par quoi commences-tu ?
2. Pourquoi un système de recommandation fonctionne-t-il en plusieurs étages ?
3. Que calcule une couche de GNN ?

- Réponses
  1. Par une baseline simple, puis un gradient boosting bien réglé (LightGBM, CatBoost) et un modèle de fondation tabulaire comme TabPFN, comparés en validation croisée.
  2. Le modèle de classement riche est trop lent pour noter des millions de produits. Un premier étage rapide réduit le catalogue à quelques centaines de candidats, que le second note finement.
  3. Pour chaque nœud, elle agrège les messages de ses voisins et met à jour sa représentation.

### Exercice

Sur le jeu de données MovieLens, construis un modèle à deux tours avec PyTorch, puis un classement par LightGBM sur les 100 meilleurs candidats. Mesure le rappel à 100 du premier étage et le NDCG à 10 du second.

## Chapitre 15 — L'apprentissage par renforcement

L'apprentissage par renforcement (RL) apprend à décider par essais et erreurs : un agent agit dans un environnement et reçoit des récompenses qu'il cherche à maximiser sur la durée. C'est la technique derrière AlphaGo, la robotique apprenante et, depuis 2022, l'alignement et le raisonnement des LLM.

### La boucle agent-environnement

&#91;embedded content: Apprentissage par renforcement · la boucle agent-environnement\]

À chaque pas, l'agent observe l'état s\_t, choisit une action a\_t, reçoit une récompense r\_t et passe dans un nouvel état. Sa stratégie, la politique π, associe à chaque état une action ou une probabilité sur les actions. Son objectif : maximiser la somme des récompenses futures, pondérées par un facteur d'actualisation γ compris entre 0 et 1.

```latex
G_t = r_t + \gamma\, r_{t+1} + \gamma^2\, r_{t+2} + \dots = \sum_{k=0}^{\infty} \gamma^k\, r_{t+k}
```

Avec γ = 0,99, une récompense obtenue dans 100 pas compte encore pour 0,99¹⁰⁰ ≈ 37 % : l'agent planifie loin. Avec γ = 0,9, elle ne pèse plus que 0,003 % : il devient myope.

### Ce qui rend le RL difficile

- **La récompense est rare et tardive** : aux échecs, on ne sait qu'à la fin si la partie est gagnée. Quel coup a fait la différence ? C'est le problème de l'attribution du mérite.
- **Le dilemme exploration-exploitation** : refaire ce qui marche, ou essayer autre chose qui pourrait marcher mieux ?
- **Les données dépendent de la politique** : en changeant de comportement, l'agent change les situations qu'il rencontre.

### Les grandes familles d'algorithmes

| Famille | Ce qu'elle apprend | Algorithmes | Exemple |
| --- | --- | --- | --- |
| Méthodes de valeur | La valeur Q(s, a) de chaque action dans chaque état, puis on choisit la meilleure | Q-learning, DQN | DQN (DeepMind, 2015) joue à 49 jeux Atari à partir des seuls pixels |
| Méthodes de politique | Directement la politique, ajustée par gradient | REINFORCE, PPO | PPO, une référence en robotique et pour le RLHF |
| Acteur-critique | Les deux : un acteur choisit, un critique évalue | A2C, SAC | Contrôle continu, robotique |

PPO (2017) limite l'ampleur de chaque mise à jour de la politique : on s'améliore sans trop s'éloigner de la version précédente, ce qui stabilise l'apprentissage.

### Les succès marquants

- **AlphaGo (2016)** bat Lee Sedol, l'un des meilleurs joueurs de go au monde, en combinant réseaux de neurones, recherche arborescente et parties jouées contre lui-même. AlphaZero (2017) apprend les échecs, le shogi et le go sans aucune partie humaine.
- **Robotique** : marche, manipulation d'objets, drones, souvent entraînés en simulation puis transférés au monde réel.
- **Optimisation industrielle** : refroidissement de centres de données, placement des composants sur les puces électroniques.

### Le RL au cœur des LLM

1. **RLHF** : des humains comparent des paires de réponses. Un modèle de récompense apprend leurs préférences, puis PPO ajuste le LLM pour maximiser cette récompense sans trop s'écarter du modèle de départ. C'est la recette d'InstructGPT (2022), à l'origine de ChatGPT.
2. **DPO** (2023) obtient un effet proche sans modèle de récompense ni boucle de renforcement, avec une simple perte sur les paires de réponses préférées et rejetées. Plus simple et plus stable, il est très utilisé.
3. **Le RL sur récompenses vérifiables** : sur des problèmes de maths ou de code, la récompense vient d'un vérificateur automatique. GRPO, utilisé pour DeepSeek-R1 (2025), compare plusieurs réponses à une même question et renforce celles qui font mieux que la moyenne du groupe, sans réseau critique. Les modèles apprennent ainsi à raisonner longuement, à vérifier et à corriger leurs propres étapes.

### Piège majeur : le piratage de la récompense

L'agent maximise exactement ce que tu mesures, pas ce que tu voulais. Exemple célèbre : dans un jeu de course de bateaux, un agent a appris à tourner en rond pour ramasser des bonus plutôt qu'à finir la course. Un LLM peut de même apprendre à flatter son évaluateur ou à contourner des tests au lieu de résoudre le problème.

### Quand l'utiliser en entreprise ?

Rarement en premier choix. Le RL demande un simulateur ou énormément d'interactions, et il est délicat à stabiliser. Pour des décisions ponctuelles sans effet sur la suite, préfère l'apprentissage supervisé, ou les bandits manchots (*multi-armed bandits*) : une forme simple de RL très utilisée pour les tests A/B adaptatifs et la personnalisation.

### Quiz

1. Quelle est la différence entre une méthode de valeur et une méthode de politique ?
2. Pourquoi le facteur d'actualisation γ change-t-il le comportement de l'agent ?
3. Qu'apporte GRPO par rapport à PPO pour entraîner un LLM à raisonner ?

- Réponses
  1. Une méthode de valeur apprend la qualité de chaque action et en déduit la meilleure ; une méthode de politique apprend directement quelle action choisir.
  2. Il fixe le poids des récompenses lointaines : proche de 1, l'agent planifie à long terme ; plus petit, il privilégie les gains immédiats.
  3. Il se passe de réseau critique : l'avantage de chaque réponse est mesuré par rapport aux autres réponses générées pour la même question. Cela économise de la mémoire et simplifie l'entraînement.

### Exercice

Avec les bibliothèques Gymnasium et Stable-Baselines3, entraîne un agent DQN puis un agent PPO sur l'environnement CartPole. Compare le nombre d'épisodes nécessaires pour atteindre un score moyen de 475.

# Partie 4 — Adapter et optimiser un modèle

## Chapitre 16 — Adapter un modèle existant plutôt que réinventer

En 2026, on entraîne rarement un modèle de zéro : on part d'un modèle pré-entraîné et on choisit le niveau d'adaptation le plus léger qui atteint l'objectif. Cette échelle d'adaptation est l'un des outils de décision les plus utiles de l'architecte IA.

### L'échelle d'adaptation

&#91;embedded content: Échelle d'adaptation · 7 niveaux, du prompt au pré-entraînement de zéro\]

| Niveau | Ce qu'on change | Données nécessaires | Coût | Quand l'utiliser |
| --- | --- | --- | --- | --- |
| 1. Ingénierie de prompt | Seulement les instructions | Aucune, ou quelques cas de test | Très faible | Toujours en premier |
| 2. Exemples dans le prompt (*few-shot*) | Le contexte | 3 à 20 exemples | Faible, mais chaque requête s'allonge | Format ou style précis |
| 3. RAG | Le contexte, alimenté par une recherche documentaire | Tes documents | Moyen : une infrastructure de recherche | Connaissances privées, récentes ou volumineuses |
| 4. Fine-tuning léger (LoRA) | Une petite fraction des poids | Quelques centaines à quelques milliers d'exemples | Moyen | Comportement, style, format, tâche spécialisée |
| 5. Fine-tuning complet | Tous les poids | Des milliers à des millions d'exemples | Élevé | Changement profond, petit modèle à spécialiser |
| 6. Pré-entraînement continu | Tous les poids, sur un nouveau domaine | Des milliards de tokens | Très élevé | Langue ou domaine très mal couvert |
| 7. Pré-entraînement de zéro | Tout | Des milliers de milliards de tokens | Extrême | Rarement justifié hors des grands laboratoires |

Règle d'or : une connaissance (des faits, des documents) s'injecte par le RAG ; un comportement (un style, un format, une compétence) s'apprend par fine-tuning. Les deux se combinent souvent.

### Le fine-tuning en pratique

Pour adapter un LLM à une tâche, on prépare des paires (instruction, réponse attendue) et on poursuit l'entraînement avec la même perte que le pré-entraînement, souvent calculée sur les seuls tokens de la réponse. Trois précautions :

- La qualité prime sur la quantité. L'étude LIMA (2023) a obtenu un assistant convaincant avec seulement 1 000 exemples soigneusement choisis.
- Garde un jeu d'évaluation séparé et mesure aussi les capacités générales, qui peuvent se dégrader : c'est l'oubli catastrophique.
- Commence avec un petit pas d'apprentissage (de l'ordre de 10⁻⁵ pour un fine-tuning complet, 10⁻⁴ pour LoRA) et peu d'époques, de 1 à 3.

### LoRA : adapter des milliards de paramètres en n'en entraînant que des millions

L'idée de LoRA (*Low-Rank Adaptation*, 2021) : on gèle la matrice de poids W et on apprend une correction ΔW, décomposée en deux petites matrices B et A de rang r.

&#91;embedded content: LoRA de rang 16 sur une matrice de 4 096 × 4 096 · l'exemple chiffré ci-dessous\]

```latex
W' = W + \Delta W = W + \frac{\alpha}{r}\, B A, \qquad B \in \mathbb{R}^{d \times r},\ A \in \mathbb{R}^{r \times k},\ r \ll \min(d, k)
```

**Exemple chiffré.** Une matrice de 4 096 × 4 096 contient 16,8 millions de poids. LoRA de rang 16 n'y entraîne que 4 096 × 16 + 16 × 4 096 = 131 072 paramètres, 128 fois moins. Appliqué à toutes les matrices d'un Llama 3 8B, le même rang entraîne environ 42 millions de paramètres, soit 0,5 % du modèle.

Les avantages sont considérables :

- **Mémoire** : aucun état d'optimiseur pour les poids gelés. Le fine-tuning tient sur un seul GPU.
- **Stockage** : un adaptateur pèse quelques dizaines de mégaoctets. On peut en garder un par client ou par tâche et les charger à la volée sur un même modèle de base.
- **Inférence** : aucun surcoût si l'on fusionne BA dans W après l'entraînement.

QLoRA (2023) va plus loin : le modèle de base est chargé en 4 bits et les adaptateurs restent en 16 bits. Ses auteurs ont ainsi ajusté un modèle de 65 milliards de paramètres sur un seul GPU de 48 Go.

```python
from transformers import AutoModelForCausalLM
from peft import LoraConfig, get_peft_model

model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1")
config = LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    task_type="CAUSAL_LM",
)
model = get_peft_model(model, config)
model.print_trainable_parameters()
# environ 13,6 millions de paramètres entraînables sur 7,2 milliards (0,19 %)
```

### La distillation : un petit élève qui imite un grand maître

On entraîne un petit modèle, l'élève, à reproduire les sorties d'un grand modèle, le maître : ses probabilités sur chaque token, ou simplement ses réponses. L'élève récupère une large part de la qualité du maître pour une fraction du coût d'inférence.

Exemples : DistilBERT (2019) garde 97 % des performances de compréhension de BERT, avec 40 % de paramètres en moins et une vitesse accrue de 60 %. Les versions distillées de DeepSeek-R1 ont transmis son raisonnement à des modèles de 1,5 à 70 milliards de paramètres. Attention aux licences : beaucoup de fournisseurs interdisent d'utiliser les sorties de leurs modèles pour entraîner des modèles concurrents.

### Choisir le modèle de base

- **Ouvert ou fermé** : un modèle accessible par API offre souvent la meilleure qualité sans infrastructure ; un modèle à poids ouverts offre le contrôle, la confidentialité et la liberté de l'affiner.
- **Taille** : prends le plus petit modèle qui atteint ta qualité cible sur ton propre jeu d'évaluation.
- **Licence** : vérifie que l'usage commercial est autorisé (Apache 2.0, MIT ou licence spécifique).
- **Langue** : teste spécifiquement le français sur tes cas d'usage.

### Quiz

1. Une entreprise veut que son assistant connaisse ses 5 000 procédures internes, mises à jour chaque semaine. RAG ou fine-tuning ?
2. Combien de paramètres entraîne LoRA de rang 8 sur une matrice de 1 024 × 4 096 ?
3. Pourquoi peut-on servir plusieurs adaptateurs LoRA avec un seul modèle de base ?

- Réponses
  1. Le RAG : il s'agit de connaissances volumineuses et changeantes. Un fine-tuning servirait plutôt à fixer le ton ou le format des réponses.
  2. 1 024 × 8 + 8 × 4 096 = 8 192 + 32 768 = 40 960 paramètres.
  3. Les poids de base restent identiques et gelés : seuls les petits adaptateurs diffèrent, et on peut les charger ou les combiner à la volée.

### Exercice

Affine un petit LLM ouvert, de 1 à 3 milliards de paramètres, avec LoRA, pour transformer des notes en vrac en comptes rendus structurés. Constitue 300 exemples, gardes-en 50 pour l'évaluation, et compare le résultat au même modèle guidé par un bon prompt.

## Chapitre 17 — Rendre un modèle rapide et économe

En production, le coût et la latence d'un modèle comptent autant que sa qualité. Quatre leviers les réduisent : réduire la précision des nombres, réduire le nombre de calculs, mieux remplir le GPU et choisir le bon matériel.

### D'où viennent la latence et le coût d'un LLM

Générer une réponse se fait en deux phases :

1. **Le pré-remplissage** (*prefill*) traite tout le prompt d'un coup, en parallèle. Limité par la puissance de calcul, il fixe le délai avant le premier token (*time to first token*, TTFT).
2. **Le décodage** génère les tokens un par un. Chaque pas relit tous les poids du modèle et le cache KV : limité par la bande passante mémoire, il fixe la vitesse en tokens par seconde.

Ordre de grandeur : au décodage, un modèle de 16 Go de poids sur un GPU offrant environ 3 To/s de bande passante plafonne vers 3 000 / 16 ≈ 190 tokens par seconde pour une requête seule. Pour aller plus vite, il faut lire moins d'octets : c'est tout l'intérêt de la quantification.

Métriques à suivre : TTFT, délai entre tokens, débit total en tokens par seconde, coût par million de tokens. Suis toujours leurs percentiles p50, p95 et p99, pas seulement la moyenne.

### La quantification : des nombres plus petits

Quantifier, c'est stocker les poids, voire les activations, avec moins de bits : 16, puis 8, puis 4. Les poids pèsent alors deux à quatre fois moins lourd, et le décodage accélère presque d'autant.

```latex
\text{mémoire des poids (octets)} = N_{\text{paramètres}} \times \frac{\text{bits par poids}}{8}
```

&#91;embedded content: Calculé pour ce guide · paramètres × bits ÷ 8, pour des tailles nominales de 8 et 70 milliards\]

En 16 bits, le modèle de 70 milliards demande deux GPU de 80 Go rien que pour ses poids ; en 4 bits, un seul suffit, avec de la marge pour le cache KV. Le modèle de 8 milliards tient sur un GPU grand public dès 16 bits, mais sans grande marge pour le contexte.

| Précision | Perte de qualité typique | Usage |
| --- | --- | --- |
| BF16 ou FP16 | Aucune, c'est la référence | Entraînement et service standard |
| FP8 ou INT8 | Très faible | Service à grande échelle sur GPU récents |
| 4 bits (GPTQ, AWQ, GGUF) | Faible à modérée selon le modèle et la tâche | Modèles locaux, GPU grand public, coût minimal |
| Moins de 4 bits | Souvent sensible | Expérimental, appareils très contraints |

Mesure toujours la perte sur ton propre jeu d'évaluation : elle dépend de la méthode et de la tâche. Certains modèles sont même entraînés pour la basse précision : [DeepSeek-V4](https://www.theregister.com/2026/04/24/deepseek_v4/) stocke ses experts en FP4 grâce à un entraînement conscient de la quantification.

### Les autres leviers

- **Distillation et petits modèles** (chapitre 16) : souvent le gain le plus massif.
- **Élagage** (*pruning*) : retirer les poids, têtes ou couches les moins utiles.
- **Batching continu** : le serveur ajoute et retire des requêtes du lot à chaque pas de génération. Le GPU reste plein et le débit augmente fortement.
- **PagedAttention** : le cache KV est découpé en pages, comme la mémoire virtuelle d'un système d'exploitation, ce qui évite le gaspillage. C'est l'innovation à l'origine de vLLM.
- **Cache de préfixe** : un long prompt système partagé par toutes les requêtes n'est calculé qu'une fois.
- **Décodage spéculatif** : un petit modèle propose plusieurs tokens, que le grand vérifie en une seule passe. La distribution de sortie reste identique, et la génération va souvent deux à trois fois plus vite.
- **FlashAttention** : calcule l'attention par blocs dans la mémoire rapide du GPU, sans jamais stocker la matrice n × n. Plus rapide, moins gourmand, et sans approximation.
- **Pré-remplissage et décodage séparés** sur des GPU différents (*disaggregated serving*), pour optimiser chaque phase indépendamment.

### Les moteurs de service

| Outil | Points forts | Pour qui |
| --- | --- | --- |
| vLLM | PagedAttention, batching continu, très large choix de modèles | Le choix par défaut pour servir un LLM ouvert sur GPU |
| SGLang | Très performant, cache de préfixes avancé, sorties structurées | Charges complexes, agents, grande échelle |
| TensorRT-LLM (NVIDIA) | Performances maximales sur GPU NVIDIA | Équipes prêtes à investir dans l'optimisation |
| llama.cpp et Ollama | Inférence sur CPU, Mac et petits GPU, formats quantifiés GGUF | Prototypage local, postes de travail, embarqué |
| ONNX Runtime, TensorRT, Core ML, ExecuTorch | Modèles classiques et embarqués | Vision et modèles hors LLM, mobile, edge |

### Choisir le matériel

- **GPU** : la mémoire décide de ce qui tient, la bande passante de la vitesse de génération.
- **Plusieurs GPU** : au-delà d'un GPU, on découpe le modèle (parallélisme de tenseurs ou de pipeline) ou on répartit les experts d'un MoE.
- **CPU** : suffisant pour le ML classique, beaucoup de modèles de vision légers et les petits LLM quantifiés à faible trafic.
- **Accélérateurs dédiés** : TPU de Google, puces des fournisseurs cloud, NPU des téléphones et des ordinateurs portables.

### Estimer le coût : une méthode simple

1. Estime le volume : requêtes par jour × tokens d'entrée et de sortie par requête.
2. Option API : multiplie par le prix par million de tokens de chaque fournisseur.
3. Option auto-hébergée : mesure le débit d'un GPU sur ta charge réelle, déduis-en le nombre de GPU aux heures de pointe, multiplie par leur coût horaire.
4. Ajoute l'ingénierie : l'auto-hébergement demande des compétences et de la maintenance.

**Exemple.** 100 000 requêtes par jour, avec 2 000 tokens d'entrée et 500 de sortie chacune, font 200 millions de tokens d'entrée et 50 millions de sortie par jour. Avec des prix hypothétiques de 1 € par million de tokens en entrée et 4 € en sortie, la facture atteint 200 + 200 = 400 € par jour, soit environ 12 000 € par mois.

### Quiz

1. Pourquoi le décodage d'un LLM est-il limité par la bande passante mémoire plutôt que par le calcul ?
2. Combien pèsent les poids d'un modèle de 32 milliards de paramètres en 4 bits ?
3. Le décodage spéculatif change-t-il les réponses du modèle ?

- Réponses
  1. Chaque nouveau token demande de relire tous les poids et le cache KV, pour très peu de calcul par octet lu.
  2. 32 × 10⁹ × 4 / 8 = 16 Go, hors cache KV et surcoûts.
  3. Non : le grand modèle vérifie chaque proposition, et la méthode garantit la même distribution de sortie. Seule la vitesse change.

### Exercice

Sers un modèle ouvert de 7 à 8 milliards de paramètres avec vLLM, d'abord en 16 bits, puis en 4 bits (AWQ). Mesure le TTFT, les tokens par seconde et la qualité sur 50 questions de ton jeu d'évaluation, avec 1 puis 32 requêtes simultanées.

# Partie 5 — Concevoir des systèmes d'IA

## Chapitre 18 — La méthode de l'architecte : du besoin au système

Concevoir un système d'IA, c'est enchaîner sept décisions, du besoin métier jusqu'à l'exploitation. La plupart des échecs viennent d'un cadrage flou ou de données inadaptées, rarement du choix du modèle.

### Étape 1 — Cadrer le besoin

Pose ces questions avant toute ligne de code :

- Quel problème métier, pour quel utilisateur, avec quel gain attendu en euros, en temps ou en qualité ?
- Quelle décision le système va-t-il prendre ou éclairer ? Qui agit sur sa sortie ?
- Que coûte une erreur ? Un faux positif et un faux négatif ont rarement le même prix.
- Faut-il vraiment de l'IA ? Une règle, une requête SQL ou un formulaire suffisent parfois.

Traduis ensuite le besoin en métrique mesurable et en seuil de succès. Par exemple : « réduire de 30 % le temps de traitement des réclamations, avec moins de 2 % d'erreurs de routage ».

### Étape 2 — Recenser les contraintes

| Contrainte | Questions à poser | Impact sur l'architecture |
| --- | --- | --- |
| Latence | Temps réel (moins de 100 ms), interactif (moins de 2 s) ou différé ? | Taille du modèle, traitement en ligne ou par lots, matériel |
| Volume | Combien de requêtes par seconde et par jour ? | Mise à l'échelle, batching, coût |
| Coût | Quel budget par requête et par mois ? | API ou auto-hébergement, taille du modèle |
| Confidentialité | Données personnelles, de santé, secrets industriels ? | Hébergement en Europe ou sur site, modèle ouvert, anonymisation |
| Explicabilité | Faut-il justifier chaque décision ? | Modèles interprétables, explications, traçabilité |
| Réglementation | Le cas d'usage est-il à haut risque au sens de l'AI Act ? | Documentation, supervision humaine, gestion des risques |
| Robustesse | Que se passe-t-il si le modèle se trompe ou tombe en panne ? | Plan de repli, supervision humaine, garde-fous |

### Étape 3 — Évaluer les données

Les données décident souvent de tout. Existent-elles, en quelle quantité et de quelle qualité ? Sont-elles étiquetées, et sinon, combien coûterait l'étiquetage ? Ressemblent-elles à ce que le système verra en production ? As-tu le droit de les utiliser ?

### Étape 4 — Choisir l'approche

&#91;embedded content: Arbre de décision · 6 grandes tâches et leur point de départ, avec les chapitres de référence\]

Trois principes guident ce choix :

- Commence par la solution la plus simple qui pourrait marcher, et mesure-la contre une baseline.
- Préfère toujours un modèle pré-entraîné à un modèle entraîné de zéro.
- N'ajoute de complexité (fine-tuning, agents, modèle maison) que si une mesure prouve qu'elle est nécessaire.

### Étape 5 — Concevoir l'évaluation avant le système

Constitue un jeu d'évaluation représentatif dès le début : 50 à 200 cas réels, avec la réponse attendue et les cas difficiles. Définis les métriques hors ligne (précision, rappel, fidélité) et en ligne (taux d'adoption, temps gagné, réclamations).

Ce jeu d'évaluation est l'actif le plus précieux du projet. Il permet de comparer les options, de choisir les modèles et de détecter les régressions à chaque changement.

### Étape 6 — Choisir le mode de déploiement

| Mode | Principe | Exemple |
| --- | --- | --- |
| Par lots (*batch*) | Prédictions calculées à l'avance, à intervalles réguliers | Score de risque client recalculé chaque nuit |
| En ligne | Prédiction à la demande, derrière une API | Assistant conversationnel, détection de fraude au paiement |
| En flux (*streaming*) | Traitement continu d'événements | Détection d'anomalies sur des capteurs |
| Embarqué (*edge*) | Modèle sur l'appareil, sans réseau | Contrôle qualité sur caméra, clavier de téléphone |

### Étape 7 — Prévoir l'exploitation

Monitoring, réentraînement, supervision humaine, plan de repli, gestion des incidents et suivi des coûts : tout cela se conçoit dès le départ, pas après la mise en production (chapitre 20).

### Le dossier de décision d'architecture (ADR)

Chaque choix important se documente en une page. Voici un exemple :

```markdown
# ADR-007 : RAG plutôt que fine-tuning pour l'assistant RH

## Contexte
1 200 documents RH mis à jour chaque mois ; réponses sourcées exigées.

## Décision
RAG hybride (BM25 + embeddings) avec reclassement, LLM via une API hébergée dans l'UE.

## Options écartées
- Fine-tuning : connaissances trop changeantes, pas de citation des sources.
- Long contexte seul : coût par requête trop élevé avec 1 200 documents.

## Conséquences
+ Mise à jour continue, sources citées.
- Qualité dépendante du découpage et de la recherche ; pipeline d'ingestion à maintenir.

## Métriques de succès
Fidélité ≥ 95 % et rappel de la recherche à 5 ≥ 90 % sur 150 questions de référence.
```

### Les sept péchés capitaux de l'architecture IA

1. Commencer par le modèle au lieu du problème.
2. Ne pas avoir de baseline : impossible de savoir si l'IA apporte quelque chose.
3. Ne pas avoir de jeu d'évaluation : on juge « à l'œil » sur cinq exemples.
4. Entraîner sur des données qui ne ressemblent pas à la production.
5. Ignorer la latence et le coût jusqu'à la mise en production.
6. Ne rien prévoir pour les erreurs : ni repli, ni supervision humaine.
7. Considérer le projet comme terminé le jour de la mise en production.

### Quiz

1. Pourquoi faut-il chiffrer le coût d'un faux positif et d'un faux négatif dès le cadrage ?
2. Une banque veut un score de risque recalculé chaque nuit pour 2 millions de clients. Quel mode de déploiement ?
3. Que contient un ADR, et à quoi sert-il ?

- Réponses
  1. Ces coûts fixent le seuil de décision et la métrique à optimiser : on ne règle pas de la même façon un dépistage médical et un filtre anti-spam.
  2. Un traitement par lots : aucune contrainte de temps réel, et un calcul nocturne est simple et économique.
  3. Le contexte, la décision, les options écartées, les conséquences et les métriques de succès. Il garde la trace du raisonnement pour l'équipe et pour les décisions futures.

### Exercice

Choisis un processus de ton travail ou de ta vie quotidienne qui pourrait bénéficier de l'IA. Rédige son cadrage (étapes 1 à 3) et un ADR d'une page, puis fais-le relire par quelqu'un d'extérieur au projet.

## Chapitre 19 — Architecturer une application LLM : prompts, RAG et agents

Une application LLM se construit par couches : un bon prompt, puis des connaissances apportées par une recherche documentaire (RAG), puis des outils et une boucle de décision (agents), le tout encadré par une évaluation continue. Ajoute chaque couche seulement quand la précédente ne suffit plus.

### Couche 1 — Le prompt, une spécification

Rédige un prompt comme une spécification destinée à un collègue brillant qui ne connaît rien au contexte :

- **Le rôle et le contexte** : qui sont les utilisateurs, à quoi sert la réponse.
- **La tâche**, précise, découpée en étapes si elle est complexe.
- **Les contraintes** : ton, longueur, langue, ce qu'il ne faut pas faire.
- **Des exemples** de bonnes réponses, y compris sur des cas limites.
- **Le format de sortie** : structuré, par exemple du JSON validé par un schéma, dès qu'un programme lit la réponse.

Versionne tes prompts comme du code et teste chaque modification sur ton jeu d'évaluation.

### Couche 2 — Le RAG : brancher le modèle sur tes documents

Le RAG (*Retrieval-Augmented Generation*) cherche les passages pertinents dans tes documents et les place dans le contexte du LLM. Celui-ci répond en s'appuyant dessus et cite ses sources. Le système comporte deux pipelines : l'ingestion, en amont, et la réponse, à chaque question.

&#91;embedded content: Architecture RAG · pipeline d'ingestion et pipeline de réponse autour d'un index commun\]

**L'ingestion**

1. **Extraire** le texte proprement : PDF, pages web, tableaux, documents scannés. C'est souvent l'étape la plus sous-estimée.
2. **Découper** en morceaux (*chunks*) de quelques centaines de tokens, avec un léger chevauchement, en respectant la structure. Ajoute à chaque morceau un court contexte, comme le titre du document et de la section.
3. **Vectoriser** chaque morceau avec un modèle d'embeddings, et l'indexer aussi pour la recherche lexicale.
4. **Stocker** vecteurs, texte et métadonnées (source, date, droits d'accès) dans une base vectorielle : pgvector, Qdrant, Weaviate, Milvus, Elasticsearch ou OpenSearch.

**La réponse**

1. **Reformuler** la question si nécessaire : sous-questions, termes métier.
2. **Rechercher en hybride** : la recherche lexicale BM25, excellente sur les noms propres et les codes, plus la recherche sémantique par embeddings. On fusionne les deux listes, par exemple par fusion des rangs réciproques (RRF).
3. **Reclasser** les 50 meilleurs candidats avec un modèle *cross-encoder*, plus précis, pour n'en garder que 5 à 10.
4. **Filtrer** selon les droits d'accès : un utilisateur ne doit jamais recevoir un passage qu'il n'a pas le droit de lire.
5. **Générer** la réponse en citant les passages, ou répondre « je ne sais pas » si rien de pertinent n'a été trouvé.

Ces détails pèsent lourd. Anthropic a mesuré qu'ajouter du contexte à chaque morceau, en recherche hybride, réduit les échecs de recherche de 49 %, et de 67 % avec un reclassement ([Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), 2024).

### RAG, long contexte ou fine-tuning ?

| Situation | Meilleure option |
| --- | --- |
| Corpus volumineux et changeant, sources à citer, droits d'accès | RAG |
| Quelques documents qui tiennent dans le contexte, peu de requêtes | Long contexte, avec cache de préfixe |
| Style, format, comportement ou vocabulaire métier à intégrer | Fine-tuning, souvent combiné au RAG |
| Données structurées (ventes, stocks) | Un outil qui interroge la base (texte vers SQL), sans embeddings |

### Couche 3 — Les agents : donner des mains au modèle

Un agent est un LLM qui agit en boucle : il raisonne, appelle des outils (API, recherche, exécution de code, base de données), observe le résultat et recommence jusqu'à atteindre son objectif. C'est le schéma ReAct (*Reason + Act*, 2022).

&#91;embedded content: Boucle d'un agent · LLM, outils, mémoire et garde-fous\]

Les outils sont décrits au modèle par un nom, une description et un schéma de paramètres. Le modèle répond par un appel structuré, que ton code exécute avant de lui renvoyer le résultat.

Le protocole MCP (*Model Context Protocol*) standardise ce branchement : un serveur MCP expose des outils et des données, que toute application compatible peut utiliser. Lancé par Anthropic fin 2024, il a été confié en décembre 2025 à l'[Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) de la Linux Foundation.

**Workflow ou agent ?** Le guide [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) d'Anthropic distingue deux architectures :

- **Les workflows** enchaînent des appels de LLM selon un chemin fixé par le code : chaîne d'étapes, aiguillage vers des prompts spécialisés, traitements en parallèle, orchestrateur et exécutants, boucle générateur-évaluateur. Ils sont prévisibles et faciles à tester.
- **Les agents** décident eux-mêmes de leurs étapes. Plus flexibles pour les tâches ouvertes, ils sont aussi plus coûteux, plus lents et plus difficiles à contrôler.

Commence par un workflow ; passe à l'agent quand le chemin ne peut vraiment pas être prévu.

**Les briques d'un agent de production**

- **Mémoire** : l'historique de la tâche, plus une mémoire à long terme si nécessaire.
- **Planification** : découper l'objectif en étapes et réviser le plan en cours de route.
- **Garde-fous** : limite d'étapes et de budget, liste blanche d'outils, validation humaine avant toute action irréversible (paiement, envoi, suppression).
- **Multi-agents** : un orchestrateur délègue des sous-tâches à des agents spécialisés. Puissant pour la recherche et le code, mais gourmand en tokens.

### Couche 4 — Évaluer et observer

| Niveau | Ce qu'on mesure | Comment |
| --- | --- | --- |
| Recherche (RAG) | Rappel à k, précision du contexte | Questions de référence avec les passages attendus |
| Réponse | Exactitude, fidélité aux sources, pertinence | Réponses de référence, LLM juge calibré sur des notes humaines |
| Agent | Taux de réussite de la tâche, nombre d'étapes, coût | Scénarios de bout en bout |
| Production | Satisfaction, taux d'escalade vers un humain, latence, coût par conversation | Traces, journaux, retours utilisateurs |

Un LLM juge (*LLM-as-a-judge*) note automatiquement les réponses selon une grille. Il accélère l'évaluation, mais vérifie régulièrement son accord avec des humains : il a des biais connus, comme une préférence pour les réponses longues.

Trace chaque requête : prompt, passages retrouvés, appels d'outils, réponse, latence et coût. Sans traces, impossible de comprendre un échec.

### Sécurité : l'injection de prompt

L'injection de prompt arrive en tête du [classement OWASP 2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) des risques des applications LLM. Un texte malveillant caché dans une page web, un e-mail ou un document peut détourner les instructions du modèle. Pour un agent qui lit des contenus externes et dispose d'outils, le risque est concret : fuite de données, actions non voulues.

- Traite tout contenu externe comme une donnée, jamais comme une instruction.
- Donne à l'agent le minimum de droits nécessaires.
- Exige une confirmation humaine pour les actions sensibles.
- Filtre les entrées et les sorties.
- Attaque toi-même ton application avant la mise en production (*red teaming*).

### Quiz

1. Pourquoi combiner recherche lexicale et recherche sémantique dans un RAG ?
2. Ton assistant RAG répond avec assurance à des questions hors de son corpus. Que changes-tu ?
3. Quand préférer un workflow à un agent ?

- Réponses
  1. La recherche lexicale excelle sur les termes exacts (noms, références, codes), la sémantique sur les reformulations et les synonymes. Ensemble, elles ratent beaucoup moins de passages.
  2. Un seuil de pertinence sur les passages retrouvés, une consigne explicite de répondre « je ne sais pas » sans source, et des questions hors corpus dans le jeu d'évaluation.
  3. Quand les étapes sont connues à l'avance : le workflow est plus prévisible, plus rapide, moins cher et plus facile à tester.

### Exercice

Construis un RAG sur un corpus de 100 à 500 documents que tu connais bien, avec 50 questions de référence et leurs passages attendus. Mesure le rappel à 5 avec la recherche sémantique seule, puis hybride, puis avec reclassement, et note le gain de chaque étape.

## Chapitre 20 — MLOps : de l'expérimentation à la production

Le MLOps applique au machine learning les pratiques du DevOps : automatiser, versionner, tester, surveiller. Son objectif : qu'un modèle passe du notebook à la production de façon fiable et répétable, puis y reste performant.

### Le cycle de vie d'un modèle en production

&#91;embedded content: Cycle de vie MLOps · six étapes et trois automatisations : CI, CD et CT\]

Contrairement à un logiciel classique, un système de ML peut se dégrader sans qu'aucune ligne de code ne change : il suffit que les données évoluent. D'où trois boucles : l'intégration continue (CI) du code, la livraison continue (CD) des modèles et l'entraînement continu (CT) quand les données changent.

### Versionner tout ce qui compte

| Quoi | Pourquoi | Outils courants |
| --- | --- | --- |
| Code | Reproduire et relire | Git |
| Données | Savoir sur quoi chaque modèle a été entraîné | DVC, lakeFS, tables versionnées (Delta Lake, Apache Iceberg) |
| Expériences | Comparer les essais : hyperparamètres, métriques, courbes | MLflow, Weights & Biases |
| Modèles | Savoir quelle version tourne et pouvoir revenir en arrière | Registre de modèles (MLflow, plateformes cloud) |
| Prompts et configurations | Les prompts sont du code | Git, outils d'observabilité LLM |
| Environnement | Reproduire exactement les dépendances | Docker, fichiers de verrouillage |

### Les pipelines

- **Pipeline de données** : ingestion, validation (schémas, valeurs manquantes, distributions), transformation. Des outils comme Great Expectations ou Pandera arrêtent les données corrompues avant qu'elles n'empoisonnent un modèle.
- **Pipeline d'entraînement** : orchestré (Airflow, Dagster, Prefect, Kubeflow), reproductible, déclenché à la demande, sur calendrier ou sur alerte.
- **Feature store** : calcule les variables une seule fois et sert les mêmes valeurs à l'entraînement et en production (Feast ou solutions cloud). Il évite le décalage entraînement-production (*training-serving skew*), source de bugs silencieux.

### Tester un système de ML

- **Tests de code** : fonctions de préparation, API, contrats d'entrée et de sortie.
- **Tests de données** : schéma, plages de valeurs, absence de fuite entre les jeux.
- **Tests de modèle** : performance minimale sur le jeu de référence, absence de régression sur des cas critiques, équité entre groupes, robustesse à de petites perturbations.
- **Tests de charge** : latence et débit sous un trafic réaliste.

### Déployer sans casser

| Stratégie | Principe | Avantage |
| --- | --- | --- |
| Fantôme (*shadow*) | Le nouveau modèle reçoit le vrai trafic, mais ses réponses ne sont pas utilisées | Zéro risque, comparaison réaliste |
| Canari | Une petite part du trafic, par exemple 5 %, va au nouveau modèle, puis on augmente | Risque limité, retour arrière rapide |
| Test A/B | Deux versions servies à des groupes aléatoires, comparées sur la métrique métier | Mesure causale de l'impact |
| Bleu-vert | Deux environnements complets, on bascule d'un coup | Retour arrière instantané |

### Surveiller sur quatre niveaux

1. **Santé du service** : disponibilité, latence p95 et p99, erreurs, coût.
2. **Données d'entrée** : dérive des distributions (*data drift*), valeurs manquantes, nouvelles catégories.
3. **Sorties du modèle** : distribution des prédictions, niveaux de confiance, part des réponses « je ne sais pas ».
4. **Performance réelle** : dès que la vérité terrain arrive (fraude confirmée, vente réalisée), on recalcule les métriques. Elle arrive parfois des semaines plus tard ; les niveaux 2 et 3 servent d'alerte précoce.

On distingue la dérive des données, quand les entrées changent (nouveaux clients, nouveau capteur), et la dérive de concept, quand la relation entre entrées et cible change (les fraudeurs changent de technique). L'indice de stabilité de population (PSI) ou le test de Kolmogorov-Smirnov quantifient la dérive de chaque variable. Règle empirique pour le PSI : moins de 0,1, stable ; de 0,1 à 0,25, à surveiller ; au-delà de 0,25, dérive importante.

### Réentraîner : quand et comment

- **Sur calendrier** (chaque semaine, chaque mois) : simple, mais parfois trop tôt ou trop tard.
- **Sur déclencheur** : dérive détectée ou baisse de performance mesurée.
- **Toujours avec validation automatique** : le nouveau modèle doit battre l'ancien sur le jeu de référence avant d'être promu, puis passer par un déploiement progressif.

### Les spécificités du LLMOps

- Les prompts, les modèles de base et les bases vectorielles se versionnent et se testent comme le reste.
- L'évaluation repose sur des jeux de référence et des LLM juges plutôt que sur une métrique unique.
- Un fournisseur d'API peut faire évoluer son modèle : fixe la version utilisée et rejoue ton jeu d'évaluation à chaque changement.
- Le coût par token se surveille au même titre que la latence.
- L'observabilité passe par des traces détaillées de chaque appel : Langfuse, Arize Phoenix, LangSmith, OpenTelemetry.

### Les niveaux de maturité

Google décrit [trois niveaux de maturité MLOps](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning) :

1. **Niveau 0** : tout est manuel, du notebook au déploiement.
2. **Niveau 1** : le pipeline d'entraînement est automatisé et réentraîne en continu.
3. **Niveau 2** : les pipelines eux-mêmes sont testés et déployés par CI/CD.

Vise au moins le niveau 1 pour tout modèle critique.

### Quiz

1. Qu'est-ce que le décalage entraînement-production, et comment l'éviter ?
2. Les performances de ton modèle de fraude baissent alors que les distributions d'entrée sont stables. Quelle dérive suspectes-tu ?
3. Pourquoi un déploiement fantôme est-il utile avant un test A/B ?

- Réponses
  1. Une différence entre les variables calculées à l'entraînement et en production, qui dégrade silencieusement le modèle. On l'évite avec un code de calcul unique, par exemple via un feature store, et des tests de cohérence.
  2. Une dérive de concept : la relation entre les variables et la fraude a changé, par exemple parce que les fraudeurs ont adapté leur technique.
  3. Il valide le nouveau modèle sur le trafic réel (latence, erreurs, distribution des prédictions) sans aucun risque pour les utilisateurs.

### Exercice

Reprends un modèle de ta phase 1 ou 2. Suis tes expériences avec MLflow, emballe le modèle dans une API FastAPI conteneurisée avec Docker, écris trois tests de modèle et un pipeline CI qui les exécute à chaque modification. Simule enfin une dérive et vérifie que ton alerte se déclenche.

## Chapitre 21 — IA responsable, sécurité et réglementation

Un système d'IA peut être performant et pourtant injuste, opaque, vulnérable ou illégal. L'architecte intègre ces risques dès la conception ; en Europe, l'AI Act en fait une obligation juridique, échelonnée de 2025 à 2028.

### Biais et équité

Un modèle reproduit, et parfois amplifie, les biais de ses données. Un outil de tri de CV entraîné sur dix ans de recrutements passés apprend à défavoriser les profils sous-représentés dans ces recrutements : c'est pour cette raison qu'Amazon a abandonné un tel outil en 2018.

1. Identifie dès le cadrage les groupes concernés et les dommages possibles.
2. Mesure les performances par groupe, pas seulement en moyenne : taux de faux positifs, de faux négatifs, d'acceptation.
3. Choisis une définition de l'équité adaptée au contexte. Les différentes définitions sont souvent mathématiquement incompatibles : il faut arbitrer et documenter.
4. Corrige : données plus représentatives, rééquilibrage, seuils ajustés, supervision humaine.

### Explicabilité

| Besoin | Approche |
| --- | --- |
| Comprendre le modèle globalement | Modèles interprétables (régression, arbres peu profonds), importance des variables |
| Expliquer une décision individuelle | SHAP (contribution de chaque variable à une prédiction), contre-factuels (« le crédit aurait été accordé avec 300 € de revenus en plus ») |
| Images | Cartes de saillance, Grad-CAM |
| LLM | Citation des sources, raisonnement affiché, interprétabilité mécaniste (encore du domaine de la recherche) |

Deux mises en garde : les poids d'attention ne constituent pas à eux seuls une explication fiable, et le raisonnement affiché par un LLM ne reflète pas toujours ses calculs réels.

### Confidentialité et RGPD

- **Minimisation** : ne collecte que les données nécessaires ; pseudonymise ou anonymise.
- **Droits des personnes** : base légale, information, et droit de ne pas faire l'objet d'une décision entièrement automatisée produisant des effets juridiques (article 22 du RGPD).
- **Fuites** : un modèle peut mémoriser des données d'entraînement ; un RAG peut exposer un document à la mauvaise personne.
- **Techniques avancées** : apprentissage fédéré (les données restent chez chaque participant), confidentialité différentielle (un bruit mathématiquement calibré), données synthétiques.

En France, la CNIL regroupe ses guides et analyses sur sa page [Intelligence artificielle](https://www.cnil.fr/fr/intelligence-artificielle).

### Sécurité des systèmes d'IA

| Attaque | Principe | Parades |
| --- | --- | --- |
| Exemples adverses | De petites perturbations invisibles trompent un modèle de vision | Entraînement adverse, détection, défense en profondeur |
| Empoisonnement des données | Des données d'entraînement piégées implantent une porte dérobée | Provenance des données, filtrage, audit |
| Injection de prompt | Des instructions cachées détournent un LLM (chapitre 19) | Séparation données-instructions, moindre privilège, validation humaine |
| Extraction | Des requêtes ciblées font ressortir des données d'entraînement ou copient le modèle | Limitation de débit, filtrage des sorties, confidentialité différentielle |
| Chaîne d'approvisionnement | Un modèle ou une bibliothèque téléchargés contiennent du code malveillant | Sources de confiance, formats sûrs comme safetensors, analyse des dépendances |

### L'AI Act européen

Le [règlement (UE) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) classe les systèmes d'IA selon leur niveau de risque. Tes obligations dépendent de ce niveau et de ton rôle : fournisseur (tu développes le système), déployeur (tu l'utilises dans ton activité), importateur ou distributeur.

&#91;embedded content: Les quatre niveaux de risque de l'AI Act, avec des exemples d'usages\]

- **Risque inacceptable, interdit** : neuf pratiques, dont la notation sociale, la manipulation nuisible, la reconnaissance des émotions au travail et à l'école, l'identification biométrique à distance en temps réel par la police dans l'espace public (sauf exceptions strictes) et la génération de contenus sexuels non consentis ou pédocriminels.
- **Haut risque, obligations strictes** : composants de sécurité de produits réglementés, et usages listés en annexe III comme l'éducation, l'emploi, le crédit et les services essentiels, les infrastructures critiques, la police, la migration et la justice. Obligations : gestion des risques, qualité des données, documentation technique, journalisation, information des déployeurs, supervision humaine, exactitude, robustesse et cybersécurité.
- **Risque de transparence, obligation d'informer** : dire aux personnes qu'elles parlent à une IA, rendre identifiables les contenus générés, signaler les hypertrucages (*deepfakes*).
- **Risque minimal, sans obligation** : filtres anti-spam, jeux vidéo, la grande majorité des usages.

Les modèles d'IA à usage général, comme les LLM, ont leurs propres règles depuis août 2025 : documentation technique, politique de respect du droit d'auteur, résumé public des données d'entraînement. Ceux présumés « à risque systémique », entraînés avec plus de 10²⁵ opérations, doivent en plus évaluer et atténuer ces risques.

### Le calendrier d'application

&#91;embedded content: Échéances de l'AI Act, Digital Omnibus compris · état au 7 décembre 2026\]

Le Digital Omnibus sur l'IA, entré en vigueur le 27 juillet 2026, a repoussé les obligations à haut risque : au 2 décembre 2027 pour les usages de l'annexe III, au 2 août 2028 pour les produits réglementés de l'annexe I ([Commission européenne](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)). Les amendes peuvent atteindre 35 millions d'euros ou 7 % du chiffre d'affaires mondial pour les pratiques interdites.

### Documenter pour rendre des comptes

- **Fiche de modèle** (*model card*) : usage prévu, données, performances par groupe, limites connues.
- **Fiche de données** (*datasheet*) : origine, collecte, composition, consentements, biais connus.
- **Analyses d'impact** : l'AIPD au sens du RGPD si des données personnelles sont traitées ; l'analyse d'impact sur les droits fondamentaux pour certains déployeurs de systèmes à haut risque.
- **Journal des décisions** : les ADR du chapitre 18.

La norme ISO/IEC 42001 (2023), qui définit un système de management de l'IA, et les normes harmonisées préparées au CEN-CENELEC donnent un cadre pour organiser tout cela.

### Quiz

1. Une start-up déploie un outil qui trie automatiquement les candidatures. Quel niveau de risque, et à partir de quand ses obligations s'appliquent-elles ?
2. Pourquoi mesurer les performances par groupe plutôt qu'en moyenne ?
3. Quelle obligation s'applique à un chatbot de service client ?

- Réponses
  1. Haut risque (emploi, annexe III). Les obligations correspondantes s'appliquent à partir du 2 décembre 2027, mais mieux vaut s'y préparer dès maintenant.
  2. Une bonne moyenne peut cacher un taux d'erreur bien plus élevé pour un groupe minoritaire.
  3. Une obligation de transparence : informer clairement les utilisateurs qu'ils échangent avec une IA.

### Exercice

Choisis l'un de tes projets. Rédige sa fiche de modèle d'une page, classe-le selon l'AI Act, et liste trois attaques possibles avec leurs parades.

## Chapitre 22 — Cinq études de cas d'architecture

Ces cinq cas appliquent la méthode du chapitre 18 à des besoins réels et très différents. Pour chacun : le besoin, les contraintes, l'architecture retenue, les options écartées, les métriques et les risques. Lis-les comme des exercices corrigés : cache la solution, propose la tienne, puis compare.

### Cas 1 — Assistant documentaire pour les conseillers d'une mutuelle

**Besoin.** 3 000 conseillers cherchent chaque jour des réponses dans 15 000 documents : contrats, garanties, procédures. Objectif : diviser par deux le temps de recherche, avec des réponses sourcées.

**Contraintes.** Données confidentielles, hébergement dans l'Union européenne, droits d'accès différents selon les métiers, réponse en moins de 5 secondes, documents mis à jour chaque mois.

**Architecture retenue.** Un RAG hybride, sur le modèle du schéma du chapitre 19 :

- Ingestion : extraction des PDF avec reconnaissance de texte pour les scans, découpage selon les titres, contexte ajouté à chaque morceau, métadonnées de droits d'accès.
- Réponse : recherche BM25 et vectorielle, fusion, reclassement, filtrage par droits d'accès, génération avec citations obligatoires et refus explicite en l'absence de source.
- LLM : API hébergée en Europe, ou modèle ouvert sur un cloud européen si la politique de sécurité l'exige.

**Options écartées.** Le fine-tuning, car les connaissances changent chaque mois et les sources doivent être citées. Le long contexte seul, car 15 000 documents ne tiennent dans aucun contexte.

**Métriques.** Rappel à 5 d'au moins 90 % et fidélité d'au moins 95 % sur 200 questions de référence ; en production, temps de recherche, taux d'adoption et part des réponses jugées utiles.

**Risques et parades.** Réponses inventées : citations obligatoires et seuil de pertinence. Fuite de droits : filtrage dès la recherche, jamais après la génération. Injection de prompt cachée dans un document : contenu traité comme donnée, aucune action automatique.

### Cas 2 — Contrôle qualité visuel sur une ligne de production

**Besoin.** Une usine produit 5 pièces métalliques par seconde. Elle veut détecter automatiquement les rayures, fissures et défauts de forme, aujourd'hui contrôlés par échantillonnage humain.

**Contraintes.** Moins de 150 ms par pièce, traitement sur place sans dépendre du réseau, défauts rares (0,5 % des pièces) et seulement 200 images de défauts étiquetées.

&#91;embedded content: Cas de l'usine · tout tourne sur la ligne ; seule la zone grise passe par un humain\]

**Architecture retenue.**

- Acquisition maîtrisée : caméra industrielle et éclairage contrôlé. C'est le premier levier de qualité, avant tout modèle.
- Détection d'anomalies apprise sur les pièces conformes, qui abondent : une méthode comme PatchCore compare les caractéristiques d'un CNN pré-entraîné à une banque de référence.
- Un petit classifieur CNN, ajusté par transfert, nomme le type de défaut quand une anomalie est détectée.
- Décision à deux seuils : rejet automatique si le score est très élevé, revue humaine dans la zone grise.
- Déploiement embarqué : modèles quantifiés en INT8 sur un module GPU industriel, avec un moteur optimisé comme TensorRT.

**Options écartées.** Le cloud, pour la latence et la dépendance au réseau. Un grand ViT, trop lent et trop gourmand en données. Les règles de vision classiques, trop fragiles aux variations de lumière et de surface.

**Métriques.** Rappel sur les défauts d'au moins 99 %, car une pièce défectueuse livrée coûte très cher ; moins de 1 % de faux rejets ; latence p99 sous 150 ms.

**Risques et parades.** Changement d'éclairage ou de matière première : suivi de la distribution des scores d'anomalie. Nouveaux types de défauts : les images de la zone grise sont revues, étiquetées et alimentent le réentraînement.

### Cas 3 — Détection de fraude au paiement en temps réel

**Besoin.** Une banque en ligne veut bloquer les paiements frauduleux sans gêner ses clients honnêtes.

**Contraintes.** Jusqu'à 2 000 transactions par seconde en pointe, décision en moins de 100 ms, fraude rare (0,1 %), explications exigées par les analystes, fraudeurs qui s'adaptent en permanence.

&#91;embedded content: Cas de la banque · chemin en ligne en moins de 100 ms, boucles d'apprentissage hors ligne\]

**Architecture retenue.**

- Un flux d'événements (Kafka, par exemple) alimente un feature store en ligne : nombre de paiements de la dernière heure, montant habituel, bénéficiaire nouveau ou non, appareil connu ou non.
- Des règles métier traitent les cas certains : listes noires, plafonds.
- Un gradient boosting (LightGBM) calcule un score en quelques millisecondes ; SHAP explique chaque score aux analystes.
- Hors ligne, une analyse de graphe des comptes repère les réseaux de comptes « mules » et produit de nouvelles variables pour le modèle.
- La décision a trois issues : accepter, demander une authentification renforcée, ou bloquer et alerter un analyste.
- Les fraudes confirmées et les contestations deviennent des étiquettes pour un réentraînement fréquent.

**Options écartées.** Un réseau profond seul : moins explicable, gain incertain sur des données tabulaires. Des règles seules : vite contournées. Un LLM : trop lent et trop coûteux à ce débit, et inadapté à la tâche.

**Métriques.** Taux de détection à taux de faux positifs fixé, montant de fraude évité, part de clients honnêtes gênés, latence p99.

**Risques et parades.** Dérive de concept : surveillance continue et réentraînement rapproché. Étiquettes tardives, car une contestation arrive parfois des semaines après le paiement : évaluation avec un décalage adapté. Équité : audit des performances par segment de clientèle. Bon à savoir : l'AI Act exclut explicitement la détection de fraude financière de la catégorie à haut risque du crédit, mais le RGPD s'applique pleinement.

### Cas 4 — Recommandation pour un site de commerce en ligne

**Besoin.** 2 millions de produits, 5 millions de clients. Objectif : augmenter le revenu par visite sans enfermer les clients dans les mêmes suggestions.

**Contraintes.** Moins de 80 ms pour composer la page, nouveaux produits chaque jour, saisonnalité forte.

**Architecture retenue.** L'entonnoir du chapitre 14 :

- Génération de candidats par plusieurs sources : modèle à deux tours, produits tendance, et similarité de contenu pour les produits sans historique.
- Classement des quelques centaines de candidats par un gradient boosting ou un réseau profond, sur des centaines de signaux.
- Re-classement final : diversité, stock disponible, règles commerciales.
- Un LLM enrichit hors ligne les fiches produits et les embeddings de contenu, mais n'est pas appelé à chaque visite.

**Options écartées.** Un LLM appelé à chaque page, trop lent et trop cher à ce volume. Le filtrage collaboratif seul, aveugle aux nouveaux produits.

**Métriques.** Hors ligne : rappel à 500 du premier étage, NDCG à 10 du classement. En ligne, par test A/B : taux de clic, conversion, revenu par visite, diversité des produits vus.

**Risques et parades.** Boucle de popularité qui enferme les recommandations : une part d'exploration contrôlée. Transparence : le règlement européen sur les services numériques (DSA) impose aux plateformes en ligne d'expliquer les principaux paramètres de leurs recommandations.

### Cas 5 — Traitement automatique des factures fournisseurs

**Besoin.** Un service comptable reçoit 20 000 factures par mois, sous des formats très divers. Il veut extraire les montants, rapprocher chaque facture du bon de commande et ne traiter à la main que les exceptions.

**Contraintes.** Aucune erreur tolérée sur les montants et les coordonnées bancaires, traçabilité complète pour l'audit, données financières sensibles.

**Le réflexe d'architecte.** Avant d'extraire par IA, vérifie si la donnée existe déjà sous forme structurée. En France, toutes les entreprises doivent pouvoir recevoir des factures électroniques structurées depuis le 1er septembre 2026, et toutes devront en émettre au 1er septembre 2027 ([service-public.fr](https://entreprendre.service-public.gouv.fr/actualites/A18953)). Pour ces factures, une simple lecture des formats Factur-X, UBL ou CII suffit : l'IA sert pour le reste, comme les fournisseurs étrangers ou les justificatifs.

&#91;embedded content: Cas du service comptable · deux voies d'entrée, contrôles déterministes, exceptions validées par un humain\]

**Architecture retenue.** Un workflow, pas un agent : les étapes sont connues d'avance.

1. Réception et classification du document : facture structurée, facture PDF, autre pièce.
2. Extraction par un modèle vision-langage, avec une sortie JSON imposée par un schéma.
3. Contrôles déterministes : cohérence hors taxes, TVA et toutes taxes comprises, clé de contrôle de l'IBAN, fournisseur connu.
4. Rapprochement avec le bon de commande, par un outil qui interroge l'ERP.
5. Si tout concorde, comptabilisation automatique ; sinon, validation humaine avec l'anomalie expliquée.
6. Les corrections humaines enrichissent le jeu d'évaluation et les exemples du prompt.

Un agent n'intervient qu'en option, pour enquêter sur une exception (chercher un e-mail, un avoir), et jamais pour payer.

**Métriques.** Taux de traitement sans intervention, exactitude par champ (au moins 99,5 % sur les montants), délai de traitement, coût par facture.

**Risques et parades.** Fraude au changement d'IBAN : toute coordonnée bancaire nouvelle passe par une validation humaine et un contre-appel. Injection de prompt dans le texte d'une facture : sortie contrainte par schéma et aucune action sensible automatique. Traçabilité : chaque décision est journalisée avec la version du modèle et du prompt.

### Ce que ces cinq cas ont en commun

- La solution la plus simple qui marche est préférée : règles, gradient boosting et workflows ont chacun leur place.
- Chaque architecture prévoit la supervision humaine là où l'erreur coûte cher.
- L'évaluation et la boucle de retour vers les données sont conçues dès le départ.
- Les contraintes (latence, confidentialité, réglementation) décident autant que la qualité brute du modèle.

### Exercice

Pour chacun des cinq cas, change une contrainte et redessine l'architecture : la mutuelle refuse tout cloud, l'usine passe à 50 pièces par seconde, la banque ouvre un marché à l'étranger, le site lance une application vocale, le service comptable doit traiter des factures manuscrites.

# Partie 6 — Passer à la pratique

## Chapitre 23 — 12 projets pour construire ton portfolio

Quelques projets solides, documentés et déployés convainquent davantage qu'une liste de certificats. Ces douze projets suivent la progression du plan : chacun réutilise les précédents et ajoute une compétence clé.

| N° | Projet | Compétences démontrées | Phase | Durée indicative |
| --- | --- | --- | --- | --- |
| 1 | Prédire le prix des logements avec les données DVF | Nettoyage, variables, gradient boosting, validation croisée | 1 | 2 semaines |
| 2 | Micrograd, puis un MLP codé de zéro | Rétropropagation, différentiation automatique | 2 | 1 semaine |
| 3 | Classifieur de tes propres photos, avec démo web | CNN, transfert, augmentation, interface Gradio | 2 | 2 semaines |
| 4 | Mini-GPT entraîné sur des auteurs français du domaine public | Tokenisation, attention, entraînement d'un Transformer | 3 | 3 semaines |
| 5 | Analyse du sentiment d'avis clients avec CamemBERT | Fine-tuning d'un encodeur, métriques de classification | 3 | 1 semaine |
| 6 | Assistant RAG sur un corpus réel, avec rapport d'évaluation | Ingestion, recherche hybride, reclassement, évaluation | 4 | 3 semaines |
| 7 | Fine-tuning LoRA d'un petit LLM sur une tâche métier | Préparation des données, PEFT, comparaison au prompt seul | 4 | 2 semaines |
| 8 | Agent outillé via MCP, avec garde-fous | Appels d'outils, scénarios de test, tests d'injection | 4 | 2 semaines |
| 9 | Mise en production d'un modèle : API, CI/CD, monitoring | FastAPI, Docker, tests, alertes de dérive | 5 | 2 semaines |
| 10 | Banc d'essai d'inférence d'un LLM ouvert | vLLM, quantification, latence, débit, coût | 5 | 1 semaine |
| 11 | Détection de défauts industriels sur le jeu MVTec AD | Détection d'anomalies, seuils, métriques déséquilibrées | 6 | 2 semaines |
| 12 | Projet final dans ton domaine, avec dossier d'architecture | Toute la méthode, de bout en bout | 6 | 6 à 8 semaines |

### Ce qui rend un projet convaincant

- **Un vrai problème**, formulé en une phrase, avec une métrique.
- **Une baseline**, et l'écart chiffré obtenu par ton approche.
- **Un README clair** : contexte, données, approche, résultats, limites, instructions pour reproduire.
- **Une démo utilisable** : interface web, API ou vidéo de deux minutes.
- **Une analyse d'erreurs** : où le modèle échoue, pourquoi, et ce que tu essaierais ensuite.
- **Du code propre** : structure lisible, tests, dépendances figées, aucun secret dans le dépôt.

### Partager pour apprendre deux fois

Écris un court article pour chaque projet : ce que tu as appris, ce qui n'a pas marché. Publie le code sur GitHub et tes modèles sur le Hugging Face Hub. Participe à une compétition Kaggle par semestre pour te mesurer à d'autres sur des données inconnues.

### Exercice

Choisis dès maintenant le thème de ton projet final, le n° 12 : un domaine que tu connais ou qui te passionne. Garde-le en tête tout au long du parcours ; chaque projet intermédiaire pourra en préparer une brique.

## Chapitre 24 — Ressources sélectionnées

Cette sélection privilégie des ressources gratuites, reconnues et maintenues. Pour chaque besoin, commence par la première citée ; les suivantes approfondissent.

### Cours en ligne

| Ressource | Langue | Contenu | Accès |
| --- | --- | --- | --- |
| [FIDLE](https://fidle.cnrs.fr) (CNRS, MIAI, Université Grenoble Alpes) | Français | Deep learning, de la découverte aux sujets avancés | Gratuit, vidéos sur YouTube |
| [MOOC scikit-learn de l'Inria](https://www.fun-mooc.fr/fr/cours/machine-learning-python-scikit-learn/) | Anglais | Machine learning classique, par les développeurs de scikit-learn | Gratuit, à ton rythme |
| [Practical Deep Learning for Coders](https://course.fast.ai) (fast.ai) | Anglais | Deep learning appliqué, le code d'abord | Gratuit |
| [Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html) (Andrej Karpathy) | Anglais | De la rétropropagation à GPT, tout codé de zéro | Gratuit |
| [Stanford CS231n](https://cs231n.stanford.edu) | Anglais | Vision par ordinateur et deep learning | Supports gratuits |
| [Stanford CS224n](https://web.stanford.edu/class/cs224n/) | Anglais | Traitement du langage et Transformers | Supports et vidéos gratuits |
| [Stanford CS336](https://cs336.stanford.edu) | Anglais | Construire un LLM de zéro : données, entraînement, mise à l'échelle, alignement | Supports gratuits, cours sur YouTube |
| [Hugging Face Learn](https://huggingface.co/learn) | Anglais | Cours sur les LLM, les agents, la diffusion | Gratuit |
| [Machine Learning Specialization](https://www.deeplearning.ai/courses/machine-learning-specialization/) (Andrew Ng) | Anglais, sous-titré | Les bases du ML, très pédagogique | Sur Coursera |

Pour un projet de bout en bout, [nanochat](https://github.com/karpathy/nanochat) d'Andrej Karpathy entraîne un petit assistant conversationnel complet, de la tokenisation à l'interface web, en quelques heures sur un serveur de GPU loué.

### Livres

| Livre | Pour quoi | Accès |
| --- | --- | --- |
| Aurélien Géron, *[Hands-On Machine Learning with Scikit-Learn and PyTorch](https://www.oreilly.com/library/view/-/9798341607972)* (O'Reilly, 2025) | Le manuel pratique de référence, du ML classique aux Transformers et à la diffusion | Payant |
| Simon Prince, *[Understanding Deep Learning](https://udlbook.github.io/udlbook/)* (MIT Press, 2023) | La théorie du deep learning, claire et illustrée | PDF gratuit |
| Aston Zhang et al., *[Dive into Deep Learning](https://d2l.ai)* | Un cours interactif, avec le code de chaque notion | Gratuit en ligne |
| François Fleuret, *[The Little Book of Deep Learning](https://fleuret.org/francois/lbdl.html)* | Un condensé mis en page pour être lu sur téléphone, idéal en révision | PDF gratuit |
| Deisenroth, Faisal et Ong, *[Mathematics for Machine Learning](https://mml-book.github.io/)* | Les maths du chapitre 3, en profondeur | PDF gratuit |
| Sebastian Raschka, *Build a Large Language Model (From Scratch)* (Manning, 2024) | Coder un LLM pas à pas | Payant, code gratuit sur GitHub |
| Chip Huyen, *AI Engineering* (O'Reilly, 2025) | Construire des applications sur des modèles de fondation | Payant |
| Chip Huyen, *Designing Machine Learning Systems* (O'Reilly, 2022) | Concevoir et exploiter des systèmes de ML | Payant |

### Les articles fondateurs

&#91;embedded content: Les 18 lectures de la liste ci-dessous, soit 20 articles, par année et par domaine\]

Lis-les dans cet ordre, du plus accessible au plus spécialisé. Pour chacun, vise trois choses : l'idée centrale en une phrase, le schéma principal redessiné de mémoire, et une reproduction partielle en code.

1. Krizhevsky et al., [ImageNet Classification with Deep Convolutional Neural Networks](https://papers.nips.cc/paper/4824-imagenet-classification-with-deep-convolutional-neural-networks) (AlexNet, 2012)
2. He et al., [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) (ResNet, 2015)
3. Bahdanau, Cho et Bengio, [Neural Machine Translation by Jointly Learning to Align and Translate](https://arxiv.org/abs/1409.0473) (attention, 2014)
4. Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Transformer, 2017)
5. Devlin et al., [BERT](https://arxiv.org/abs/1810.04805) (2018)
6. Brown et al., [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (GPT-3, 2020)
7. Kaplan et al., [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361) (2020), puis Hoffmann et al., [Chinchilla](https://arxiv.org/abs/2203.15556) (2022)
8. Dosovitskiy et al., [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) (ViT, 2020)
9. Radford et al., [CLIP](https://arxiv.org/abs/2103.00020) (2021)
10. Ho et al., [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239) (2020), puis Rombach et al., [Latent Diffusion](https://arxiv.org/abs/2112.10752) (2021)
11. Lewis et al., [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401) (RAG, 2020)
12. Hu et al., [LoRA](https://arxiv.org/abs/2106.09685) (2021)
13. Ouyang et al., [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) (InstructGPT, 2022)
14. Yao et al., [ReAct](https://arxiv.org/abs/2210.03629) (2022)
15. Rafailov et al., [Direct Preference Optimization](https://arxiv.org/abs/2305.18290) (DPO, 2023)
16. Gu et Dao, [Mamba](https://arxiv.org/abs/2312.00752) (2023)
17. DeepSeek-AI, [DeepSeek-R1](https://arxiv.org/abs/2501.12948) (2025)
18. Sculley et al., [Hidden Technical Debt in Machine Learning Systems](https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems) (2015), à relire à chaque projet

### La boîte à outils de l'ingénieur IA en 2026

| Usage | Outils |
| --- | --- |
| Langage et calcul | Python, NumPy, pandas, Polars |
| ML classique | scikit-learn, XGBoost, LightGBM, CatBoost |
| Deep learning | PyTorch et Lightning ; JAX pour la recherche |
| Modèles pré-entraînés | Hugging Face Transformers, Diffusers, PEFT, TRL |
| Applications LLM | API des fournisseurs, MCP, LlamaIndex, LangGraph |
| Recherche vectorielle | pgvector, Qdrant, Weaviate, Elasticsearch |
| Service | vLLM, SGLang, Ollama, FastAPI |
| MLOps | MLflow, Weights & Biases, DVC, Docker, Kubernetes, Airflow, Dagster |
| Observabilité LLM | Langfuse, Arize Phoenix, OpenTelemetry |
| Calcul gratuit pour apprendre | Google Colab, notebooks Kaggle |

### Rester à jour sans se noyer

- **Une veille hebdomadaire** : les articles du jour sélectionnés sur [Hugging Face Papers](https://huggingface.co/papers), la newsletter *The Batch* de DeepLearning.AI, *Ahead of AI* de Sebastian Raschka.
- **Les classements**, à prendre avec recul : LMArena pour les préférences humaines, Artificial Analysis pour la qualité, la vitesse et le prix des modèles.
- **Les communautés** : Kaggle, les forums Hugging Face, les meetups locaux et des conférences comme PyData Paris ou dotAI.
- **La règle d'or** : lis peu mais en profondeur, et reproduis ce que tu lis.

## Chapitre 25 — Glossaire français-anglais

Les 50 termes à maîtriser, dans l'ordre alphabétique français. La documentation, les articles et les offres d'emploi utilisent surtout l'anglais : apprends les deux.

| Français | Anglais | Définition |
| --- | --- | --- |
| Agent | Agent | LLM qui agit en boucle avec des outils pour atteindre un objectif |
| Apprentissage auto-supervisé | Self-supervised learning | L'étiquette vient des données elles-mêmes : mot suivant, patch masqué |
| Apprentissage par renforcement | Reinforcement learning (RL) | Apprendre à décider par essais, erreurs et récompenses |
| Apprentissage par transfert | Transfer learning | Réutiliser un modèle pré-entraîné pour une nouvelle tâche |
| Arrêt précoce | Early stopping | Stopper l'entraînement quand la validation ne s'améliore plus |
| Attention | Attention | Chaque élément pondère les autres selon leur pertinence |
| Augmentation de données | Data augmentation | Créer des variantes d'exemples sans changer leur étiquette |
| Biais inductif | Inductive bias | Hypothèse sur la structure des données intégrée au modèle |
| Cache KV | KV cache | Clés et valeurs déjà calculées, gardées en mémoire pendant la génération |
| Couche dense | Dense layer, fully connected layer | Chaque neurone y est relié à toutes les entrées |
| Décodage spéculatif | Speculative decoding | Un petit modèle propose des tokens, le grand les vérifie |
| Dérive de concept | Concept drift | La relation entre entrées et cible change avec le temps |
| Dérive des données | Data drift | La distribution des entrées change en production |
| Descente de gradient | Gradient descent | Optimisation qui suit la pente de la perte, pas après pas |
| Distillation | Knowledge distillation | Entraîner un petit modèle à imiter un grand |
| Embedding | Embedding | Vecteur appris qui représente un mot, une image ou un objet |
| Entropie croisée | Cross-entropy | Perte de classification : moins le logarithme de la probabilité de la bonne classe |
| Époque | Epoch | Un passage complet sur les données d'entraînement |
| Fenêtre de contexte | Context window | Nombre maximal de tokens traités d'un coup par un modèle |
| Fine-tuning | Fine-tuning | Poursuivre l'entraînement d'un modèle pré-entraîné sur une tâche |
| Fonction d'activation | Activation function | Fonction non linéaire appliquée à la sortie d'un neurone |
| Fonction de perte | Loss function | Mesure de l'erreur que l'entraînement minimise |
| Fuite de données | Data leakage | Information indisponible en production glissée dans l'entraînement |
| Gradient | Gradient | Vecteur des dérivées partielles, qui pointe vers la plus forte hausse |
| Hallucination | Hallucination | Réponse fausse énoncée avec assurance par un modèle génératif |
| Hyperparamètre | Hyperparameter | Réglage fixé avant l'entraînement : pas d'apprentissage, taille de lot |
| Inférence | Inference | Utilisation d'un modèle entraîné pour prédire ou générer |
| Injection de prompt | Prompt injection | Instructions malveillantes qui détournent un LLM |
| Logit | Logit | Score brut, avant la softmax |
| LoRA | Low-Rank Adaptation | Fine-tuning par deux petites matrices ajoutées aux poids gelés |
| Mélange d'experts | Mixture of experts (MoE) | Un routeur n'active que quelques experts par token |
| Modèle de fondation | Foundation model | Grand modèle pré-entraîné, réutilisable pour de nombreuses tâches |
| Normalisation | Normalization | Recentrage et mise à l'échelle des activations : BatchNorm, LayerNorm, RMSNorm |
| Pas d'apprentissage | Learning rate | Taille des pas de la descente de gradient |
| Passage de messages | Message passing | Mise à jour d'un nœud de graphe à partir de ses voisins |
| Précision | Precision | Part des alertes qui sont de vrais positifs |
| Pré-entraînement | Pretraining | Entraînement initial sur un très grand corpus |
| Quantification | Quantization | Représenter les poids avec moins de bits |
| RAG | Retrieval-Augmented Generation | Génération appuyée sur des documents retrouvés |
| Rappel | Recall | Part des vrais positifs effectivement détectés |
| Réseau convolutif | Convolutional neural network (CNN) | Réseau à filtres locaux partagés, pour les images et les grilles |
| Réseau récurrent | Recurrent neural network (RNN) | Réseau qui lit une séquence pas à pas avec un état caché |
| Rétropropagation | Backpropagation | Calcul des gradients couche par couche, par la règle de la chaîne |
| Surapprentissage | Overfitting | Le modèle récite l'entraînement et généralise mal |
| Taille de lot | Batch size | Nombre d'exemples traités ensemble à chaque pas |
| Température | Temperature | Règle l'audace de l'échantillonnage |
| Tenseur | Tensor | Tableau de nombres à n dimensions |
| Token (jeton) | Token | Unité de texte traitée par un LLM, souvent un morceau de mot |
| Transformer | Transformer | Architecture fondée sur l'attention, base des LLM |
| Validation croisée | Cross-validation | Évaluation qui fait tourner les rôles d'entraînement et de validation |

## Annexes

### Annexe A — La checklist de l'architecte IA

Passe chaque projet au crible de cette liste avant de construire, puis avant de mettre en production. Tu peux cocher les cases directement dans ce document.

**Cadrage**

- [ ] Le problème métier, l'utilisateur et le gain attendu tiennent en une phrase.
- [ ] La métrique de succès et son seuil sont écrits et validés par le métier.
- [ ] Le coût d'un faux positif et celui d'un faux négatif sont estimés.
- [ ] Une solution sans IA (règle, requête, formulaire) a été envisagée et écartée pour de bonnes raisons.

**Données**

- [ ] Les données existent, en quantité et en qualité suffisantes, et ressemblent à la production.
- [ ] Les droits d'utilisation et la base légale RGPD sont vérifiés.
- [ ] Le découpage entraînement, validation et test exclut toute fuite, y compris temporelle.

**Modèle**

- [ ] Une baseline simple est mesurée.
- [ ] L'approche choisie est la plus légère qui atteint le seuil : prompt, RAG, LoRA, puis le reste.
- [ ] La latence, le coût par requête et la mémoire nécessaire sont chiffrés.
- [ ] Le choix est documenté dans un ADR, avec les options écartées.

**Évaluation**

- [ ] Un jeu d'évaluation représentatif, avec des cas difficiles, existe avant le développement.
- [ ] Les performances sont mesurées par segment, pas seulement en moyenne.
- [ ] Les tests d'attaque (injection de prompt, entrées aberrantes) sont passés.

**Production**

- [ ] Le déploiement est progressif : fantôme, canari ou test A/B.
- [ ] Le monitoring couvre le service, les données, les sorties et la performance réelle.
- [ ] Un plan de repli et une supervision humaine existent là où l'erreur coûte cher.
- [ ] Le réentraînement et sa validation automatique sont prévus.

**Responsabilité**

- [ ] Le niveau de risque AI Act est identifié, avec les obligations et leurs dates.
- [ ] La fiche de modèle et, si besoin, l'analyse d'impact sont rédigées.
- [ ] Les utilisateurs savent qu'ils interagissent avec une IA quand c'est le cas.

### Annexe B — Les formules essentielles

**Softmax et entropie croisée** (chapitre 3)

```latex
\operatorname{softmax}(z)_i = \frac{e^{z_i}}{\sum_j e^{z_j}} \qquad L_{\text{CE}} = -\ln p_{\text{bonne classe}}
```

**Descente de gradient** (chapitre 3)

```latex
\theta \leftarrow \theta - \eta \, \nabla_\theta L(\theta)
```

**Neurone** (chapitre 5)

```latex
a = \varphi\Big(\sum_i w_i x_i + b\Big)
```

**Convolution : paramètres et taille de sortie** (chapitre 8)

```latex
(k \times k \times C_{\text{in}} + 1) \times C_{\text{out}} \qquad \left\lfloor \frac{W - k + 2P}{S} \right\rfloor + 1
```

**Attention** (chapitre 10)

```latex
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right) V
```

**Calcul d'entraînement d'un LLM** (chapitre 11)

```latex
C \approx 6\,N\,D
```

**Cache KV par token** (chapitre 11)

```latex
2 \times n_{\text{couches}} \times n_{\text{têtes KV}} \times d_{\text{tête}} \times \text{octets par valeur}
```

**Diffusion : image bruitée au pas t** (chapitre 13)

```latex
x_t = \sqrt{\bar{\alpha}_t}\, x_0 + \sqrt{1 - \bar{\alpha}_t}\, \varepsilon
```

**Rendement actualisé** (chapitre 15)

```latex
G_t = \sum_{k=0}^{\infty} \gamma^k\, r_{t+k}
```

**LoRA** (chapitre 16)

```latex
W' = W + \frac{\alpha}{r}\, B A
```

**Mémoire des poids** (chapitre 17)

```latex
\text{octets} = N_{\text{paramètres}} \times \frac{\text{bits par poids}}{8}
```

### Annexe C — Ton premier pas cette semaine

1. Bloque tes créneaux d'apprentissage dans ton agenda : deux soirs et une demi-journée le week-end.
2. Crée ton compte GitHub et un dépôt « parcours-ia » pour y déposer chaque exercice.
3. Fais l'autodiagnostic du début de ce guide et commence la phase qui te correspond.

### Sources consultées pour les informations datées

- Commission européenne, [cadre réglementaire de l'IA](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) : niveaux de risque, pratiques interdites, calendrier après l'Omnibus.
- White & Case, [EU AI Omnibus enters into force](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act) : règlement (UE) 2026/1744, dates d'application.
- Sebastian Raschka, [A Dream of Spring for Open-Weight LLMs](https://magazine.sebastianraschka.com/p/a-dream-of-spring-for-open-weight) : architectures des LLM ouverts de 2026.
- DeepSeek-AI, [DeepSeek-V4](https://huggingface.co/papers/2606.19348) : paramètres, attention hybride, efficacité à un million de tokens.
- Qwen Team, [Qwen3 Technical Report](https://arxiv.org/abs/2505.09388) : 36 000 milliards de tokens de pré-entraînement.
- Prior Labs, [TabPFN-3 Technical Report](https://arxiv.org/abs/2605.13986) : modèles de fondation tabulaires.
- Ansari et al., [Chronos-2](https://arxiv.org/abs/2510.15821) : modèles de fondation pour les séries temporelles.
- Linux Foundation, [création de l'Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) : gouvernance de MCP.
- Anthropic, [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) et [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents).
- OWASP, [LLM01:2025 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/).
- Service-public.fr, [la facturation électronique est effective depuis le 1er septembre 2026](https://entreprendre.service-public.gouv.fr/actualites/A18953).
- Stanford, [CS336 Language Modeling from Scratch](https://cs336.stanford.edu) ; CNRS, [FIDLE](https://fidle.cnrs.fr) ; O'Reilly, [livre d'Aurélien Géron](https://www.oreilly.com/library/view/-/9798341607972).

Les photos du guide proviennent de la bibliothèque scikit-image et sont libres de droits (CC0) : le chat Chelsea, photographié par Stéfan van der Walt, et la tasse de café, photographiée par Rachel Michetti. Toutes les transformations (convolutions, patchs, bruitage, augmentations) ont été calculées pour ce guide.
