## Modéliser avant de coder {#modeliser}
Tu sais interroger une base. Mais qui a décidé qu'il y aurait une table `machines` et une table `pieces`, avec ces colonnes-là ? Quelqu'un a **conçu** la base. Ce travail de conception s'appelle la **modélisation** des données, et c'est un vrai métier d'architecte : une base mal conçue au départ empoisonne un projet pendant des années.

On commence toujours sur papier, en trois questions :

1. **Quelles sont les choses** dont on veut garder la trace ? On les appelle les **entités** : des machines, des pièces, des contrôles qualité, des opérateurs.
2. **Que veut-on savoir** sur chacune ? Ce sont ses **attributs** : le nom et l'atelier d'une machine, la longueur et la date de fabrication d'une pièce.
3. **Comment sont-elles liées** ? Une machine produit des pièces ; un contrôle porte sur une pièce ; un opérateur est habilité sur des machines.

Chaque entité deviendra une table, chaque attribut une colonne, et chaque lien... une clé. On y vient.

:::astuce
Dessine ton modèle : une boîte par entité, avec ses attributs, et des flèches pour les liens. Ce schéma, qu'on appelle un diagramme entité-relation, se discute avec l'équipe et le métier bien avant d'écrire la moindre ligne de SQL. Une flèche gommée coûte moins cher qu'une base migrée.
:::

## Colonnes et types {#types}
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

## La clé primaire : une identité unique {#cle-primaire}
Deux pièces peuvent avoir la même longueur, la même machine et la même date. Comment les distinguer ? Chaque table a une colonne spéciale, la **clé primaire** (*primary key*), dont la valeur est **unique** et **jamais vide** : elle identifie chaque ligne de façon certaine.

Le plus souvent, c'est un simple numéro `id`, attribué automatiquement par la base à chaque nouvelle ligne (en PostgreSQL : `id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY`). On parle de clé **technique**. On pourrait utiliser une information du métier, comme le numéro de série de la machine, mais c'est risqué : le jour où le fournisseur change de format de numéro, toute la base tremble.

:::retenir
Une clé primaire ne change jamais, et un identifiant supprimé n'est jamais réutilisé : sinon, de vieilles références pointeraient soudain vers une autre ligne.
:::

## La clé étrangère : relier les tables {#cle-etrangere}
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

## Un-à-plusieurs, plusieurs-à-plusieurs {#relations}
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

## Ne rien répéter : la normalisation {#normalisation}
Pourquoi ne pas tout mettre dans une seule grande table, en recopiant le nom et l'atelier de la machine sur chaque ligne de pièce ? Imagine : la presse déménage de l'atelier A à l'atelier B. Il faut alors modifier un million de lignes de pièces. Oublie-en une seule, et la base affirme que la presse est dans deux ateliers à la fois. Laquelle croire ?

La **normalisation** est la discipline qui évite ces incohérences : **chaque information est stockée une seule fois**, à un seul endroit, et on la retrouve par les clés. L'atelier de la presse est écrit dans **une** ligne de la table `machines`. Le déménagement se fait en une seule mise à jour, et tout le reste suit.

:::exemple
Ton carnet d'adresses stocke l'adresse de chaque ami une seule fois. Tu ne recopies pas l'adresse de Léa sur chaque invitation que tu lui envoies : sinon, le jour où elle déménage, la moitié de tes invitations partent à l'ancienne adresse.
:::

On s'autorise parfois à recopier des données (on parle de **dénormalisation**), pour accélérer des analyses très lourdes. Mais c'est un choix conscient, documenté, jamais un oubli.

## Les contraintes et les transactions {#contraintes}
La base peut se protéger elle-même contre les données absurdes, grâce à des **contraintes** :

- `NOT NULL` : valeur obligatoire ;
- `UNIQUE` : pas de doublon, par exemple pour le nom d'une machine ;
- `CHECK` : une condition à respecter, comme `CHECK (longueur > 0)`.

Une donnée qui viole une contrainte est **refusée**, quel que soit le programme qui l'envoie. C'est une ligne de défense en plus de la validation de l'API.

Enfin, certaines opérations vont ensemble. Déplacer 50 pièces du stock A vers le stock B, c'est retirer 50 de A **et** ajouter 50 à B. Si le serveur tombe entre les deux, 50 pièces disparaissent dans la nature ! Une **transaction** regroupe plusieurs opérations en un bloc indivisible : soit **toutes** réussissent (`COMMIT`), soit **aucune** n'est appliquée (`ROLLBACK`). Les bases relationnelles garantissent ce comportement, résumé par l'acronyme ACID (atomicité, cohérence, isolation, durabilité).

## Les index : retrouver vite {#index}
Pour trouver les pièces de la machine 3 parmi dix millions, la base devrait, sans aide, examiner les lignes une par une. Un **index** (*index*) est une structure annexe, triée, qui permet de sauter directement aux bonnes lignes, comme l'index à la fin d'un livre :

```sql
CREATE INDEX idx_pieces_machine ON pieces (machine_id);
```

Il fonctionne comme la recherche dichotomique du premier monde : un nombre d'étapes qui grandit très lentement avec la taille de la table. Mais il a un prix : il prend de la place, et chaque écriture doit aussi le mettre à jour. On indexe donc les colonnes souvent utilisées dans les `WHERE` et les `JOIN`, pas toutes les colonnes. Les clés primaires, elles, sont indexées automatiquement.

## Dans l'usine Atlas : PostgreSQL et le schéma du registre {#usine}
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

## En résumé {#resume}
- On **modélise** d'abord : entités, attributs, liens, sur un schéma discuté avec l'équipe.
- `CREATE TABLE` définit les colonnes et leurs types ; `NOT NULL` et `DEFAULT` précisent les règles.
- La **clé primaire** identifie chaque ligne de façon unique ; la **clé étrangère** pointe vers la clé primaire d'une autre table, et la base vérifie le lien.
- Un lien **un-à-plusieurs** se fait par une clé étrangère ; un lien **plusieurs-à-plusieurs**, par une table d'association.
- La **normalisation** stocke chaque information une seule fois.
- Contraintes (`UNIQUE`, `CHECK`) et **transactions** (tout ou rien) protègent les données ; les **index** accélèrent les recherches.

Prochain chapitre : les tests automatisés, pour vérifier ton code à chaque changement.
