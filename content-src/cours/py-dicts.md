## Retrouver une valeur par son nom {#pourquoi}
Imagine les températures des machines de l'usine rangées dans deux listes : les noms dans l'une, les températures dans l'autre, au même index. Pour connaître la température du four, il faut d'abord chercher la position de « four » dans la première liste, puis lire la même position dans la seconde. C'est fastidieux, et la moindre erreur de décalage mélange tout.

Le **dictionnaire** (*dictionary*, ou `dict`) règle le problème : il associe directement une **clé** (*key*) à une **valeur** (*value*). On retrouve la valeur par son nom, pas par sa position.

:::exemple
Un vrai dictionnaire associe un mot à sa définition : tu cherches « octet », tu lis la définition. Le répertoire de ton téléphone associe un nom à un numéro. Personne ne cherche « le contact numéro 47 » !
:::

## Créer et lire un dictionnaire {#creer}
Un dictionnaire s'écrit entre **accolades**, avec des paires `clé: valeur` séparées par des virgules :

```python
machine = {"nom": "Presse-01", "temperature": 72.5, "en_marche": True}
print(machine["nom"])           # Presse-01
print(machine["temperature"])   # 72.5
print(len(machine))             # 3 : le nombre de paires
```

On lit une valeur en donnant sa clé entre crochets. Si la clé n'existe pas, Python lève une `KeyError`. Pour lire sans risque, on utilise la méthode `get`, qui renvoie `None`, ou une valeur par défaut de ton choix, quand la clé est absente :

```python
machine = {"nom": "Presse-01", "temperature": 72.5}
print(machine.get("vitesse"))       # None
print(machine.get("vitesse", 0))    # 0 : la valeur par défaut
print("nom" in machine)             # True : in teste la présence d'une clé
```

Tu reconnais cette écriture ? C'est presque exactement le **JSON** du chapitre sur le web. Un objet JSON se transforme naturellement en dictionnaire Python, et inversement.

## Ajouter, modifier, supprimer {#modifier}
Pour ajouter une paire ou modifier une valeur, la syntaxe est la même : on affecte une valeur à une clé.

```python
machine = {"nom": "Presse-01", "temperature": 72.5}
machine["temperature"] = 75     # la clé existe : sa valeur est remplacée
machine["atelier"] = "B"        # la clé n'existe pas : elle est créée
del machine["atelier"]          # supprime la paire
print(machine)
```

Deux règles importantes :

- les clés sont **uniques** : un dictionnaire ne peut pas contenir deux fois la même clé. Affecter une clé existante **remplace** sa valeur ;
- les clés doivent être non modifiables : des textes, des nombres ou des tuples, mais pas des listes. Les valeurs, elles, peuvent être n'importe quoi.

## Parcourir un dictionnaire {#parcourir}
Une boucle `for` sur un dictionnaire parcourt ses **clés**. Trois méthodes permettent de choisir ce qu'on parcourt :

| Méthode | Donne |
|---|---|
| `d.keys()` | les clés |
| `d.values()` | les valeurs |
| `d.items()` | les paires (clé, valeur) |

La plus utile est `items()`, qu'on combine avec le déballage de tuples vu dans le chapitre précédent :

```python
temperatures = {"four": 210, "presse": 72, "robot": 95}
for machine, t in temperatures.items():
    print(f"{machine} : {t} °C")
print(max(temperatures.values()))   # 210
```

Depuis Python 3.7, un dictionnaire garde ses paires dans l'**ordre** où elles ont été ajoutées.

## Compter avec un dictionnaire {#compter}
Voici l'un des usages les plus fréquents des dictionnaires : **compter** des occurrences. Pour compter les défauts par type, on part d'un dictionnaire vide, et pour chaque défaut, on augmente son compteur de 1 :

```python
defauts = ["rayure", "bosse", "rayure", "fissure"]
compte = {}
for d in defauts:
    compte[d] = compte.get(d, 0) + 1
print(compte)   # {'rayure': 2, 'bosse': 1, 'fissure': 1}
```

L'astuce est dans `compte.get(d, 0)` : si le défaut n'a jamais été vu, on part de 0 ; sinon, on reprend sa valeur actuelle. Puis on ajoute 1. C'est l'accumulateur du chapitre sur les boucles, avec un compteur par clé.

## Des structures imbriquées {#imbriques}
Les vraies données ont souvent plusieurs niveaux : une **liste de dictionnaires**, par exemple, représente un tableau, avec une ligne par élément :

```python
parc = [
    {"nom": "four", "temperature": 210, "capteurs": ["chaleur"]},
    {"nom": "presse", "temperature": 72, "capteurs": ["vibration", "chaleur"]},
]
print(parc[1]["nom"])            # presse
print(parc[1]["capteurs"][0])    # vibration
for m in parc:
    print(m["nom"], m["temperature"])
```

On lit de gauche à droite : `parc[1]` est le deuxième dictionnaire, `["capteurs"]` sa liste de capteurs, `[0]` le premier capteur de cette liste. C'est exactement la structure qu'on reçoit d'une API en JSON.

## Les ensembles : sans doublons {#ensembles}
Un **ensemble** (*set*) est une collection **sans doublons** et **sans ordre**. Il s'écrit aussi avec des accolades, mais sans paires clé-valeur :

```python
alertes = ["four", "presse", "four", "robot"]
uniques = set(alertes)
print(uniques)             # {'four', 'presse', 'robot'}, dans un ordre quelconque
print("robot" in uniques)  # True, et très rapide même sur un million d'éléments
```

Convertir une liste en ensemble est la façon la plus simple d'en **retirer les doublons**. Les ensembles savent aussi faire les opérations de la logique :

```python
hier = {"four", "presse"}
aujourdhui = {"presse", "robot"}
print(hier | aujourdhui)   # union : en alerte hier OU aujourd'hui
print(hier & aujourdhui)   # intersection : en alerte hier ET aujourd'hui
print(aujourdhui - hier)   # différence : nouvelles alertes du jour
```

:::attention
`{}` crée un **dictionnaire** vide, pas un ensemble vide ! Pour un ensemble vide, écris `set()`.
:::

## Dans l'usine Atlas {#usine}
Le système de l'usine s'appuie sur les dictionnaires à chaque étape :

- le **registre** des machines associe un identifiant à une fiche : `registre["presse-01"]["seuil"]` ;
- le **comptage** des défauts par type indique quel réglage corriger en priorité ;
- la configuration de chaque capteur arrive en JSON, et devient un dictionnaire en une ligne ;
- un ensemble compare les machines en alerte hier et aujourd'hui pour repérer les nouvelles.

## En résumé {#resume}
- Un **dictionnaire** associe des **clés** uniques à des **valeurs** : `{"nom": "Presse-01"}`.
- `d[cle]` lit une valeur (`KeyError` si absente) ; `d.get(cle, defaut)` lit sans risque.
- `d[cle] = valeur` ajoute ou modifie ; `del d[cle]` supprime ; `in` teste la présence d'une clé.
- `for cle, valeur in d.items():` parcourt les paires.
- Le motif de comptage : `compte[x] = compte.get(x, 0) + 1`.
- Un **ensemble** (`set`) n'a pas de doublons ; `set(liste)` les retire. `{}` est un dictionnaire vide, `set()` un ensemble vide.

Prochain chapitre : les fichiers, pour que tes données survivent à la fin du programme.
