# Monde 3 · Software Engineering

*Étape 4*

1. [Git](#se-git)
2. [GitHub et collaboration](#se-github)
3. [API, HTTP et JSON](#se-http-api)
4. [Créer une API avec FastAPI](#se-fastapi)
5. [SQL](#se-sql)
6. [Concevoir une base de données](#se-bdd)
7. [Tests automatisés](#se-tests)
8. [Architecture logicielle](#se-archi)
9. [Docker](#se-docker)
10. [Déploiement et documentation](#se-deploiement)

<a id="se-git"></a>

## Chapitre 1 · Git

*Versionner son code : commit, branche, fusion.* Environ 11 min de lecture.

### rapport_final_v3_VRAIMENT_final.py

Bienvenue dans le monde du génie logiciel ! Jusqu'ici, tu écrivais des programmes seul, dans un seul fichier. Les vrais projets durent des mois, comptent des centaines de fichiers et réunissent plusieurs développeurs. Il faut de nouveaux outils, et le premier de tous s'appelle **Git**.

Tu as sûrement déjà vu un dossier comme celui-ci :

```text
rapport.py
rapport_v2.py
rapport_v2_corrige.py
rapport_final.py
rapport_final_v3_VRAIMENT_final.py
```

Qui contient la bonne version ? Qu'est-ce qui a changé entre la v2 et la v3 ? Et si la dernière modification a tout cassé, comment revenir en arrière ? Personne ne sait. C'est le chaos.

**Git** est un **logiciel de gestion de versions** (*version control system*). Il garde l'**historique complet** de ton projet : chaque version enregistrée, avec qui l'a faite, quand, et pourquoi. Tu peux revenir à n'importe quelle version, comparer deux versions, et travailler à plusieurs sans t'écraser mutuellement. Créé en 2005 par Linus Torvalds (le père de Linux), il est aujourd'hui utilisé par la quasi-totalité des développeurs du monde.

> **Le mot d'Archi**
>
> Avant Git, j'avais un dossier « archi_cerveau_final_final_2 ». Un jour, j'ai écrasé la mauvaise version. J'ai oublié trois blagues. Elles n'étaient pas drôles, mais quand même.

### Un dépôt et ses trois zones

Un projet suivi par Git s'appelle un **dépôt** (*repository*, ou *repo*). On le crée une fois pour toutes, dans le dossier du projet, depuis le terminal :

```text
cd registre-production
git init
```

Git crée un dossier caché `.git`, où il rangera tout l'historique. Ensuite, chaque fichier du projet passe par **trois zones** :

1. le **répertoire de travail** (*working directory*) : tes fichiers, tels que tu les modifies dans ton éditeur ;
2. la **zone de préparation** (*staging area*, aussi appelée **index**) : les modifications que tu as choisies pour la prochaine version ;
3. le **dépôt** lui-même : les versions enregistrées pour toujours.

La commande `git status` te dit à tout moment où en sont tes fichiers : modifiés, préparés, ou nouveaux et pas encore suivis. C'est la commande que tu taperas le plus souvent. Quand tu es perdu, tape `git status`.

> **Exemple**
>
> Pense à un photographe de mariage. Le répertoire de travail, c'est la salle où tout le monde bouge. La zone de préparation, c'est le groupe qu'il place devant l'objectif : « toi, toi et toi, sur la photo ». Le dépôt, c'est l'album, où les photos restent pour toujours.

### Le commit : une photo du projet

Enregistrer une version se fait en deux temps. D'abord, on **prépare** les modifications avec `git add`, puis on les **enregistre** avec `git commit` :

```text
git add registre.py
git commit -m "Ajoute le calcul de la cadence horaire"
```

Le résultat s'appelle un **commit** : une photo de l'état du projet à cet instant. Chaque commit contient :

- les modifications enregistrées ;
- l'auteur et la date ;
- un **message** qui explique le changement ;
- un **identifiant** unique, une longue suite de chiffres et de lettres comme `3f2a9c1...` (on l'appelle le *hash*).

Pourquoi deux étapes ? Pour choisir précisément ce qui entre dans chaque commit. Tu as corrigé un bug **et** commencé une nouvelle fonction ? Fais deux commits séparés : un par idée.

> **À retenir**
>
> Un bon message de commit dit **ce que fait** le changement, à l'impératif, et si besoin **pourquoi** : « Corrige la division par zéro quand aucune pièce n'est produite ». Un mauvais message : « modifs », « truc », « ça marche enfin ». Ton toi du futur, qui fouillera l'historique un soir de panne, appréciera.

### Remonter le temps : log, diff, restore, revert

L'historique sert à comprendre et à réparer. Quatre commandes suffisent pour commencer :

| Commande | Effet |
|---|---|
| `git log --oneline` | affiche l'historique, un commit par ligne |
| `git diff` | montre les lignes modifiées depuis le dernier commit |
| `git restore fichier.py` | annule tes modifications non enregistrées de ce fichier |
| `git revert 3f2a9c1` | annule un commit en créant un **nouveau** commit qui fait l'inverse |

`git diff` affiche les lignes retirées précédées d'un `-` et les lignes ajoutées précédées d'un `+`. C'est le meilleur moyen de relire son travail avant de le commiter.

Remarque que `git revert` ne **supprime** pas le commit fautif : il ajoute un commit qui le compense. L'historique reste honnête et complet, ce qui est indispensable quand d'autres personnes ont déjà récupéré ce commit.

> **Attention**
>
> `git restore` jette tes modifications non commitées **sans retour possible** : Git ne peut pas restaurer ce qu'il n'a jamais enregistré. Commite souvent : un commit, c'est un point de sauvegarde.

### Les branches : travailler sans tout casser

Imagine : le registre de production tourne à l'usine, et tu veux lui ajouter un export CSV. Pendant que tu codes, le programme est à moitié modifié, peut-être cassé. Hors de question de toucher la version qui tourne !

Les **branches** (*branches*) règlent le problème. Une branche est une ligne de développement indépendante. La branche principale s'appelle en général `main` : c'est la version stable. Pour chaque nouveau travail, on crée une branche à part :

```text
git switch -c export-csv     # crée la branche export-csv et s'y place
git add export.py
git commit -m "Ajoute l'export CSV du registre"
git switch main              # retour sur main : l'export n'y existe pas encore
```

Dans la branche `export-csv`, tu peux tout essayer, commiter, te tromper. `main` ne bouge pas. La commande `git branch` liste les branches existantes, et signale celle où tu te trouves.

> **Exemple**
>
> Une branche, c'est un univers parallèle. Dans l'univers « export-csv », tu fais des expériences. L'univers « main » continue tranquillement sa vie. Quand l'expérience est réussie, on fusionne les deux univers. Les auteurs de science-fiction n'ont rien inventé.

### Fusionner : merge et conflits

Quand le travail de la branche est terminé et testé, on le **fusionne** (*merge*) dans `main` :

```text
git switch main
git merge export-csv
```

Le plus souvent, Git fusionne tout seul. Mais si les deux branches ont modifié **les mêmes lignes** d'un même fichier, Git ne peut pas deviner quelle version garder : c'est un **conflit** (*merge conflict*). Il marque alors l'endroit dans le fichier :

```text
<<<<<<< HEAD
SEUIL_ALERTE = 80
=======
SEUIL_ALERTE = 85
>>>>>>> export-csv
```

Au-dessus de `=======`, la version de la branche où tu es (`main`) ; en dessous, celle de la branche fusionnée. Pour résoudre le conflit :

1. ouvre le fichier et choisis la bonne version (ou combine les deux) ;
2. supprime les trois lignes de marqueurs ;
3. enregistre, puis `git add` et `git commit` pour terminer la fusion.

Pas de panique : un conflit n'est pas une erreur, juste une question que Git te pose.

### Ce qui ne va pas dans Git : .gitignore

Certains fichiers ne doivent **jamais** entrer dans le dépôt :

- l'environnement virtuel `.venv/` : il se recrée avec `requirements.txt` ;
- les fichiers générés automatiquement, comme `__pycache__/` ;
- les gros jeux de données et les modèles entraînés, trop lourds ;
- et surtout les **secrets** : mots de passe, clés d'API, fichier `.env`.

On les liste dans un fichier nommé `.gitignore`, à la racine du dépôt, et Git fait comme s'ils n'existaient pas :

```text
.venv/
__pycache__/
data/raw/
.env
```

> **Attention**
>
> Un secret commité par erreur reste dans l'**historique**, même si tu supprimes le fichier au commit suivant : n'importe qui peut remonter le temps et le lire. Si ça arrive, il faut considérer le secret comme volé et le **changer** immédiatement. Mieux vaut un `.gitignore` bien écrit dès le premier jour.

### Dans l'usine Atlas

Le code du registre de production vit dans un dépôt Git. Chaque amélioration se fait dans sa branche, chaque commit raconte un petit pas, et `main` contient toujours une version qui fonctionne.

Le jour où une nouvelle version fait planter le poste de contrôle de la ligne 2, l'équipe ne cherche pas pendant des heures : `git log` montre ce qui a changé depuis la veille, `git diff` montre les lignes exactes, et `git revert` remet en service la version précédente en une minute. Ensuite seulement, on prend le temps de comprendre et de corriger. En production, revenir vite à une version saine vaut mieux que réparer dans l'urgence.

### En résumé

- **Git** garde l'historique complet d'un projet : qui a changé quoi, quand et pourquoi.
- Trois zones : le répertoire de travail, la zone de préparation (`git add`) et le dépôt (`git commit`).
- Un **commit** est une photo du projet, avec un message clair à l'impératif.
- `git status` voir l'état des fichiers ; `git log` lister l'historique des commits ; `git diff` voir les lignes modifiées ; `git revert` annuler un commit proprement.
- `git switch -c nom` crée une branche et y va ; `git merge` fusionne ; un **conflit** se résout à la main, puis `git add` et `git commit`.
- `.gitignore` exclut `.venv`, les fichiers générés, les gros fichiers et les **secrets**.

Prochain chapitre : GitHub, pour partager ton dépôt et travailler en équipe.

---

<a id="se-github"></a>

## Chapitre 2 · GitHub et collaboration

*Dépôts distants, pull requests, revues de code.* Environ 8 min de lecture.

### Un dépôt dans le nuage

Avec Git, ton historique vit sur ton ordinateur. Très bien... jusqu'au jour où ton disque lâche, ou qu'un collègue veut travailler avec toi. Il faut une copie du dépôt **en ligne**, accessible à toute l'équipe : un **dépôt distant** (*remote repository*).

**GitHub** est le service le plus connu pour héberger des dépôts Git (GitLab et Bitbucket en sont d'autres). Plus de cent millions de développeurs l'utilisent, et presque tous les projets libres d'IA y vivent : PyTorch, scikit-learn, et des milliers d'autres.

Attention à ne pas confondre :

- **Git** est l'outil de gestion de versions, installé sur ta machine ;
- **GitHub** est un site web qui héberge des dépôts Git, et ajoute des outils pour collaborer : revues de code, tickets, vérifications automatiques.

Par convention, le dépôt distant principal s'appelle `origin`.

### Envoyer et récupérer : clone, push, pull

Trois commandes font circuler les commits entre ton ordinateur et GitHub :

| Commande | Effet |
|---|---|
| `git clone <adresse>` | copie un dépôt distant sur ta machine, historique compris, la première fois |
| `git push` | **envoie** tes nouveaux commits vers le dépôt distant |
| `git pull` | **récupère** les nouveaux commits des autres et les fusionne avec les tiens |

```text
git clone https://github.com/atlas-usine/registre-production.git
cd registre-production
git switch -c export-csv
git push -u origin export-csv     # publie ta branche (le -u, une seule fois)
```

Le bon réflexe : un `git pull` **avant** de commencer à travailler, pour partir de la dernière version de l'équipe. Tu évites ainsi bien des conflits.

> **Exemple**
>
> GitHub, c'est la bibliothèque centrale de l'équipe. `clone`, c'est photocopier tout le classeur la première fois. `pull`, c'est récupérer les nouvelles pages ajoutées par les collègues. `push`, c'est déposer tes pages dans le classeur commun.

### La pull request : proposer une modification

Dans une équipe, personne ne pousse directement sur `main`. On passe par une **pull request** (souvent abrégée PR ; GitLab parle de *merge request*) : une **demande de fusion** d'une branche, que l'équipe peut discuter avant de l'accepter.

Le chemin complet d'une modification :

1. créer une branche ;
2. commiter son travail sur cette branche ;
3. pousser la branche sur GitHub ;
4. ouvrir une pull request, avec un titre et une description qui expliquent **quoi** et **pourquoi** ;
5. fusionner, une fois la revue faite et les vérifications passées.

La page de la pull request montre toutes les lignes modifiées, les commentaires des relecteurs, et le résultat des tests automatiques. C'est le lieu de discussion du changement.

### La revue de code

Avant la fusion, au moins un collègue relit les modifications : c'est la **revue de code** (*code review*). Il peut commenter une ligne précise, poser des questions, suggérer une amélioration, puis **approuver** la PR ou **demander des changements**.

La revue sert à :

- attraper les bugs avant qu'ils n'arrivent en production ;
- garder un code lisible et cohérent ;
- **partager la connaissance** : au moins deux personnes connaissent chaque partie du code.

Elle ne sert pas à juger les personnes. Un bon commentaire de revue est précis, bienveillant et propose une solution : « Ici, si la liste est vide, on divise par zéro. On pourrait retourner 0 dans ce cas ? » plutôt que « c'est faux ».

> **Le mot d'Archi**
>
> Ma première pull request a reçu 47 commentaires. J'ai d'abord boudé. Puis j'ai compris que mes collègues venaient de m'éviter 47 bugs. Aujourd'hui, je les remercie. Avec un petit pincement, mais je les remercie.

### Les tickets : organiser le travail

GitHub propose aussi des **tickets** (*issues*) : une liste de tâches, de bugs et d'idées, chacun avec un numéro, une discussion et des étiquettes (« bug », « amélioration »...).

Une pull request peut faire référence à un ticket. Si sa description contient `Closes #12`, le ticket n° 12 sera **fermé automatiquement** quand la PR sera fusionnée. Ainsi, on sait toujours quel changement a résolu quel problème.

### Les vérifications automatiques

À chaque pull request, GitHub peut lancer automatiquement les **tests** du projet, grâce à **GitHub Actions**. Le résultat s'affiche sur la PR : une coche verte si tout passe, une croix rouge si quelque chose échoue.

On peut alors **protéger** la branche `main` : impossible de fusionner tant que les tests échouent ou que personne n'a approuvé. Une croix rouge, ce n'est pas une punition, c'est un service : le robot a trouvé un problème avant tes utilisateurs. On corrige sur la branche, on pousse à nouveau, et les tests se relancent.

Cette automatisation s'appelle l'**intégration continue** (*continuous integration*, CI). Tu la retrouveras en détail dans le monde sur le MLOps.

### Les bonnes pratiques d'équipe

Quelques règles simples font les équipes efficaces :

- **des petites pull requests**, un seul sujet chacune. 200 lignes se relisent sérieusement ; 3 000 lignes se survolent en priant ;
- des titres et des descriptions qui expliquent le **but** du changement ;
- **jamais de push direct sur main** ;
- un `README.md` à la racine, qui explique le projet et comment le lancer ;
- un `.gitignore` soigné, et **aucun secret** dans le dépôt. GitHub analyse d'ailleurs les dépôts à la recherche de clés oubliées... comme les pirates.

### Dans l'usine Atlas

Trois développeurs travaillent sur le registre de production. Chacun prend un ticket, crée sa branche, ouvre une pull request. Les tests tournent automatiquement, un collègue relit, puis la PR est fusionnée dans `main`.

Résultat : `main` contient toujours une version testée et relue, chaque changement est relié au problème qu'il résout, et quand un développeur part en vacances, les autres connaissent son code. Le jour où l'usine demande « depuis quand le registre arrondit-il les cadences ? », la réponse est dans l'historique, avec la discussion qui a mené à cette décision.

### En résumé

- **GitHub** héberge des dépôts Git en ligne et ajoute des outils de collaboration ; le dépôt distant s'appelle `origin`.
- `git clone` copier un dépôt distant pour la première fois ; `git push` envoyer ses commits vers le dépôt distant ; `git pull` récupérer les commits des autres.
- Une **pull request** est une demande pour proposer de fusionner une branche : branche, commits, push, PR, revue, fusion.
- La **revue de code** attrape les bugs et partage la connaissance ; elle reste bienveillante et précise.
- Les **tickets** organisent le travail ; `Closes #12` ferme le ticket à la fusion.
- Les **tests automatiques** (CI) s'exécutent sur chaque PR ; on ne fusionne pas une croix rouge.

Prochain chapitre : les API, pour que les programmes communiquent entre eux.

---

<a id="se-http-api"></a>

## Chapitre 3 · API, HTTP et JSON

*Endpoints, méthodes, codes de statut et échanges JSON.* Environ 10 min de lecture.

### Une API, c'est un contrat

Dans le premier monde, tu as découvert HTTP en tant qu'**utilisateur** : un navigateur qui demande, un serveur qui répond. Dans ce chapitre, tu passes de l'autre côté du comptoir : tu vas apprendre à **concevoir** une API.

Une **API** (*Application Programming Interface*) est la porte d'entrée d'un programme pour les autres programmes. Elle fonctionne comme un **contrat** :

- voici les requêtes que j'accepte ;
- voici ce que tu dois m'envoyer ;
- voici ce que je te répondrai, y compris en cas d'erreur.

Le client n'a pas besoin de savoir comment le serveur fonctionne à l'intérieur, quel langage il utilise ou comment il range ses données. Il lui suffit de respecter le contrat. C'est exactement comme une fonction : tu connais ses paramètres et sa valeur de retour, pas son code.

> **À retenir**
>
> Un contrat qui change casse ses clients. Ajouter un champ dans une réponse ne gêne personne ; renommer ou supprimer un champ casse tous les programmes qui l'utilisaient. Une API se conçoit avec soin, et se fait évoluer avec prudence.

### Penser en ressources : le style REST

La façon la plus répandue de concevoir une API web s'appelle **REST** (*REpresentational State Transfer*). Son idée centrale : l'API expose des **ressources** (des choses : des machines, des pièces, des mesures), désignées par des **chemins**, et on agit sur elles avec les **méthodes HTTP**.

- Les chemins sont des **noms**, au pluriel : `/machines`, `/pieces`.
- Une ressource précise se désigne par son identifiant : `/machines/presse-01`.
- Les ressources liées s'emboîtent : `/machines/presse-01/mesures`.
- Le **verbe** n'est pas dans le chemin : c'est la méthode qui le porte.

| À éviter | Style REST |
|---|---|
| `GET /getMachine?nom=presse-01` | `GET /machines/presse-01` |
| `POST /supprimerPiece/42` | `DELETE /pieces/42` |
| `GET /machines/afficherToutes` | `GET /machines` |

### Les endpoints d'une API

Un **endpoint** (point d'accès) est une combinaison d'une **méthode** et d'un **chemin**. Voici les endpoints classiques d'une ressource « pièces » :

| Endpoint | Rôle | Réponse en cas de succès |
|---|---|---|
| `GET /pieces` | lister les pièces | 200 et la liste |
| `POST /pieces` | créer une pièce | 201 et la pièce créée |
| `GET /pieces/42` | lire la pièce 42 | 200 et la pièce |
| `PUT /pieces/42` | remplacer la pièce 42 | 200 et la pièce modifiée |
| `DELETE /pieces/42` | supprimer la pièce 42 | 204, sans contenu |

Deux sortes de paramètres complètent les chemins :

- les **paramètres de chemin** désignent **une** ressource : le `42` de `/pieces/42` ;
- les **paramètres de requête** (*query parameters*), après le `?`, **filtrent** ou **paginent** une liste : `GET /pieces?machine=presse-01&limite=50`.

> **Astuce**
>
> Une liste peut contenir des millions d'éléments. Une API sérieuse ne renvoie jamais tout d'un coup : elle **pagine**, avec des paramètres comme `limite` et `page`, et une limite par défaut raisonnable.

### Le corps JSON et sa validation

Pour créer ou modifier une ressource, le client envoie ses données dans le **corps** de la requête, en JSON :

```text
POST /pieces
Content-Type: application/json

{"machine": "presse-01", "longueur": 100.2, "conforme": true}
```

Règle d'or : le serveur ne fait **jamais confiance** aux données reçues. Un client peut oublier un champ, envoyer du texte à la place d'un nombre, ou être malveillant. Avant de traiter une requête, on **valide** son corps : champs obligatoires présents, bons types, valeurs plausibles.

```python
def valider(donnees):
    erreurs = []
    if "machine" not in donnees:
        erreurs.append("machine manquante")
    if not isinstance(donnees.get("longueur"), (int, float)):
        erreurs.append("longueur : un nombre est attendu")
    return erreurs

print(valider({"machine": "presse-01", "longueur": 100.2}))   # []
print(valider({"longueur": "cent"}))   # deux erreurs
```

La fonction `isinstance(valeur, types)` répond à la question « cette valeur est-elle de ce type ? ». Ici, `(int, float)` accepte un entier ou un décimal.

Si la validation échoue, le serveur répond avec un code d'erreur et un corps qui **explique** le problème. Un message comme « longueur : un nombre est attendu » fait gagner une heure au développeur du client.

### Choisir le bon code de statut

Tu connais les familles de codes. Côté concepteur, il faut choisir le plus précis :

| Situation | Code |
|---|---|
| lecture réussie | 200 OK |
| ressource créée | 201 Created |
| suppression réussie, rien à renvoyer | 204 No Content |
| requête mal formée, JSON illisible | 400 Bad Request |
| client non identifié / identifié mais sans droit | 401 Unauthorized / 403 Forbidden |
| ressource inexistante | 404 Not Found |
| méthode non prévue sur ce chemin | 405 Method Not Allowed |
| conflit, par exemple un doublon | 409 Conflict |
| JSON lisible mais données invalides | 422 Unprocessable Entity |
| trop de requêtes | 429 Too Many Requests |
| bug du serveur | 500 Internal Server Error |

Et un corps d'erreur toujours de la même forme, par exemple `{"erreur": "longueur invalide", "champ": "longueur"}`, pour que les clients puissent le traiter automatiquement.

### Réessayer sans risque : l'idempotence

Sur un réseau, une requête peut échouer sans qu'on sache si le serveur l'a traitée. Le client réessaie... mais est-ce dangereux ?

Une méthode est **idempotente** quand la répéter donne le même résultat que l'exécuter une seule fois :

- `GET` lit sans rien changer : on peut le répéter à volonté ;
- `PUT /pieces/42` remplace la pièce 42 par le même contenu : deux fois ou une, le résultat est identique ;
- `DELETE /pieces/42` : une fois supprimée, elle reste supprimée ;
- `POST /pieces`, lui, **n'est pas** idempotent : l'envoyer deux fois crée **deux** pièces !

C'est pour ça que les API sérieuses protègent leurs POST importants avec une **clé d'idempotence** : un identifiant unique envoyé avec la requête, qui permet au serveur de reconnaître et d'ignorer un doublon. Imagine un paiement envoyé deux fois à cause d'un réseau capricieux...

### Appeler une API depuis Python

Côté client, la bibliothèque la plus utilisée s'appelle `requests` (à installer avec pip). Voici un appel typique :

```python requests
import requests

reponse = requests.get(
    "https://api.atlas-usine.fr/v1/pieces",
    params={"machine": "presse-01", "limite": 50},   # devient ?machine=presse-01&limite=50
    headers={"Authorization": "Bearer MA_CLE"},       # la clé va dans un en-tête
    timeout=5,                                        # jamais d'appel sans délai maximal
)
if reponse.status_code == 200:
    pieces = reponse.json()      # le corps JSON, transformé en liste ou en dictionnaire
else:
    print("Erreur", reponse.status_code, reponse.text)
```

Trois réflexes de professionnel :

- toujours un **délai maximal** (`timeout`) : sans lui, un serveur muet bloque ton programme pour toujours ;
- toujours **vérifier le code de statut** avant d'utiliser la réponse ;
- la **clé d'API** va dans un **en-tête**, jamais dans l'URL : les URL sont écrites dans les journaux des serveurs, où n'importe qui pourrait la lire. Et elle ne figure jamais dans le code : on la lit dans une variable d'environnement.

### Dans l'usine Atlas : l'API du registre

Le registre de production expose une API. Les postes des opérateurs l'utilisent pour enregistrer les pièces contrôlées, le tableau de bord pour afficher la production, et bientôt l'IA de contrôle qualité pour y écrire ses verdicts.

Ses chemins commencent par `/v1/` : c'est la **version** du contrat. Le jour où un changement incompatible devient nécessaire, l'équipe publie une `/v2/`, et laisse la `/v1/` en service le temps que tous les clients migrent. Personne n'est cassé du jour au lendemain.

### En résumé

- Une **API** est un contrat entre programmes : requêtes acceptées, données attendues, réponses promises.
- Style **REST** : des **ressources** au pluriel (`/pieces`, `/pieces/42`), le verbe porté par la méthode.
- Un **endpoint** = une méthode + un chemin. Paramètres de chemin pour désigner, paramètres de requête pour filtrer et paginer.
- On **valide** toujours le corps JSON reçu, et on explique les erreurs.
- Codes précis : 201 créé, 204 sans contenu, 404 introuvable, 405 méthode non prévue, 422 données invalides.
- GET, PUT et DELETE sont **idempotents** ; POST ne l'est pas.
- Côté client : un `timeout`, la vérification du code, la clé dans un en-tête.

Prochain chapitre : construire ta propre API en Python, avec FastAPI.

---

<a id="se-fastapi"></a>

## Chapitre 4 · Créer une API avec FastAPI

*Exposer ses fonctions Python sur le réseau.* Environ 9 min de lecture.

### Transformer tes fonctions en service

Tu sais écrire des fonctions Python, et tu sais à quoi ressemble une bonne API. Il reste à relier les deux : rendre tes fonctions **accessibles sur le réseau**, pour que d'autres programmes puissent les appeler en HTTP.

Pour ça, on utilise un **framework** (*cadre de développement*) : une bibliothèque qui s'occupe de toute la mécanique (écouter sur un port, lire les requêtes, fabriquer les réponses) et te laisse écrire seulement ta logique. En Python, le plus apprécié pour les API s'appelle **FastAPI**. Il est rapide, moderne, et il a deux super-pouvoirs : il **valide** les données tout seul, et il **documente** ton API automatiquement.

On l'installe dans l'environnement virtuel du projet :

```text
pip install "fastapi[standard]"
```

> **Attention**
>
> FastAPI ne fait pas partie de la bibliothèque standard : le Python intégré à l'académie ne peut pas lancer les exemples marqués « python · fastapi ». Lis-les attentivement, puis essaie-les sur ton ordinateur, dans un environnement virtuel. Les exercices, eux, ne demandent que du Python standard.

### Ta première API en dix lignes

Voici une API complète, dans un fichier `main.py` :

```python fastapi
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def accueil():
    return {"message": "Bienvenue sur le registre de l'usine Atlas"}

@app.get("/machines")
def lister_machines():
    return ["presse-01", "four-02", "robot-03"]
```

On la lance dans un terminal, depuis le dossier du projet :

```text
fastapi dev main.py
```

FastAPI démarre un serveur sur `http://127.0.0.1:8000`. Ouvre cette adresse dans ton navigateur : tu reçois du JSON. Tu viens de créer un service web.

Et ce `@app.get("/")` posé au-dessus de la fonction ? C'est un **décorateur** (*decorator*) : une étiquette qui enregistre la fonction auprès de FastAPI. Elle dit : « quand une requête **GET** arrive sur le chemin **/**, appelle cette fonction ». La valeur renvoyée, un dictionnaire ou une liste, est **automatiquement convertie en JSON**. Il existe bien sûr `@app.post`, `@app.put` et `@app.delete`.

### Les annotations de type

Le premier super-pouvoir de FastAPI repose sur une fonctionnalité de Python que tu n'as pas encore vue : les **annotations de type** (*type hints*). On peut indiquer le type attendu de chaque paramètre, et celui de la valeur renvoyée :

```python
def cadence(pieces: int, heures: float) -> float:
    return round(pieces / heures, 1)

print(cadence(1437, 7.0))       # 205.3
print(cadence.__annotations__)  # les annotations sont rangées dans la fonction
```

`pieces: int` se lit « pieces est un entier », et `-> float` « renvoie un décimal ». Python lui-même **n'applique pas** ces annotations : elles servent de documentation, et aux outils qui les lisent. Ton éditeur s'en sert pour te prévenir d'une erreur... et FastAPI s'en sert pour valider les requêtes.

### Paramètres de chemin et de requête

Pour un **paramètre de chemin**, on écrit son nom entre accolades dans le chemin, et on le reçoit comme paramètre de la fonction :

```python fastapi
@app.get("/pieces/{piece_id}")
def lire_piece(piece_id: int):
    return {"id": piece_id, "machine": "presse-01"}
```

Grâce à l'annotation `int`, FastAPI **convertit** le texte « 42 » de l'URL en entier 42. Et si quelqu'un demande `/pieces/abc`, il répond tout seul par une erreur **422**, avec une explication : « abc n'est pas un entier valide ». Tu n'as pas écrit une seule ligne de validation.

Les paramètres de la fonction qui ne figurent pas dans le chemin deviennent des **paramètres de requête**. S'ils ont une valeur par défaut, ils sont facultatifs :

```python fastapi
@app.get("/pieces")
def lister_pieces(machine: str | None = None, limite: int = 50):
    # GET /pieces?machine=four&limite=10 donne machine="four" et limite=10
    return {"machine": machine, "limite": limite}
```

L'annotation `str | None` signifie « un texte, ou rien ».

### Valider le corps avec Pydantic

Pour les données envoyées dans le corps d'un POST, FastAPI s'appuie sur la bibliothèque **Pydantic**. On décrit la forme attendue des données avec une **classe**, comme au chapitre sur la programmation orientée objet :

```python fastapi
from pydantic import BaseModel, Field

class Piece(BaseModel):
    machine: str
    longueur: float = Field(gt=0)   # doit être strictement positive
    conforme: bool = True           # facultatif : True par défaut

@app.post("/pieces", status_code=201)
def creer_piece(piece: Piece):
    return {"id": 43, **piece.model_dump()}
```

Quand une requête arrive, FastAPI lit le JSON, vérifie chaque champ (présent ? bon type ? positif ?), puis te donne un objet `piece` propre, avec `piece.machine`, `piece.longueur`... Si quoi que ce soit cloche, il renvoie un **422** qui détaille chaque erreur. La fonction de validation écrite à la main au chapitre précédent ? Pydantic la fait pour toi.

`status_code=201` choisit le code renvoyé en cas de succès : une création mérite un 201, pas un simple 200. Quant à `model_dump()`, il transforme l'objet en dictionnaire, et `**` déverse ce dictionnaire dans le nouveau.

### Renvoyer une erreur : HTTPException

Quand la requête est valide mais impossible à satisfaire (une pièce qui n'existe pas, par exemple), on **lève** une exception spéciale, `HTTPException`, comme au chapitre sur les erreurs :

```python fastapi
from fastapi import HTTPException

PIECES = {42: {"id": 42, "machine": "presse-01"}}

@app.get("/pieces/{piece_id}")
def lire_piece(piece_id: int):
    if piece_id not in PIECES:
        raise HTTPException(status_code=404, detail="pièce introuvable")
    return PIECES[piece_id]
```

FastAPI attrape l'exception et la transforme en réponse HTTP : le code 404, et le corps `{"detail": "pièce introuvable"}`.

### La documentation automatique

Le deuxième super-pouvoir : ouvre `http://127.0.0.1:8000/docs`. Tu y trouves la **documentation interactive** de ton API, générée à partir de ton code : chaque endpoint, ses paramètres, la forme du corps attendu, les réponses possibles. Un bouton « Try it out » permet même de l'essayer directement depuis le navigateur.

Derrière cette page, FastAPI publie le contrat de l'API dans un format standard, **OpenAPI**, sur `/openapi.json`. D'autres outils savent lire ce contrat, par exemple pour générer automatiquement un client dans un autre langage.

> **Le mot d'Archi**
>
> Une documentation écrite à la main est toujours en retard d'une version. Celle-ci est générée depuis le code : elle ne peut pas mentir. J'aimerais avoir la même chose pour mes promesses de ranger mon atelier.

### Dans l'usine Atlas : le registre prend vie

Voici le cœur de l'API du registre de production, version 1. Les pièces sont gardées dans un dictionnaire en mémoire : c'est provisoire, une vraie base de données prendra le relais dans deux chapitres.

```python fastapi
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Registre de production Atlas")
REGISTRE = {}

class Piece(BaseModel):
    machine: str
    longueur: float = Field(gt=0)

@app.post("/v1/pieces", status_code=201)
def creer_piece(piece: Piece):
    piece_id = len(REGISTRE) + 1
    REGISTRE[piece_id] = {"id": piece_id, **piece.model_dump()}
    return REGISTRE[piece_id]

@app.get("/v1/pieces/{piece_id}")
def lire_piece(piece_id: int):
    if piece_id not in REGISTRE:
        raise HTTPException(status_code=404, detail="pièce introuvable")
    return REGISTRE[piece_id]
```

Moins de vingt lignes, et le registre accepte des pièces, refuse les données invalides, répond 404 quand il faut, et publie sa documentation. Les postes des opérateurs peuvent déjà s'y connecter.

### En résumé

- **FastAPI** transforme des fonctions Python en API web ; on le lance avec `fastapi dev main.py`.
- Un **décorateur** comme `@app.get("/machines")` relie un endpoint à une fonction ; un dictionnaire renvoyé devient du JSON.
- Les **annotations de type** (`piece_id: int`) servent à FastAPI pour convertir et valider : en cas d'échec, **422**.
- Une classe **Pydantic** (`class Piece(BaseModel)`) décrit et valide le corps JSON.
- `raise HTTPException(status_code=404, detail=...)` renvoie une erreur HTTP.
- `/docs` affiche la documentation interactive, générée depuis le code (contrat OpenAPI).

Prochain chapitre : SQL, pour interroger les données d'une vraie base.

---

<a id="se-sql"></a>

## Chapitre 5 · SQL

*Interroger une base : SELECT, WHERE, JOIN, GROUP BY.* Environ 10 min de lecture.

### Une base de données relationnelle

Le registre de l'usine garde ses pièces dans un dictionnaire en mémoire. Problème : à chaque redémarrage, tout disparaît (la mémoire vive est volatile, souviens-toi). Des fichiers JSON ? Ça tient pour quelques centaines de pièces. Mais avec des millions de mesures, dix programmes qui lisent et écrivent en même temps, et des questions comme « combien de pièces rejetées par machine cette semaine ? », il faut un outil fait pour ça : une **base de données** (*database*).

Le modèle le plus répandu est la base de données **relationnelle** : les données sont rangées dans des **tables**, comme des tableaux, avec des **lignes** (une par enregistrement) et des **colonnes** (une par information).

Table `machines` :

| id | nom | atelier | temperature |
|---|---|---|---|
| 1 | presse | A | 72 |
| 2 | four | B | 210 |
| 3 | robot | A | 95 |

Le logiciel qui gère la base s'appelle un **SGBD** (système de gestion de base de données) : PostgreSQL, MySQL ou SQLite sont les plus connus. Et pour lui parler, tous comprennent le même langage : **SQL** (*Structured Query Language*).

SQL a une particularité : il est **déclaratif**. Tu décris **ce que** tu veux, pas **comment** le trouver. C'est le SGBD qui choisit la méthode la plus rapide.

### Lire : SELECT et FROM

La requête de base lit des colonnes dans une table :

```sql
SELECT nom, temperature FROM machines;
```

Elle renvoie toutes les lignes de la table, avec seulement les colonnes demandées. Pour toutes les colonnes, on écrit `SELECT *`. Le point-virgule termine la requête.

Par convention, on écrit les mots-clés SQL en MAJUSCULES et les noms de tables et de colonnes en minuscules. SQL s'en moque, mais tes collègues te remercieront.

### Filtrer : WHERE

La clause `WHERE` ne garde que les lignes qui vérifient une condition :

```sql
SELECT nom FROM machines WHERE temperature > 80;
```

Résultat : four et robot. Les conditions utilisent des opérateurs que tu connais :

- comparaisons : `=` (un seul signe égal en SQL !), `<>` (différent), `<`, `>`, `<=`, `>=` ;
- logique : `AND`, `OR`, `NOT`, comme dans le chapitre sur la logique ;
- intervalles et listes : `temperature BETWEEN 70 AND 100`, `atelier IN ('A', 'B')` ;
- motifs de texte : `nom LIKE 'pres%'` (le `%` remplace n'importe quelle suite de caractères) ;
- valeurs absentes : `IS NULL`. En SQL, une valeur manquante s'appelle `NULL`.

Les textes s'écrivent entre apostrophes simples : `WHERE atelier = 'A'`.

Tu peux voir une requête SQL comme une liste en compréhension. Cette requête et ce code Python disent la même chose :

```python
machines = [
    {"nom": "presse", "temperature": 72},
    {"nom": "four", "temperature": 210},
    {"nom": "robot", "temperature": 95},
]
# SELECT nom FROM machines WHERE temperature > 80;
print([m["nom"] for m in machines if m["temperature"] > 80])   # ['four', 'robot']
```

### Trier et limiter : ORDER BY et LIMIT

`ORDER BY` trie le résultat, par ordre croissant par défaut, ou décroissant avec `DESC`. `LIMIT` garde seulement les premières lignes :

```sql
SELECT nom, temperature
FROM machines
ORDER BY temperature DESC
LIMIT 2;
```

Résultat : les deux machines les plus chaudes, four puis robot. Une requête peut s'écrire sur plusieurs lignes : c'est plus lisible.

> **Attention**
>
> Sans `ORDER BY`, une base ne garantit **aucun ordre** : les lignes peuvent sortir dans un ordre différent d'une fois sur l'autre. Si l'ordre compte, demande-le.

### Résumer : COUNT, AVG et GROUP BY

Les **fonctions d'agrégation** résument plusieurs lignes en une seule valeur : `COUNT(*)` compte, `AVG` fait la moyenne, `SUM` additionne, `MIN` et `MAX` donnent les extrêmes.

```sql
SELECT COUNT(*) FROM pieces WHERE conforme = false;
```

Le vrai pouvoir arrive avec `GROUP BY`, qui forme des **groupes** de lignes et calcule un résumé **par groupe** :

```sql
SELECT machine, COUNT(*) AS rejets
FROM pieces
WHERE conforme = false
GROUP BY machine
ORDER BY rejets DESC;
```

Traduction : parmi les pièces non conformes, compte-les par machine, et classe les machines de la pire à la meilleure. `AS rejets` donne un nom à la colonne calculée.

L'ordre des clauses est imposé : `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`. `HAVING` filtre les **groupes**, après le regroupement, là où `WHERE` filtre les **lignes**, avant : `HAVING COUNT(*) > 10` ne garde que les machines à plus de dix rejets.

### Croiser deux tables : JOIN

Les pièces sont dans une table, les machines dans une autre. Chaque pièce indique **quelle** machine l'a produite grâce à une colonne `machine_id`, qui contient l'`id` d'une ligne de la table `machines`.

Table `pieces` :

| id | machine_id | longueur | conforme |
|---|---|---|---|
| 1 | 1 | 100.2 | true |
| 2 | 1 | 99.1 | false |
| 3 | 2 | 100.0 | true |

Pour afficher chaque pièce avec le **nom** de sa machine, on **joint** les deux tables : c'est une **jointure** (*join*).

```sql
SELECT pieces.id, machines.nom, pieces.conforme
FROM pieces
JOIN machines ON pieces.machine_id = machines.id;
```

Pour chaque pièce, la base cherche la machine dont l'`id` est égal au `machine_id` de la pièce, et colle les deux lignes ensemble. C'est le cœur des bases relationnelles : chaque information est rangée **une seule fois**, et on la retrouve en croisant les tables.

Un `JOIN` simple ne garde que les lignes qui ont une correspondance des deux côtés. Un `LEFT JOIN` garde toutes les lignes de la table de gauche, même sans correspondance (les colonnes manquantes valent alors `NULL`) : utile pour trouver les machines qui n'ont produit aucune pièce.

### Écrire : INSERT, UPDATE et DELETE

Trois commandes modifient les données :

```sql
INSERT INTO pieces (machine_id, longueur, conforme) VALUES (1, 100.3, true);

UPDATE machines SET temperature = 75 WHERE nom = 'presse';

DELETE FROM pieces WHERE id = 2;
```

> **Attention**
>
> Un `UPDATE` ou un `DELETE` **sans** `WHERE` s'applique à **toutes** les lignes de la table. `DELETE FROM pieces;` vide la table entière, sans confirmation. Le réflexe des professionnels : écrire d'abord le `SELECT` avec le même `WHERE`, vérifier les lignes visées, et seulement ensuite le transformer en `UPDATE` ou en `DELETE`.

### Le danger de l'injection SQL

Ton programme Python construit souvent des requêtes à partir de données reçues. La tentation : coller le texte dans la requête avec une f-string. **Ne fais jamais ça.**

```python
nom = "presse'; DROP TABLE pieces; --"   # le texte saisi par un petit malin
requete = f"SELECT * FROM machines WHERE nom = '{nom}'"
print(requete)   # la requête contient maintenant un ordre de destruction !
```

Le texte malveillant ferme l'apostrophe, ajoute sa propre commande, et transforme ta lecture en suppression de table. C'est l'**injection SQL** (*SQL injection*), l'une des attaques les plus anciennes et toujours l'une des plus fréquentes.

La parade : les **requêtes paramétrées**. On laisse des emplacements dans la requête, et la bibliothèque y insère les valeurs en toute sécurité, comme des données, jamais comme du code :

```python sqlite3
import sqlite3

connexion = sqlite3.connect("usine.db")
lignes = connexion.execute("SELECT * FROM machines WHERE nom = ?", (nom,)).fetchall()
```

> **Le mot d'Archi**
>
> Il paraît qu'une école a un élève nommé « Robert'); DROP TABLE eleves; -- ». Ses parents l'appellent Bobby. L'informatique de l'école, elle, l'appelle « la catastrophe ». Paramètre tes requêtes.

### Dans l'usine Atlas

Le tableau de bord de l'usine pose ses questions en SQL à la base du registre :

- les rejets du jour par machine : un `WHERE` sur la date, un `GROUP BY machine` et un `COUNT(*)` ;
- la température moyenne par heure : un `AVG` groupé par heure ;
- les machines sans aucune production : un `LEFT JOIN` entre machines et pièces.

Les requêtes de l'API, elles, sont toutes paramétrées : les postes des opérateurs envoient des données, jamais du SQL.

### En résumé

- Une base **relationnelle** range les données dans des **tables** (lignes et colonnes) ; on l'interroge en **SQL**, un langage déclaratif.
- `SELECT colonnes FROM table WHERE condition ORDER BY colonne DESC LIMIT n;`
- `COUNT`, `AVG`, `SUM`, `MIN`, `MAX` résument ; `GROUP BY` calcule par groupe ; `HAVING` filtre les groupes.
- `JOIN ... ON` combine deux tables grâce à une colonne commune.
- `INSERT`, `UPDATE`, `DELETE` modifient les données ; jamais d'`UPDATE` ni de `DELETE` sans `WHERE` vérifié.
- Contre l'**injection SQL** : toujours des **requêtes paramétrées**.

Prochain chapitre : concevoir une base de données, avec ses tables, ses clés et ses relations.

---

<a id="se-bdd"></a>

## Chapitre 6 · Concevoir une base de données

*Tables, clés, relations et PostgreSQL.* Environ 11 min de lecture.

### Modéliser avant de coder

Tu sais interroger une base. Mais qui a décidé qu'il y aurait une table `machines` et une table `pieces`, avec ces colonnes-là ? Quelqu'un a **conçu** la base. Ce travail de conception s'appelle la **modélisation** des données, et c'est un vrai métier d'architecte : une base mal conçue au départ empoisonne un projet pendant des années.

On commence toujours sur papier, en trois questions :

1. **Quelles sont les choses** dont on veut garder la trace ? On les appelle les **entités** : des machines, des pièces, des contrôles qualité, des opérateurs.
2. **Que veut-on savoir** sur chacune ? Ce sont ses **attributs** : le nom et l'atelier d'une machine, la longueur et la date de fabrication d'une pièce.
3. **Comment sont-elles liées** ? Une machine produit des pièces ; un contrôle porte sur une pièce ; un opérateur est habilité sur des machines.

Chaque entité deviendra une table, chaque attribut une colonne, et chaque lien... une clé. On y vient.

> **Astuce**
>
> Dessine ton modèle : une boîte par entité, avec ses attributs, et des flèches pour les liens. Ce schéma, qu'on appelle un diagramme entité-relation, se discute avec l'équipe et le métier bien avant d'écrire la moindre ligne de SQL. Une flèche gommée coûte moins cher qu'une base migrée.

### Colonnes et types

Une table se crée avec `CREATE TABLE`, en donnant à chaque colonne un nom et un **type** :

```sql
CREATE TABLE machines (
    id        INTEGER PRIMARY KEY,
    nom       TEXT NOT NULL,
    atelier   TEXT,
    en_service BOOLEAN DEFAULT true,
    installee_le TIMESTAMP
);
```

Les types les plus courants :

| Type | Contenu |
|---|---|
| `INTEGER` | un entier |
| `REAL` ou `NUMERIC` | un décimal (`NUMERIC` est exact, pour l'argent) |
| `TEXT` ou `VARCHAR(n)` | du texte |
| `BOOLEAN` | vrai ou faux |
| `TIMESTAMP` | une date et une heure |
| `JSONB` | un document JSON, dans PostgreSQL |

`NOT NULL` interdit qu'une colonne reste vide ; `DEFAULT` donne une valeur par défaut. Comme en Python, le type compte : il dit ce qu'on peut ranger dans la colonne, et la base refuse le reste.

### La clé primaire : une identité unique

Deux pièces peuvent avoir la même longueur, la même machine et la même date. Comment les distinguer ? Chaque table a une colonne spéciale, la **clé primaire** (*primary key*), dont la valeur est **unique** et **jamais vide** : elle identifie chaque ligne de façon certaine.

Le plus souvent, c'est un simple numéro `id`, attribué automatiquement par la base à chaque nouvelle ligne (en PostgreSQL : `id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY`). On parle de clé **technique**. On pourrait utiliser une information du métier, comme le numéro de série de la machine, mais c'est risqué : le jour où le fournisseur change de format de numéro, toute la base tremble.

> **À retenir**
>
> Une clé primaire ne change jamais, et un identifiant supprimé n'est jamais réutilisé : sinon, de vieilles références pointeraient soudain vers une autre ligne.

### La clé étrangère : relier les tables

Une pièce doit indiquer quelle machine l'a produite. On ajoute à la table `pieces` une colonne `machine_id`, qui contient la **clé primaire** d'une ligne de `machines`. Cette colonne s'appelle une **clé étrangère** (*foreign key*) :

```sql
CREATE TABLE pieces (
    id          INTEGER PRIMARY KEY,
    machine_id  INTEGER NOT NULL REFERENCES machines(id),
    longueur    REAL,
    produite_le TIMESTAMP NOT NULL
);
```

`REFERENCES machines(id)` n'est pas une décoration : la base **vérifie** le lien. Impossible d'enregistrer une pièce pour la machine 99 si elle n'existe pas, et impossible de supprimer une machine qui a encore des pièces (sauf si on l'a prévu avec `ON DELETE`). C'est l'**intégrité référentielle** : aucun lien ne pointe dans le vide.

C'est grâce à cette colonne que la jointure du chapitre précédent fonctionne : `JOIN machines ON pieces.machine_id = machines.id`.

### Un-à-plusieurs, plusieurs-à-plusieurs

Les liens entre entités ont des formes différentes, qu'on appelle des **cardinalités** :

- **un-à-plusieurs** (1-N) : une machine produit **plusieurs** pièces, une pièce vient d'**une seule** machine. On met la clé étrangère du côté « plusieurs » : `pieces.machine_id`. C'est de loin le cas le plus courant ;
- **plusieurs-à-plusieurs** (N-N) : un opérateur est habilité sur plusieurs machines, et une machine a plusieurs opérateurs habilités. Une seule colonne ne suffit plus. On crée une **table d'association**, qui contient les deux clés étrangères :

```sql
CREATE TABLE habilitations (
    operateur_id INTEGER REFERENCES operateurs(id),
    machine_id   INTEGER REFERENCES machines(id),
    PRIMARY KEY (operateur_id, machine_id)
);
```

Chaque ligne dit « cet opérateur est habilité sur cette machine ». La clé primaire est ici le **couple** des deux colonnes : un même couple ne peut pas apparaître deux fois.

### Ne rien répéter : la normalisation

Pourquoi ne pas tout mettre dans une seule grande table, en recopiant le nom et l'atelier de la machine sur chaque ligne de pièce ? Imagine : la presse déménage de l'atelier A à l'atelier B. Il faut alors modifier un million de lignes de pièces. Oublie-en une seule, et la base affirme que la presse est dans deux ateliers à la fois. Laquelle croire ?

La **normalisation** est la discipline qui évite ces incohérences : **chaque information est stockée une seule fois**, à un seul endroit, et on la retrouve par les clés. L'atelier de la presse est écrit dans **une** ligne de la table `machines`. Le déménagement se fait en une seule mise à jour, et tout le reste suit.

> **Exemple**
>
> Ton carnet d'adresses stocke l'adresse de chaque ami une seule fois. Tu ne recopies pas l'adresse de Léa sur chaque invitation que tu lui envoies : sinon, le jour où elle déménage, la moitié de tes invitations partent à l'ancienne adresse.

On s'autorise parfois à recopier des données (on parle de **dénormalisation**), pour accélérer des analyses très lourdes. Mais c'est un choix conscient, documenté, jamais un oubli.

### Les contraintes et les transactions

La base peut se protéger elle-même contre les données absurdes, grâce à des **contraintes** :

- `NOT NULL` : valeur obligatoire ;
- `UNIQUE` : pas de doublon, par exemple pour le nom d'une machine ;
- `CHECK` : une condition à respecter, comme `CHECK (longueur > 0)`.

Une donnée qui viole une contrainte est **refusée**, quel que soit le programme qui l'envoie. C'est une ligne de défense en plus de la validation de l'API.

Enfin, certaines opérations vont ensemble. Déplacer 50 pièces du stock A vers le stock B, c'est retirer 50 de A **et** ajouter 50 à B. Si le serveur tombe entre les deux, 50 pièces disparaissent dans la nature ! Une **transaction** regroupe plusieurs opérations en un bloc indivisible : soit **toutes** réussissent (`COMMIT`), soit **aucune** n'est appliquée (`ROLLBACK`). Les bases relationnelles garantissent ce comportement, résumé par l'acronyme ACID (atomicité, cohérence, isolation, durabilité).

### Les index : retrouver vite

Pour trouver les pièces de la machine 3 parmi dix millions, la base devrait, sans aide, examiner les lignes une par une. Un **index** (*index*) est une structure annexe, triée, qui permet de sauter directement aux bonnes lignes, comme l'index à la fin d'un livre :

```sql
CREATE INDEX idx_pieces_machine ON pieces (machine_id);
```

Il fonctionne comme la recherche dichotomique du premier monde : un nombre d'étapes qui grandit très lentement avec la taille de la table. Mais il a un prix : il prend de la place, et chaque écriture doit aussi le mettre à jour. On indexe donc les colonnes souvent utilisées dans les `WHERE` et les `JOIN`, pas toutes les colonnes. Les clés primaires, elles, sont indexées automatiquement.

### Dans l'usine Atlas : PostgreSQL et le schéma du registre

Le registre de production utilise **PostgreSQL**, un SGBD libre, robuste et très répandu, qui écoute par défaut sur le port 5432. Son schéma :

```text
machines (id PK, nom UNIQUE NOT NULL, atelier)
    │ 1
    │ N
pieces (id PK, machine_id FK → machines.id, longueur CHECK > 0, produite_le)
    │ 1
    │ N
controles (id PK, piece_id FK → pieces.id, verdict, controle_le)

operateurs (id PK, nom) ── habilitations (operateur_id FK, machine_id FK) ── machines
```

Côté Python, l'API parle à PostgreSQL avec une bibliothèque comme `psycopg`, ou à travers un **ORM** comme SQLAlchemy, qui permet de manipuler les lignes comme des objets Python. Et quand le schéma doit évoluer (une nouvelle colonne, une nouvelle table), on écrit une **migration** : un petit script versionné dans Git, qui applique le changement de la même façon sur l'ordinateur du développeur, sur le serveur de test et en production.

### En résumé

- On **modélise** d'abord : entités, attributs, liens, sur un schéma discuté avec l'équipe.
- `CREATE TABLE` définit les colonnes et leurs types ; `NOT NULL` et `DEFAULT` précisent les règles.
- La **clé primaire** identifie chaque ligne de façon unique ; la **clé étrangère** pointe vers la clé primaire d'une autre table, et la base vérifie le lien.
- Un lien **un-à-plusieurs** se fait par une clé étrangère ; un lien **plusieurs-à-plusieurs**, par une table d'association.
- La **normalisation** stocke chaque information une seule fois.
- Contraintes (`UNIQUE`, `CHECK`) et **transactions** (tout ou rien) protègent les données ; les **index** accélèrent les recherches.

Prochain chapitre : les tests automatisés, pour vérifier ton code à chaque changement.

---

<a id="se-tests"></a>

## Chapitre 7 · Tests automatisés

*Vérifier son code avec pytest à chaque changement.* Environ 10 min de lecture.

### Pourquoi tester automatiquement ?

Tu modifies la fonction qui calcule la cadence du registre. Tu l'essaies sur un exemple : ça marche. Tu fusionnes. Le lendemain, le rapport mensuel affiche n'importe quoi : ta modification a cassé un cas que tu n'avais pas essayé. Ce genre de bug, introduit dans du code qui fonctionnait, s'appelle une **régression** (à ne pas confondre avec la régression du machine learning, que tu rencontreras plus tard).

Vérifier tout à la main après chaque changement ? Avec dix fonctions, c'est pénible. Avec mille, c'est impossible. La solution : des **tests automatisés**, de petits programmes qui vérifient que ton code fait ce qu'il doit, et qu'on relance en une commande, des centaines de fois par jour.

Un bon jeu de tests, c'est un **filet de sécurité** : tu peux modifier, améliorer, réorganiser ton code sans crainte. Si quelque chose casse, un test te le dit dans la minute, au lieu qu'un client te le dise dans un mois.

> **Le mot d'Archi**
>
> Sans tests, je change une ligne et je prie. Avec des tests, je change une ligne et je lance `pytest`. C'est moins mystique, mais beaucoup plus efficace.

### Ton premier test avec pytest

Un test, c'est une fonction qui appelle ton code et **vérifie** le résultat avec `assert`, que tu as découvert au chapitre sur les erreurs :

```python
def cadence(pieces, heures):
    return round(pieces / heures, 1)

def test_cadence():
    assert cadence(1437, 7) == 205.3
    assert cadence(100, 4) == 25.0

test_cadence()       # pytest le fera pour toi
print("test réussi")
```

Dans un vrai projet, on utilise l'outil **pytest** (`pip install pytest`). Ses conventions sont simples :

- les tests sont rangés dans des fichiers dont le nom commence par `test_`, par exemple `test_registre.py` ;
- chaque fonction de test a un nom qui commence par `test_` ;
- on lance **tous** les tests avec la commande `pytest`, dans le dossier du projet.

```text
$ pytest
test_registre.py ....F                                   [100%]
FAILED test_registre.py::test_cadence_zero - ZeroDivisionError
4 passed, 1 failed in 0.12s
```

Chaque point est un test réussi, chaque `F` un échec, avec le nom du test et l'erreur. Tu n'appelles pas toi-même les fonctions de test : pytest les trouve et les exécute toutes.

### Quels cas tester ?

Tester une seule valeur ne prouve pas grand-chose. Pour chaque fonction, pense à trois familles de cas :

1. **le cas normal** : une entrée ordinaire, le résultat attendu ;
2. **les cas limites** : les **bornes** et les valeurs extrêmes. Une liste vide, zéro, une seule valeur, et surtout les valeurs **pile sur un seuil** ;
3. **les cas d'erreur** : une entrée invalide doit être refusée proprement.

Les bugs se cachent aux bornes. Une fonction qui accepte les longueurs « entre 99,5 et 100,5 inclus » doit être testée avec 99.5 et 100.5 exactement, et avec des valeurs juste à côté. Un `<` écrit à la place d'un `<=` passe inaperçu avec 100, mais pas avec 99.5.

> **À retenir**
>
> Un test qui ne peut jamais échouer ne sert à rien. Demande-toi toujours : « si le code avait tel bug, est-ce que l'un de mes tests le verrait ? »

### Tester qu'une erreur est bien levée

Quand une fonction doit refuser une donnée, on teste qu'elle lève bien l'exception prévue. Avec pytest, on écrit :

```python pytest
import pytest

def test_seuil_negatif():
    with pytest.raises(ValueError):
        regler_seuil(-5)
```

Le test réussit seulement si le bloc lève une `ValueError`. En Python pur, sans pytest, on obtient le même effet avec `try` :

```python
def regler_seuil(seuil):
    if seuil < 0:
        raise ValueError("seuil négatif")
    return seuil

def test_seuil_negatif():
    try:
        regler_seuil(-5)
    except ValueError:
        return                     # l'erreur attendue est arrivée : test réussi
    assert False, "regler_seuil(-5) aurait dû lever une ValueError"

test_seuil_negatif()
print("test réussi")
```

### Préparer les données : les fixtures

Beaucoup de tests ont besoin du même décor : un registre avec trois machines, un fichier de mesures... Plutôt que de le recopier dans chaque test, pytest propose les **fixtures** : des fonctions qui préparent ce décor, et que les tests reçoivent en paramètre.

```python pytest
import pytest

@pytest.fixture
def registre():
    return {1: {"machine": "presse", "longueur": 100.2}}

def test_lecture(registre):
    assert registre[1]["machine"] == "presse"

def test_ajout(registre):
    registre[2] = {"machine": "four", "longueur": 99.9}
    assert len(registre) == 2
```

pytest appelle la fixture **pour chaque test** : chaque test reçoit un registre tout neuf. C'est essentiel : un test ne doit **jamais** dépendre d'un autre, ni de l'ordre dans lequel ils s'exécutent. Ici, l'ajout fait dans `test_ajout` n'affecte aucun autre test. Pour les fichiers, la fixture prédéfinie `tmp_path` fournit un dossier temporaire, effacé après le test.

### Tests unitaires, d'intégration, de bout en bout

On distingue trois niveaux de tests, souvent représentés en **pyramide** :

- à la base, beaucoup de **tests unitaires** : ils vérifient une fonction isolée. Rapides (des millisecondes), précis, ils disent exactement ce qui casse ;
- au milieu, des **tests d'intégration** : ils vérifient que plusieurs morceaux marchent ensemble, par exemple l'API et la base de données ;
- au sommet, quelques **tests de bout en bout** (*end-to-end*) : ils pilotent l'application comme un vrai utilisateur, dans un navigateur. Très réalistes, mais lents et plus fragiles.

FastAPI fournit un client de test qui envoie de vraies requêtes à ton API, sans lancer de serveur :

```python fastapi
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_piece_introuvable():
    reponse = client.get("/v1/pieces/999")
    assert reponse.status_code == 404
```

### Écrire le test d'abord

Une méthode célèbre inverse l'ordre habituel : on écrit le **test avant le code**. C'est le développement piloté par les tests (*Test-Driven Development*, TDD), en trois temps :

1. **rouge** : écrire un test pour la fonctionnalité voulue. Il échoue, forcément : le code n'existe pas encore ;
2. **vert** : écrire le code minimal qui fait passer le test ;
3. **refactoriser** : améliorer le code (le rendre plus clair, plus rapide) en gardant tous les tests verts.

Même sans pratiquer le TDD au quotidien, adopte au moins ce réflexe : **pour corriger un bug, écris d'abord un test qui le reproduit**. Tu vérifies qu'il échoue, tu corriges, il passe. Et ce bug ne reviendra jamais en douce : le test montera la garde.

### La couverture, et ses limites

La **couverture de code** (*code coverage*) mesure la part des lignes de ton code exécutées par les tests : avec l'outil `pytest-cov`, tu obtiens un pourcentage par fichier.

C'est un bon indicateur pour repérer le code **jamais testé**. Mais ce n'est pas une preuve de qualité : un test qui exécute une ligne sans rien vérifier la « couvre » quand même. 100 % de couverture avec des `assert` mal choisis ne garantit pas l'absence de bugs. Vise des tests **pertinents** sur ce qui compte (les règles métier, les calculs, les cas d'erreur), plutôt qu'un chiffre.

### Dans l'usine Atlas

Les tests du registre tournent automatiquement sur chaque pull request, grâce à l'intégration continue vue avec GitHub : une croix rouge, et la fusion est bloquée.

Les règles de sécurité ont droit à un traitement de faveur : la fonction qui décide d'arrêter le robot est testée sur **tous** les cas de sa table de vérité, et chaque seuil sur ses bornes exactes. Une régression à cet endroit-là ne coûte pas seulement un rapport faux.

Et d'ailleurs, cette académie elle-même a ses tests : tests unitaires du moteur, contrôle automatique de chaque exercice et de chaque exemple de cours, et tests de bout en bout dans un navigateur. Chaque exercice de code que tu as résolu cachait quelques `assert`.

### En résumé

- Les **tests automatisés** vérifient le code à chaque changement et attrapent les **régressions**.
- Avec **pytest** : des fichiers `test_*.py`, des fonctions `test_*`, des `assert`, et la commande `pytest`.
- On teste le cas normal, les **cas limites** (bornes, liste vide, zéro) et les cas d'erreur (`pytest.raises`).
- Les **fixtures** préparent un décor neuf pour chaque test ; les tests sont indépendants.
- Pyramide : beaucoup de tests **unitaires**, moins d'**intégration**, quelques **bout en bout**.
- **TDD** : rouge, vert, refactoriser ; pour un bug, d'abord un test qui le reproduit.
- La **couverture** repère le code non testé, mais ne prouve pas l'absence de bugs.

Prochain chapitre : l'architecture logicielle, pour organiser un programme qui grandit.

---

<a id="se-archi"></a>

## Chapitre 8 · Architecture logicielle

*Couches, responsabilités, interfaces et principes de conception.* Environ 11 min de lecture.

### Le plat de spaghettis

Au début, le registre tenait dans un seul fichier de cent lignes. Puis on a ajouté l'export CSV, les alertes, les statistiques, la base de données, les droits des opérateurs... Un an plus tard, le fichier fait 4 000 lignes. La route HTTP calcule la cadence, écrit du SQL, envoie un e-mail et formate un PDF. Changer le format d'une date casse l'envoi des alertes. Personne n'ose plus rien toucher.

Les développeurs ont un nom pour ce genre de code : le **plat de spaghettis**. Tout est emmêlé avec tout.

L'**architecture logicielle** (*software architecture*), c'est l'art d'organiser un programme en **parties** qui ont chacune un rôle clair, et de décider **comment elles communiquent**. Une bonne architecture rend le code :

- **compréhensible** : on sait où chercher ;
- **testable** : on vérifie chaque partie séparément ;
- **modifiable** : on change une partie sans casser les autres.

C'est ici que ton futur métier commence vraiment : un architecte IA fait exactement ce travail, à l'échelle de systèmes entiers.

### Les couches : chacun son métier

L'organisation la plus classique découpe une application en **couches** (*layers*), empilées :

1. la **couche de présentation**, ici l'**API** : elle reçoit les requêtes HTTP, vérifie leur forme et renvoie les réponses. Elle ne contient aucune règle de l'usine ;
2. la **couche service**, ou **métier** : elle applique les règles de l'usine (une pièce hors tolérance est rejetée, la cadence se calcule ainsi, une alerte part au-delà de 5 % de rejets) ;
3. la **couche d'accès aux données** : elle lit et écrit dans la base. C'est le seul endroit où l'on trouve du SQL.

Chaque couche ne parle qu'à celle du dessous : l'API appelle le service, le service appelle l'accès aux données. Jamais l'inverse.

> **Exemple**
>
> Au restaurant, le serveur prend la commande en salle (la présentation), le cuisinier prépare le plat selon la recette (le métier), le magasinier gère la réserve (les données). Le serveur ne cuisine pas, et le cuisinier ne vient pas prendre les commandes. Si on change de fournisseur, seul le magasinier est concerné.

### Une seule responsabilité

À l'intérieur des couches, chaque module, chaque classe et chaque fonction devrait avoir **une seule responsabilité** : une seule raison de changer. C'est le principe que tu appliquais déjà avec les fonctions courtes qui font une seule chose.

Deux mots résument une bonne découpe :

- **forte cohésion** (*cohesion*) : ce qui est dans un même module va ensemble. Le module `alertes.py` ne contient que ce qui concerne les alertes ;
- **faible couplage** (*coupling*) : les modules dépendent peu les uns des autres. On peut modifier l'un sans devoir modifier les autres.

Le plat de spaghettis, c'est l'inverse : une cohésion faible (tout est partout) et un couplage fort (tout dépend de tout).

### Dépendre d'un contrat, pas d'un détail

Le service a besoin d'enregistrer des pièces. Doit-il savoir que c'est dans PostgreSQL, dans la table `pieces`, avec telle requête SQL ? Non ! Il a seulement besoin de « quelque chose qui sait enregistrer une pièce ». Ce « quelque chose », défini par les méthodes qu'il offre, s'appelle une **interface** : un contrat, comme celui d'une API.

Et plutôt que de créer lui-même sa connexion à la base, le service **reçoit** son dépôt de données en paramètre. C'est l'**injection de dépendance** (*dependency injection*) :

```python
class DepotMemoire:
    """Un dépôt qui garde les pièces en mémoire : parfait pour les tests."""
    def __init__(self):
        self.pieces = []

    def ajouter(self, piece):
        self.pieces.append(piece)
        return len(self.pieces)

def enregistrer_piece(depot, longueur):
    """Le service : il applique la règle, puis confie la pièce au dépôt, quel qu'il soit."""
    verdict = "conforme" if abs(longueur - 100) <= 0.5 else "rejet"
    return depot.ajouter({"longueur": longueur, "verdict": verdict})

depot = DepotMemoire()
print(enregistrer_piece(depot, 100.2), depot.pieces)
```

En production, on passe au service un `DepotPostgres`, qui a les **mêmes méthodes** mais écrit en SQL. Dans les tests, on passe un `DepotMemoire`, sans base de données ni réseau : les tests sont instantanés. Le service, lui, ne voit pas la différence. Le jour où l'usine change de base, on écrit un nouveau dépôt, et le service ne bouge pas d'une ligne.

### Quelques principes qui sauvent

Les développeurs se transmettent quelques maximes, souvent sous forme d'acronymes :

- **DRY** (*Don't Repeat Yourself*) : ne pas dupliquer la même logique. Une règle écrite à deux endroits finit toujours par diverger ;
- **KISS** (*Keep It Simple, Stupid*) : garder la solution la plus simple qui marche ;
- **YAGNI** (*You Aren't Gonna Need It*) : ne pas coder aujourd'hui ce dont on aura « peut-être » besoin un jour. Il y a de fortes chances que ce jour n'arrive jamais, ou que le besoin soit différent ;
- **séparation des préoccupations** (*separation of concerns*) : chaque partie s'occupe d'un seul aspect du problème.

> **Le mot d'Archi**
>
> Un jour, j'ai construit un système de plugins ultra-flexible pour pouvoir changer la couleur de mes yeux. Il m'a fallu trois semaines. Je ne l'ai utilisé qu'une fois. YAGNI. L'architecture, c'est aussi savoir ne pas en faire trop.

### Isoler la logique : le cœur pur

Une fonction **pure** ne fait que calculer : son résultat dépend seulement de ses paramètres, et elle n'a aucun **effet de bord** (*side effect*) : elle n'affiche rien, ne lit aucun fichier, n'appelle aucun réseau, ne modifie rien autour d'elle.

```python
def verdict(longueur, cible=100, tolerance=0.5):
    return "conforme" if abs(longueur - cible) <= tolerance else "rejet"

print(verdict(100.2), verdict(100.6))   # conforme rejet
```

Les fonctions pures sont un bonheur : faciles à comprendre, à tester (une entrée, une sortie attendue), à réutiliser. La stratégie gagnante consiste à mettre **toutes les règles métier** dans des fonctions pures, au cœur du programme, et à repousser les entrées-sorties (HTTP, base, fichiers) à la **périphérie**, dans des couches fines. On parle parfois d'architecture **hexagonale** : un cœur métier pur, entouré d'adaptateurs vers le monde extérieur.

### Séparer la configuration du code

Le seuil d'alerte, l'adresse de la base, le mot de passe de la base, la clé de l'API météo : ces valeurs **changent d'un environnement à l'autre** (ton ordinateur, le serveur de test, la production) alors que le code, lui, est le même partout. On les sort donc du code, dans la **configuration** : des **variables d'environnement** ou un fichier de configuration.

Pour les secrets, c'est même une obligation : un mot de passe écrit dans le code finit dans Git, donc dans l'historique, donc potentiellement entre de mauvaises mains. Le chapitre sur le déploiement montrera comment faire.

### Dessiner l'architecture

Une architecture se **dessine** : des boîtes pour les composants, des flèches pour les échanges, en précisant ce qui circule (« requête HTTP », « SQL »). Un bon schéma vaut mieux qu'un long discours, et se discute en équipe.

Une méthode populaire, le modèle **C4**, propose plusieurs niveaux de zoom, comme une carte :

1. le **contexte** : le système et ce qui l'entoure (les opérateurs, l'ERP de l'usine, les caméras) ;
2. les **conteneurs** : les grandes pièces techniques (l'API, la base, le tableau de bord) ;
3. les **composants** : l'intérieur d'une pièce (les couches, les modules).

Et chaque décision importante (« pourquoi PostgreSQL et pas une base NoSQL ? ») mérite d'être écrite, avec ses raisons. Tu verras comment dans le dernier monde, avec les dossiers de décision.

### Dans l'usine Atlas : le registre en couches

Le registre a été réorganisé :

```text
registre/
├── api.py        # couche présentation : les routes FastAPI, rien d'autre
├── service.py    # couche métier : verdicts, cadences, alertes (fonctions pures)
├── depot.py      # couche données : DepotPostgres, le seul fichier avec du SQL
├── config.py     # lecture de la configuration (seuils, adresse de la base)
└── tests/        # tests du service avec un DepotMemoire, tests de l'API avec TestClient
```

Résultat : les règles métier se testent en quelques millisecondes, sans base. Le jour où l'usine a voulu ajouter un deuxième canal d'entrée (des fichiers déposés par les machines anciennes), il a suffi d'écrire un petit lecteur qui appelle **le même** service : les règles n'ont pas été dupliquées. Et quand un bug touche les cadences, tout le monde sait qu'il faut regarder `service.py`.

### En résumé

- L'**architecture logicielle** organise un programme en parties au rôle clair, qui communiquent selon des règles précises.
- Trois **couches** classiques : présentation (API), service (règles métier), accès aux données ; chacune n'appelle que celle du dessous.
- Une **seule responsabilité** par élément ; **forte cohésion**, **faible couplage**.
- Dépendre d'une **interface**, et recevoir ses dépendances en paramètre (**injection de dépendance**) : on peut les remplacer, par exemple dans les tests.
- DRY, KISS, YAGNI : simple, sans duplication, sans prévoir l'improbable.
- Règles métier dans des **fonctions pures** ; configuration et secrets hors du code.

Prochain chapitre : Docker, pour emballer ton application avec tout ce dont elle a besoin.

---

<a id="se-docker"></a>

## Chapitre 9 · Docker

*Emballer une application et ses dépendances dans un conteneur.* Environ 10 min de lecture.

### « Ça marche sur ma machine »

Le registre tourne parfaitement sur l'ordinateur du développeur. On l'installe sur le serveur de l'usine... et rien ne va : la version de Python est différente, une bibliothèque système manque, un paquet n'a pas la même version, et le serveur tourne sous Linux alors que le développeur était sous Windows. Une journée perdue à tout réinstaller à la main.

L'environnement virtuel règle une partie du problème (les paquets Python), mais pas le reste : la version de Python elle-même, les bibliothèques du système, les réglages. **Docker** règle tout d'un coup : il emballe l'application **avec tout ce dont elle a besoin** (le système de base, Python, les paquets, le code, la commande de lancement) dans un paquet unique, qui tourne à l'identique partout.

> **Exemple**
>
> Avant les conteneurs maritimes, charger un navire était un casse-tête : des sacs, des tonneaux, des caisses de toutes les tailles. Puis on a inventé la boîte standard, que toutes les grues et tous les camions du monde savent manipuler, quel que soit son contenu. Docker a fait la même chose pour les logiciels. D'ailleurs, son logo est une baleine qui porte des conteneurs.

### Image et conteneur

Deux mots à bien distinguer :

- une **image** (*image*) est un **modèle figé** : un paquet en lecture seule qui contient tout le nécessaire pour lancer l'application ;
- un **conteneur** (*container*) est une **instance** de cette image **en train de tourner**. On peut lancer plusieurs conteneurs à partir de la même image.

Tu reconnais la relation ? C'est exactement celle de la **classe** et de l'**objet** du chapitre sur la programmation orientée objet. L'image est le moule à gaufres, les conteneurs sont les gaufres.

Un conteneur n'est pas une machine virtuelle complète : il partage le noyau du système d'exploitation de la machine hôte, et isole seulement ce qui doit l'être. Résultat : il pèse quelques dizaines ou centaines de mégaoctets au lieu de plusieurs gigaoctets, et il démarre en une seconde au lieu d'une minute.

### Le Dockerfile : la recette

Une image se construit à partir d'une recette, écrite dans un fichier nommé `Dockerfile`, à la racine du projet :

```text
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["fastapi", "run", "main.py", "--port", "8000"]
```

Ligne par ligne :

- `FROM` part d'une **image de base** officielle : ici, un Linux minimal avec Python 3.12 déjà installé ;
- `WORKDIR` choisit le dossier de travail dans l'image, comme un `cd` ;
- `COPY` copie des fichiers du projet vers l'image ;
- `RUN` exécute une commande pendant la construction, ici l'installation des dépendances ;
- `EXPOSE` documente le port sur lequel l'application écoute ;
- `CMD` donne la commande lancée au démarrage de chaque conteneur.

### Les couches et le cache

Chaque instruction du Dockerfile produit une **couche** (*layer*) de l'image. À la construction suivante, Docker **réutilise** les couches qui n'ont pas changé : c'est le **cache**. Mais dès qu'une couche change, toutes celles qui la suivent sont reconstruites.

D'où l'ordre astucieux de notre recette : on copie d'abord **seulement** `requirements.txt` et on installe les dépendances, puis on copie le reste du code. Quand tu modifies ton code (ce qui arrive cent fois par jour), seule la dernière couche est refaite : la construction prend deux secondes. Avec un `COPY . .` en premier, chaque modification d'une virgule relancerait l'installation de tous les paquets, pendant de longues minutes.

Un fichier `.dockerignore`, sur le modèle du `.gitignore`, empêche de copier dans l'image ce qui n'a rien à y faire : `.venv/`, `.git/`, les données, et le fichier `.env`.

### Construire et lancer

Deux commandes, dans le terminal, depuis le dossier du projet :

```text
docker build -t registre:1.0 .
docker run -d -p 8000:8000 --name registre registre:1.0
```

- `docker build` construit l'image à partir du Dockerfile du dossier courant (le point final), et lui donne un nom et une version, son **tag** : `registre:1.0` ;
- `docker run` lance un conteneur. L'option `-d` le fait tourner en arrière-plan, `--name` lui donne un nom, et `-p 8000:8000` **relie un port** de ta machine à un port du conteneur, sous la forme `port_hôte:port_conteneur`. Avec `-p 8080:8000`, le registre serait accessible sur le port 8080 de ta machine, alors qu'il écoute sur 8000 dans son conteneur.

Quelques commandes de suivi : `docker ps` liste les conteneurs qui tournent, `docker logs registre` affiche ce que l'application a écrit, `docker stop registre` l'arrête.

### Les données : volumes et variables d'environnement

Un conteneur est **jetable** : on le supprime et on en relance un neuf à chaque nouvelle version. Conséquence : tout ce qui a été écrit **dans** le conteneur disparaît avec lui. Pour garder des données (les fichiers d'une base, par exemple), on monte un **volume** : un espace de stockage qui vit en dehors du conteneur et survit à sa suppression.

```text
docker run -d -v donnees_registre:/app/donnees registre:1.0
```

La configuration, elle, se passe par des **variables d'environnement**, au lancement, et non dans l'image :

```text
docker run -d -e SEUIL_ALERTE=85 --env-file .env registre:1.0
```

> **Attention**
>
> Ne mets **jamais** de secret dans une image : n'importe qui peut récupérer une image et fouiller ses couches. Les mots de passe arrivent au lancement, par l'environnement. La même image peut ainsi tourner en test et en production, avec des secrets différents.

### Plusieurs conteneurs : Docker Compose

Le registre a besoin de son API **et** d'une base PostgreSQL. Plutôt que de lancer chaque conteneur à la main, on les décrit ensemble dans un fichier `compose.yaml` :

```text
services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://atlas:secret@db:5432/registre
    depends_on:
      - db
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: atlas
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: registre
    volumes:
      - donnees:/var/lib/postgresql/data
volumes:
  donnees:
```

Une seule commande démarre tout : `docker compose up`. Compose crée un réseau privé où les services se trouvent **par leur nom** : l'API joint la base à l'adresse `db:5432`, comme un nom de domaine. (Le mot de passe écrit ici en clair est acceptable sur l'ordinateur du développeur ; en production, il viendrait d'un gestionnaire de secrets.)

### Partager une image : les registres

Une image construite peut être envoyée dans un **registre d'images** (*container registry*), comme Docker Hub ou le registre de GitHub, puis téléchargée sur n'importe quel serveur avec `docker pull`. C'est d'ailleurs de là que viennent `python:3.12-slim` et `postgres:16`.

Une image est **immuable** : `registre:1.0` contiendra toujours exactement la même chose. On teste donc une image, puis on déploie **cette même image** en production, octet pour octet. Fini le « ça marchait en test ».

> **Le mot d'Archi**
>
> Le jour où j'ai découvert Docker, j'ai mis ma machine à café dans un conteneur. Le café n'est pas meilleur, mais il est exactement le même sur toutes les machines de l'usine. C'est déjà ça.

### Dans l'usine Atlas

Le registre tourne désormais avec Docker Compose sur le serveur de l'usine : un conteneur pour l'API, un pour PostgreSQL, un volume pour les données. Chaque nouvelle version est une nouvelle image taguée (`registre:1.4`), testée puis déployée telle quelle. Revenir à la version précédente prend une commande : relancer `registre:1.3`.

Bientôt, le modèle d'IA de contrôle qualité tournera lui aussi dans un conteneur, avec accès à la carte graphique. Et quand il faudra faire tourner des dizaines de conteneurs sur plusieurs serveurs, un orchestrateur prendra le relais : Kubernetes, que tu découvriras dans le monde sur l'architecture.

### En résumé

- **Docker** emballe une application avec tout son environnement : elle tourne à l'identique partout.
- Une **image** est un modèle figé ; un **conteneur** est une instance qui tourne (comme une classe et un objet).
- Le **Dockerfile** est la recette : `FROM`, `WORKDIR`, `COPY`, `RUN`, `EXPOSE`, `CMD`.
- Les couches sont mises en **cache** : on installe les dépendances avant de copier le code.
- `docker build -t nom:version .` construit ; `docker run -p hôte:conteneur` lance et relie les ports.
- Les **volumes** gardent les données ; la configuration et les secrets arrivent par l'**environnement**, jamais dans l'image.
- **Docker Compose** lance plusieurs services ensemble ; ils se joignent par leur nom.

Prochain chapitre : mettre en ligne et documenter un projet.

---

<a id="se-deploiement"></a>

## Chapitre 10 · Déploiement et documentation

*Mettre en ligne, documenter un projet, écrire un README.* Environ 11 min de lecture.

### Du portable à la production

Ton registre est versionné, testé, bien architecturé et emballé dans une image Docker. Dernière étape : le mettre **en service**, là où les opérateurs de l'usine vont s'en servir chaque jour. C'est le **déploiement** (*deployment*).

Un logiciel professionnel vit dans plusieurs **environnements** :

1. le **développement** : l'ordinateur du développeur, où tout peut casser ;
2. le **test**, ou **préproduction** (*staging*) : une copie fidèle de la production, où l'on vérifie chaque version avant de la livrer ;
3. la **production** : le vrai système, utilisé par les vrais utilisateurs, avec les vraies données. Ici, une panne arrête une ligne de fabrication.

La règle d'or : on construit **une seule fois** l'artefact (l'image Docker `registre:1.0.0`), puis on fait passer **ce même artefact** d'un environnement à l'autre. Seule la configuration change. Ce qui a été testé est exactement ce qui part en production.

### La configuration par l'environnement

Entre les environnements, presque rien ne doit changer... sauf la configuration : l'adresse de la base, le niveau des journaux, les seuils, les clés des services externes. Une méthode très suivie, résumée dans un manifeste nommé *The Twelve-Factor App*, recommande de tout passer par des **variables d'environnement** :

```python
import os

port = int(os.environ.get("PORT", "8000"))           # 8000 si la variable n'existe pas
seuil = float(os.environ.get("SEUIL_ALERTE", "80"))
debug = os.environ.get("DEBUG") == "1"
print(port, seuil, debug)
```

`os.environ` se comporte comme un dictionnaire, dont toutes les valeurs sont du **texte** : il faut les convertir, et prévoir une valeur par défaut.

Sur ton ordinateur, on range souvent ces variables dans un fichier `.env`, chargé au démarrage. Ce fichier contient des secrets : il est dans le `.gitignore`. On commite à la place un fichier `.env.example`, qui liste les variables attendues **sans leurs vraies valeurs** :

```text
PORT=8000
SEUIL_ALERTE=80
DATABASE_URL=postgresql://utilisateur:motdepasse@hote:5432/registre
```

Un nouveau développeur copie `.env.example` en `.env`, remplit ses valeurs, et c'est parti.

### Les secrets

Mots de passe, clés d'API, certificats : les **secrets** méritent un soin particulier.

- Jamais dans le code, jamais dans Git, jamais dans une image Docker, jamais dans les journaux.
- En production, ils sont rangés dans un **gestionnaire de secrets** (*secret manager*), un coffre-fort fourni par le cloud ou par un outil dédié, qui les distribue aux applications au démarrage.
- Chaque application n'a accès qu'aux secrets **dont elle a besoin** : c'est le principe du **moindre privilège**.
- Un secret qui a fuité est un secret **à changer**, immédiatement. Le supprimer du fichier ne suffit pas.

### Numéroter les versions

Chaque version livrée porte un numéro. La convention la plus répandue, le **versionnage sémantique** (*semantic versioning*), utilise trois nombres : **MAJEUR.MINEUR.CORRECTIF**, par exemple `2.3.1`.

| Changement | Exemple | Nouvelle version |
|---|---|---|
| correction de bug, rien d'autre | arrondi corrigé | 2.3.1 devient **2.3.2** |
| nouvelle fonctionnalité compatible | export CSV ajouté | 2.3.1 devient **2.4.0** |
| changement **incompatible** | un champ supprimé de l'API | 2.3.1 devient **3.0.0** |

Le numéro informe donc les utilisateurs : un passage de 2.x à 3.0 les prévient que quelque chose risque de casser chez eux. Dans Git, on marque la version avec une **étiquette** : `git tag v2.3.2`. Et un fichier `CHANGELOG.md` résume, pour chaque version, ce qui a changé.

### Mettre en ligne sans tout casser

Remplacer brutalement l'ancienne version par la nouvelle, c'est accepter une coupure, et parier que tout ira bien. Les équipes professionnelles utilisent des stratégies plus prudentes :

- la **mise à jour progressive** (*rolling update*) : les serveurs sont remplacés un par un, le service ne s'interrompt jamais ;
- le déploiement **bleu-vert** (*blue-green*) : deux environnements de production complets, l'ancien (bleu) et le nouveau (vert). On prépare le vert tranquillement, puis on bascule tout le trafic d'un coup. Problème ? On rebascule sur le bleu en une seconde ;
- le déploiement **canari** (*canary*) : on envoie d'abord une petite part du trafic, 5 % par exemple, vers la nouvelle version, et on surveille. Si tout va bien, on augmente progressivement. (Le nom vient des canaris que les mineurs emportaient au fond des mines pour détecter les gaz : un sacrifice pour la sécurité de tous.)

Dans tous les cas, deux outils sont indispensables : un **point de santé** (*health check*), une route comme `GET /sante` qui répond « je vais bien » si l'application et sa base fonctionnent, et un **plan de retour arrière** (*rollback*) testé : relancer la version précédente doit prendre une minute.

> **Le mot d'Archi**
>
> Règle non écrite de tous les informaticiens : on ne déploie pas le vendredi à 17 h. Sinon, le week-end devient un week-end de dépannage. J'ai essayé une fois. Je m'en souviens encore.

### Le README : la porte d'entrée

Le fichier `README.md`, à la racine du dépôt, est la première chose qu'on lit en découvrant un projet. Il répond aux questions d'un nouveau venu, dans cet ordre :

```text
# Registre de production Atlas

À quoi ça sert : enregistrer les pièces produites et leurs contrôles qualité.

## Installation
pip install -r requirements.txt   (ou : docker compose up)

## Lancement
fastapi dev main.py, puis http://127.0.0.1:8000/docs

## Tests
pytest

## Configuration
Voir .env.example : PORT, SEUIL_ALERTE, DATABASE_URL.

## Contribuer
Une branche par sujet, une pull request relue, des tests qui passent.
```

Un bon README permet à quelqu'un de lancer le projet **en dix minutes**, sans poser de question. S'il faut appeler le développeur pour démarrer, le README a raté sa mission.

### Documenter le reste

Le README n'est que l'entrée. Un projet sérieux documente aussi :

- le **code** : des noms clairs et des docstrings, comme tu l'as appris ;
- l'**API** : générée automatiquement par FastAPI sur `/docs` ;
- l'**architecture** : un schéma des composants et des échanges ;
- les **décisions** importantes, avec leurs raisons (tu verras les dossiers de décision dans le dernier monde) ;
- l'**exploitation** : un **guide d'exploitation** (*runbook*) qui dit quoi faire quand quelque chose casse. « Le registre ne répond plus : vérifier `/sante`, lire les journaux, redémarrer le conteneur, sinon revenir à la version précédente. »

Cette documentation vit **dans le dépôt**, à côté du code, et se met à jour dans les mêmes pull requests. Une documentation rangée ailleurs est une documentation en retard.

### Savoir ce qui se passe : les journaux

En production, personne ne regarde l'écran du serveur. Pour savoir ce que fait l'application, elle écrit des **journaux** (*logs*). En Python, on utilise le module `logging` plutôt que `print` :

```python
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("registre")

log.info("Pièce enregistrée : id=%s machine=%s", 43, "presse-01")
log.warning("Taux de rejet élevé : %s %%", 6.2)
log.error("Base de données injoignable")
```

Chaque message a un **niveau** (`DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`), l'heure et un format régulier. En production, on garde `INFO` et au-dessus ; pendant une enquête, on peut passer en `DEBUG`. Les journaux sont collectés et cherchables : « montre-moi toutes les erreurs de la nuit dernière ». Et bien sûr, jamais de secret ni de donnée personnelle dans un journal.

### Dans l'usine Atlas : la mise en service du registre

Pour la version 1.0.0 du registre, l'équipe suit sa procédure :

1. étiqueter la version dans Git (`v1.0.0`) et construire l'image `registre:1.0.0`, une seule fois ;
2. la déployer en préproduction, avec une copie anonymisée des données, et lancer les tests de bout en bout ;
3. la déployer en production un mardi matin, pendant une période de faible activité ;
4. surveiller `/sante`, les journaux et le taux d'erreurs pendant une heure ;
5. garder `registre:0.9.3` prête à être relancée en cas de problème.

Le README explique comment tout lancer, et le guide d'exploitation est imprimé dans la salle de contrôle. Quand l'équipe de nuit a un doute, elle sait quoi faire sans réveiller personne.

### En résumé

- Trois environnements : **développement**, **test** (préproduction), **production** ; on y fait passer le **même** artefact.
- La **configuration** passe par des **variables d'environnement** ; `.env` reste hors de Git, `.env.example` le documente.
- Les **secrets** vivent dans un gestionnaire de secrets, avec le moindre privilège ; un secret qui fuit se change.
- **Versionnage sémantique** : MAJEUR (rupture), MINEUR (nouveauté compatible), CORRECTIF (correction).
- Déployer prudemment : mise à jour progressive, **bleu-vert**, **canari** ; un point de santé et un plan de retour arrière.
- Le **README** permet de lancer le projet en dix minutes ; le guide d'exploitation dit quoi faire en cas de panne.
- `logging` plutôt que `print` : niveaux, horodatage, jamais de secret.

Fin du monde du génie logiciel ! Prochaine étape : le Boss, puis le projet du registre de production.

---
