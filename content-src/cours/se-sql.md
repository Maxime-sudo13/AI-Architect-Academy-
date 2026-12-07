## Une base de données relationnelle {#base}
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

## Lire : SELECT et FROM {#select}
La requête de base lit des colonnes dans une table :

```sql
SELECT nom, temperature FROM machines;
```

Elle renvoie toutes les lignes de la table, avec seulement les colonnes demandées. Pour toutes les colonnes, on écrit `SELECT *`. Le point-virgule termine la requête.

Par convention, on écrit les mots-clés SQL en MAJUSCULES et les noms de tables et de colonnes en minuscules. SQL s'en moque, mais tes collègues te remercieront.

## Filtrer : WHERE {#where}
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

## Trier et limiter : ORDER BY et LIMIT {#trier}
`ORDER BY` trie le résultat, par ordre croissant par défaut, ou décroissant avec `DESC`. `LIMIT` garde seulement les premières lignes :

```sql
SELECT nom, temperature
FROM machines
ORDER BY temperature DESC
LIMIT 2;
```

Résultat : les deux machines les plus chaudes, four puis robot. Une requête peut s'écrire sur plusieurs lignes : c'est plus lisible.

:::attention
Sans `ORDER BY`, une base ne garantit **aucun ordre** : les lignes peuvent sortir dans un ordre différent d'une fois sur l'autre. Si l'ordre compte, demande-le.
:::

## Résumer : COUNT, AVG et GROUP BY {#agregats}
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

## Croiser deux tables : JOIN {#join}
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

## Écrire : INSERT, UPDATE et DELETE {#modifier}
Trois commandes modifient les données :

```sql
INSERT INTO pieces (machine_id, longueur, conforme) VALUES (1, 100.3, true);

UPDATE machines SET temperature = 75 WHERE nom = 'presse';

DELETE FROM pieces WHERE id = 2;
```

:::attention
Un `UPDATE` ou un `DELETE` **sans** `WHERE` s'applique à **toutes** les lignes de la table. `DELETE FROM pieces;` vide la table entière, sans confirmation. Le réflexe des professionnels : écrire d'abord le `SELECT` avec le même `WHERE`, vérifier les lignes visées, et seulement ensuite le transformer en `UPDATE` ou en `DELETE`.
:::

## Le danger de l'injection SQL {#injection}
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

:::archi
Il paraît qu'une école a un élève nommé « Robert'); DROP TABLE eleves; -- ». Ses parents l'appellent Bobby. L'informatique de l'école, elle, l'appelle « la catastrophe ». Paramètre tes requêtes.
:::

## Dans l'usine Atlas {#usine}
Le tableau de bord de l'usine pose ses questions en SQL à la base du registre :

- les rejets du jour par machine : un `WHERE` sur la date, un `GROUP BY machine` et un `COUNT(*)` ;
- la température moyenne par heure : un `AVG` groupé par heure ;
- les machines sans aucune production : un `LEFT JOIN` entre machines et pièces.

Les requêtes de l'API, elles, sont toutes paramétrées : les postes des opérateurs envoient des données, jamais du SQL.

## En résumé {#resume}
- Une base **relationnelle** range les données dans des **tables** (lignes et colonnes) ; on l'interroge en **SQL**, un langage déclaratif.
- `SELECT colonnes FROM table WHERE condition ORDER BY colonne DESC LIMIT n;`
- `COUNT`, `AVG`, `SUM`, `MIN`, `MAX` résument ; `GROUP BY` calcule par groupe ; `HAVING` filtre les groupes.
- `JOIN ... ON` combine deux tables grâce à une colonne commune.
- `INSERT`, `UPDATE`, `DELETE` modifient les données ; jamais d'`UPDATE` ni de `DELETE` sans `WHERE` vérifié.
- Contre l'**injection SQL** : toujours des **requêtes paramétrées**.

Prochain chapitre : concevoir une base de données, avec ses tables, ses clés et ses relations.
