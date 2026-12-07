## Python, une calculatrice géante {#calculs}
Python calcule comme une calculatrice, avec les opérateurs habituels :

| Opérateur | Opération | Exemple | Résultat |
|---|---|---|---|
| `+` | addition | `7 + 3` | `10` |
| `-` | soustraction | `7 - 3` | `4` |
| `*` | multiplication | `7 * 3` | `21` |
| `/` | division | `7 / 2` | `3.5` |
| `**` | puissance | `2 ** 3` | `8` |

Deux remarques :

- la division `/` donne **toujours** un décimal, même quand elle tombe juste : `10 / 2` vaut `5.0`, pas `5` ;
- les priorités sont celles des maths : la puissance d'abord, puis la multiplication et la division, puis l'addition et la soustraction. `2 + 3 * 4` vaut 14. En cas de doute, ajoute des parenthèses : `(2 + 3) * 4` vaut 20.

```python
pieces = 1437
heures = 7
print(pieces / heures)       # 205.28571428571428
print((72 + 75 + 81) / 3)    # la moyenne de trois mesures : 76.0
print(2 ** 10)               # 1024 : dix bits donnent 1 024 combinaisons
```

## Division entière et reste : // et % {#division}
Deux opérateurs vont te servir bien plus que tu ne l'imagines.

- `//` est la **division entière** : elle donne combien de fois le diviseur tient en entier. `17 // 5` vaut `3`, car 5 tient 3 fois dans 17.
- `%` donne le **reste de la division**, qu'on appelle aussi le **modulo** (*modulo*). `17 % 5` vaut `2`, car 17 = 3 × 5 + 2.

C'est exactement la division que tu faisais à l'école primaire, avec un quotient et un reste.

```python
minutes = 135
print(minutes // 60)   # 2 : deux heures entières
print(minutes % 60)    # 15 : et quinze minutes restantes
```

Quelques usages typiques :

- convertir des minutes en heures et minutes, comme ci-dessus ;
- remplir des cartons : avec 1 437 pièces et des cartons de 12, `1437 // 12` donne 119 cartons pleins, et `1437 % 12` les 9 pièces qui restent ;
- tester si un nombre est pair : `n % 2 == 0` est vrai pour les nombres pairs, car leur reste dans la division par 2 est nul.

## Les raccourcis : +=, -= {#raccourcis}
Modifier une variable à partir de sa propre valeur est si courant qu'il existe des raccourcis :

| Raccourci | Équivaut à |
|---|---|
| `total += 5` | `total = total + 5` |
| `stock -= 2` | `stock = stock - 2` |
| `prix *= 1.2` | `prix = prix * 1.2` |

```python
compteur = 0
compteur += 1
compteur += 1
print(compteur)   # 2
```

Tu les verras partout dans le chapitre sur les boucles, pour compter et additionner.

## Arrondir, et le mystère de 0.1 + 0.2 {#arrondir}
Quelques fonctions toutes prêtes complètent la calculatrice :

- `round(x, 2)` arrondit x à 2 décimales ; `round(x)` à l'entier le plus proche ;
- `abs(-5)` donne la valeur absolue, 5 ;
- `min(3, 7)` et `max(3, 7)` donnent le plus petit et le plus grand.

```python
cadence = 1437 / 7
print(round(cadence, 1))   # 205.3
print(abs(-12.5))          # 12.5
print(max(72, 95, 81))     # 95
```

Et maintenant, un petit mystère. Essaie ceci :

```python
print(0.1 + 0.2)
```

Python répond `0.30000000000000004`. Python serait-il nul en maths ? Non : souviens-toi du chapitre sur le binaire. L'ordinateur stocke les nombres en binaire, et 0.1 ne s'écrit pas exactement en binaire, comme 1/3 ne s'écrit pas exactement en décimal (0.3333...). L'erreur est minuscule, mais elle existe. La solution : arrondir avec `round()` pour afficher, et ne jamais tester l'égalité exacte de deux décimaux calculés.

## Travailler avec du texte {#texte}
Les opérateurs `+` et `*` marchent aussi avec du texte, mais ils n'y font pas la même chose :

- `+` **colle** deux textes bout à bout : c'est la **concaténation** (*concatenation*). `"Presse" + "-01"` donne `"Presse-01"` ;
- `*` **répète** un texte : `"ab" * 3` donne `"ababab"`, et `"-" * 20` trace une jolie ligne.

`len()` donne la longueur d'un texte, en nombre de caractères : `len("Presse-01")` vaut 9.

Les textes ont aussi des **méthodes**, des fonctions qui s'écrivent après un point :

```python
nom = "  presse-01  "
print(nom.strip())            # "presse-01" : sans les espaces autour
print(nom.strip().upper())    # "PRESSE-01" : en majuscules
print("four".replace("f", "F"))  # "Four"
```

:::attention
On ne peut pas coller un texte et un nombre avec `+` : `"Température : " + 72.5` déclenche une `TypeError`, comme au chapitre précédent. Il faut convertir le nombre en texte avec `str(72.5)`... ou, bien mieux, utiliser une f-string, que tu vas découvrir juste après.
:::

## Afficher avec print {#print}
`print()` accepte plusieurs valeurs, séparées par des virgules. Il les affiche à la suite, avec un espace entre chacune, et accepte les nombres comme les textes :

```python
machine = "Presse-01"
temperature = 72.5
print("Machine", machine, "à", temperature, "°C")
print()   # une ligne vide
print("Fin du rapport")
```

C'est pratique pour vérifier rapidement une valeur. Mais pour composer un message propre, avec la ponctuation exactement où tu la veux, il y a mieux.

## Les f-strings : des messages clairs {#fstrings}
Une **f-string** (chaîne formatée, *formatted string*) est un texte précédé de la lettre `f`, dans lequel on insère des valeurs entre accolades `{}` :

```python
machine = "Presse-01"
temperature = 72.5
message = f"Machine {machine} : {temperature} °C"
print(message)   # Machine Presse-01 : 72.5 °C
```

Python remplace chaque `{...}` par sa valeur, convertie en texte automatiquement. Fini les `str()` et les `+` en cascade ! On peut même mettre un calcul entre les accolades, et choisir le nombre de décimales avec `:.1f` (« une décimale ») :

```python
pieces = 1437
heures = 7
print(f"Cadence : {pieces / heures:.1f} pièces par heure")   # Cadence : 205.3 pièces par heure
```

:::retenir
N'oublie pas le `f` devant les guillemets ! Sans lui, Python affiche littéralement `{machine}`, accolades comprises. C'est un oubli si courant qu'Archi a demandé un `f` tatoué sur le bras.
:::

## Dans l'usine Atlas : le rapport de production {#usine}
Le système de l'usine envoie chaque soir un petit rapport à l'opérateur. Tout ce chapitre s'y retrouve :

```python
machine = "Presse-01"
pieces = 1437
heures = 7
duree_arret = 135   # en minutes

cadence = round(pieces / heures, 1)
cartons = pieces // 12
print(f"Rapport {machine}")
print("-" * 20)
print(f"Cadence : {cadence} pièces par heure")
print(f"Cartons pleins : {cartons}, pièces en attente : {pieces % 12}")
print(f"Arrêts : {duree_arret // 60} h {duree_arret % 60} min")
```

Un message clair, avec l'unité et le nom de la machine, fait gagner un temps précieux à l'opérateur. « 205.3 » tout seul ne veut rien dire ; « Cadence : 205.3 pièces par heure » se comprend en une seconde.

## En résumé {#resume}
- Opérateurs : `+`, `-`, `*`, `/` (toujours un décimal), `**` (puissance), avec les priorités des maths.
- `//` donne la **division entière**, `%` le **reste** : `17 // 5` vaut 3, `17 % 5` vaut 2.
- `total += 5` est un raccourci pour `total = total + 5`.
- `round(x, 2)` arrondit ; les décimaux binaires sont parfois légèrement imprécis.
- Avec du texte, `+` colle et `*` répète ; `len()` donne la longueur.
- Les **f-strings** insèrent des valeurs dans un texte : `f"Machine {machine} : {temperature} °C"`.

Prochain chapitre : les conditions, pour que ton programme prenne des décisions.
