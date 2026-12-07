## « Ça marche sur ma machine » {#probleme}
Le registre tourne parfaitement sur l'ordinateur du développeur. On l'installe sur le serveur de l'usine... et rien ne va : la version de Python est différente, une bibliothèque système manque, un paquet n'a pas la même version, et le serveur tourne sous Linux alors que le développeur était sous Windows. Une journée perdue à tout réinstaller à la main.

L'environnement virtuel règle une partie du problème (les paquets Python), mais pas le reste : la version de Python elle-même, les bibliothèques du système, les réglages. **Docker** règle tout d'un coup : il emballe l'application **avec tout ce dont elle a besoin** (le système de base, Python, les paquets, le code, la commande de lancement) dans un paquet unique, qui tourne à l'identique partout.

:::exemple
Avant les conteneurs maritimes, charger un navire était un casse-tête : des sacs, des tonneaux, des caisses de toutes les tailles. Puis on a inventé la boîte standard, que toutes les grues et tous les camions du monde savent manipuler, quel que soit son contenu. Docker a fait la même chose pour les logiciels. D'ailleurs, son logo est une baleine qui porte des conteneurs.
:::

## Image et conteneur {#conteneur}
Deux mots à bien distinguer :

- une **image** (*image*) est un **modèle figé** : un paquet en lecture seule qui contient tout le nécessaire pour lancer l'application ;
- un **conteneur** (*container*) est une **instance** de cette image **en train de tourner**. On peut lancer plusieurs conteneurs à partir de la même image.

Tu reconnais la relation ? C'est exactement celle de la **classe** et de l'**objet** du chapitre sur la programmation orientée objet. L'image est le moule à gaufres, les conteneurs sont les gaufres.

Un conteneur n'est pas une machine virtuelle complète : il partage le noyau du système d'exploitation de la machine hôte, et isole seulement ce qui doit l'être. Résultat : il pèse quelques dizaines ou centaines de mégaoctets au lieu de plusieurs gigaoctets, et il démarre en une seconde au lieu d'une minute.

## Le Dockerfile : la recette {#dockerfile}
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

## Les couches et le cache {#cache}
Chaque instruction du Dockerfile produit une **couche** (*layer*) de l'image. À la construction suivante, Docker **réutilise** les couches qui n'ont pas changé : c'est le **cache**. Mais dès qu'une couche change, toutes celles qui la suivent sont reconstruites.

D'où l'ordre astucieux de notre recette : on copie d'abord **seulement** `requirements.txt` et on installe les dépendances, puis on copie le reste du code. Quand tu modifies ton code (ce qui arrive cent fois par jour), seule la dernière couche est refaite : la construction prend deux secondes. Avec un `COPY . .` en premier, chaque modification d'une virgule relancerait l'installation de tous les paquets, pendant de longues minutes.

Un fichier `.dockerignore`, sur le modèle du `.gitignore`, empêche de copier dans l'image ce qui n'a rien à y faire : `.venv/`, `.git/`, les données, et le fichier `.env`.

## Construire et lancer {#commandes}
Deux commandes, dans le terminal, depuis le dossier du projet :

```text
docker build -t registre:1.0 .
docker run -d -p 8000:8000 --name registre registre:1.0
```

- `docker build` construit l'image à partir du Dockerfile du dossier courant (le point final), et lui donne un nom et une version, son **tag** : `registre:1.0` ;
- `docker run` lance un conteneur. L'option `-d` le fait tourner en arrière-plan, `--name` lui donne un nom, et `-p 8000:8000` **relie un port** de ta machine à un port du conteneur, sous la forme `port_hôte:port_conteneur`. Avec `-p 8080:8000`, le registre serait accessible sur le port 8080 de ta machine, alors qu'il écoute sur 8000 dans son conteneur.

Quelques commandes de suivi : `docker ps` liste les conteneurs qui tournent, `docker logs registre` affiche ce que l'application a écrit, `docker stop registre` l'arrête.

## Les données : volumes et variables d'environnement {#donnees}
Un conteneur est **jetable** : on le supprime et on en relance un neuf à chaque nouvelle version. Conséquence : tout ce qui a été écrit **dans** le conteneur disparaît avec lui. Pour garder des données (les fichiers d'une base, par exemple), on monte un **volume** : un espace de stockage qui vit en dehors du conteneur et survit à sa suppression.

```text
docker run -d -v donnees_registre:/app/donnees registre:1.0
```

La configuration, elle, se passe par des **variables d'environnement**, au lancement, et non dans l'image :

```text
docker run -d -e SEUIL_ALERTE=85 --env-file .env registre:1.0
```

:::attention
Ne mets **jamais** de secret dans une image : n'importe qui peut récupérer une image et fouiller ses couches. Les mots de passe arrivent au lancement, par l'environnement. La même image peut ainsi tourner en test et en production, avec des secrets différents.
:::

## Plusieurs conteneurs : Docker Compose {#compose}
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

## Partager une image : les registres {#registres}
Une image construite peut être envoyée dans un **registre d'images** (*container registry*), comme Docker Hub ou le registre de GitHub, puis téléchargée sur n'importe quel serveur avec `docker pull`. C'est d'ailleurs de là que viennent `python:3.12-slim` et `postgres:16`.

Une image est **immuable** : `registre:1.0` contiendra toujours exactement la même chose. On teste donc une image, puis on déploie **cette même image** en production, octet pour octet. Fini le « ça marchait en test ».

:::archi
Le jour où j'ai découvert Docker, j'ai mis ma machine à café dans un conteneur. Le café n'est pas meilleur, mais il est exactement le même sur toutes les machines de l'usine. C'est déjà ça.
:::

## Dans l'usine Atlas {#usine}
Le registre tourne désormais avec Docker Compose sur le serveur de l'usine : un conteneur pour l'API, un pour PostgreSQL, un volume pour les données. Chaque nouvelle version est une nouvelle image taguée (`registre:1.4`), testée puis déployée telle quelle. Revenir à la version précédente prend une commande : relancer `registre:1.3`.

Bientôt, le modèle d'IA de contrôle qualité tournera lui aussi dans un conteneur, avec accès à la carte graphique. Et quand il faudra faire tourner des dizaines de conteneurs sur plusieurs serveurs, un orchestrateur prendra le relais : Kubernetes, que tu découvriras dans le monde sur l'architecture.

## En résumé {#resume}
- **Docker** emballe une application avec tout son environnement : elle tourne à l'identique partout.
- Une **image** est un modèle figé ; un **conteneur** est une instance qui tourne (comme une classe et un objet).
- Le **Dockerfile** est la recette : `FROM`, `WORKDIR`, `COPY`, `RUN`, `EXPOSE`, `CMD`.
- Les couches sont mises en **cache** : on installe les dépendances avant de copier le code.
- `docker build -t nom:version .` construit ; `docker run -p hôte:conteneur` lance et relie les ports.
- Les **volumes** gardent les données ; la configuration et les secrets arrivent par l'**environnement**, jamais dans l'image.
- **Docker Compose** lance plusieurs services ensemble ; ils se joignent par leur nom.

Prochain chapitre : mettre en ligne et documenter un projet.
