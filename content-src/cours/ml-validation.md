## Ne pas noter un élève sur des exercices qu'il connaît déjà {#examen}
Un professeur donne à ses élèves vingt exercices corrigés pour réviser. Le jour de l'examen, il leur redonne... exactement les mêmes vingt exercices. Tout le monde a 20 sur 20. Le professeur a-t-il mesuré ce que ses élèves savent faire ? Non : il a mesuré leur mémoire.

Évaluer un modèle sur les données qui ont servi à l'entraîner, c'est la même erreur. Le modèle a pu les **mémoriser**, et son score sera trop optimiste. Ce qui compte, souviens-toi, c'est la capacité à **généraliser** : bien prédire sur des données jamais vues. Pour la mesurer honnêtement, il faut mettre des données **de côté**, et ne jamais les montrer au modèle pendant son apprentissage.

## Entraînement, validation, test {#decoupage}
On découpe donc les données en trois parties, qui ont chacune un rôle précis :

1. le jeu d'**entraînement** (*training set*), souvent 70 % des données : le modèle y ajuste ses paramètres ;
2. le jeu de **validation** (*validation set*), environ 15 % : on s'en sert pour **choisir** entre plusieurs modèles, et pour régler leurs **hyperparamètres** ;
3. le **jeu de test** (*test set*), environ 15 % : on ne l'utilise **qu'une seule fois**, à la toute fin, pour mesurer la performance finale.

Un **hyperparamètre** (*hyperparameter*) est un réglage choisi **avant** l'entraînement, et que le modèle n'apprend pas lui-même : le nombre de voisins à regarder, la profondeur maximale d'un arbre, le pas d'apprentissage. On les règle en comparant les scores sur le jeu de validation.

Pourquoi un jeu de test en plus de la validation ? Parce qu'à force de choisir ce qui marche le mieux sur la validation, on finit par s'adapter à elle, un peu comme si on avait entrevu l'examen. Le test, intact jusqu'au bout, donne l'estimation honnête.

:::retenir
Le jeu de test est un coffre-fort : on ne l'ouvre qu'une fois, à la fin. Si on regarde son score, qu'on modifie le modèle, et qu'on le regarde à nouveau, il est devenu un deuxième jeu de validation, et on n'a plus d'estimation honnête.
:::

## Mélanger et stratifier {#aleatoire}
Si les données sont rangées dans un ordre particulier (toutes les pannes à la fin du fichier, par exemple), découper sans réfléchir mettrait toutes les pannes dans le test. On **mélange** donc les exemples au hasard avant de les découper, avec une graine fixée pour pouvoir refaire exactement le même découpage.

Quand une classe est rare, on **stratifie** : on découpe de façon à garder la même proportion de chaque classe dans chaque jeu. Avec 1 % de pannes, un découpage purement aléatoire pourrait laisser un jeu de test avec trois pannes seulement, ou aucune.

```python sklearn
from sklearn.model_selection import train_test_split

X_ent, X_test, y_ent, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)
```

## Les données dans le temps {#temps}
Attention, le mélange aléatoire est **interdit** pour les données qui évoluent dans le temps : mesures de capteurs, ventes, cours de bourse. Le modèle servira à prédire le **futur** à partir du **passé**. Si on mélange les dates, le modèle s'entraîne sur des mesures de mars pour « prédire » janvier : il a vu l'avenir, et son score est faux.

Pour une série chronologique, on découpe **par le temps** : on s'entraîne sur le passé (par exemple 2024 et 2025), et on teste sur la période suivante (le début de 2026). C'est exactement la situation réelle du modèle une fois en service.

```python
mesures = list(range(10))        # 10 jours, dans l'ordre chronologique
coupure = int(len(mesures) * 0.8)
entrainement, test = mesures[:coupure], mesures[coupure:]
print(entrainement, test)        # le passé pour apprendre, les 2 derniers jours pour tester
```

## La validation croisée {#croisee}
Avec peu de données, un seul découpage est fragile : le score dépend beaucoup des exemples tombés par hasard dans la validation. La **validation croisée** (*cross-validation*) à k plis répète l'expérience :

1. on découpe les données en k parts, les **plis** (*folds*), souvent 5 ;
2. on entraîne k fois : à chaque fois, un pli différent sert à la validation, et les k − 1 autres à l'entraînement ;
3. on obtient k scores, dont on fait la **moyenne**, et dont l'**écart** dit si le modèle est stable.

Chaque exemple sert ainsi **une fois** à la validation, et k − 1 fois à l'entraînement. C'est plus long (k entraînements au lieu d'un), mais bien plus fiable. Pour des séries chronologiques, on utilise une variante qui respecte l'ordre du temps : chaque pli de validation vient après ses données d'entraînement.

## La fuite de données {#fuite}
La **fuite de données** (*data leakage*) est l'erreur la plus traîtresse du machine learning : une information qui ne sera **pas disponible** au moment de la prédiction réelle se glisse dans l'entraînement. Le score mesuré est magnifique... et s'effondre en production. Les cas classiques :

- **une caractéristique du futur** : pour prédire une panne, utiliser « la date de la réparation » ou « le coût de l'intervention ». Ces informations n'existent qu'**après** la panne ! Le modèle triche ;
- **une préparation faite sur toutes les données** : calculer la moyenne et l'écart-type de la standardisation sur l'ensemble des données, test compris. Le jeu d'entraînement contient alors un peu d'information sur le test (on l'avait signalé dans le chapitre sur la préparation des données) ;
- **des doublons** ou des quasi-doublons à cheval entre l'entraînement et le test ;
- **un même groupe des deux côtés** : les mesures de la presse n° 7 dans l'entraînement **et** dans le test. Le modèle apprend à reconnaître la presse n° 7 plutôt que des règles générales, et échouera sur une machine neuve. On découpe alors **par groupe** : toutes les mesures d'une machine vont du même côté.

:::attention
Un score trop beau pour être vrai l'est souvent. Devant 99,8 % de réussite sur un problème difficile, le premier réflexe d'un professionnel n'est pas de fêter : c'est de chercher la fuite.
:::

## Toujours comparer à une référence {#reference}
Un score seul ne veut rien dire. 92 % de bonnes réponses, c'est excellent... sauf si 93 % des pièces sont conformes, et qu'une règle qui dit toujours « conforme » fait mieux ! On compare donc toujours le modèle à une **référence** (*baseline*) très simple :

- en classification : prédire toujours la classe la plus fréquente ;
- en régression : prédire toujours la moyenne ;
- pour une série chronologique : prédire que demain ressemblera à aujourd'hui ;
- ou la règle métier utilisée jusqu'ici.

Un modèle qui ne bat pas nettement sa référence ne mérite pas d'être déployé, quelle que soit sa sophistication.

## Dans l'usine Atlas {#usine}
Pour le prédicteur de pannes, l'équipe a défini son protocole de validation **avant** d'entraîner le moindre modèle :

- découpage **par le temps** : entraînement sur 2024 et 2025, validation sur les six premiers mois de 2026, test sur les mois suivants ;
- vérification sur des **machines jamais vues** : trois machines entières sont réservées au test, pour mesurer si le modèle s'adapte à une machine neuve ;
- **aucune caractéristique postérieure** au jour de la prédiction : une revue de chaque colonne a écarté « durée de l'arrêt » et « pièce remplacée » ;
- standardisation apprise sur l'entraînement seulement ;
- et une référence : la règle actuelle des techniciens (« inspecter si la vibration dépasse 6 mm/s »), que le modèle doit battre.

## En résumé {#resume}
- On n'évalue jamais un modèle sur ses données d'entraînement : il faut des données **jamais vues**.
- Trois jeux : **entraînement** (apprendre), **validation** (choisir le modèle et ses **hyperparamètres**), **test** (mesurer une seule fois, à la fin).
- On mélange et on **stratifie** ; mais pour des données dans le temps, on découpe **par le temps**.
- La **validation croisée** à k plis : chaque exemple valide une fois ; on moyenne les k scores.
- La **fuite de données** : une information indisponible au moment de la prédiction entre dans l'entraînement (caractéristique du futur, préparation sur tout, doublons, mêmes groupes des deux côtés).
- On compare toujours à une **référence** simple.

Prochain chapitre : les métriques, pour choisir comment mesurer la qualité d'un modèle.
