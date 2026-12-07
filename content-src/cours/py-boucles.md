## Répéter sans copier-coller {#pourquoi}
Le capteur de la presse envoie une mesure de température par minute. En une journée, ça fait 1 440 mesures. Tu veux toutes les vérifier ? Avec ce que tu sais, il faudrait écrire 1 440 fois le même `if`. Tes doigts ne te diraient pas merci, et ton code serait illisible.

Les **boucles** (*loops*) règlent le problème : on écrit les instructions **une seule fois**, et Python les répète autant de fois qu'il faut. C'est la troisième brique de tout algorithme, la **répétition**, après la séquence et la condition.

Python propose deux boucles :

- `for` (« pour ») : **pour chaque** élément d'une collection, fais ceci ;
- `while` (« tant que ») : **tant que** la condition est vraie, recommence.

Mais d'abord, il nous faut une collection à parcourir.

## Un premier aperçu des listes {#listes}
Une **liste** (*list*) range plusieurs valeurs dans une seule variable, entre crochets, séparées par des virgules :

```python
mesures = [12, 7, 30, 1]
print(mesures)        # [12, 7, 30, 1]
print(len(mesures))   # 4 : le nombre d'éléments
```

Chaque élément a une **position**, qu'on appelle son **index**. Attention, piège : on compte à partir de **0**, pas de 1.

```python
mesures = [12, 7, 30, 1]
print(mesures[0])    # 12 : le premier
print(mesures[1])    # 7 : le deuxième
print(mesures[-1])   # 1 : le dernier (les index négatifs partent de la fin)
```

Pour ajouter un élément à la fin d'une liste, on utilise la méthode `append` :

```python
alertes = []           # une liste vide
alertes.append(85)
alertes.append(91)
print(alertes)         # [85, 91]
```

Il y a beaucoup plus à dire sur les listes : ce sera le sujet d'un chapitre entier. Pour les boucles, ça suffit.

## La boucle for : chaque élément, un par un {#for}
La boucle `for` parcourt une collection et exécute son bloc **une fois pour chaque élément** :

```python
mesures = [72, 85, 64]
for m in mesures:
    print(f"Mesure : {m} °C")
print("Toutes les mesures sont affichées")
```

Chaque tour de boucle s'appelle une **itération** (*iteration*). À chaque tour, la variable `m` prend la valeur de l'élément suivant : 72 au premier tour, 85 au deuxième, 64 au troisième. Puis la boucle s'arrête d'elle-même, et le programme continue après le bloc.

Même syntaxe que le `if` : deux-points, puis bloc indenté. Le nom de la variable de boucle est libre, choisis-en un parlant : `for m in mesures`, `for machine in machines`, `for piece in pieces`.

:::astuce
On peut aussi parcourir un texte, caractère par caractère : `for lettre in "ATLAS":` fait cinq tours.
:::

## Compter avec range {#range}
Pour répéter une action un nombre précis de fois, on utilise `range()`, qui produit une suite de nombres entiers :

| Écriture | Nombres produits |
|---|---|
| `range(5)` | 0, 1, 2, 3, 4 |
| `range(2, 6)` | 2, 3, 4, 5 |
| `range(0, 10, 2)` | 0, 2, 4, 6, 8 (de 2 en 2) |

Comme pour les index, on commence à 0, et **la borne de fin est exclue** : `range(5)` s'arrête à 4. Cela fait bien 5 nombres.

```python
for i in range(3):
    print(f"Bip numéro {i}")
```

Ce programme affiche « Bip numéro 0 », « Bip numéro 1 », « Bip numéro 2 ».

## L'accumulateur : additionner, compter, collecter {#accumulateur}
La boucle devient vraiment utile avec un **accumulateur** (*accumulator*) : une variable créée **avant** la boucle, et mise à jour **à chaque tour**.

Pour additionner :

```python
mesures = [12, 7, 30, 1]
total = 0                 # avant la boucle : on part de zéro
for m in mesures:
    total += m            # à chaque tour : on ajoute la mesure
print(total)              # 50
```

Pour compter les éléments qui vérifient une condition, on combine boucle et `if` :

```python
temperatures = [72, 85, 90, 64]
nb_chaudes = 0
for t in temperatures:
    if t > 80:
        nb_chaudes += 1
print(nb_chaudes)   # 2
```

Pour **collecter** des éléments dans une nouvelle liste, on part d'une liste vide et on ajoute avec `append` :

```python
temperatures = [72, 85, 90, 64]
chaudes = []
for t in temperatures:
    if t > 80:
        chaudes.append(t)
print(chaudes)   # [85, 90]
```

Et tu te souviens de l'algorithme du maximum, au chapitre sur les algorithmes ? Le voici en Python :

```python
mesures = [12, 45, 7, 60, 33]
maximum = mesures[0]          # le premier comme maximum provisoire
for m in mesures:
    if m > maximum:
        maximum = m           # un nouveau champion
print(maximum)                # 60
```

:::retenir
Le schéma de l'accumulateur : 1. initialiser **avant** la boucle ; 2. mettre à jour **dans** la boucle ; 3. utiliser le résultat **après** la boucle. Si tu initialises dans la boucle, ton compteur repart à zéro à chaque tour.
:::

## Connaître la position : enumerate {#enumerate}
Parfois, on a besoin de la valeur **et** de sa position. Par exemple : « à quelle heure la cadence a-t-elle été la plus forte ? ». La fonction `enumerate` donne les deux à chaque tour :

```python
cadences = [180, 205, 199]
for i, c in enumerate(cadences):
    print(f"Heure {i} : {c} pièces")
```

À chaque tour, `i` reçoit l'index (0, puis 1, puis 2) et `c` la valeur. Une autre façon de faire, plus ancienne, passe par `range` et les index :

```python
cadences = [180, 205, 199]
for i in range(len(cadences)):
    print(f"Heure {i} : {cadences[i]} pièces")
```

Les deux marchent ; `enumerate` est plus lisible.

## La boucle while : tant que {#while}
La boucle `while` répète son bloc **tant que** sa condition est vraie. On l'utilise quand on ne sait pas à l'avance combien de tours il faudra :

```python
niveau = 0
while niveau < 100:
    niveau += 15
    print(f"Remplissage : {niveau} %")
print("Cuve pleine")
```

Python vérifie la condition **avant chaque tour**. Ici, le niveau monte de 15 en 15 : 15, 30... jusqu'à 105. Là, `niveau < 100` devient faux, et la boucle s'arrête.

:::attention
Si la condition ne devient **jamais** fausse, la boucle ne s'arrête jamais : c'est une **boucle infinie** (*infinite loop*). Le grand classique : oublier de faire évoluer la variable testée, par exemple oublier `niveau += 15`. Dans un terminal, Ctrl + C interrompt le programme ; dans l'académie, Python s'arrête de lui-même au bout d'un moment et te signale une boucle infinie probable.
:::

## Sortir ou sauter : break et continue {#break-continue}
Deux instructions permettent de piloter une boucle de l'intérieur :

- `break` **sort immédiatement** de la boucle, sans finir les tours restants ;
- `continue` **passe directement au tour suivant**, sans exécuter la fin du bloc.

```python
mesures = [72, -1, 85, 96, 70]
for m in mesures:
    if m < 0:
        continue          # mesure invalide : on l'ignore
    if m > 90:
        print(f"Surchauffe à {m} °C : arrêt de l'analyse")
        break             # inutile d'aller plus loin
    print(f"{m} °C : ok")
```

Ce programme affiche « 72 °C : ok », ignore le -1, affiche « 85 °C : ok », puis s'arrête à 96. Le 70 n'est jamais examiné.

## Dans l'usine Atlas {#usine}
Vérifier des milliers de mesures, analyser chaque image de la journée, traiter tous les fichiers d'un dossier : dans l'usine, presque tout passe par une boucle.

Tu découvriras plus tard des bibliothèques comme NumPy et Pandas, qui traitent un million de valeurs d'un seul coup, bien plus vite qu'une boucle écrite à la main. Mais elles font exactement ce que tu viens d'apprendre, en coulisses. Comprendre la boucle, c'est comprendre ce qu'elles font pour toi.

## En résumé {#resume}
- Une **liste** s'écrit entre crochets ; les index commencent à **0** ; `len()` donne la taille ; `append()` ajoute à la fin.
- `for x in liste:` exécute le bloc une fois pour chaque élément.
- `range(n)` produit 0 à n-1 ; `range(a, b, pas)` aussi, la fin étant toujours exclue.
- Un **accumulateur** s'initialise avant la boucle et se met à jour dedans : `total += x`.
- `enumerate()` donne l'index et la valeur ; `while` répète tant qu'une condition est vraie, gare aux **boucles infinies**.
- `break` sort de la boucle ; `continue` passe au tour suivant.

Prochain chapitre : les fonctions, pour ranger ton code dans des machines réutilisables.
