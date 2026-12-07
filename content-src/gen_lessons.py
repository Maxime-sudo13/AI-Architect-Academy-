"""Authored lessons: World 1 (complete) and the first five skills of World 2.
Keys: s simple, t technique, p pro, a analogie, k termes [fr, en], x exercices, c défi, e explique à l'IA, r cartes de révision.
Exercise kinds: qcm, vf, trou, assoc, ordre, code, debug."""
import json, os

def qcm(q, o, a, e=''): return dict(k='qcm', q=q, o=o, a=a, e=e)
def vf(q, a, e=''): return dict(k='vf', q=q, a=a, e=e)
def trou(q, a, e=''): return dict(k='trou', q=q, a=a, e=e)
def assoc(q, o, e=''): return dict(k='assoc', q=q, o=o, e=e)
def ordre(q, o, e=''): return dict(k='ordre', q=q, o=o, e=e)
def code(q, start, tests, sol, h, kind='code'): return dict(k=kind, q=q, start=start, tests=tests, sol=sol, h=h)

L = {}

L['cs-ordi'] = dict(
  s="Un ordinateur fait trois choses : il calcule, il se souvient et il range. Le processeur calcule, la mémoire vive garde ce qui sert maintenant, le stockage conserve tout, même éteint.",
  t="Le processeur (CPU) exécute des milliards d'instructions simples par seconde. Il lit données et instructions dans la mémoire vive (RAM), rapide mais volatile. Le stockage (SSD, disque) est plus lent mais persistant. La carte graphique (GPU) fait des milliers de calculs simples en parallèle : c'est elle qui entraîne les réseaux de neurones.",
  p="Un architecte IA dimensionne les machines : un modèle de 8 milliards de paramètres en 16 bits occupe 16 Go de mémoire GPU. Choisir la bonne machine, c'est éviter de payer dix fois trop cher, ou de manquer de mémoire en production.",
  a="Une cuisine : le chef est le processeur, le plan de travail est la mémoire vive, le garde-manger est le stockage. Un grand plan de travail évite les allers-retours au garde-manger.",
  k=[['processeur', 'CPU'], ['mémoire vive', 'RAM'], ['stockage', 'storage'], ['carte graphique', 'GPU']],
  x=[qcm("Quel composant garde tes fichiers quand l'ordinateur est éteint ?", ['La mémoire vive (RAM)', 'Le stockage (SSD)', 'Le processeur (CPU)', 'Le cache du processeur'], 1, "La RAM se vide à l'extinction ; le SSD conserve les données."),
     vf('La mémoire vive est plus rapide que le SSD.', True, 'La RAM répond en nanosecondes, un SSD en microsecondes : environ mille fois plus lent.'),
     assoc('Associe chaque composant à son rôle', [['CPU', 'exécute les instructions'], ['RAM', 'garde les données en cours'], ['SSD', 'conserve les fichiers'], ['GPU', 'calcule en parallèle']]),
     ordre("Remets dans l'ordre ce qui se passe quand tu ouvres un programme", ['Le programme est lu sur le stockage', 'Il est copié en mémoire vive', 'Le processeur exécute ses instructions', "Le résultat s'affiche à l'écran"]),
     qcm('Pourquoi entraîne-t-on les réseaux de neurones sur GPU ?', ["Il a plus de stockage", 'Il fait énormément de calculs simples en parallèle', 'Il remplace la mémoire vive', "Il consomme moins d'électricité"], 1, "L'entraînement multiplie des matrices : des millions d'opérations identiques, idéales pour le parallélisme du GPU.")],
  c=dict(q="Ton ordinateur ralentit fortement dès que tu ouvres 40 onglets et un logiciel de montage. Explique ce qui se passe probablement et propose deux solutions.", type='texte',
         pts=['La mémoire vive est saturée', "Le système déplace des données vers le stockage, bien plus lent (swap)", 'Une solution : fermer des programmes ou ajouter de la RAM', 'Une solution : surveiller la mémoire dans le gestionnaire des tâches'],
         m="La RAM est pleine : le système écrit une partie de la mémoire sur le disque (swap), mille fois plus lent. Solutions : fermer des onglets, ajouter de la RAM, surveiller la consommation dans le gestionnaire des tâches."),
  e=dict(q="Explique à un ami pourquoi un ordinateur a besoin à la fois de mémoire vive et de stockage.", pts=["La RAM est rapide mais se vide à l'extinction", 'Le stockage conserve les données mais il est plus lent', 'Le processeur travaille sur ce qui est en RAM']),
  r=[['À quoi sert la mémoire vive ?', "À garder, rapidement accessibles, les données et programmes en cours d'utilisation. Elle se vide à l'extinction."],
     ['Que fait le processeur ?', 'Il exécute les instructions des programmes, des milliards par seconde.'],
     ['Pourquoi le GPU est-il clé en IA ?', 'Il fait des milliers de calculs simples en parallèle, idéal pour les multiplications de matrices.']])

L['cs-binaire'] = dict(
  s="L'ordinateur ne connaît que deux états : courant ou pas de courant, 1 ou 0. Avec assez de 0 et de 1, on représente n'importe quoi : des nombres, des lettres, des couleurs.",
  t="Un bit vaut 0 ou 1 ; un octet regroupe 8 bits, soit 256 valeurs (de 0 à 255). En binaire, chaque position vaut une puissance de 2 : 1011 = 8 + 0 + 2 + 1 = 11. Le texte est encodé en UTF-8 : « A » vaut 65. Une image est une grille de pixels, chacun codé par trois octets : rouge, vert, bleu.",
  p="En IA, tout finit en nombres : une image de 224 × 224 pixels devient 150 528 valeurs, un texte devient une suite de tokens numérotés. Comprendre l'encodage évite des bugs classiques, comme des accents illisibles dans un jeu de données.",
  a="Une rangée d'interrupteurs : chacun est allumé ou éteint. Avec 8 interrupteurs, tu peux former 256 combinaisons différentes.",
  k=[['bit', 'bit'], ['octet', 'byte'], ['encodage', 'encoding'], ['pixel', 'pixel']],
  x=[qcm('Combien de valeurs différentes peut prendre un octet ?', ['8', '16', '255', '256'], 3, '8 bits donnent 2⁸ = 256 combinaisons, de 0 à 255.'),
     trou('Le nombre binaire 101 vaut ___ en décimal.', ['5'], '1×4 + 0×2 + 1×1 = 5.'),
     vf("Une image en couleur utilise en général trois valeurs par pixel : rouge, vert et bleu.", True),
     qcm("Un fichier affiche « Ã© » à la place de « é ». Que se passe-t-il ?", ['Le disque est abîmé', 'Le fichier est lu avec un mauvais encodage', 'Le texte est trop long', 'La police est absente'], 1, 'Un texte UTF-8 lu comme du Latin-1 produit ces caractères parasites.'),
     trou("Le nombre décimal 6 s'écrit ___ en binaire.", ['110'], '6 = 4 + 2, donc 110.')],
  c=dict(q="Une photo fait 1 000 × 1 000 pixels en couleur, avec 3 octets par pixel. Combien d'octets faut-il pour la stocker sans compression ? Pourquoi le fichier JPEG est-il beaucoup plus petit ?", type='texte',
         pts=['1 000 × 1 000 × 3 = 3 000 000 octets, environ 3 Mo', 'Le JPEG compresse en supprimant des détails peu visibles', 'Cette compression est avec perte'],
         m="3 millions d'octets, environ 3 Mo. Le JPEG compresse avec perte : il élimine des détails que l'œil remarque peu, d'où un fichier souvent dix fois plus petit."),
  e=dict(q="Explique comment un ordinateur peut stocker une lettre alors qu'il ne connaît que des 0 et des 1.", pts=['Chaque caractère a un numéro dans une table, comme UTF-8', 'Ce numéro est écrit en binaire', 'Un octet regroupe 8 bits']),
  r=[['Combien de bits dans un octet ?', '8 bits, soit 256 valeurs possibles.'], ['Que vaut 1011 en décimal ?', '8 + 0 + 2 + 1 = 11.'], ['Comment une image est-elle stockée ?', 'Comme une grille de pixels, chacun codé par des nombres, souvent rouge, vert et bleu.']])

L['cs-os'] = dict(
  s="Le système d'exploitation est le chef d'orchestre de l'ordinateur. Il partage le processeur et la mémoire entre les programmes, et range tes fichiers dans des dossiers.",
  t="L'OS (Windows, macOS, Linux) gère les processus, la mémoire, les périphériques et le système de fichiers. Un fichier est repéré par son chemin : absolu depuis la racine (/home/max/projet/data.csv) ou relatif au dossier courant (data/data.csv). L'extension (.py, .csv) indique le format attendu, pas le contenu réel.",
  p="Les serveurs d'IA tournent presque tous sous Linux. Un chemin mal écrit est l'une des premières causes de « fichier introuvable » en production, surtout quand le code passe de ton ordinateur à un conteneur.",
  a="Un grand immeuble de bureaux : l'OS est le gardien qui attribue les salles (mémoire), le planning des réunions (processeur) et le plan des étages (dossiers).",
  k=[["système d'exploitation", 'operating system'], ['processus', 'process'], ['chemin', 'path'], ['répertoire', 'directory']],
  x=[qcm('Lequel est un chemin absolu ?', ['data/ventes.csv', '../images/chat.png', '/home/max/projet/main.py', 'main.py'], 2, 'Un chemin absolu part de la racine, ici « / ».'),
     vf("Renommer photo.jpg en photo.txt transforme l'image en texte.", False, "L'extension est une étiquette ; le contenu reste une image."),
     assoc('Associe chaque élément à sa définition', [['Processus', 'programme en cours'], ['Dossier', 'conteneur de fichiers'], ['Extension', 'indice de format'], ['Racine', "départ de l'arborescence"]]),
     qcm("Ton script cherche « data/mesures.csv » et plante, alors que le fichier existe. Cause la plus probable ?", ['Le fichier est trop gros', 'Le script est lancé depuis un autre dossier courant', 'Python ne lit pas les CSV', 'Le disque est plein'], 1, 'Un chemin relatif dépend du dossier depuis lequel on lance le programme.')],
  c=dict(q="Propose l'arborescence d'un projet d'IA qui contient du code, des données brutes, des données nettoyées, des modèles entraînés et de la documentation. Justifie deux choix.", type='texte',
         pts=['Un dossier par type de contenu (src, data/raw, data/processed, models, docs)', 'Les données brutes ne sont jamais modifiées', 'Des noms sans espaces ni accents'],
         m="projet/ avec src/, data/raw/, data/processed/, models/, docs/ et un README.md. On sépare le brut du nettoyé pour pouvoir tout recalculer, et on évite espaces et accents dans les noms pour les scripts."),
  e=dict(q='Explique la différence entre un chemin absolu et un chemin relatif, avec un exemple.', pts=["L'absolu part de la racine", 'Le relatif dépend du dossier courant', 'Un exemple de chacun']),
  r=[["Rôle du système d'exploitation ?", 'Partager processeur et mémoire entre les programmes, gérer les périphériques et les fichiers.'], ['Chemin absolu ?', 'Un chemin qui part de la racine, par exemple /home/max/projet.'], ["L'extension change-t-elle le contenu d'un fichier ?", 'Non, elle indique seulement le format attendu.']])

L['cs-terminal'] = dict(
  s="Le terminal, c'est parler à l'ordinateur par écrit. Au lieu de cliquer, tu tapes des commandes courtes : c'est plus rapide, et indispensable sur un serveur sans écran.",
  t="Un shell (bash, zsh, PowerShell) interprète tes commandes. Les essentielles : pwd affiche le dossier courant, ls liste son contenu, cd change de dossier, mkdir crée un dossier, cp copie, mv déplace ou renomme, rm supprime sans corbeille. « python script.py » lance un programme.",
  p="Tu piloteras des serveurs, des conteneurs et des GPU à distance, en SSH, uniquement par le terminal. Automatiser une tâche dans un script shell fait gagner des heures et évite les erreurs manuelles.",
  a="Un talkie-walkie avec l'ordinateur : tu donnes un ordre précis, il exécute et te répond.",
  k=[['invite de commande', 'prompt'], ['interpréteur de commandes', 'shell'], ['répertoire courant', 'working directory'], ['argument', 'argument']],
  x=[trou('Pour afficher le dossier dans lequel tu te trouves, tu tapes ___.', ['pwd']),
     assoc('Associe chaque commande à son effet', [['ls', 'lister le contenu'], ['cd', 'changer de dossier'], ['mkdir', 'créer un dossier'], ['mv', 'déplacer ou renommer']]),
     ordre("Remets dans l'ordre les commandes pour créer un projet et y lancer un script", ['mkdir projet', 'cd projet', 'touch main.py', 'python main.py']),
     vf('La commande rm envoie le fichier dans la corbeille.', False, 'rm supprime définitivement : prudence.'),
     qcm('Que fait « cd .. » ?', ['Supprime le dossier courant', 'Remonte au dossier parent', 'Affiche les fichiers cachés', 'Revient au dossier personnel'], 1)],
  c=dict(q='Écris les commandes qui créent le dossier usine-atlas avec deux sous-dossiers, data et src, puis un fichier src/main.py, et vérifie le résultat.', type='texte',
         pts=['mkdir usine-atlas puis cd usine-atlas', 'mkdir data src', 'touch src/main.py', 'ls -R pour vérifier'],
         m='mkdir usine-atlas\ncd usine-atlas\nmkdir data src\ntouch src/main.py\nls -R'),
  e=dict(q='Explique pourquoi un ingénieur IA doit savoir utiliser le terminal.', pts=["Les serveurs n'ont souvent pas d'interface graphique", 'On automatise des tâches avec des scripts', 'On lance entraînements et déploiements en ligne de commande']),
  r=[['Commande pour lister un dossier ?', 'ls (dir dans l’ancienne invite Windows).'], ['Que fait mkdir ?', 'Elle crée un dossier.'], ['Pourquoi rm est-il dangereux ?', 'Il supprime définitivement, sans corbeille.']])

L['cs-logique'] = dict(
  s="Un programme décide en posant des questions dont la réponse est vrai ou faux. On combine ces réponses avec ET, OU et NON.",
  t="Un booléen vaut True ou False. A ET B est vrai seulement si les deux le sont. A OU B est vrai si au moins un l'est. NON inverse la valeur. Loi de De Morgan : NON (A ET B) = (NON A) OU (NON B). En Python : and, or, not.",
  p="Les règles métier d'un système IA sont de la logique booléenne : « arrêter le robot SI une présence est détectée OU si la température dépasse 80 °C ». Un ET au lieu d'un OU peut créer un risque de sécurité.",
  a="Une porte à deux serrures : avec ET, il faut les deux clés ; avec OU, une seule suffit.",
  k=[['booléen', 'boolean'], ['ET', 'AND'], ['OU', 'OR'], ['NON', 'NOT']],
  x=[qcm('Si A est vrai et B est faux, que vaut « A ET B » ?', ['Vrai', 'Faux'], 1),
     qcm('Si A est vrai et B est faux, que vaut « A OU B » ?', ['Vrai', 'Faux'], 0),
     vf('NON (A ET B) est équivalent à (NON A) OU (NON B).', True, "C'est une loi de De Morgan."),
     qcm("Le robot doit s'arrêter si une personne est détectée ou si la température dépasse 80 °C. Quelle règle est correcte ?", ['presence and temperature > 80', 'presence or temperature > 80', 'not presence or temperature > 80', 'presence and not temperature > 80'], 1),
     trou("En Python, l'opérateur qui inverse un booléen s'écrit ___.", ['not'])],
  c=dict(q="Une porte d'usine s'ouvre si le badge est valide ET (l'heure est entre 6 h et 22 h OU la personne est agent de sécurité). Écris la règle, puis donne un cas où la porte reste fermée malgré un badge valide.", type='texte',
         pts=['badge_valide and (6 <= heure < 22 or securite)', 'Un cas : badge valide, 23 h, pas agent de sécurité, donc fermé', 'Les parenthèses changent le sens'],
         m="badge_valide and (6 <= heure < 22 or est_securite). À 23 h, un employé non agent de sécurité avec un badge valide reste dehors."),
  e=dict(q='Explique la différence entre ET et OU avec un exemple de la vie courante.', pts=['ET exige que toutes les conditions soient vraies', "OU se contente d'une seule", 'Un exemple concret']),
  r=[['A OU B est vrai quand… ?', "Quand au moins l'une des deux est vraie."], ['Que donne NON vrai ?', 'Faux.'], ['De Morgan pour NON (A OU B) ?', '(NON A) ET (NON B).']])

L['cs-algo'] = dict(
  s="Un algorithme est une recette : une suite d'étapes précises qui mène toujours au résultat. Avant de coder, on découpe le problème en petites étapes simples.",
  t="Un algorithme a des entrées, des étapes non ambiguës et une sortie. On l'écrit d'abord en pseudo-code. Trois briques suffisent : la séquence, la condition et la répétition. On compare les algorithmes par leur coût : chercher dans une liste triée par dichotomie prend environ log₂(n) étapes, contre n pour une recherche une par une.",
  p="Concevoir un système IA, c'est d'abord décomposer : capter l'image, détecter, décider, agir, vérifier. Un pipeline de production est un algorithme dont chaque étape se teste séparément.",
  a="La notice de montage d'un meuble : si une étape est floue, le résultat est bancal.",
  k=[['algorithme', 'algorithm'], ['pseudo-code', 'pseudocode'], ['recherche dichotomique', 'binary search'], ['complexité', 'complexity']],
  x=[ordre("Remets dans l'ordre l'algorithme « trouver le plus grand nombre d'une liste »", ['Prendre le premier nombre comme maximum provisoire', 'Parcourir les nombres suivants un par un', 'Si un nombre est plus grand, il devient le maximum', 'À la fin, renvoyer le maximum']),
     qcm("Dans une liste triée de 1 000 000 de noms, combien d'étapes faut-il environ à une recherche dichotomique ?", ['20', '1 000', '500 000', '1 000 000'], 0, 'Chaque étape divise la liste par deux : 2²⁰ ≈ 1 million.'),
     vf('Un algorithme peut contenir une étape « faire au mieux ».', False, 'Chaque étape doit être précise et exécutable sans interprétation.'),
     qcm("Quelles sont les trois briques de base d'un algorithme ?", ['Séquence, condition, répétition', 'Variable, fichier, réseau', 'Entrée, sortie, écran', 'Processeur, mémoire, stockage'], 0)],
  c=dict(q="Écris en pseudo-code un contrôle qualité : pour chaque pièce, mesurer sa longueur ; si elle sort de l'intervalle 99,5 à 100,5 mm, la rejeter ; compter les rejets ; si plus de 5 % des pièces sont rejetées, alerter le responsable.", type='texte',
         pts=['Une boucle sur les pièces', 'Une condition sur la tolérance', 'Un compteur de rejets', 'Un pourcentage et une alerte au-delà de 5 %'],
         m='rejets ← 0\nPOUR chaque pièce :\n  L ← mesurer(pièce)\n  SI L < 99,5 OU L > 100,5 : rejeter(pièce) ; rejets ← rejets + 1\nSI rejets / nombre_de_pièces > 0,05 : alerter()'),
  e=dict(q="Explique ce qu'est un algorithme et pourquoi on l'écrit avant de coder.", pts=["Une suite d'étapes précises vers un résultat", 'Le pseudo-code clarifie la logique', "On repère les erreurs avant d'écrire du code"]),
  r=[["Les trois briques d'un algorithme ?", 'Séquence, condition, répétition.'], ['Pourquoi la recherche dichotomique est-elle rapide ?', "Elle divise l'espace de recherche par deux à chaque étape."], ["Qu'est-ce que le pseudo-code ?", "Une description de l'algorithme en langage simple, avant le vrai code."]])

L['cs-reseau'] = dict(
  s="Un réseau relie des machines pour qu'elles échangent des messages. Internet est un immense réseau de réseaux : chaque machine a une adresse, comme une maison.",
  t="Chaque machine a une adresse IP (par exemple 192.168.1.20). Le DNS traduit un nom (exemple.com) en adresse IP. Un port désigne un service sur la machine : 443 pour HTTPS, 22 pour SSH, 5432 pour PostgreSQL. Dans le modèle client-serveur, le client envoie une requête et le serveur répond. TCP garantit que les données arrivent complètes et dans l'ordre.",
  p="Dans une usine, caméras, robot, serveurs et cloud communiquent en réseau. L'architecte choisit ce qui reste sur place (faible latence, données sensibles) et ce qui part dans le cloud, et n'ouvre que les ports nécessaires.",
  a="La poste : l'adresse IP est l'adresse de l'immeuble, le port le numéro de l'appartement, le DNS l'annuaire.",
  k=[['adresse IP', 'IP address'], ['serveur de noms', 'DNS'], ['port', 'port'], ['client-serveur', 'client-server']],
  x=[qcm('À quoi sert le DNS ?', ['À chiffrer les données', 'À traduire un nom de domaine en adresse IP', 'À accélérer le Wi-Fi', 'À stocker les pages web'], 1),
     assoc('Associe chaque port à son service habituel', [['443', 'HTTPS'], ['22', 'SSH'], ['5432', 'PostgreSQL'], ['80', 'HTTP']]),
     vf("Dans le modèle client-serveur, c'est le serveur qui envoie la première requête.", False, 'Le client demande, le serveur répond.'),
     qcm('Pourquoi traiter les images de la caméra sur place plutôt que dans le cloud ?', ["Pour réduire la latence et ne pas dépendre d'Internet", 'Le cloud ne sait pas traiter des images', 'Le Wi-Fi est interdit en usine', 'Pour économiser des adresses IP'], 0)],
  c=dict(q="Le robot de l'usine doit recevoir un ordre d'arrêt en moins de 50 ms. Le serveur de décision est-il mieux placé dans l'usine ou dans un cloud à 800 km ? Donne deux raisons.", type='texte',
         pts=['La latence vers un cloud lointain peut dépasser 50 ms', "Une coupure d'Internet ne doit pas empêcher l'arrêt d'urgence", "Le cloud reste utile pour l'historique et l'analyse"],
         m="Dans l'usine : un aller-retour vers un cloud lointain prend souvent 20 à 50 ms rien qu'en réseau, sans compter le traitement, et une coupure d'Internet bloquerait l'arrêt d'urgence. Le cloud sert à l'historique et à l'analyse."),
  e=dict(q='Explique ce qui se passe quand tu tapes une adresse web, du nom jusqu’au serveur.', pts=['Le DNS traduit le nom en adresse IP', 'Le navigateur (client) contacte le serveur sur un port', 'Le serveur renvoie une réponse']),
  r=[["Rôle d'une adresse IP ?", 'Identifier une machine sur le réseau.'], ['Port de HTTPS ?', '443.'], ['Que garantit TCP ?', "Que les données arrivent complètes et dans l'ordre."]])

L['cs-web'] = dict(
  s="Quand tu ouvres une page, ton navigateur envoie une demande à un serveur, qui renvoie la page. Ce dialogue suit des règles communes : le protocole HTTP.",
  t="Une requête HTTP a une méthode (GET pour lire, POST pour envoyer, PUT pour remplacer, DELETE pour supprimer), une URL, des en-têtes et parfois un corps. La réponse porte un code de statut : 200 OK, 201 créé, 404 introuvable, 429 trop de requêtes, 500 erreur du serveur. HTTPS chiffre l'échange. Les API web échangent surtout du JSON.",
  p="Tout modèle d'IA en production est exposé par une API HTTP : un agent envoie un POST avec une question et reçoit du JSON. Lire un 429 ou un 500 dans les journaux, c'est diagnostiquer une panne en quelques secondes.",
  a="Un restaurant : tu passes commande (requête), la cuisine prépare, le serveur t'apporte le plat (réponse), ou t'annonce qu'il n'y en a plus (404).",
  k=[['requête', 'request'], ['réponse', 'response'], ['code de statut', 'status code'], ['en-tête', 'header']],
  x=[assoc('Associe chaque méthode HTTP à son usage', [['GET', 'lire une ressource'], ['POST', 'envoyer ou créer'], ['PUT', 'remplacer'], ['DELETE', 'supprimer']]),
     qcm('Que signifie le code 404 ?', ["Tout s'est bien passé", 'La ressource est introuvable', 'Le serveur a planté', 'Trop de requêtes'], 1),
     vf('Le code 500 indique en général une erreur côté serveur.', True),
     ordre("Remets dans l'ordre le trajet d'une page web", ["Le DNS donne l'adresse IP du site", 'Le navigateur envoie une requête GET', 'Le serveur prépare la réponse', 'Le navigateur affiche la page']),
     qcm('Quel format échangent le plus souvent les API web ?', ['JSON', 'PDF', 'MP3', 'EXE'], 0)],
  c=dict(q='Une API de prédiction de pannes renvoie soudain beaucoup de 429 et quelques 503. Que se passe-t-il probablement, et que proposes-tu ?', type='texte',
         pts=['429 : trop de requêtes, limitation de débit', '503 : service indisponible ou surchargé', 'Des solutions : réessais avec délai, file d’attente, plus d’instances, cache'],
         m="429 signale qu'un client dépasse sa limite de débit, 503 que le service est saturé. On ajoute des réessais avec délai croissant, une file d'attente et des instances supplémentaires, et on vérifie qu'aucun client ne boucle."),
  e=dict(q="Explique ce qu'est une requête HTTP et ce que contient sa réponse.", pts=['Une méthode et une URL', 'Des en-têtes et parfois un corps', 'Une réponse avec un code de statut et un contenu']),
  r=[['Méthode HTTP pour lire une ressource ?', 'GET.'], ['Code 201 ?', 'Ressource créée.'], ['Différence entre HTTP et HTTPS ?', 'HTTPS chiffre les échanges.']])

L['py-variables'] = dict(
  s="Une variable est une étiquette posée sur une valeur. On écrit nom = valeur, puis on réutilise le nom.",
  t="Python devine le type : int (entier, 42), float (décimal, 3.14), str (texte, \"bonjour\"), bool (True ou False). type(x) affiche le type. On convertit avec int(), float() et str(). Les noms s'écrivent en snake_case : temperature_max.",
  p="Dans un script de production, des noms clairs comme seuil_vibration_mm_s rendent le code relisable par toute l'équipe. Une conversion oubliée (\"80\" au lieu de 80) est une source classique de bug.",
  a="Des étiquettes sur des boîtes de rangement : l'étiquette est le nom, le contenu est la valeur.",
  k=[['variable', 'variable'], ['entier', 'integer'], ['chaîne de caractères', 'string'], ['affectation', 'assignment']],
  x=[qcm('Quel est le type de 3.5 ?', ['int', 'float', 'str', 'bool'], 1),
     vf('"42" et 42 sont la même valeur en Python.', False, '"42" est un texte (str), 42 un entier (int).'),
     code('Crée une variable machine qui vaut "Presse-01" et une variable temperature qui vaut 72.5.', '# Écris ton code ici\n',
          "assert machine == 'Presse-01', \"machine doit valoir 'Presse-01'\"\nassert temperature == 72.5, 'temperature doit valoir 72.5'",
          'machine = "Presse-01"\ntemperature = 72.5', ["Une affectation s'écrit nom = valeur.", 'Un texte se met entre guillemets ; un décimal utilise un point : 72.5.']),
     code('Ce code doit calculer le total de pièces mais il plante. Corrige-le.', 'pieces_matin = "120"\npieces_soir = 80\ntotal = pieces_matin + pieces_soir\n',
          "assert total == 200, 'total doit valoir 200'", 'pieces_matin = 120\npieces_soir = 80\ntotal = pieces_matin + pieces_soir',
          ["Lis le message d'erreur : on additionne un texte et un nombre.", 'Convertis avec int("120") ou écris 120 sans guillemets.'], kind='debug'),
     trou("Pour connaître le type d'une variable x, on écrit ___.", ['type(x)'])],
  c=dict(q='Le capteur renvoie la température sous forme de texte : mesure = "81.4". Crée une variable alerte qui vaut True si la température dépasse 80, False sinon.', type='code',
         start='mesure = "81.4"\n# crée la variable alerte\n', tests="assert alerte is True, 'alerte doit valoir True pour 81.4'",
         sol='mesure = "81.4"\nalerte = float(mesure) > 80', pts=['Convertir le texte en float', 'Comparer avec 80']),
  e=dict(q="Explique ce qu'est une variable et pourquoi le type d'une valeur compte.", pts=['Une variable nomme une valeur', 'Le type détermine les opérations possibles', 'Un exemple : "2" + "2" donne "22"']),
  r=[['Types de base en Python ?', 'int, float, str et bool.'], ['Convertir "3.5" en nombre ?', 'float("3.5").'], ['Convention de nommage des variables ?', 'snake_case, par exemple temperature_max.']])

L['py-operations'] = dict(
  s="Python est une calculatrice qui sait aussi assembler du texte. print affiche un résultat à l'écran.",
  t="Opérateurs : + - * /, // (division entière), % (reste), ** (puissance). Le texte se concatène avec + et se répète avec *. Les f-strings insèrent des valeurs : f\"Température : {t} °C\". round(x, 2) arrondit à deux décimales.",
  p="Les rapports automatiques d'un système IA (alertes, journaux, résumés) se construisent avec des f-strings. Un message clair, avec l'unité et la machine, fait gagner du temps à l'opérateur.",
  a="Une calculatrice avec une imprimante : tu calcules, puis tu imprimes une étiquette lisible.",
  k=[['opérateur', 'operator'], ['concaténation', 'concatenation'], ['chaîne formatée', 'f-string'], ['reste de la division', 'modulo']],
  x=[qcm('Que vaut 17 // 5 ?', ['3', '3.4', '2', '85'], 0),
     qcm('Que vaut 17 % 5 ?', ['2', '3', '3.4', '0'], 0),
     code('Crée une variable message qui vaut exactement "Machine Presse-01 : 72.5 °C", avec une f-string et les variables fournies.', 'machine = "Presse-01"\ntemperature = 72.5\nmessage = \n',
          "assert message == 'Machine Presse-01 : 72.5 °C', repr(message)", 'machine = "Presse-01"\ntemperature = 72.5\nmessage = f"Machine {machine} : {temperature} °C"',
          ['Une f-string commence par f devant les guillemets.', 'Mets les variables entre accolades : {machine}.']),
     vf('En Python, 2 ** 3 vaut 8.', True),
     code('Une équipe produit 1 437 pièces en 7 heures. Calcule cadence, le nombre de pièces par heure arrondi à une décimale.', 'pieces = 1437\nheures = 7\n',
          'assert cadence == 205.3, cadence', 'pieces = 1437\nheures = 7\ncadence = round(pieces / heures, 1)', ['Divise les pièces par les heures.', 'round(valeur, 1) arrondit à une décimale.'])],
  c=dict(q='Convertis une durée de 7 384 secondes en heures, minutes et secondes : crée les variables h, m et s.', type='code',
         start='duree = 7384\n', tests='assert (h, m, s) == (2, 3, 4), (h, m, s)', sol='duree = 7384\nh = duree // 3600\nm = (duree % 3600) // 60\ns = duree % 60',
         pts=['Division entière par 3 600 pour les heures', 'Le reste, divisé par 60, pour les minutes', 'Le reste final pour les secondes']),
  e=dict(q='Explique à quoi servent // et % avec un exemple concret.', pts=['// donne la partie entière de la division', '% donne le reste', 'Un exemple : convertir des minutes en heures et minutes']),
  r=[['Que vaut 7 % 3 ?', '1.'], ['Écrire une f-string avec la variable nom ?', 'f"Bonjour {nom}"'], ['Arrondir x à 2 décimales ?', 'round(x, 2)']])

L['py-conditions'] = dict(
  s="Une condition permet au programme de choisir : si c'est vrai, fais ceci ; sinon, fais cela.",
  t="if condition: exécute le bloc indenté si la condition est vraie. elif teste une autre condition, else couvre tous les autres cas. Comparaisons : ==, !=, <, <=, >, >=. L'indentation (4 espaces) délimite les blocs : c'est la syntaxe de Python, pas une décoration.",
  p="Les règles de décision d'un système industriel s'écrivent souvent en conditions avant tout modèle : seuils de sécurité, cas certains, garde-fous. Elles sont simples à tester et à auditer.",
  a="Un aiguillage de train : selon la condition, le programme part sur une voie ou sur une autre.",
  k=[['condition', 'condition'], ['indentation', 'indentation'], ['comparaison', 'comparison'], ['bloc', 'block']],
  x=[qcm("Quel opérateur teste l'égalité ?", ['=', '==', '===', 'eq'], 1, '= affecte une valeur, == compare.'),
     code('Écris niveau(t) qui renvoie "normal" si t < 70, "attention" si 70 <= t < 85, et "critique" sinon.', 'def niveau(t):\n    # complète ici\n    pass\n',
          "assert niveau(60) == 'normal'\nassert niveau(70) == 'attention'\nassert niveau(84.9) == 'attention'\nassert niveau(85) == 'critique'",
          'def niveau(t):\n    if t < 70:\n        return "normal"\n    elif t < 85:\n        return "attention"\n    else:\n        return "critique"',
          ['Commence par le cas t < 70.', 'Avec elif t < 85, le cas t < 70 est déjà exclu.']),
     vf("En Python, l'indentation est facultative.", False),
     code('Cette fonction doit dire si une pièce est conforme (longueur entre 99.5 et 100.5 inclus), mais elle se trompe. Corrige-la.', 'def conforme(longueur):\n    if longueur > 99.5 or longueur < 100.5:\n        return True\n    return False\n',
          'assert conforme(100) is True\nassert conforme(99.5) is True\nassert conforme(100.6) is False\nassert conforme(99.4) is False',
          'def conforme(longueur):\n    if 99.5 <= longueur <= 100.5:\n        return True\n    return False',
          ['Avec or, presque toute valeur est acceptée.', 'Les deux conditions doivent être vraies : and, ou 99.5 <= longueur <= 100.5.'], kind='debug')],
  c=dict(q='Écris decision(presence, temperature) : "arret" si une personne est présente ou si la température dépasse 90 ; "ralenti" si elle est entre 75 et 90 inclus ; sinon "marche".', type='code',
         start='def decision(presence, temperature):\n    pass\n',
         tests="assert decision(True, 20) == 'arret'\nassert decision(False, 95) == 'arret'\nassert decision(False, 80) == 'ralenti'\nassert decision(False, 75) == 'ralenti'\nassert decision(False, 90) == 'ralenti'\nassert decision(False, 50) == 'marche'",
         sol='def decision(presence, temperature):\n    if presence or temperature > 90:\n        return "arret"\n    if temperature >= 75:\n        return "ralenti"\n    return "marche"',
         pts=['La sécurité est testée en premier', 'Les bornes sont respectées', 'Chaque cas renvoie une valeur']),
  e=dict(q="Explique pourquoi l'ordre des conditions compte dans une suite if, elif.", pts=["Python teste les conditions dans l'ordre", "La première condition vraie l'emporte", 'On place la règle de sécurité en premier']),
  r=[['Différence entre = et == ?', '= affecte, == compare.'], ['Rôle de elif ?', 'Tester une autre condition si les précédentes sont fausses.'], ['Comment Python délimite-t-il un bloc ?', "Par l'indentation, en général 4 espaces."]])

L['py-boucles'] = dict(
  s="Une boucle répète une action. for parcourt une collection élément par élément ; while répète tant qu'une condition reste vraie.",
  t="for x in liste: parcourt chaque élément. range(n) produit 0 à n-1, range(a, b, pas) aussi. while condition: répète tant que la condition est vraie, attention aux boucles infinies. break sort de la boucle, continue passe au tour suivant. Un accumulateur (total = 0, puis total += x) calcule une somme.",
  p="Traiter des milliers de mesures, de fichiers ou d'images, c'est une boucle. En production, on préfère souvent les opérations vectorisées de NumPy ou Pandas, mais la boucle reste la base pour comprendre ce qu'elles font.",
  a="Un contrôleur qualité sur la ligne : il prend chaque pièce, la vérifie, et recommence jusqu'à la dernière.",
  k=[['boucle', 'loop'], ['itération', 'iteration'], ['accumulateur', 'accumulator'], ['boucle infinie', 'infinite loop']],
  x=[qcm('Que produit range(3) ?', ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3'], 1),
     code('Calcule total, la somme des mesures, avec une boucle for.', 'mesures = [12, 7, 30, 1]\ntotal = 0\n# boucle ici\n', 'assert total == 50, total',
          'mesures = [12, 7, 30, 1]\ntotal = 0\nfor m in mesures:\n    total += m', ['for m in mesures: parcourt chaque valeur.', 'À chaque tour, ajoute m à total : total += m.']),
     code('Compte dans nb_alertes le nombre de températures strictement supérieures à 80.', 'temperatures = [72, 85, 90, 64, 81, 80]\n', 'assert nb_alertes == 3, nb_alertes',
          'temperatures = [72, 85, 90, 64, 81, 80]\nnb_alertes = 0\nfor t in temperatures:\n    if t > 80:\n        nb_alertes += 1', ['Initialise nb_alertes à 0 avant la boucle.', 'Dans la boucle, teste t > 80 puis ajoute 1.']),
     vf("Une boucle while dont la condition ne devient jamais fausse s'arrête toute seule.", False, "C'est une boucle infinie : il faut un break ou une condition qui change."),
     code('Cette boucle doit afficher un compte à rebours de 5 à 1, mais elle ne s’arrête jamais. Corrige-la.', 'n = 5\nwhile n > 0:\n    print(n)\n', "assert n == 0, 'n doit finir à 0'",
          'n = 5\nwhile n > 0:\n    print(n)\n    n -= 1', ['La condition n > 0 ne change jamais.', 'Diminue n à chaque tour : n -= 1.'], kind='debug')],
  c=dict(q='Les cadences horaires sont dans une liste. Sans utiliser max(), trouve la meilleure heure : crée meilleure_heure (son index) et meilleure_cadence.', type='code',
         start='cadences = [180, 205, 199, 230, 214]\n', tests='assert meilleure_heure == 3 and meilleure_cadence == 230, (meilleure_heure, meilleure_cadence)',
         sol='cadences = [180, 205, 199, 230, 214]\nmeilleure_heure = 0\nmeilleure_cadence = cadences[0]\nfor i, c in enumerate(cadences):\n    if c > meilleure_cadence:\n        meilleure_heure, meilleure_cadence = i, c',
         pts=['Un maximum provisoire', 'Une boucle avec index (enumerate ou range)', 'Une mise à jour quand on trouve mieux']),
  e=dict(q='Explique la différence entre for et while, et quand choisir l’un ou l’autre.', pts=['for parcourt une collection connue', "while répète tant qu'une condition est vraie", 'Le risque de boucle infinie avec while']),
  r=[['Que produit range(2, 6) ?', '2, 3, 4, 5.'], ['Que fait break ?', 'Il sort immédiatement de la boucle.'], ["Qu'est-ce qu'un accumulateur ?", 'Une variable mise à jour à chaque tour, par exemple une somme.']])

L['py-fonctions'] = dict(
  s="Une fonction est une machine à laquelle on donne des entrées et qui rend un résultat. On l'écrit une fois, on l'utilise partout.",
  t="def nom(param1, param2=defaut): définit une fonction ; return renvoie le résultat (sans return, elle renvoie None). Les variables créées dedans sont locales. Une docstring décrit ce qu'elle fait. Une bonne fonction fait une seule chose et a un nom qui le dit.",
  p="Un système IA se teste fonction par fonction : pretraiter(image), predire(x), decider(score). Des fonctions courtes et sans effet caché sont faciles à tester, à réutiliser et à remplacer.",
  a="Une machine à café : tu fournis l'eau et la dose (paramètres), elle te rend un café (valeur de retour), sans que tu voies l'intérieur.",
  k=[['fonction', 'function'], ['paramètre', 'parameter'], ['valeur de retour', 'return value'], ['portée', 'scope']],
  x=[vf('Une fonction sans instruction return renvoie None.', True),
     code('Écris ttc(ht, taux=0.2) qui renvoie le prix toutes taxes comprises, arrondi à 2 décimales.', 'def ttc(ht, taux=0.2):\n    pass\n',
          'assert ttc(100) == 120.0\nassert ttc(80, 0.055) == 84.4\nassert ttc(19.99) == 23.99', 'def ttc(ht, taux=0.2):\n    return round(ht * (1 + taux), 2)',
          ['Le TTC vaut ht × (1 + taux).', "N'oublie pas return et round(…, 2)."]),
     qcm('Que renvoie f(3) si on a défini def f(x): x * 2 ?', ['6', 'None', '3', 'Une erreur'], 1, 'Sans return, la fonction calcule mais ne renvoie rien.'),
     code("Écris moyenne(valeurs) qui renvoie la moyenne d'une liste, et 0 si la liste est vide.", 'def moyenne(valeurs):\n    pass\n',
          'assert moyenne([10, 20, 30]) == 20\nassert moyenne([]) == 0\nassert moyenne([5]) == 5', 'def moyenne(valeurs):\n    if not valeurs:\n        return 0\n    return sum(valeurs) / len(valeurs)',
          ['sum() additionne, len() compte.', "Traite d'abord la liste vide, sinon tu divises par zéro."])],
  c=dict(q='Écris anomalies(mesures, seuil) qui renvoie la liste des index des mesures strictement supérieures au seuil.', type='code',
         start='def anomalies(mesures, seuil):\n    pass\n', tests='assert anomalies([10, 95, 40, 120], 90) == [1, 3]\nassert anomalies([], 5) == []\nassert anomalies([1, 2], 5) == []',
         sol='def anomalies(mesures, seuil):\n    return [i for i, m in enumerate(mesures) if m > seuil]', pts=['Une boucle avec index', 'Une condition stricte', 'Le cas de la liste vide']),
  e=dict(q='Explique pourquoi découper un programme en fonctions le rend plus fiable.', pts=['Chaque fonction a un seul rôle', 'On peut la tester séparément', 'On la réutilise sans copier-coller']),
  r=[['Que renvoie une fonction sans return ?', 'None.'], ["Qu'est-ce qu'un paramètre par défaut ?", "Une valeur utilisée si l'appelant n'en donne pas, comme taux=0.2."], ["Qu'est-ce qu'une variable locale ?", "Une variable qui n'existe qu'à l'intérieur de la fonction."]])

json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'data', 'lessons.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(L), 'lessons', sum(len(v['x']) for v in L.values()), 'exercises')
