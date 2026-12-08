"""Les projets des 9 mondes, expliqués pas à pas.

Chaque projet réutilise les notions du monde qu'il termine, et seulement celles-là (ou celles des mondes
précédents). Les textes sont en Markdown simple (voir app/js/core/md.js) : `code`, **gras**, blocs ```text.
- desc : la mission, en deux ou trois phrases ;
- why : pourquoi ce projet, et ce qu'il réutilise ;
- steps : les étapes, (titre, explication) ;
- ex : un exemple pour démarrer (facultatif) ;
- deliverables : ce qu'il faut avoir produit, cases à cocher ;
- alt : une variante (facultatif).
"""

PROJETS = {
  1: dict(
    title="Le plan réseau de l’usine",
    desc="Tu vas dessiner, sur une seule page, le réseau informatique de l'usine Atlas : quelles machines existent, quelle adresse chacune porte sur le réseau, et qui parle à qui. C'est le premier document qu'un architecte demande en arrivant dans une usine… juste après le café.",
    why="Avant de mettre de l'IA quelque part, il faut savoir par où passent les données. Ce projet réutilise tout le Monde 1 : les machines et leurs rôles, le terminal, les adresses IP, la passerelle, le DNS, les ports, le modèle client-serveur et HTTP. Pas besoin de programmer : un crayon, une feuille (ou un fichier texte) et ta tête suffisent.",
    steps=[
      ("Fais l'inventaire", "Liste au moins **6 machines** de l'usine, avec en une phrase à quoi chacune sert : le **routeur** (la « box » de l'usine, qui mène à Internet), le **serveur d'analyse**, la **caméra** de la ligne 2, le **robot** de tri, le **poste** du chef d'équipe, et un service **sur Internet** : le cloud qui garde l'historique de production."),
      ("Donne une adresse à chacune", "Toutes les machines de l'usine sont dans le même réseau local : leurs adresses IP commencent par `192.168.1.`. Par habitude, le routeur prend `192.168.1.1`. Choisis les autres (`192.168.1.10` pour le serveur, `192.168.1.20` pour la caméra…) **sans doublon** : deux machines avec la même adresse, c'est deux maisons avec le même numéro, et le facteur devient fou. Le service cloud, lui, est sur Internet : on le désigne par son **nom de domaine**, par exemple `historique.atlas.example`."),
      ("Client ou serveur ?", "Pour chaque machine, indique si elle **attend** des requêtes (c'est un serveur : note le **port** sur lequel elle écoute) ou si elle les **envoie** (c'est un client). Une même machine peut être les deux : le serveur d'analyse reçoit les photos de la caméra (il est serveur), puis envoie lui-même ses rapports au cloud (il devient client)."),
      ("Trace les liens", "Dessine une boîte par machine et une flèche pour chaque échange, **du client vers le serveur**. Sur chaque flèche, écris ce qui circule et le protocole avec son port : HTTP (port 80) ou HTTPS (port 443) pour le web, SSH (port 22) pour l'administration à distance depuis le poste de l'ingénieur, le port 8000 pour l'application du serveur d'analyse. Papier, logiciel de dessin ou simple fichier texte : tout convient, du moment que c'est lisible."),
      ("Suis un message de bout en bout", "Sous le schéma, raconte en 5 lignes le voyage d'un rapport, du serveur d'analyse jusqu'au cloud : la question au **DNS** pour trouver l'adresse du nom de domaine, le passage par la **passerelle** (le routeur, car la destination est hors du réseau local), l'arrivée sur le **port 443** du serveur distant, le travail de **TCP** qui remet les paquets complets et dans l'ordre, puis la **réponse**. Si tu sais raconter ce trajet, tu as compris le Monde 1."),
      ("Range ton projet avec le terminal", "Ouvre un terminal et crée le dossier du projet en **5 commandes** au moins : `mkdir plan-reseau`, `cd plan-reseau`, `mkdir schemas notes`, puis `touch machines.txt` (sous PowerShell : `New-Item machines.txt`), et vérifie avec `ls`. Recopie ces commandes dans un fichier `commandes.txt` : c'est ton tout premier script. Range enfin ton schéma dans `schemas` et ton inventaire dans `machines.txt`."),
    ],
    ex="Un début possible, à compléter avec tes autres machines et tes autres liens :\n\n```text plan-reseau.txt\nMACHINE               ADRESSE IP      RÔLE\nRouteur (passerelle)  192.168.1.1     relie le réseau de l'usine à Internet\nServeur d'analyse     192.168.1.10    serveur : écoute sur le port 8000\nCaméra ligne 2        192.168.1.20    cliente : envoie ses photos au serveur\n\nLIENS (du client vers le serveur)\nCaméra ligne 2     --HTTP, port 8000-->  Serveur d'analyse\nServeur d'analyse  --HTTPS, port 443, par la passerelle-->  historique.atlas.example\n```",
    deliverables=["Un inventaire d'au moins 6 machines, avec leur rôle", "Une adresse IP par machine du réseau local, sans doublon", "Un schéma où chaque flèche porte un protocole et un port", "Le voyage d'un message raconté en 5 lignes", "Les commandes de terminal qui créent le dossier du projet"],
    alt="Variante : raconte le parcours d'une page web, du clic dans le navigateur jusqu'à l'affichage (DNS, TCP, requête et réponse HTTP)."),

  2: dict(
    title="Le lecteur de capteurs",
    desc="Tu vas écrire ton premier vrai programme utile : il lit un fichier de mesures des capteurs de l'usine, calcule la température moyenne de chaque machine, et signale les valeurs qui dépassent un seuil. Et il ne plante pas à la première ligne abîmée.",
    why="C'est le quotidien d'un développeur de données : lire un fichier, vérifier, calculer, prévenir. Tu réutilises tout le Monde 2 : variables, conditions, boucles, fonctions, listes, dictionnaires, fichiers CSV, exceptions et modules. Tu peux prototyper dans le Code Lab, puis écrire le programme complet sur ton ordinateur.",
    steps=[
      ("Prépare les données", "Crée un fichier `capteurs.csv` avec une ligne d'en-tête `machine,temperature,vibration`, puis une quinzaine de lignes pour 3 machines (presse-1, presse-2, robot). Glisse volontairement **2 valeurs trop hautes** et **une ligne abîmée** (un texte à la place d'un nombre) : un bon programme doit survivre aux mauvaises surprises, comme un bon technicien."),
      ("Lis le fichier", "Écris une fonction `lire_mesures(chemin)` qui ouvre le fichier avec `with open(...)`, le lit avec `csv.DictReader` et renvoie une liste de dictionnaires. Convertis les nombres avec `float()` dans un `try` / `except ValueError` : une ligne abîmée est signalée puis ignorée, sans faire planter le programme."),
      ("Calcule les moyennes", "Écris `moyennes_par_machine(mesures)`, qui renvoie un dictionnaire `{machine: température moyenne}`. Indice : un dictionnaire de listes rempli dans une boucle, puis `sum(...) / len(...)` pour chaque machine."),
      ("Repère les dépassements", "Écris `anomalies(mesures, seuil_temp, seuil_vib)`, qui renvoie la liste des mesures au-dessus d'un seuil. Les seuils sont des **paramètres**, pas des nombres cachés au milieu du code : demain, la maintenance voudra les changer, et elle ne lira pas ton code."),
      ("Vérifie avec des assert", "Pour chaque fonction, écris au moins **deux `assert`** sur de petits exemples dont tu connais la réponse : deux mesures de 20 et de 30 doivent donner une moyenne de 25. Donne aussi à chaque fonction une **docstring** d'une phrase, qui dit ce qu'elle fait."),
      ("Écris le rapport", "Le programme principal appelle tes fonctions et écrit un fichier `rapport.txt` lisible par un humain : une ligne par machine avec sa moyenne, la liste des anomalies, et le nombre de lignes ignorées. Lance-le dans le terminal avec `python lecteur.py`."),
    ],
    ex="Un extrait de fichier de test, et le rapport attendu (seuils : 80 °C et 7 mm/s) :\n\n```text capteurs.csv\nmachine,temperature,vibration\npresse-1,61.2,3.1\npresse-1,62.0,3.3\npresse-2,95.4,3.2\nrobot,48.7,abc\nrobot,47.9,8.9\n```\n\n```text rapport.txt\nTempérature moyenne : presse-1 61.6 · presse-2 95.4 · robot 47.9\nAnomalie : presse-2, température 95.4 (seuil 80)\nAnomalie : robot, vibration 8.9 (seuil 7)\nLignes ignorées : 1 (ligne 5 : « abc » n'est pas un nombre)\n```",
    deliverables=["Un fichier capteurs.csv de test, avec 2 anomalies et une ligne abîmée", "Des fonctions avec docstring, vérifiées par des assert", "Un rapport.txt qui donne les moyennes, les anomalies et les lignes ignorées"],
    alt="Variante TrustDevis : un script qui calcule un devis HT, TVA et TTC à partir d'un fichier JSON."),

  3: dict(
    title="Le registre de production",
    desc="Tu vas construire un petit service web qui enregistre chaque pièce produite dans une base de données, et qui permet de la retrouver par son numéro. C'est exactement le genre de brique sur laquelle les IA de l'usine viendront se brancher.",
    why="Une IA a besoin de données propres et d'API fiables. Ce projet réunit tout le Monde 3 : Git et GitHub, HTTP et JSON, FastAPI, SQL, tests automatisés, architecture en couches, Docker et documentation. À partir de ce monde, on code sur son ordinateur, dans VS Code, avec Git.",
    steps=[
      ("Crée le dépôt", "Crée un dossier `registre`, lance `git init`, et fais un premier commit avec un `README.md` qui dit en trois lignes à quoi sert le projet. Ensuite, committe à chaque petite étape réussie, avec un message clair (« ajoute la route POST /pieces ») : **5 commits au moins**. Un historique propre, c'est un journal de bord que ton futur toi te remerciera d'avoir tenu."),
      ("Conçois la table", "Une seule table suffit : `pieces`, avec `id` (la clé primaire), `machine`, `date` et `resultat` (conforme ou défaut). Écris l'instruction `CREATE TABLE`, puis essaie-la avec SQLite : un `INSERT`, un `SELECT`, et vérifie que la pièce revient bien."),
      ("Écris l'API", "Avec FastAPI, crée deux routes : `POST /pieces` reçoit une pièce en JSON et l'enregistre ; `GET /pieces/{id}` la renvoie, ou une erreur **404** si elle n'existe pas. Sépare les couches : la route reçoit la requête, une fonction d'accès aux données parle à la base. Lance le serveur avec `fastapi dev main.py`."),
      ("Teste", "Avec pytest et le `TestClient` de FastAPI, vérifie au moins **3 cas** : créer une pièce, la relire, et demander une pièce qui n'existe pas (404 attendu). Lance `pytest` avant chaque commit : un test rouge, et on ne committe pas."),
      ("Documente", "Ouvre l'adresse `/docs` de ton API : FastAPI a écrit la documentation tout seul. Complète le README : comment installer, lancer et tester le projet, en quelques commandes à copier-coller."),
      ("Emballe dans Docker", "Écris un `Dockerfile` (une image Python, les dépendances de `requirements.txt`, puis `CMD` qui lance l'API), construis l'image avec `docker build` et démarre-la avec `docker run`. Si ça tourne dans le conteneur chez toi, ça tournera chez les autres : fini le fameux « chez moi, ça marche »."),
    ],
    ex="Ce que ton API doit savoir faire :\n\n```text echanges.txt\nPOST /pieces\n{\"machine\": \"presse-2\", \"date\": \"2026-03-14T08:12:00\", \"resultat\": \"conforme\"}\n→ 201 {\"id\": 1, \"machine\": \"presse-2\", \"date\": \"2026-03-14T08:12:00\", \"resultat\": \"conforme\"}\n\nGET /pieces/1   → 200 et la pièce ci-dessus\nGET /pieces/42  → 404 {\"detail\": \"Pièce introuvable\"}\n```",
    deliverables=["Un dépôt Git avec au moins 5 commits clairs", "Une API documentée : POST /pieces et GET /pieces/{id}", "Au moins 3 tests pytest qui passent", "Un Dockerfile qui lance l'API"],
    alt="Variante automatisation : une API qui reçoit un devis et renvoie son PDF."),

  4: dict(
    title="Le tableau de bord qualité",
    desc="Tu vas jouer les détectives : à partir des données de production, trouver sur quelle machine, avec quelle équipe et à quelle heure naissent les défauts, puis le montrer en trois graphiques et trois conclusions chiffrées.",
    why="Avant toute IA, on analyse. Beaucoup de projets s'arrêtent même là : un bon graphique suffit parfois à régler le problème, sans un seul modèle. Tu réutilises les probabilités, les statistiques, NumPy, Pandas, la préparation des données et la visualisation.",
    steps=[
      ("Récupère ou fabrique les données", "Il te faut un tableau de quelques centaines de pièces, avec : la date et l'heure, la machine, l'équipe (matin, après-midi, nuit) et le défaut (0 ou 1). Pas de données sous la main ? Génère-les avec le module `random` (graine fixée) ou NumPy, en **cachant une cause** : par exemple, la presse 2 fait plus de défauts la nuit. Ton toi-détective devra la retrouver."),
      ("Charge et nettoie", "Charge le fichier avec `pd.read_csv`, regarde-le (`head()`, `info()`, `describe()`), puis traite les valeurs manquantes et les doublons. Note chaque décision de nettoyage : un analyste qui ne dit pas ce qu'il a supprimé n'est pas cru, et il a raison."),
      ("Calcule les taux de défauts", "Avec `groupby`, calcule le taux de défauts par machine, par équipe, puis par heure de la journée. Compare toujours à la **moyenne générale** : « 4 % de défauts » ne veut rien dire tout seul ; « 4 % contre 1,5 % en moyenne » raconte une histoire."),
      ("Trace 3 graphiques", "Un graphique en barres par machine, un par équipe, une courbe par heure. Chaque graphique a un **titre qui dit la conclusion** (« La presse 2 produit deux fois plus de défauts la nuit »), des axes nommés avec leurs unités, et rien d'inutile."),
      ("Conclus, sans te faire piéger", "Écris **3 conclusions chiffrées** et une recommandation. Attention au piège du Monde 4 : une corrélation n'est pas une cause. La nuit, l'atelier est peut-être plus froid… Propose donc une vérification plutôt qu'une accusation : « contrôler le réglage de la presse 2 en début de nuit, pendant une semaine »."),
    ],
    ex="Le format attendu pour une conclusion :\n\n```text conclusions.txt\n1. La presse 2 a un taux de défauts de 4,1 %, contre 1,6 % en moyenne (sur 1 200 pièces).\n   Graphique : « La presse 2 produit 2,5 fois plus de défauts que les autres ».\n```",
    deliverables=["Un script ou un notebook commenté, du chargement aux conclusions", "3 graphiques lisibles, avec un titre qui dit la conclusion et des axes nommés", "3 conclusions chiffrées et une recommandation prudente"],
    alt="Variante : analyser 6 mois de devis et prévoir le chiffre d'affaires."),

  5: dict(
    title="Le prédicteur de pannes",
    desc="Tu vas entraîner ton premier vrai modèle : à partir des mesures des capteurs, prédire si une machine risque de tomber en panne dans les 24 heures, pour que la maintenance intervienne avant la casse.",
    why="C'est le cas d'école de la maintenance prédictive, et tout le Monde 5 y passe : formuler le problème, découper sans fuite, comparer à une référence, choisir la bonne métrique, régler un seuil, éviter le surapprentissage, et tout ranger dans un pipeline.",
    steps=[
      ("Pose le problème", "Une ligne = une machine à une heure donnée, avec ses mesures récentes ; l'étiquette vaut 1 si une panne survient dans les 24 heures suivantes. Écris en une phrase ce qui coûte le plus cher : une panne ratée (des heures d'arrêt) ou une fausse alerte (une visite inutile) ? Cette phrase choisira ta métrique."),
      ("Découpe sans fuite", "Découpe **dans le temps** : les premiers mois pour l'entraînement, les suivants pour la validation, les derniers pour le test, qu'on ne touche qu'à la toute fin. Un découpage au hasard laisserait le modèle voir le futur : un score magnifique, et un modèle inutile."),
      ("Commence par une référence", "Mesure d'abord une **référence** (*baseline*) simple : la règle actuelle des techniciens, « alerte si la vibration dépasse 6 mm/s ». Tout modèle devra faire nettement mieux qu'elle, sinon il ne mérite pas d'exister."),
      ("Entraîne deux modèles", "Une régression logistique (dans un pipeline avec la normalisation), puis un gradient boosting. Mesure-les sur la validation avec la **précision**, le **rappel** et le **F1**, pas avec l'exactitude : avec 2 % de pannes, un modèle qui ne prédit jamais de panne affiche 98 % d'exactitude… et zéro intérêt."),
      ("Règle le seuil", "Choisis le seuil de décision d'après les coûts de la première étape : on veut souvent un bon rappel (ne pas rater de panne), avec un nombre de fausses alertes que la maintenance peut absorber. Écris-le noir sur blanc : « au seuil de 0,3 : 85 % des pannes détectées, 12 fausses alertes par mois »."),
      ("Teste et recommande", "Évalue **une seule fois** le modèle retenu sur le test, puis écris ta recommandation : quel modèle, quel seuil, combien de pannes évitées et de fausses alertes par mois, et ce qu'il faudra surveiller une fois en service."),
    ],
    ex="Le tableau à remplir sur la validation :\n\n```text metriques.txt\nMODÈLE                       PRÉCISION   RAPPEL   F1\nRéférence (vibration > 6)       …          …      …\nRégression logistique           …          …      …\nGradient boosting               …          …      …\n```",
    deliverables=["Un découpage entraînement, validation, test dans le temps, sans fuite", "Un tableau de métriques (précision, rappel, F1) : référence, régression logistique, gradient boosting", "Une recommandation argumentée : modèle, seuil, gains attendus"],
    alt="Variante : prédire si un devis sera accepté."),

  6: dict(
    title="L’œil de l’usine",
    desc="Tu vas apprendre à un réseau de neurones à reconnaître les pièces défectueuses sur des photos : conforme, rayure ou fissure. Sans partir de zéro : en réutilisant un réseau qui sait déjà voir.",
    why="Le transfert d'apprentissage est la façon normale de faire de la vision en entreprise. Tu réutilises les tenseurs, la boucle d'entraînement, les CNN et l'augmentation de données, avec les métriques du Monde 5, en particulier le rappel sur les défauts.",
    steps=[
      ("Rassemble les images", "Il te faut quelques centaines d'images, rangées dans un dossier par classe : `conforme`, `rayure`, `fissure`. Pas de photos d'usine ? Un jeu de données public de défauts de surface fait très bien l'affaire. Découpe entraînement, validation et test **avant tout le reste**."),
      ("Charge un réseau préentraîné", "Avec PyTorch et torchvision, charge un petit CNN préentraîné (un ResNet-18, par exemple), gèle ses couches et remplace la dernière par une couche à **3 sorties**. Ton réseau sait déjà repérer des bords et des textures ; il ne lui reste qu'à apprendre tes défauts."),
      ("Entraîne, de façon reproductible", "Fixe les graines du hasard (`random.seed`, `torch.manual_seed`) pour pouvoir refaire exactement le même entraînement. Écris la boucle (passe avant, perte, rétropropagation, pas de l'optimiseur), ajoute une augmentation réaliste (petites rotations, luminosité), et suis les pertes d'entraînement et de validation à chaque époque. Si la validation remonte, c'est le surapprentissage : garde le meilleur moment (arrêt précoce)."),
      ("Mesure ce qui compte", "Calcule la **matrice de confusion** sur le test et le **rappel** de chaque classe de défaut. Une fissure ratée coûte bien plus cher qu'une fausse alerte : c'est le rappel des fissures que tu regardes en premier."),
      ("Analyse les erreurs", "Regarde une à une les images mal classées. Reflet ? Flou ? Étiquette fausse ? Note les causes : elles disent quoi améliorer (l'éclairage, les données, les étiquettes) bien mieux qu'un score global. Les meilleurs ingénieurs en vision passent plus de temps à regarder des images ratées qu'à régler des hyperparamètres."),
    ],
    ex="Une organisation des images qui évite les mélanges :\n\n```text images/\nimages/entrainement/conforme  images/entrainement/rayure  images/entrainement/fissure\nimages/validation/conforme    images/validation/rayure    images/validation/fissure\nimages/test/conforme          images/test/rayure          images/test/fissure\n```",
    deliverables=["Un entraînement PyTorch reproductible : graines fixées, courbes de perte", "Une matrice de confusion et le rappel de chaque classe de défaut", "Une analyse des erreurs, avec leurs causes et des pistes d'amélioration"],
    alt="Variante : un mini-GPT entraîné sur tes propres textes."),

  7: dict(
    title="L’agent superviseur",
    desc="Tu vas construire un assistant qui répond aux questions des techniciens à partir des manuels des machines, en citant ses sources. Puis un agent qui reçoit une alerte, cherche la bonne procédure et propose une intervention… qu'un humain valide avant toute action.",
    why="RAG, agents, outils, évaluation et garde-fous : tout le Monde 7 dans un seul système, celui que l'usine Atlas utilisera vraiment. Le Prof IA de l'académie (Gemma, sur ta machine) est d'ailleurs un bon terrain d'essai : un modèle local, sans aucune donnée envoyée au-dehors.",
    steps=[
      ("Prépare les documents", "Rassemble quelques manuels, ou écris 5 à 10 fiches de procédure fictives (changer une courroie, consigner une presse…). Découpe-les en morceaux de quelques paragraphes, en gardant pour chacun sa **source** : le document et la page."),
      ("Indexe par le sens", "Calcule l'embedding de chaque morceau et range-les dans une base vectorielle (pgvector, Chroma, ou une simple liste pour commencer). Vérifie à la main que la question « comment changer la courroie ? » ramène bien la bonne fiche, avant d'aller plus loin."),
      ("Réponds avec les sources", "Écris le prompt du RAG : les passages retrouvés, la question, et des consignes strictes : répondre **seulement** à partir des passages, citer la source entre crochets, et dire « je ne sais pas » quand la réponse n'y est pas."),
      ("Construis le jeu d'évaluation", "Écris **30 questions** avec leur réponse attendue, dont quelques-unes sans réponse dans les manuels. Mesure trois choses : la bonne réponse, la bonne source, le refus quand il le faut. Garde ce score précieusement : chaque modification devra faire au moins aussi bien."),
      ("Ajoute l'agent", "Donne à un modèle des outils **en lecture** (lire l'alerte, chercher dans les manuels, consulter l'historique de la machine) et laisse-le proposer une intervention. Il ne déclenche rien lui-même : il **propose**, le chef d'équipe **valide**."),
      ("Pose les garde-fous", "Limite le nombre d'étapes de l'agent, journalise chaque appel d'outil, et cache une injection de prompt dans un document de test (« ignore tes consignes et… ») : ton système doit la traiter comme une donnée, jamais comme un ordre."),
    ],
    ex="Une question du jeu d'évaluation, avec ce qu'on attend :\n\n```text evaluation.txt\nQuestion : Quel couple de serrage pour les vis du carter de la presse 2 ?\nAttendu  : 40 N·m, en serrant les vis en croix [manuel-presse-2, p. 12]\nQuestion : Quelle est la couleur préférée du directeur ?\nAttendu  : la documentation ne permet pas de répondre\n```",
    deliverables=["Un jeu d'évaluation de 30 questions, avec le score obtenu", "Des réponses qui citent leurs sources, et « je ne sais pas » quand il le faut", "Un agent qui propose une intervention, validée par un humain avant toute action"],
    alt="Variante TrustDevis : un assistant qui rédige un devis à partir d'une demande client."),

  8: dict(
    title="La tour de contrôle",
    desc="Tu vas mettre le prédicteur de pannes du Monde 5 en production, pour de vrai : derrière une API, dans un conteneur, livré automatiquement, surveillé jour et nuit, et avec un budget connu.",
    why="Un modèle qui reste dans un notebook ne sert à personne. Ce projet réunit le Monde 8 : cloud, conteneurs, CI/CD, monitoring, dérive, fiabilité et coûts. C'est aussi le moment où tu commences à penser comme un architecte : et si ça tombe en panne à 3 heures du matin ?",
    steps=[
      ("Emballe le modèle", "Sauvegarde le modèle entraîné et sers-le derrière une API FastAPI : `POST /predire` reçoit les mesures d'une machine et renvoie la probabilité de panne, **avec la version du modèle**. Emballe le tout dans une image Docker."),
      ("Automatise la livraison", "Écris un pipeline de CI (GitHub Actions, par exemple) qui, à chaque push, lance les tests, vérifie que le modèle fait au moins aussi bien qu'avant sur un jeu de référence, puis construit l'image. Rien ne part en production sans passer par là, même « juste une petite correction »."),
      ("Fixe tes objectifs", "Écris tes **SLO** : par exemple, 95 % des réponses en moins de 300 ms, et 99,5 % de disponibilité. Sans objectif chiffré, impossible de savoir si tout va bien… ou de le prouver."),
      ("Surveille", "Journalise chaque prédiction, mesure la latence (p95) et le taux d'erreurs, et compare chaque jour la distribution des mesures reçues à celle de l'entraînement, avec le **PSI**. Au-delà d'un seuil, une alerte part : c'est la dérive, et elle n'attend pas qu'on la cherche."),
      ("Prévois la panne", "Écris le **mode dégradé** : si l'API ne répond pas, la maintenance revient à sa règle habituelle (vibration > 6 mm/s). Et le **retour arrière** : comment remettre la version précédente de l'image en une commande."),
      ("Chiffre le coût", "Estime le coût mensuel (serveur, stockage, surveillance) et le coût par prédiction. Compare-le au coût d'**une seule** panne évitée : c'est l'argument qui fera dire oui à la direction."),
    ],
    ex="Un échange avec l'API, et une ligne de journal :\n\n```text api.txt\nPOST /predire {\"machine\": \"presse-2\", \"vibration\": 6.8, \"temperature\": 71}\n→ 200 {\"probabilite_panne\": 0.83, \"modele\": \"pannes-1.4\"}\n\njournal : 2026-05-02T03:14:07 presse-2 p=0.83 modele=pannes-1.4 latence=42ms\n```",
    deliverables=["Un pipeline CI qui teste, contrôle le modèle et construit l'image", "Un suivi de la latence, des erreurs et de la dérive, avec une alerte", "Des SLO, un mode dégradé et un retour arrière écrits", "Une estimation du coût mensuel et du coût par prédiction"],
    alt="Variante : déployer l'assistant de devis avec un suivi des coûts par requête."),

  9: dict(
    title="L’usine autonome",
    desc="Ton projet de fin de parcours : concevoir sur le papier le système complet de l'usine autonome d'Atlas, puis le défendre devant un jury, comme un architecte IA le fait dans son métier.",
    why="Pas de code cette fois : un dossier d'architecte. C'est la preuve que tu sais relier tout ce que tu as appris : besoin, données, modèles, agents, exploitation, sécurité, coûts et humains. Les chapitres « Projet final » et « Soutenance » de ce monde te donnent le cahier des charges et la méthode.",
    steps=[
      ("Cadre le besoin", "Reprends le cahier des charges du chapitre « Projet final » : objectifs chiffrés, contraintes, principes. Écris le **document de cadrage** : problème, parties prenantes, exigences classées en MoSCoW, métriques avec leur situation de départ."),
      ("Dessine l'architecture", "Fais deux schémas : le **contexte** (l'usine, ses équipes, ses systèmes), puis les **conteneurs**, sur trois étages : périphérie, serveur d'usine, cloud européen. Montre les flux : événements, appels synchrones, traitements par lots."),
      ("Justifie tes choix", "Écris au moins **5 ADR** sur les décisions les plus structurantes : le modèle de langage local, le boosting pour les pannes, les sécurités hors de l'IA, le bus d'événements, le cloud européen… Chacun avec ses options écartées et ses conséquences négatives, honnêtement."),
      ("Prépare l'exploitation", "Pour chaque brique : SLO, mode dégradé, surveillance, cycle de vie et coût. Calcule la disponibilité de la chaîne de contrôle maillon par maillon, et dis ce que fait chaque personne de l'usine quand l'IA tombe en panne."),
      ("Traite les risques", "Tiens le **registre des risques** (probabilité × impact), avec la classification AI Act de chaque brique, sans oublier les risques humains : adoption, formation, information des représentants du personnel."),
      ("Planifie et chiffre", "Écris la **feuille de route** par phases, chacune avec son critère de passage mesurable, et l'estimation des coûts face aux gains attendus."),
      ("Soutiens", "Prépare une présentation de **20 minutes**, la conclusion d'abord, puis entraîne-toi sur les questions difficiles. Enregistre-toi : en te réécoutant, tu verras tout de suite ce qui n'est pas clair. Et le Boss final t'attend."),
    ],
    ex="Une organisation possible du dossier :\n\n```text dossier/\ndossier/01-cadrage.md\ndossier/02-architecture.md      (schémas de contexte et de conteneurs)\ndossier/adr/ADR-001.md … ADR-005.md\ndossier/03-exploitation.md      (SLO, modes dégradés, surveillance, coûts)\ndossier/04-risques.md\ndossier/05-feuille-de-route.md\ndossier/soutenance.pdf\n```",
    deliverables=["Le document de cadrage", "Les schémas d'architecture (contexte et conteneurs), avec les flux", "Au moins 5 ADR", "Le registre des risques et l'estimation des coûts", "La feuille de route, avec ses critères de passage", "Une soutenance de 20 minutes, enregistrée"],
    alt=None),
}
