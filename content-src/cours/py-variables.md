## Ton premier programme {#premier-programme}
Bienvenue dans le monde de Python ! Python est un langage de programmation créé en 1991 par Guido van Rossum. Son nom ne vient pas du serpent, mais des Monty Python, une troupe d'humoristes anglais : ça promet. C'est aujourd'hui le langage le plus utilisé en intelligence artificielle, et l'un des plus simples à apprendre.

Un **programme**, c'est une liste d'instructions que l'ordinateur exécute **dans l'ordre, de haut en bas**, une ligne après l'autre. Voici ton premier programme :

```python
print("Bonjour, usine Atlas !")
print("Archi est prêt à travailler.")
```

`print` est une **fonction** : un outil tout prêt, qui affiche à l'écran ce qu'on lui donne entre parenthèses. Le texte est entre guillemets, pour que Python sache que c'est du texte et non une instruction.

Pour exécuter ce code, appuie sur le bouton « Essayer ce code » : il s'ouvre dans le Code Lab de l'académie. Plus tard, sur ton ordinateur, tu l'écriras dans un fichier `main.py` et tu le lanceras avec `python main.py`, comme dans le chapitre sur le terminal.

Tout ce qui suit un `#` est un **commentaire** : Python l'ignore. Les commentaires servent aux humains, pour expliquer le code.

```python
# Ceci est un commentaire : Python ne le lit pas
print("Ceci, en revanche, s'affiche")  # un commentaire peut aussi finir une ligne
```

## Une variable, une étiquette sur une valeur {#variable}
Un programme manipule des valeurs : une température, un nom de machine, un nombre de pièces. Pour les retrouver, on leur donne un nom. C'est une **variable** (*variable*).

```python
temperature = 72.5
machine = "Presse-01"
print(machine)
print(temperature)
```

Le signe `=` ne veut pas dire « est égal à » comme en maths. C'est l'**affectation** (*assignment*) : Python calcule d'abord ce qui est à **droite**, puis colle l'étiquette de **gauche** sur le résultat. Lis-le comme une flèche : « temperature reçoit 72.5 ».

Une variable peut changer de valeur : il suffit de lui en affecter une nouvelle. L'ancienne est oubliée.

```python
pieces = 100
pieces = pieces + 20   # Python calcule 100 + 20, puis range 120 dans pieces
print(pieces)          # 120
```

La deuxième ligne serait absurde en maths (pieces ne peut pas être égal à pieces + 20 !). En Python, elle est parfaitement logique : « pieces reçoit son ancienne valeur plus 20 ».

:::exemple
Imagine des boîtes de rangement avec des étiquettes. La valeur est dans la boîte ; la variable, c'est l'étiquette collée dessus. Quand tu écris `pieces = 120`, tu décolles l'étiquette « pieces » de l'ancienne boîte pour la coller sur une nouvelle.
:::

## Bien nommer ses variables {#noms}
Python impose quelques règles pour les noms :

- des lettres, des chiffres et le tiret bas `_`, **sans espace** ;
- jamais de chiffre au début : `mesure2` est valide, `2e_mesure` ne l'est pas ;
- pas de tiret `-` : Python le prendrait pour une soustraction ;
- pas de mot réservé du langage, comme `if`, `for` ou `True`.

Python est aussi **sensible à la casse** : `Temperature` et `temperature` sont deux variables différentes. Comme les fichiers sous Linux !

Au-delà des règles, il y a une **convention** suivie par tous les développeurs Python : le **snake_case**, des mots en minuscules reliés par des tirets bas. On écrit `temperature_max`, pas `TemperatureMax` ni `temperaturemax`.

:::retenir
Un bon nom dit ce que contient la variable : `seuil_vibration_mm_s` vaut mieux que `s`, `x` ou `truc`. Le code est lu bien plus souvent qu'il n'est écrit, par tes collègues et par toi dans six mois.
:::

## Les quatre types de base {#types}
Chaque valeur a un **type**, qui dit de quelle sorte de donnée il s'agit. Python le devine tout seul. Quatre types reviennent tout le temps :

| Type | Nom complet | Exemples |
|---|---|---|
| `int` | entier (*integer*) | `42`, `-7`, `1437` |
| `float` | nombre décimal (*floating point*) | `72.5`, `3.14`, `-0.5` |
| `str` | texte, ou chaîne de caractères (*string*) | `"Presse-01"`, `'bonjour'` |
| `bool` | booléen | `True`, `False` |

Trois détails qui piègent tout le monde au début :

- les décimaux s'écrivent avec un **point**, jamais avec une virgule : `72.5` ;
- le texte se met entre guillemets, simples ou doubles : `"Presse-01"` ou `'Presse-01'` ;
- `True` et `False` prennent une majuscule.

Pour connaître le type d'une valeur, utilise `type()` :

```python
print(type(42))          # <class 'int'>
print(type(72.5))        # <class 'float'>
print(type("Presse-01")) # <class 'str'>
print(type(True))        # <class 'bool'>
```

## Vrai ou faux : les comparaisons {#bool}
Tu as rencontré les booléens dans le chapitre sur la logique. En Python, on en obtient un en **comparant** deux valeurs :

| Écriture | Signification |
|---|---|
| `a > b` | a est plus grand que b |
| `a < b` | a est plus petit que b |
| `a >= b` | a est plus grand ou égal à b |
| `a <= b` | a est plus petit ou égal à b |
| `a == b` | a est égal à b (deux signes égal !) |
| `a != b` | a est différent de b |

Le résultat d'une comparaison est une valeur comme une autre : on peut l'afficher, ou la ranger dans une variable.

```python
temperature = 72.5
alerte = temperature > 80
print(alerte)        # False
print(temperature == 72.5)  # True
```

:::attention
Un seul `=` affecte une valeur ; deux `==` comparent. `temperature = 80` met 80 dans la variable, alors que `temperature == 80` demande « la température vaut-elle 80 ? ». Cette confusion est l'erreur la plus classique du débutant. Elle porte même un nom chez les développeurs : « le bug du signe égal ».
:::

## Convertir d'un type à l'autre {#conversions}
Le type compte, car il décide de ce qu'on peut faire avec une valeur. Regarde :

```python
print(2 + 2)       # 4 : deux nombres s'additionnent
print("2" + "2")   # 22 : deux textes se collent bout à bout
```

`"42"` et `42` ne sont donc **pas** la même chose : le premier est un texte de deux caractères, le second un nombre. Or, les données qui arrivent d'un fichier, d'un capteur ou d'un formulaire sont très souvent du **texte**. Il faut alors les **convertir** :

- `int("120")` donne l'entier 120 ;
- `float("81.4")` donne le décimal 81.4 ;
- `str(42)` donne le texte "42" ;
- `int(3.9)` donne 3 : la partie décimale est coupée, pas arrondie.

```python
mesure = "81.4"              # le capteur envoie du texte
valeur = float(mesure)       # on le convertit en nombre
print(valeur + 1)            # 82.4
```

Une conversion impossible déclenche une erreur : `int("abc")` ne veut rien dire, et Python te le dira (avec une `ValueError`).

## Lire un message d'erreur sans paniquer {#erreurs}
Tôt ou tard (plutôt tôt), Python t'affichera un message d'erreur en rouge. Pas de panique : c'est normal, même les développeurs expérimentés en voient des dizaines par jour. Une erreur, c'est Python qui t'explique précisément ce qui ne va pas. Encore faut-il savoir la lire.

Prenons ce code, qui veut additionner deux productions :

```python
pieces_matin = "120"
pieces_soir = 80
total = pieces_matin + pieces_soir
```

Python répond :

```text
Traceback (most recent call last):
  File "main.py", line 3, in <module>
    total = pieces_matin + pieces_soir
TypeError: can only concatenate str (not "int") to str
```

On lit un message d'erreur **en commençant par la fin** :

1. la dernière ligne donne le **type** d'erreur (`TypeError`, une erreur de type) et son **message** : « on ne peut coller à un texte que du texte, pas un entier » ;
2. juste au-dessus, la **ligne** fautive : la ligne 3.

Diagnostic : `pieces_matin` contient le texte `"120"`, pas le nombre 120. On ne peut pas additionner un texte et un nombre. La correction : écrire `pieces_matin = 120`, sans guillemets, ou convertir avec `int(pieces_matin)`.

:::archi
Une autre erreur que tu croiseras souvent : `NameError: name 'temperatur' is not defined`. Traduction : « je ne connais personne qui s'appelle temperatur ». C'est presque toujours une faute de frappe, ou une variable utilisée avant d'avoir été créée. Moi, j'en fais au moins trois par jour, et je suis un robot.
:::

## Dans l'usine Atlas {#usine}
Chaque machine de l'usine peut se décrire avec quelques variables, une par information, chacune avec le bon type :

```python
machine = "Presse-01"     # str : le nom
pieces = 1437             # int : un compte de pièces
temperature = 72.5        # float : une mesure
en_marche = True          # bool : un état
print(machine, pieces, temperature, en_marche)
```

Le piège classique de l'usine : le capteur de température envoie ses mesures sous forme de texte, comme `"81.4"`. Pour décider s'il faut une alerte, il faut d'abord convertir ce texte en nombre, **puis** comparer. Comparer directement le texte avec 80 provoquerait une erreur. Une conversion oubliée, et c'est l'alerte qui ne se déclenche jamais.

## En résumé {#resume}
- Un programme s'exécute de haut en bas ; `print()` affiche ; `#` introduit un commentaire.
- `nom = valeur` crée ou change une **variable** : Python calcule la droite, puis range le résultat.
- Noms en **snake_case**, sans espace, sans chiffre au début ; Python distingue majuscules et minuscules.
- Quatre types de base : `int`, `float` (avec un point), `str` (entre guillemets), `bool` (`True` ou `False`). `type(x)` donne le type.
- Les comparaisons (`>`, `<`, `==`, `!=`...) produisent un booléen. `=` affecte, `==` compare.
- `int()`, `float()` et `str()` convertissent. Un message d'erreur se lit en partant de la fin.

Prochain chapitre : faire des calculs et afficher de beaux messages.
