"""Generates data/curriculum.json: worlds, skills (with prerequisites), roadmap, week, projects, badges, words."""
import json, os
from projets import PROJETS

G = 'https://claude.ai/artifact/QV1szAcKpbDeHs1enJnEns'  # the illustrated guide published earlier

WORLDS = [
  dict(n=1, name='Computer Science', tag='Fondations', color='#22d3ee', etapes='Étape 1',
       desc="Comprendre l'ordinateur, les données, le terminal, les réseaux et la logique.",
       guide=[[1, "Le métier d'architecte IA"]],
       factory=['Salle des machines', "Cartographier les ordinateurs, le réseau et les capteurs de l'usine Atlas."]),
  dict(n=2, name='Python Developer', tag='Programmation', color='#3b82f6', etapes='Étapes 2 et 3',
       desc='Écrire des programmes Python propres : données, fonctions, fichiers, erreurs, objets.',
       guide=[[24, 'Ressources sélectionnées']],
       factory=['Le lecteur de capteurs', 'Un programme Python qui lit les journaux des capteurs et repère les valeurs anormales.']),
  dict(n=3, name='Software Engineering', tag='Ingénierie logicielle', color='#a855f7', etapes='Étape 4',
       desc='Git, API, HTTP, JSON, SQL, tests, Docker : construire du logiciel fiable.',
       guide=[[20, 'MLOps : de l’expérimentation à la production']],
       factory=['Le registre de production', 'Une API et une base de données qui enregistrent chaque pièce produite.']),
  dict(n=4, name='Mathematics & Data', tag='Fondations scientifiques', color='#22c55e', etapes='Étape 5',
       desc='Vecteurs, dérivées, probabilités, statistiques, NumPy, Pandas et préparation des données.',
       guide=[[3, 'Les maths utiles, sans douleur']],
       factory=['Le tableau de bord qualité', 'Analyser les défauts de production et trouver leurs causes.']),
  dict(n=5, name='Machine Learning', tag='Intelligence artificielle', color='#f59e0b', etapes='Étape 6',
       desc='Apprentissage supervisé et non supervisé, validation, métriques, surapprentissage.',
       guide=[[4, 'Le machine learning en 10 idées'], [14, 'Graphes, tabulaire, séries temporelles']],
       factory=['Le prédicteur de pannes', 'Un modèle qui prédit les pannes machine à partir des capteurs.']),
  dict(n=6, name='Deep Learning & LLM', tag='IA avancée', color='#ec4899', etapes='Étapes 7 et 8',
       desc='Réseaux de neurones, PyTorch, CNN, Transformers, tokens, embeddings, LLM et inférence.',
       guide=[[5, 'Le neurone et les réseaux'], [8, 'Les réseaux convolutifs'], [10, 'L’attention et le Transformer'], [11, 'Anatomie d’un LLM']],
       factory=['L’œil de l’usine', 'Une vision par ordinateur qui détecte les pièces défectueuses sur la ligne.']),
  dict(n=7, name='AI Engineering', tag='Construction de systèmes IA', color='#a3e635', etapes='Étape 9',
       desc='RAG, bases vectorielles, agents, function calling, MCP, évaluation et garde-fous.',
       guide=[[19, 'Prompts, RAG et agents'], [16, 'Adapter un modèle existant']],
       factory=['L’agent superviseur', 'Un agent qui lit les alertes, consulte la documentation et propose une action.']),
  dict(n=8, name='AI Architecture & MLOps', tag='Architecture', color='#f87171', etapes='Étapes 10 et 11',
       desc='Cloud, microservices, Kubernetes, CI/CD, monitoring, scalabilité, coûts, sécurité, gouvernance.',
       guide=[[17, 'Rendre un modèle rapide et économe'], [20, 'MLOps'], [21, 'IA responsable et réglementation']],
       factory=['La tour de contrôle', 'Déployer, surveiller et maîtriser les coûts de tous les modèles de l’usine.']),
  dict(n=9, name='Architect’s Lab', tag='Objectif final', color='#facc15', etapes='Étape 12',
       desc='Études de cas, conception de systèmes complets, robotique industrielle et soutenance.',
       guide=[[18, 'La méthode de l’architecte'], [22, 'Cinq études de cas'], [23, '12 projets pour ton portfolio']],
       factory=['L’usine autonome', 'Relier vision, décision, robot et supervision dans une architecture complète.']),
]

# id, world, title, one-line description, prerequisites
SKILLS = [
  # Monde 1
  ('cs-ordi', 1, 'Comment fonctionne un ordinateur', 'Processeur, mémoire vive et stockage : qui fait quoi.', []),
  ('cs-binaire', 1, 'Binaire et encodage', 'Comment des 0 et des 1 représentent nombres, textes et images.', ['cs-ordi']),
  ('cs-os', 1, 'Système d’exploitation et fichiers', 'Le rôle de l’OS, les dossiers, les chemins et les extensions.', ['cs-ordi']),
  ('cs-terminal', 1, 'Le terminal', 'Naviguer, créer et lancer des programmes avec des commandes.', ['cs-os']),
  ('cs-logique', 1, 'Logique booléenne', 'Vrai, faux, ET, OU, NON : la base de toute décision d’un programme.', ['cs-binaire']),
  ('cs-algo', 1, 'Penser en algorithmes', 'Décomposer un problème en étapes précises et vérifiables.', ['cs-logique']),
  ('cs-reseau', 1, 'Réseaux et Internet', 'Adresses IP, DNS, ports et modèle client-serveur.', ['cs-ordi']),
  ('cs-web', 1, 'Le web et HTTP', 'Ce qui se passe entre un clic et l’affichage d’une page.', ['cs-reseau']),
  # Monde 2
  ('py-variables', 2, 'Variables et types', 'Ranger des valeurs : entiers, décimaux, textes et booléens.', []),
  ('py-operations', 2, 'Opérations et affichage', 'Calculer, assembler du texte et afficher avec print et les f-strings.', ['py-variables']),
  ('py-conditions', 2, 'Conditions', 'Faire des choix avec if, elif et else.', ['py-operations']),
  ('py-boucles', 2, 'Boucles', 'Répéter avec for, while et range.', ['py-conditions']),
  ('py-fonctions', 2, 'Fonctions', 'Nommer et réutiliser un traitement avec def, paramètres et return.', ['py-boucles']),
  ('py-listes', 2, 'Listes et tuples', 'Manipuler des séquences : index, tranches, ajout, tri.', ['py-boucles']),
  ('py-dicts', 2, 'Dictionnaires et ensembles', 'Associer des clés à des valeurs, éliminer les doublons.', ['py-listes']),
  ('py-fichiers', 2, 'Fichiers, CSV et JSON', 'Lire et écrire des données sur le disque.', ['py-dicts', 'py-fonctions']),
  ('py-erreurs', 2, 'Exceptions et débogage', 'Lire une erreur, la corriger, la gérer avec try et except.', ['py-fonctions']),
  ('py-modules', 2, 'Modules et paquets', 'Organiser son code et installer des bibliothèques avec pip.', ['py-fonctions']),
  ('py-poo', 2, 'Programmation orientée objet', 'Classes, objets, attributs et méthodes.', ['py-dicts', 'py-fonctions']),
  # Monde 3
  ('se-git', 3, 'Git', 'Versionner son code : commit, branche, fusion.', []),
  ('se-github', 3, 'GitHub et collaboration', 'Dépôts distants, pull requests, revues de code.', ['se-git']),
  ('se-http-api', 3, 'API, HTTP et JSON', 'Endpoints, méthodes, codes de statut et échanges JSON.', []),
  ('se-fastapi', 3, 'Créer une API avec FastAPI', 'Exposer ses fonctions Python sur le réseau.', ['se-http-api']),
  ('se-sql', 3, 'SQL', 'Interroger une base : SELECT, WHERE, JOIN, GROUP BY.', []),
  ('se-bdd', 3, 'Concevoir une base de données', 'Tables, clés, relations et PostgreSQL.', ['se-sql']),
  ('se-tests', 3, 'Tests automatisés', 'Vérifier son code avec pytest à chaque changement.', ['se-git']),
  ('se-archi', 3, 'Architecture logicielle', 'Couches, responsabilités, interfaces et principes de conception.', ['se-fastapi', 'se-bdd']),
  ('se-docker', 3, 'Docker', 'Emballer une application et ses dépendances dans un conteneur.', ['se-fastapi']),
  ('se-deploiement', 3, 'Déploiement et documentation', 'Mettre en ligne, documenter un projet, écrire un README.', ['se-docker', 'se-tests']),
  # Monde 4
  ('ma-vecteurs', 4, 'Vecteurs et matrices', 'Représenter des données et les transformer.', []),
  ('ma-derivees', 4, 'Dérivées et gradient', 'Savoir dans quel sens ajuster un paramètre.', ['ma-vecteurs']),
  ('ma-probas', 4, 'Probabilités', 'Événements, lois, probabilités conditionnelles.', []),
  ('ma-stats', 4, 'Statistiques descriptives', 'Moyenne, médiane, écart-type, corrélation.', ['ma-probas']),
  ('ma-numpy', 4, 'NumPy', 'Calculer vite sur des tableaux de nombres.', ['ma-vecteurs']),
  ('ma-pandas', 4, 'Pandas', 'Charger, filtrer, grouper et joindre des tableaux de données.', ['ma-numpy']),
  ('ma-visu', 4, 'Visualiser les données', 'Choisir et tracer le bon graphique.', ['ma-pandas', 'ma-stats']),
  ('ma-preparation', 4, 'Préparer les données', 'Valeurs manquantes, aberrantes, encodage, normalisation.', ['ma-pandas']),
  # Monde 5
  ('ml-intro', 5, 'Qu’est-ce que le machine learning', 'Apprendre une règle à partir d’exemples : supervisé ou non.', []),
  ('ml-regression', 5, 'Régression', 'Prédire une quantité : régression linéaire et ses limites.', ['ml-intro']),
  ('ml-classification', 5, 'Classification', 'Prédire une catégorie : régression logistique, seuil.', ['ml-regression']),
  ('ml-validation', 5, 'Validation', 'Train, validation, test, validation croisée, fuite de données.', ['ml-classification']),
  ('ml-metriques', 5, 'Métriques', 'Précision, rappel, F1, AUC, erreur quadratique.', ['ml-validation']),
  ('ml-surapprentissage', 5, 'Surapprentissage', 'Biais, variance, régularisation et courbes d’apprentissage.', ['ml-validation']),
  ('ml-arbres', 5, 'Arbres et boosting', 'Arbres de décision, forêts aléatoires, gradient boosting.', ['ml-classification']),
  ('ml-clustering', 5, 'Clustering', 'Regrouper sans étiquettes : k-means, détection d’anomalies.', ['ml-intro']),
  ('ml-pipeline', 5, 'Pipeline scikit-learn', 'Enchaîner préparation, modèle et évaluation sans fuite.', ['ml-metriques', 'ml-arbres']),
  # Monde 6
  ('dl-neurone', 6, 'Neurone et perceptron multicouche', 'Poids, biais, activation, couches.', []),
  ('dl-entrainement', 6, 'Entraîner un réseau', 'Perte, rétropropagation, optimiseur, pas d’apprentissage.', ['dl-neurone']),
  ('dl-pytorch', 6, 'PyTorch', 'Tenseurs, modules, boucle d’entraînement.', ['dl-entrainement']),
  ('dl-cnn', 6, 'Réseaux convolutifs', 'Voir avec des filtres : CNN et transfert d’apprentissage.', ['dl-pytorch']),
  ('dl-sequences', 6, 'Séquences et RNN', 'Traiter du texte ou des signaux dans l’ordre.', ['dl-pytorch']),
  ('dl-attention', 6, 'Attention et Transformer', 'Chaque mot regarde les autres : le cœur des LLM.', ['dl-sequences']),
  ('dl-tokens', 6, 'Tokens et embeddings', 'Découper le texte et le transformer en vecteurs de sens.', ['dl-attention']),
  ('dl-llm', 6, 'Comment naît un LLM', 'Pré-entraînement, affinage, alignement, raisonnement.', ['dl-tokens']),
  ('dl-inference', 6, 'Inférence et quantification', 'Servir un modèle vite et moins cher.', ['dl-llm']),
  ('dl-finetuning', 6, 'Affinage et LoRA', 'Adapter un modèle à son domaine à moindre coût.', ['dl-llm']),
  # Monde 7
  ('ae-prompts', 7, 'Ingénierie de prompts', 'Consignes, exemples, formats de sortie, prompts versionnés.', []),
  ('ae-api-llm', 7, 'Appeler un LLM par API', 'Messages, paramètres, streaming, function calling.', ['ae-prompts']),
  ('ae-vecteurs', 7, 'Embeddings et bases vectorielles', 'Rechercher par le sens plutôt que par les mots.', ['ae-api-llm']),
  ('ae-rag', 7, 'RAG', 'Répondre à partir de tes documents, avec sources.', ['ae-vecteurs']),
  ('ae-agents', 7, 'Agents', 'Un LLM qui raisonne, utilise des outils et boucle jusqu’au but.', ['ae-api-llm']),
  ('ae-mcp', 7, 'MCP et outils', 'Brancher un agent sur des outils de façon standard.', ['ae-agents']),
  ('ae-orchestration', 7, 'Orchestration', 'Workflows, routage, parallélisation, validation humaine.', ['ae-agents']),
  ('ae-evaluation', 7, 'Évaluer un système LLM', 'Jeux d’évaluation, LLM juge, traces, régressions.', ['ae-rag']),
  ('ae-gardefous', 7, 'Garde-fous et sécurité', 'Injection de prompt, fuites, droits minimaux.', ['ae-agents', 'ae-rag']),
  # Monde 8
  ('ar-cloud', 8, 'Le cloud', 'Calcul, stockage, réseau, régions, services managés.', []),
  ('ar-microservices', 8, 'Microservices et événements', 'Découper un système, files de messages, API internes.', ['ar-cloud']),
  ('ar-kubernetes', 8, 'Kubernetes', 'Orchestrer des conteneurs, mise à l’échelle, GPU.', ['ar-microservices']),
  ('ar-cicd', 8, 'CI/CD et entraînement continu', 'Automatiser tests, déploiements et réentraînements.', ['ar-cloud']),
  ('ar-monitoring', 8, 'Monitoring et dérive', 'Surveiller latence, erreurs, données et performance réelle.', ['ar-cicd']),
  ('ar-scalabilite', 8, 'Scalabilité et performance', 'Tenir la charge : cache, files, mise à l’échelle.', ['ar-kubernetes']),
  ('ar-couts', 8, 'Maîtriser les coûts', 'Estimer, mesurer et réduire le coût d’un système IA.', ['ar-scalabilite']),
  ('ar-securite', 8, 'Sécurité des systèmes IA', 'Menaces, secrets, accès, attaques spécifiques aux modèles.', ['ar-microservices']),
  ('ar-gouvernance', 8, 'Gouvernance et AI Act', 'Risques, documentation, conformité, IA responsable.', ['ar-securite']),
  ('ar-fiabilite', 8, 'Fiabilité', 'SLO, redondance, plans de repli, gestion d’incidents.', ['ar-monitoring']),
  # Monde 9
  ('lab-besoin', 9, 'Analyser un besoin', 'Questions de cadrage, exigences, métriques de succès.', []),
  ('lab-methode', 9, 'La méthode de l’architecte', 'Du besoin au système, étape par étape.', ['lab-besoin']),
  ('lab-adr', 9, 'Décider et documenter', 'Dossiers de décision (ADR), compromis, options écartées.', ['lab-methode']),
  ('lab-cas-rag', 9, 'Étude de cas : assistant documentaire', 'Concevoir un RAG d’entreprise de bout en bout.', ['lab-adr']),
  ('lab-cas-vision', 9, 'Étude de cas : contrôle qualité', 'Vision embarquée, seuils et revue humaine.', ['lab-adr']),
  ('lab-cas-fraude', 9, 'Étude de cas : temps réel', 'Décider en moins de 100 ms à grande échelle.', ['lab-adr']),
  ('lab-robotique', 9, 'Robotique industrielle', 'Boucle percevoir, décider, agir, vérifier avec un robot.', ['lab-cas-vision']),
  ('lab-projet', 9, 'Projet final : l’usine autonome', 'Concevoir le système complet de l’usine Atlas.', ['lab-robotique', 'lab-cas-rag']),
  ('lab-soutenance', 9, 'Soutenance', 'Présenter et défendre ses choix devant un jury.', ['lab-projet']),
]

# Feuille de route en 12 étapes (et non en mois : on avance à la maîtrise, pas au calendrier).
ETAPES = [
  (1, 'Informatique et logique', 'Comprendre l’ordinateur, le terminal et les bases de la programmation.', 1),
  (2, 'Python I', 'Variables, conditions, boucles et fonctions.', 2),
  (3, 'Python II', 'Structures de données, objets, fichiers et modules.', 2),
  (4, 'Développement logiciel', 'Git, API, HTTP, JSON, SQL et tests.', 3),
  (5, 'Mathématiques et data', 'Statistiques, probabilités et manipulation de données.', 4),
  (6, 'Machine learning', 'Algorithmes, entraînement et évaluation.', 5),
  (7, 'Deep learning', 'Réseaux de neurones et PyTorch.', 6),
  (8, 'LLM et Transformers', 'Modèles de langage, tokens, embeddings et inférence.', 6),
  (9, 'AI engineering', 'RAG, agents, outils et orchestration.', 7),
  (10, 'Cloud et MLOps', 'Déploiement, Docker, monitoring et automatisation.', 8),
  (11, 'Architecture IA', 'Sécurité, scalabilité, coûts et conception système.', 8),
  (12, 'Architect’s Lab', 'Projet complet, documentation, arbitrages et soutenance.', 9),
]

WEEK = ['Nouvelles notions', 'Suite du chapitre', 'Exercices et pratique', 'Approfondissement',
        'Révision et défis', 'Boss ou projet de l’étape', 'Repos ou révision facultative']

BADGES = [
  ('first', 'Premier pas', 'Terminer sa première session.'),
  ('streak7', 'Une semaine pleine', 'Atteindre une série de 7 jours.'),
  ('streak30', 'Discipline d’acier', 'Atteindre une série de 30 jours.'),
  ('review50', 'Mémoire d’éléphant', 'Réussir 50 révisions.'),
  ('code1', 'Hello, world', 'Exécuter son premier programme Python.'),
  ('debug10', 'Chasseur de bugs', 'Réussir 10 exercices de code ou de débogage.'),
  ('teach5', 'Pédagogue', 'Réussir 5 explications au professeur IA.'),
  ('challenge5', 'Sans filet', 'Relever 5 défis.'),
  ('master10', 'Dix sur dix', 'Maîtriser 10 compétences.'),
  ('boss1', 'Premier boss', 'Vaincre un premier Boss Battle.'),
  ('project1', 'Bâtisseur', 'Livrer un premier projet d’étape.'),
  ('hours50', 'Cinquante heures', 'Cumuler 50 heures d’entraînement.'),
  ('lab3', 'Laborantin', 'Réussir 3 stations des laboratoires 3D.'),
] + [(f'world{n}', f'Monde {n} conquis', f'Vaincre le Boss du Monde {n}.') for n in range(1, 10)]

WORDS = [
  ('Endpoint', 'Point d’accès d’une API', 'Une adresse précise d’une API, comme /pieces, à laquelle on envoie une requête.'),
  ('Payload', 'Charge utile', 'Les données transportées par une requête ou une réponse, souvent en JSON.'),
  ('Deployment', 'Déploiement', 'Mettre une application en service pour ses utilisateurs.'),
  ('Latency', 'Latence', 'Le temps entre une demande et sa réponse, en millisecondes.'),
  ('Throughput', 'Débit', 'Le nombre de requêtes traitées par seconde.'),
  ('Overfitting', 'Surapprentissage', 'Un modèle qui apprend le bruit de ses exemples et généralise mal.'),
  ('Feature', 'Variable explicative', 'Une information d’entrée donnée à un modèle, comme la température.'),
  ('Label', 'Étiquette', 'La bonne réponse associée à un exemple d’entraînement.'),
  ('Embedding', 'Plongement vectoriel', 'Un vecteur de nombres qui représente le sens d’un texte ou d’une image.'),
  ('Token', 'Jeton', 'Le morceau de texte que lit un modèle de langage, souvent un bout de mot.'),
  ('Prompt', 'Consigne', 'Le texte d’instructions envoyé à un modèle de langage.'),
  ('Fine-tuning', 'Affinage', 'Poursuivre l’entraînement d’un modèle sur des données spécialisées.'),
  ('Inference', 'Inférence', 'Utiliser un modèle entraîné pour produire une prédiction.'),
  ('Pipeline', 'Chaîne de traitement', 'Une suite d’étapes automatiques, de la donnée brute au résultat.'),
  ('Dataset', 'Jeu de données', 'L’ensemble des exemples utilisés pour entraîner ou évaluer.'),
  ('Benchmark', 'Banc d’essai', 'Un test standard qui permet de comparer des systèmes.'),
  ('Rollback', 'Retour arrière', 'Revenir à la version précédente après un problème.'),
  ('Scalability', 'Scalabilité', 'La capacité d’un système à tenir une charge croissante.'),
  ('Bug', 'Bogue', 'Une erreur dans un programme qui produit un comportement inattendu.'),
  ('Repository', 'Dépôt', 'Le dossier versionné d’un projet, géré par Git.'),
  ('Commit', 'Validation', 'Un instantané enregistré des modifications du code.'),
  ('Branch', 'Branche', 'Une ligne de développement parallèle dans Git.'),
  ('Merge', 'Fusion', 'Réunir les changements de deux branches.'),
  ('Container', 'Conteneur', 'Une application emballée avec tout ce dont elle a besoin pour tourner.'),
  ('Query', 'Requête', 'Une question posée à une base de données, souvent en SQL.'),
  ('Retrieval', 'Recherche documentaire', 'Retrouver les passages utiles avant de répondre.'),
  ('Guardrail', 'Garde-fou', 'Une règle qui empêche un système IA de faire ou dire n’importe quoi.'),
  ('Drift', 'Dérive', 'Quand les données réelles s’éloignent de celles de l’entraînement.'),
  ('Trade-off', 'Compromis', 'Gagner sur un critère en acceptant de perdre sur un autre.'),
  ('Stakeholder', 'Partie prenante', 'Une personne concernée par un projet et ses décisions.'),
  ('Requirement', 'Exigence', 'Ce que le système doit faire ou respecter.'),
  ('Edge case', 'Cas limite', 'Une situation rare aux frontières de ce qui est prévu.'),
  ('Root cause', 'Cause racine', 'L’origine profonde d’un problème, au-delà de ses symptômes.'),
  ('Loop', 'Boucle', 'Une instruction qui répète un bloc de code.'),
  ('Function', 'Fonction', 'Un bloc de code nommé et réutilisable.'),
  ('Variable', 'Variable', 'Un nom qui désigne une valeur en mémoire.'),
  ('Framework', 'Cadriciel', 'Un ensemble d’outils qui impose une structure au code.'),
  ('Library', 'Bibliothèque', 'Du code réutilisable que l’on importe dans son programme.'),
  ('Runtime', 'Environnement d’exécution', 'Ce qui fait tourner un programme : interpréteur, mémoire, système.'),
  ('Throttling', 'Limitation de débit', 'Ralentir volontairement les requêtes pour protéger un service.'),
]

# Un seul chemin : dans chaque monde, les compétences se suivent dans l'ordre de SKILLS, et chacune a pour
# prérequis la précédente (pre). Les dépendances de fond (deps) restent indiquées, et l'on vérifie que l'ordre
# les respecte : une notion n'est jamais utilisée avant d'avoir été enseignée.
skills = []
for i, w, t, d, p in SKILLS:
    before = [s['id'] for s in skills if s['w'] == w]
    missing = [x for x in p if x not in before]
    assert not missing, f'{i} : prérequis placés après lui dans le chemin : {missing}'
    skills.append(dict(id=i, w=w, t=t, d=d, pre=before[-1:], deps=p))
worlds = []
for W in WORLDS:
    pj = PROJETS[W['n']]
    worlds.append(dict(n=W['n'], name=W['name'], tag=W['tag'], color=W['color'], etapes=W['etapes'], desc=W['desc'],
                       guide=[dict(ch=c, t=t, url=f'{G}#ch-{c}') for c, t in W['guide']],
                       factory=dict(name=W['factory'][0], desc=W['factory'][1]),
                       project=dict(title=pj['title'], desc=pj['desc'], why=pj['why'],
                                    steps=[dict(t=st, d=sd) for st, sd in pj['steps']], ex=pj.get('ex'),
                                    deliverables=pj['deliverables'], alt=pj.get('alt')),
                       skills=[s['id'] for s in skills if s['w'] == W['n']]))
out = dict(version=1, guide=G, worlds=worlds, skills=skills,
           etapes=[dict(n=n, t=t, d=d, w=w) for n, t, d, w in ETAPES],
           week=WEEK, badges=[dict(id=i, t=t, d=d) for i, t, d in BADGES],
           words=[dict(en=e, fr=f, d=d) for e, f, d in WORDS])
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'data')
os.makedirs(DATA, exist_ok=True)
json.dump(out, open(os.path.join(DATA, 'curriculum.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('worlds', len(worlds), 'skills', len(skills), 'per world', [len(w['skills']) for w in worlds])
