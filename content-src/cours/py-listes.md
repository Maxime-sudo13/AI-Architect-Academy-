## Une rangée de casiers {#creer}
Tu as découvert les listes avec les boucles. Il est temps de les connaître vraiment, car en IA, on passe sa vie à manipuler des collections : des mesures, des images, des phrases, des prédictions.

Une **liste** (*list*) est une rangée de casiers numérotés. Chaque casier contient une valeur, et on peut y ranger n'importe quoi : des nombres, du texte, des booléens, et même d'autres listes.

```python
mesures = [72.5, 75.0, 81.2]
machines = ["Presse-01", "Four-02", "Robot-03"]
fiche = ["Presse-01", 72.5, True]   # des types mélangés : c'est permis
vide = []                           # une liste vide, prête à se remplir
print(len(machines))                # 3
```

Une liste est **ordonnée** (les éléments gardent leur ordre) et **modifiable** : on peut changer, ajouter ou retirer des éléments à tout moment.

## Accéder et modifier : les index {#index}
On accède à un casier par son **index**, entre crochets. On compte à partir de 0, et les index négatifs partent de la fin :

| Index | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Valeur | `"presse"` | `"four"` | `"robot"` | `"tapis"` |
| Index négatif | -4 | -3 | -2 | -1 |

```python
machines = ["presse", "four", "robot", "tapis"]
print(machines[0])    # presse
print(machines[-1])   # tapis : le dernier, sans avoir à connaître la taille
machines[1] = "four électrique"   # on remplace le contenu d'un casier
print(machines)
```

Demander un casier qui n'existe pas, comme `machines[10]`, déclenche une `IndexError`. Avec 4 éléments, les index valides vont de 0 à 3, soit de 0 à `len(machines) - 1`.

## Les tranches : découper une liste {#tranches}
Une **tranche** (*slice*) extrait un morceau de liste avec la notation `[debut:fin]`. Comme pour `range`, le début est inclus et la **fin est exclue** :

```python
mesures = [10, 20, 30, 40, 50]
print(mesures[1:3])   # [20, 30] : les index 1 et 2
print(mesures[:2])    # [10, 20] : depuis le début
print(mesures[3:])    # [40, 50] : jusqu'à la fin
print(mesures[-2:])   # [40, 50] : les deux derniers
```

Si on omet le début, la tranche part du début ; si on omet la fin, elle va jusqu'au bout. La tranche `[-n:]` donne donc les n derniers éléments : très utile pour garder les dernières mesures d'un capteur. Une tranche ne plante jamais si elle déborde : `[1, 2][-5:]` donne simplement `[1, 2]`.

Une tranche crée une **nouvelle** liste : la liste d'origine n'est pas modifiée.

## Ajouter, retirer, chercher {#methodes}
Les listes ont de nombreuses **méthodes**, qui s'appellent avec un point :

| Méthode | Effet |
|---|---|
| `liste.append(x)` | ajoute x à la fin |
| `liste.insert(0, x)` | ajoute x à la position 0, au début |
| `liste.remove(x)` | retire la première valeur égale à x |
| `liste.pop()` | retire le dernier élément et le renvoie |
| `liste.index(x)` | donne la position de x |
| `liste.count(x)` | compte combien de fois x apparaît |

Pour savoir si une valeur est présente, le mot-clé `in` renvoie un booléen :

```python
machines = ["presse", "four"]
machines.append("robot")
print("four" in machines)     # True
print("tapis" in machines)    # False
dernier = machines.pop()
print(dernier, machines)      # robot ['presse', 'four']
```

## Trier {#trier}
Deux façons de trier une liste, et une différence qui piège tout le monde :

- `sorted(liste)` renvoie une **nouvelle liste** triée, et laisse l'originale intacte ;
- `liste.sort()` trie la liste **sur place**, c'est-à-dire qu'elle modifie l'originale, et ne renvoie **rien** (`None`).

```python
mesures = [30, 10, 20]
triees = sorted(mesures)
print(triees, mesures)        # [10, 20, 30] [30, 10, 20]
mesures.sort(reverse=True)    # du plus grand au plus petit
print(mesures)                # [30, 20, 10]
```

:::attention
Le piège : écrire `mesures = mesures.sort()`. Comme `sort()` renvoie `None`, ta liste est remplacée par `None` ! Soit tu écris `mesures.sort()` tout seul, soit `mesures = sorted(mesures)`.
:::

## Attention aux copies {#copie}
Souviens-toi : une variable est une **étiquette** posée sur une valeur. Que se passe-t-il quand on écrit `b = a` avec une liste ?

```python
a = [12, 7, 30]
b = a
b.append(99)
print(a)   # [12, 7, 30, 99] : a a changé aussi !
```

`b = a` ne copie pas la liste : il colle une **deuxième étiquette** sur la **même** liste. Modifier la liste par `b`, c'est donc modifier ce que voit `a`. Pour obtenir une vraie copie, indépendante, on utilise `.copy()` :

```python
a = [12, 7, 30]
b = a.copy()
b.append(99)
print(a, b)   # [12, 7, 30] [12, 7, 30, 99]
```

:::archi
Deux étiquettes, une seule boîte. C'est comme donner le double de tes clés à un ami : s'il repeint le salon, c'est bien ton salon qui change. Si tu veux qu'il fasse ses essais de peinture ailleurs, donne-lui un autre appartement : `.copy()`.
:::

## Les listes en compréhension {#comprehension}
Transformer ou filtrer une liste est si fréquent que Python offre une écriture compacte : la **liste en compréhension** (*list comprehension*).

```python
celsius = [20, 25, 30]
fahrenheit = [c * 9 / 5 + 32 for c in celsius]
print(fahrenheit)   # [68.0, 77.0, 86.0]
```

Elle se lit presque comme une phrase : « la liste de `c * 9 / 5 + 32` **pour chaque** `c` **dans** `celsius` ». On peut ajouter un filtre avec `if` :

```python
mesures = [72, 85, 90, 64]
chaudes = [m for m in mesures if m > 80]
print(chaudes)   # [85, 90]
```

C'est exactement la boucle avec accumulateur du chapitre sur les boucles, en une seule ligne :

```python
mesures = [72, 85, 90, 64]
chaudes = []
for m in mesures:
    if m > 80:
        chaudes.append(m)
print(chaudes)   # [85, 90]
```

Utilise la compréhension pour les transformations simples ; dès que la logique se complique, la boucle classique reste plus lisible.

## Les tuples : des listes figées {#tuples}
Un **tuple** ressemble à une liste, mais s'écrit avec des **parenthèses**, et surtout, il est **non modifiable** (*immutable*) : une fois créé, on ne peut ni changer, ni ajouter, ni retirer d'élément.

```python
position = (48.85, 2.35)      # latitude, longitude
print(position[0])            # 48.85
lat, lon = position           # le « déballage » : deux variables d'un coup
print(lat, lon)
```

On l'utilise pour des données qui vont ensemble et ne doivent pas bouger : des coordonnées, un couple (machine, température), une date. Le tuple sert aussi à **renvoyer plusieurs valeurs** depuis une fonction :

```python
def extremes(mesures):
    return min(mesures), max(mesures)   # un tuple de deux valeurs

mini, maxi = extremes([72, 85, 64])
print(mini, maxi)   # 64 85
```

Et voici l'astuce préférée des développeurs Python pour échanger deux variables : `a, b = b, a`.

## Dans l'usine Atlas {#usine}
Les listes sont partout dans le système de l'usine :

- les mesures d'un capteur s'accumulent dans une liste, avec `append` ;
- la tranche `mesures[-10:]` donne les dix dernières, pour calculer une **moyenne glissante** qui lisse le bruit du capteur ;
- `sorted` classe les machines de la plus chaude à la plus froide pour le tableau de bord ;
- une compréhension convertit d'un coup en nombres toutes les mesures reçues sous forme de texte : `[float(t) for t in textes]`.

Et en IA, une image n'est rien d'autre qu'une grande liste de nombres : tu y reviendras avec NumPy.

## En résumé {#resume}
- Une **liste** est ordonnée et modifiable ; les index partent de 0, et -1 désigne le dernier élément.
- Les **tranches** `[debut:fin]` extraient un morceau, fin exclue : `liste[-3:]` donne les 3 derniers.
- `append`, `insert`, `remove`, `pop` modifient la liste ; `in` teste la présence d'une valeur.
- `sorted()` renvoie une nouvelle liste triée ; `sort()` trie sur place et renvoie `None`.
- `b = a` ne copie pas : utilise `a.copy()`.
- `[expr for x in liste if condition]` construit une liste en une ligne.
- Un **tuple** est une liste non modifiable, idéal pour renvoyer plusieurs valeurs.

Prochain chapitre : les dictionnaires, pour retrouver une valeur par son nom plutôt que par sa position.
