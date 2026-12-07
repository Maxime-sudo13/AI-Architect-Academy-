# Monde 2 · Python Developer

*Étapes 2 et 3*

1. [Variables et types](#py-variables)
2. [Opérations et affichage](#py-operations)
3. [Conditions](#py-conditions)
4. [Boucles](#py-boucles)
5. [Fonctions](#py-fonctions)
6. [Listes et tuples](#py-listes)
7. [Dictionnaires et ensembles](#py-dicts)
8. [Fichiers, CSV et JSON](#py-fichiers)
9. [Exceptions et débogage](#py-erreurs)
10. [Modules et paquets](#py-modules)
11. [Programmation orientée objet](#py-poo)

<a id="py-variables"></a>

## Chapitre 1 · Variables et types

*Ranger des valeurs : entiers, décimaux, textes et booléens.* Environ 11 min de lecture.

### Ton premier programme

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

### Une variable, une étiquette sur une valeur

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

> **Exemple**
>
> Imagine des boîtes de rangement avec des étiquettes. La valeur est dans la boîte ; la variable, c'est l'étiquette collée dessus. Quand tu écris `pieces = 120`, tu décolles l'étiquette « pieces » de l'ancienne boîte pour la coller sur une nouvelle.

### Bien nommer ses variables

Python impose quelques règles pour les noms :

- des lettres, des chiffres et le tiret bas `_`, **sans espace** ;
- jamais de chiffre au début : `mesure2` est valide, `2e_mesure` ne l'est pas ;
- pas de tiret `-` : Python le prendrait pour une soustraction ;
- pas de mot réservé du langage, comme `if`, `for` ou `True`.

Python est aussi **sensible à la casse** : `Temperature` et `temperature` sont deux variables différentes. Comme les fichiers sous Linux !

Au-delà des règles, il y a une **convention** suivie par tous les développeurs Python : le **snake_case**, des mots en minuscules reliés par des tirets bas. On écrit `temperature_max`, pas `TemperatureMax` ni `temperaturemax`.

> **À retenir**
>
> Un bon nom dit ce que contient la variable : `seuil_vibration_mm_s` vaut mieux que `s`, `x` ou `truc`. Le code est lu bien plus souvent qu'il n'est écrit, par tes collègues et par toi dans six mois.

### Les quatre types de base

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

### Vrai ou faux : les comparaisons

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

> **Attention**
>
> Un seul `=` affecte une valeur ; deux `==` comparent. `temperature = 80` met 80 dans la variable, alors que `temperature == 80` demande « la température vaut-elle 80 ? ». Cette confusion est l'erreur la plus classique du débutant. Elle porte même un nom chez les développeurs : « le bug du signe égal ».

### Convertir d'un type à l'autre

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

### Lire un message d'erreur sans paniquer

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

> **Le mot d'Archi**
>
> Une autre erreur que tu croiseras souvent : `NameError: name 'temperatur' is not defined`. Traduction : « je ne connais personne qui s'appelle temperatur ». C'est presque toujours une faute de frappe, ou une variable utilisée avant d'avoir été créée. Moi, j'en fais au moins trois par jour, et je suis un robot.

### Dans l'usine Atlas

Chaque machine de l'usine peut se décrire avec quelques variables, une par information, chacune avec le bon type :

```python
machine = "Presse-01"     # str : le nom
pieces = 1437             # int : un compte de pièces
temperature = 72.5        # float : une mesure
en_marche = True          # bool : un état
print(machine, pieces, temperature, en_marche)
```

Le piège classique de l'usine : le capteur de température envoie ses mesures sous forme de texte, comme `"81.4"`. Pour décider s'il faut une alerte, il faut d'abord convertir ce texte en nombre, **puis** comparer. Comparer directement le texte avec 80 provoquerait une erreur. Une conversion oubliée, et c'est l'alerte qui ne se déclenche jamais.

### En résumé

- Un programme s'exécute de haut en bas ; `print()` affiche ; `#` introduit un commentaire.
- `nom = valeur` crée ou change une **variable** : Python calcule la droite, puis range le résultat.
- Noms en **snake_case**, sans espace, sans chiffre au début ; Python distingue majuscules et minuscules.
- Quatre types de base : `int`, `float` (avec un point), `str` (entre guillemets), `bool` (`True` ou `False`). `type(x)` donne le type.
- Les comparaisons (`>`, `<`, `==`, `!=`...) produisent un booléen. `=` affecte, `==` compare.
- `int()`, `float()` et `str()` convertissent. Un message d'erreur se lit en partant de la fin.

Prochain chapitre : faire des calculs et afficher de beaux messages.

---

<a id="py-operations"></a>

## Chapitre 2 · Opérations et affichage

*Calculer, assembler du texte et afficher avec print et les f-strings.* Environ 8 min de lecture.

### Python, une calculatrice géante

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

### Division entière et reste : // et %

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

### Les raccourcis : +=, -=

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

### Arrondir, et le mystère de 0.1 + 0.2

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

### Travailler avec du texte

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

> **Attention**
>
> On ne peut pas coller un texte et un nombre avec `+` : `"Température : " + 72.5` déclenche une `TypeError`, comme au chapitre précédent. Il faut convertir le nombre en texte avec `str(72.5)`... ou, bien mieux, utiliser une f-string, que tu vas découvrir juste après.

### Afficher avec print

`print()` accepte plusieurs valeurs, séparées par des virgules. Il les affiche à la suite, avec un espace entre chacune, et accepte les nombres comme les textes :

```python
machine = "Presse-01"
temperature = 72.5
print("Machine", machine, "à", temperature, "°C")
print()   # une ligne vide
print("Fin du rapport")
```

C'est pratique pour vérifier rapidement une valeur. Mais pour composer un message propre, avec la ponctuation exactement où tu la veux, il y a mieux.

### Les f-strings : des messages clairs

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

> **À retenir**
>
> N'oublie pas le `f` devant les guillemets ! Sans lui, Python affiche littéralement `{machine}`, accolades comprises. C'est un oubli si courant qu'Archi a demandé un `f` tatoué sur le bras.

### Dans l'usine Atlas : le rapport de production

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

### En résumé

- Opérateurs : `+`, `-`, `*`, `/` (toujours un décimal), `**` (puissance), avec les priorités des maths.
- `//` donne la **division entière**, `%` le **reste** : `17 // 5` vaut 3, `17 % 5` vaut 2.
- `total += 5` est un raccourci pour `total = total + 5`.
- `round(x, 2)` arrondit ; les décimaux binaires sont parfois légèrement imprécis.
- Avec du texte, `+` colle et `*` répète ; `len()` donne la longueur.
- Les **f-strings** insèrent des valeurs dans un texte : `f"Machine {machine} : {temperature} °C"`.

Prochain chapitre : les conditions, pour que ton programme prenne des décisions.

---

<a id="py-conditions"></a>

## Chapitre 3 · Conditions

*Faire des choix avec if, elif et else.* Environ 9 min de lecture.

### Si... alors : if

Jusqu'ici, tes programmes exécutaient toutes leurs lignes, de haut en bas, sans jamais réfléchir. Il est temps de leur apprendre à **choisir**. C'est le rôle de l'instruction `if` (« si » en anglais) :

```python
temperature = 85
if temperature > 80:
    print("Alerte : surchauffe !")
    print("Ralentis la machine.")
print("Contrôle terminé.")
```

Décortiquons :

1. `if` est suivi d'une **condition** : une expression qui vaut `True` ou `False`, souvent une comparaison comme au chapitre sur les variables ;
2. la ligne se termine par **deux-points** `:` ;
3. les lignes **décalées** en dessous forment le **bloc** (*block*) : elles ne s'exécutent que si la condition est vraie.

Avec 85 °C, le programme affiche les trois messages. Remplace 85 par 60 : seul « Contrôle terminé. » s'affiche, car cette dernière ligne n'est pas décalée. Elle ne fait pas partie du bloc et s'exécute dans tous les cas.

> **Le mot d'Archi**
>
> Le deux-points oublié est l'erreur numéro un du débutant. Python te répondra `SyntaxError: expected ':'`. Il est un peu maniaque, mais au moins il dit exactement ce qu'il veut.

### L'indentation : la grammaire de Python

Le décalage des lignes s'appelle l'**indentation** (*indentation*). Dans beaucoup de langages, c'est une simple question de présentation. En Python, c'est la **grammaire** : l'indentation dit à Python quelles lignes appartiennent au bloc. Elle n'est donc pas facultative.

La règle : **4 espaces** par niveau. Dans un éditeur de code, la touche Tab insère ces 4 espaces pour toi.

```python
temperature = 60
if temperature > 80:
    print("Dans le bloc : seulement si la condition est vraie")
print("Hors du bloc : toujours exécuté")
```

Si l'indentation est incohérente (3 espaces ici, 4 là), Python refuse de démarrer avec une `IndentationError`. Si tu oublies d'indenter une ligne qui devait être dans le bloc, c'est plus sournois : pas d'erreur, mais la ligne s'exécute à chaque fois, et ton programme ne fait pas ce que tu crois.

### Sinon : else

Souvent, on veut faire une chose si la condition est vraie, et **une autre** sinon. C'est le rôle de `else` (« sinon ») :

```python
pieces_rejetees = 3
if pieces_rejetees == 0:
    print("Production parfaite")
else:
    print(f"{pieces_rejetees} pièces à examiner")
```

`else` n'a pas de condition : il attrape tous les cas où la condition du `if` est fausse. Note le deux-points après `else`, et l'indentation de son bloc. Exactement un des deux blocs s'exécute, jamais les deux, jamais aucun.

### Plusieurs cas : elif

Et s'il y a plus de deux cas ? On insère des `elif` (contraction de *else if*, « sinon si ») entre le `if` et le `else` :

```python
vibration = 3.2   # en mm/s
if vibration < 2:
    niveau = "faible"
elif vibration < 5:
    niveau = "moyenne"
else:
    niveau = "forte"
print(niveau)   # moyenne
```

Python teste les conditions **dans l'ordre, de haut en bas**, et s'arrête à la **première vraie** : il exécute son bloc et saute tout le reste. Le `else` final ne sert que si aucune condition n'était vraie.

Conséquence importante : **l'ordre compte**. Dans l'exemple, quand Python arrive au `elif vibration < 5`, il sait déjà que la vibration n'est pas inférieure à 2 (sinon il se serait arrêté avant). Inutile donc d'écrire `elif 2 <= vibration < 5`.

> **Attention**
>
> Inverse les deux premières conditions, et tout se dérègle : avec `if vibration < 5` en premier, une vibration de 1 serait classée « moyenne », car 1 < 5 est vrai et Python s'arrête là. Range toujours tes conditions de la plus restrictive à la plus large.

### Comparer : ==, !=, <, >=

Les conditions utilisent les opérateurs de comparaison que tu connais déjà :

| Opérateur | Signification |
|---|---|
| `==` | égal à |
| `!=` | différent de |
| `<` et `>` | strictement plus petit, plus grand |
| `<=` et `>=` | plus petit ou égal, plus grand ou égal |

Ils marchent aussi avec du texte : `machine == "Presse-01"`. Attention, la comparaison est exacte : `"presse-01"` en minuscules ne sera pas égal à `"Presse-01"`.

Python accepte les **comparaisons enchaînées**, vues dans le chapitre sur la logique, très pratiques pour tester un intervalle :

```python
longueur = 100.2
if 99.5 <= longueur <= 100.5:
    print("Pièce dans la tolérance")
```

> **Attention**
>
> Dans une condition, on compare avec `==`, jamais avec `=`. Écrire `if temperature = 80:` provoque une `SyntaxError` : Python refuse d'affecter une valeur là où il attend une question.

### Combiner : and, or, not

Pour combiner plusieurs conditions, on retrouve les opérateurs du chapitre sur la logique : `and` (ET), `or` (OU) et `not` (NON).

```python
presence = False
temperature = 95
if presence or temperature > 90:
    print("Arrêt de la machine")
```

Il suffit d'une raison pour arrêter : c'est un `or`. Avec un `and`, il faudrait les deux à la fois.

Un piège classique : vouloir tester qu'une vitesse est entre 10 et 50, et écrire `vitesse > 10 or vitesse < 50`. Prends 200 : 200 > 10 est vrai, donc toute la condition est vraie ! Avec `or`, une seule condition suffit, et toute vitesse passe le test. Pour un intervalle, les **deux** conditions doivent être vraies : il faut un `and`, ou mieux, une comparaison enchaînée `10 < vitesse < 50`.

> **Astuce**
>
> Pour vérifier une condition, teste-la sur des valeurs **à la limite** : juste en dessous, pile sur la borne, juste au-dessus. C'est là que se cachent les bugs.

### Un avant-goût des fonctions

Pour tester une règle sur plein de valeurs différentes, on la range dans une petite machine réutilisable : une **fonction**. Tu les découvriras en détail dans quelques chapitres ; pour les exercices, il te suffit d'en connaître le squelette.

```python
def statut(vitesse):
    if vitesse > 50:
        return "trop rapide"
    return "ok"

print(statut(80))   # trop rapide
print(statut(20))   # ok
```

- `def` annonce qu'on **définit** une fonction, ici nommée `statut` ;
- entre parenthèses, `vitesse` est le **paramètre** : la valeur qu'on donnera à la fonction ;
- le bloc indenté contient les instructions de la fonction ;
- `return` **renvoie** un résultat et **arrête** immédiatement la fonction. Avec 80, le premier `return` s'exécute, et la ligne `return "ok"` n'est jamais atteinte.

Ensuite, on **appelle** la fonction avec une valeur : `statut(80)`. Dans les exercices, tu trouveras parfois une fonction qui contient seulement `pass` : c'est une instruction qui ne fait rien, un simple emplacement réservé. Remplace-la par ton code.

### Dans l'usine Atlas : les règles d'abord

Avant même d'utiliser un modèle d'IA, un système industriel commence par des **règles** écrites avec des conditions : des seuils de sécurité, des cas certains, des garde-fous. Elles sont simples, rapides, et surtout faciles à tester et à vérifier.

Et l'ordre de ces règles est une question de sécurité. La règle d'arrêt d'urgence (une personne détectée, une surchauffe) doit être testée **en premier**. Si une règle de « fonctionnement normal » passait avant elle, elle pourrait l'emporter et masquer le danger. En matière de sécurité, la première condition vraie l'emporte : autant que ce soit la bonne.

### En résumé

- `if condition:` exécute le bloc indenté seulement si la condition est vraie. N'oublie pas le deux-points.
- L'**indentation** (4 espaces) délimite les blocs : en Python, elle fait partie de la syntaxe.
- `else:` couvre tous les autres cas ; `elif condition:` teste un cas supplémentaire.
- Python teste les conditions dans l'ordre et s'arrête à la **première vraie** : l'ordre compte.
- `=` affecte, `==` compare. On combine avec `and`, `or`, `not`.
- Une fonction se définit avec `def nom(parametre):` et renvoie un résultat avec `return`.

Prochain chapitre : les boucles, pour répéter une action sans copier-coller.

---

<a id="py-boucles"></a>

## Chapitre 4 · Boucles

*Répéter avec for, while et range.* Environ 10 min de lecture.

### Répéter sans copier-coller

Le capteur de la presse envoie une mesure de température par minute. En une journée, ça fait 1 440 mesures. Tu veux toutes les vérifier ? Avec ce que tu sais, il faudrait écrire 1 440 fois le même `if`. Tes doigts ne te diraient pas merci, et ton code serait illisible.

Les **boucles** (*loops*) règlent le problème : on écrit les instructions **une seule fois**, et Python les répète autant de fois qu'il faut. C'est la troisième brique de tout algorithme, la **répétition**, après la séquence et la condition.

Python propose deux boucles :

- `for` (« pour ») : **pour chaque** élément d'une collection, fais ceci ;
- `while` (« tant que ») : **tant que** la condition est vraie, recommence.

Mais d'abord, il nous faut une collection à parcourir.

### Un premier aperçu des listes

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

### La boucle for : chaque élément, un par un

La boucle `for` parcourt une collection et exécute son bloc **une fois pour chaque élément** :

```python
mesures = [72, 85, 64]
for m in mesures:
    print(f"Mesure : {m} °C")
print("Toutes les mesures sont affichées")
```

Chaque tour de boucle s'appelle une **itération** (*iteration*). À chaque tour, la variable `m` prend la valeur de l'élément suivant : 72 au premier tour, 85 au deuxième, 64 au troisième. Puis la boucle s'arrête d'elle-même, et le programme continue après le bloc.

Même syntaxe que le `if` : deux-points, puis bloc indenté. Le nom de la variable de boucle est libre, choisis-en un parlant : `for m in mesures`, `for machine in machines`, `for piece in pieces`.

> **Astuce**
>
> On peut aussi parcourir un texte, caractère par caractère : `for lettre in "ATLAS":` fait cinq tours.

### Compter avec range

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

### L'accumulateur : additionner, compter, collecter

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

> **À retenir**
>
> Le schéma de l'accumulateur : 1. initialiser **avant** la boucle ; 2. mettre à jour **dans** la boucle ; 3. utiliser le résultat **après** la boucle. Si tu initialises dans la boucle, ton compteur repart à zéro à chaque tour.

### Connaître la position : enumerate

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

### La boucle while : tant que

La boucle `while` répète son bloc **tant que** sa condition est vraie. On l'utilise quand on ne sait pas à l'avance combien de tours il faudra :

```python
niveau = 0
while niveau < 100:
    niveau += 15
    print(f"Remplissage : {niveau} %")
print("Cuve pleine")
```

Python vérifie la condition **avant chaque tour**. Ici, le niveau monte de 15 en 15 : 15, 30... jusqu'à 105. Là, `niveau < 100` devient faux, et la boucle s'arrête.

> **Attention**
>
> Si la condition ne devient **jamais** fausse, la boucle ne s'arrête jamais : c'est une **boucle infinie** (*infinite loop*). Le grand classique : oublier de faire évoluer la variable testée, par exemple oublier `niveau += 15`. Dans un terminal, Ctrl + C interrompt le programme ; dans l'académie, Python s'arrête de lui-même au bout d'un moment et te signale une boucle infinie probable.

### Sortir ou sauter : break et continue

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

### Dans l'usine Atlas

Vérifier des milliers de mesures, analyser chaque image de la journée, traiter tous les fichiers d'un dossier : dans l'usine, presque tout passe par une boucle.

Tu découvriras plus tard des bibliothèques comme NumPy et Pandas, qui traitent un million de valeurs d'un seul coup, bien plus vite qu'une boucle écrite à la main. Mais elles font exactement ce que tu viens d'apprendre, en coulisses. Comprendre la boucle, c'est comprendre ce qu'elles font pour toi.

### En résumé

- Une **liste** s'écrit entre crochets ; les index commencent à **0** ; `len()` donne la taille ; `append()` ajoute à la fin.
- `for x in liste:` exécute le bloc une fois pour chaque élément.
- `range(n)` produit 0 à n-1 ; `range(a, b, pas)` aussi, la fin étant toujours exclue.
- Un **accumulateur** s'initialise avant la boucle et se met à jour dedans : `total += x`.
- `enumerate()` donne l'index et la valeur ; `while` répète tant qu'une condition est vraie, gare aux **boucles infinies**.
- `break` sort de la boucle ; `continue` passe au tour suivant.

Prochain chapitre : les fonctions, pour ranger ton code dans des machines réutilisables.

---

<a id="py-fonctions"></a>

## Chapitre 5 · Fonctions

*Nommer et réutiliser un traitement avec def, paramètres et return.* Environ 10 min de lecture.

### Écrire une fois, utiliser partout

Tu utilises déjà des fonctions depuis le début : `print()`, `len()`, `round()`, `type()`, `int()`... Ce sont des **fonctions intégrées** (*built-in functions*), fournies avec Python. Tu leur donnes une valeur entre parenthèses, elles font leur travail, et parfois te rendent un résultat.

Dans ce chapitre, tu vas fabriquer **tes propres** fonctions. Pourquoi ? Imagine que tu calcules un prix toutes taxes comprises à dix endroits de ton programme. Le jour où le taux change, il faut corriger dix endroits, et tu en oublieras forcément un. Avec une fonction, le calcul est écrit **une seule fois**, et on l'appelle partout.

> **Exemple**
>
> Une fonction, c'est une machine à café. Tu fournis l'eau et la dose (les entrées), tu appuies sur le bouton, elle te rend un café (le résultat). Tu n'as pas besoin de savoir ce qui se passe à l'intérieur pour t'en servir. Et tu n'as pas à reconstruire la machine à chaque tasse.

### Définir une fonction : def

Tu as eu un avant-goût des fonctions dans le chapitre sur les conditions. Reprenons tranquillement :

```python
def saluer(nom):
    print(f"Bonjour {nom}, bienvenue dans l'usine !")

saluer("Max")
saluer("Archi")
```

- `def` (pour *define*, définir) annonce une nouvelle fonction ;
- `saluer` est son **nom**, en snake_case. Choisis plutôt un verbe : une fonction **fait** quelque chose ;
- entre parenthèses, `nom` est un **paramètre** : une variable qui recevra la valeur donnée à l'appel ;
- après les deux-points, le **corps** de la fonction, indenté.

Point crucial : **définir** une fonction ne l'exécute pas ! Le `def` ne fait qu'enregistrer la recette. Elle ne s'exécute que lorsqu'on l'**appelle**, en écrivant son nom suivi de parenthèses : `saluer("Max")`. Ici, on l'appelle deux fois, avec deux valeurs différentes.

> **Le mot d'Archi**
>
> Écrire la recette du gâteau ne fait pas cuire le gâteau. Si ton programme ne fait rien, vérifie que tu as bien appelé ta fonction, et pas seulement défini. Ça m'est arrivé. Une après-midi entière. Je n'en parlerai plus.

### Renvoyer un résultat : return

La fonction `saluer` affiche un message, mais ne rend rien. La plupart des fonctions, elles, **calculent** quelque chose et le **renvoient** avec `return` :

```python
def ttc(ht):
    return ht * 1.2

prix = ttc(100)       # la valeur renvoyée est rangée dans prix
print(prix)           # 120.0
print(ttc(50) + 10)   # on peut l'utiliser directement dans un calcul : 70.0
```

L'appel `ttc(100)` est **remplacé** par la valeur renvoyée, qu'on appelle la **valeur de retour** (*return value*), exactement comme `len("abc")` est remplacé par 3.

> **Attention**
>
> `print` et `return`, ce n'est pas du tout la même chose ! `print` **affiche** une valeur à l'écran, pour un humain, puis l'oublie. `return` **rend** la valeur au programme, qui peut la ranger dans une variable et s'en resservir. Une fonction qui affiche son résultat au lieu de le renvoyer est inutilisable dans un calcul.

Deux règles à connaître :

- `return` **arrête** la fonction immédiatement : les lignes suivantes du corps ne sont pas exécutées. Une fonction peut donc avoir plusieurs `return`, par exemple un dans chaque branche d'un `if` ;
- une fonction **sans** `return` renvoie quand même quelque chose : la valeur spéciale `None`, qui signifie « rien ».

```python
def double(x):
    x * 2           # calculé... puis jeté : pas de return !

print(double(3))    # None
```

### Paramètres et arguments

Une fonction peut avoir plusieurs paramètres, séparés par des virgules. Les valeurs qu'on donne à l'appel s'appellent les **arguments**, et elles sont rangées dans les paramètres **dans l'ordre** :

```python
def cadence(pieces, heures):
    return round(pieces / heures, 1)

print(cadence(1437, 7))   # 205.3 : pieces vaut 1437, heures vaut 7
```

On peut aussi nommer les arguments à l'appel, ce qui rend le code plus clair et l'ordre libre : `cadence(heures=7, pieces=1437)`.

Un paramètre peut avoir une **valeur par défaut** : elle est utilisée quand l'appel ne fournit pas l'argument.

```python
def ttc(ht, taux=0.2):
    return round(ht * (1 + taux), 2)

print(ttc(100))          # 120.0 : taux vaut 0.2 par défaut
print(ttc(100, 0.055))   # 105.5 : on impose le taux réduit
```

Les paramètres avec une valeur par défaut se placent toujours **après** les autres.

### Ce qui se passe dans la fonction reste dans la fonction

Les variables créées **à l'intérieur** d'une fonction, paramètres compris, sont **locales** : elles n'existent que pendant l'exécution de la fonction, et disparaissent ensuite. C'est la notion de **portée** (*scope*).

```python
def calculer():
    resultat = 42
    return resultat

calculer()
print(resultat)   # NameError : resultat n'existe pas ici
```

C'est une excellente chose : chaque fonction travaille dans sa bulle, sans risquer d'écraser les variables du reste du programme.

> **À retenir**
>
> La bonne pratique : une fonction reçoit tout ce dont elle a besoin par ses **paramètres**, et donne son résultat par `return`. Ainsi, elle ne dépend de rien d'autre, et on peut la tester toute seule.

### Les fonctions intégrées utiles

Python fournit des fonctions toutes prêtes qui travaillent sur les listes. Elles vont te faire gagner beaucoup de boucles :

| Fonction | Résultat avec `[12, 7, 30, 1]` |
|---|---|
| `len(liste)` | 4 : le nombre d'éléments |
| `sum(liste)` | 50 : la somme |
| `min(liste)` | 1 : le plus petit |
| `max(liste)` | 30 : le plus grand |
| `sorted(liste)` | `[1, 7, 12, 30]` : une copie triée |

Pour une moyenne, on combine : `sum(valeurs) / len(valeurs)`. Mais attention au cas de la **liste vide** : `len([])` vaut 0, et diviser par zéro provoque une `ZeroDivisionError`. Il faut donc traiter ce cas **en premier** :

```python
def moyenne(valeurs):
    if len(valeurs) == 0:
        return 0
    return sum(valeurs) / len(valeurs)

print(moyenne([10, 20, 30]))   # 20.0
print(moyenne([]))             # 0
```

> **Astuce**
>
> Dans une condition, une liste vide compte comme `False`, et une liste non vide comme `True`. On peut donc écrire `if not valeurs:` à la place de `if len(valeurs) == 0:`. C'est la même chose, en plus court. Il en va de même pour `0` et pour le texte vide `""`, qui comptent comme faux.

### Documenter : la docstring

Juste sous la ligne `def`, on peut écrire un texte entre triples guillemets qui explique ce que fait la fonction : la **docstring**.

```python
def est_conforme(longueur, cible=100, tolerance=0.5):
    """Renvoie True si la longueur est à moins de tolerance mm de la cible."""
    return abs(longueur - cible) <= tolerance

print(est_conforme(100.3))   # True
help(est_conforme)           # affiche la docstring
```

Une bonne fonction :

- fait **une seule chose**, et la fait bien ;
- porte un nom qui dit **ce qu'elle fait** : `est_conforme`, `calculer_cadence`, `lire_mesures` ;
- tient en quelques lignes. Si elle déborde de l'écran, c'est sans doute qu'elle fait plusieurs choses : découpe-la.

### Dans l'usine Atlas : un pipeline de fonctions

Le système d'IA de l'usine est construit comme un assemblage de petites fonctions, chacune avec un rôle précis : `pretraiter(image)`, `predire(image)`, `decider(score)`. C'est la décomposition vue au chapitre sur les algorithmes, traduite en code.

```python
def convertir(texte):
    return float(texte)

def est_anormale(mesure, seuil=80):
    return mesure > seuil

def message(machine, mesure):
    etat = "ALERTE" if est_anormale(mesure) else "ok"
    return f"{machine} : {mesure} °C ({etat})"

print(message("Presse-01", convertir("85.5")))
```

L'écriture `"ALERTE" if condition else "ok"` est un raccourci de `if`/`else` qui choisit entre deux valeurs sur une seule ligne.

Chaque fonction se teste séparément. Si le message est faux, on sait où chercher. Et le jour où l'on remplace le seuil fixe par un vrai modèle d'IA, on ne change qu'une seule fonction : `est_anormale`. Le reste du système ne voit pas la différence.

### En résumé

- `def nom(parametres):` **définit** une fonction ; elle ne s'exécute que quand on l'**appelle** : `nom(arguments)`.
- `return` renvoie un résultat et arrête la fonction ; sans `return`, elle renvoie `None`.
- `print` affiche pour un humain ; `return` rend la valeur au programme.
- Les paramètres peuvent avoir une **valeur par défaut** : `def ttc(ht, taux=0.2):`.
- Les variables créées dans une fonction sont **locales**.
- `len`, `sum`, `min`, `max`, `sorted` travaillent sur les listes ; une liste vide compte comme `False`.

Prochain chapitre : les listes, en profondeur.

---

<a id="py-listes"></a>

## Chapitre 6 · Listes et tuples

*Manipuler des séquences : index, tranches, ajout, tri.* Environ 9 min de lecture.

### Une rangée de casiers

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

### Accéder et modifier : les index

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

### Les tranches : découper une liste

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

### Ajouter, retirer, chercher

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

### Trier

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

> **Attention**
>
> Le piège : écrire `mesures = mesures.sort()`. Comme `sort()` renvoie `None`, ta liste est remplacée par `None` ! Soit tu écris `mesures.sort()` tout seul, soit `mesures = sorted(mesures)`.

### Attention aux copies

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

> **Le mot d'Archi**
>
> Deux étiquettes, une seule boîte. C'est comme donner le double de tes clés à un ami : s'il repeint le salon, c'est bien ton salon qui change. Si tu veux qu'il fasse ses essais de peinture ailleurs, donne-lui un autre appartement : `.copy()`.

### Les listes en compréhension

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

### Les tuples : des listes figées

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

### Dans l'usine Atlas

Les listes sont partout dans le système de l'usine :

- les mesures d'un capteur s'accumulent dans une liste, avec `append` ;
- la tranche `mesures[-10:]` donne les dix dernières, pour calculer une **moyenne glissante** qui lisse le bruit du capteur ;
- `sorted` classe les machines de la plus chaude à la plus froide pour le tableau de bord ;
- une compréhension convertit d'un coup en nombres toutes les mesures reçues sous forme de texte : `[float(t) for t in textes]`.

Et en IA, une image n'est rien d'autre qu'une grande liste de nombres : tu y reviendras avec NumPy.

### En résumé

- Une **liste** est ordonnée et modifiable ; les index partent de 0, et -1 désigne le dernier élément.
- Les **tranches** `[debut:fin]` extraient un morceau, fin exclue : `liste[-3:]` donne les 3 derniers.
- `append`, `insert`, `remove`, `pop` modifient la liste ; `in` teste la présence d'une valeur.
- `sorted()` renvoie une nouvelle liste triée ; `sort()` trie sur place et renvoie `None`.
- `b = a` ne copie pas : utilise `a.copy()`.
- `[expr for x in liste if condition]` construit une liste en une ligne.
- Un **tuple** est une liste non modifiable, idéal pour renvoyer plusieurs valeurs.

Prochain chapitre : les dictionnaires, pour retrouver une valeur par son nom plutôt que par sa position.

---

<a id="py-dicts"></a>

## Chapitre 7 · Dictionnaires et ensembles

*Associer des clés à des valeurs, éliminer les doublons.* Environ 7 min de lecture.

### Retrouver une valeur par son nom

Imagine les températures des machines de l'usine rangées dans deux listes : les noms dans l'une, les températures dans l'autre, au même index. Pour connaître la température du four, il faut d'abord chercher la position de « four » dans la première liste, puis lire la même position dans la seconde. C'est fastidieux, et la moindre erreur de décalage mélange tout.

Le **dictionnaire** (*dictionary*, ou `dict`) règle le problème : il associe directement une **clé** (*key*) à une **valeur** (*value*). On retrouve la valeur par son nom, pas par sa position.

> **Exemple**
>
> Un vrai dictionnaire associe un mot à sa définition : tu cherches « octet », tu lis la définition. Le répertoire de ton téléphone associe un nom à un numéro. Personne ne cherche « le contact numéro 47 » !

### Créer et lire un dictionnaire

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

### Ajouter, modifier, supprimer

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

### Parcourir un dictionnaire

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

### Compter avec un dictionnaire

Voici l'un des usages les plus fréquents des dictionnaires : **compter** des occurrences. Pour compter les défauts par type, on part d'un dictionnaire vide, et pour chaque défaut, on augmente son compteur de 1 :

```python
defauts = ["rayure", "bosse", "rayure", "fissure"]
compte = {}
for d in defauts:
    compte[d] = compte.get(d, 0) + 1
print(compte)   # {'rayure': 2, 'bosse': 1, 'fissure': 1}
```

L'astuce est dans `compte.get(d, 0)` : si le défaut n'a jamais été vu, on part de 0 ; sinon, on reprend sa valeur actuelle. Puis on ajoute 1. C'est l'accumulateur du chapitre sur les boucles, avec un compteur par clé.

### Des structures imbriquées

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

### Les ensembles : sans doublons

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

> **Attention**
>
> `{}` crée un **dictionnaire** vide, pas un ensemble vide ! Pour un ensemble vide, écris `set()`.

### Dans l'usine Atlas

Le système de l'usine s'appuie sur les dictionnaires à chaque étape :

- le **registre** des machines associe un identifiant à une fiche : `registre["presse-01"]["seuil"]` ;
- le **comptage** des défauts par type indique quel réglage corriger en priorité ;
- la configuration de chaque capteur arrive en JSON, et devient un dictionnaire en une ligne ;
- un ensemble compare les machines en alerte hier et aujourd'hui pour repérer les nouvelles.

### En résumé

- Un **dictionnaire** associe des **clés** uniques à des **valeurs** : `{"nom": "Presse-01"}`.
- `d[cle]` lit une valeur (`KeyError` si absente) ; `d.get(cle, defaut)` lit sans risque.
- `d[cle] = valeur` ajoute ou modifie ; `del d[cle]` supprime ; `in` teste la présence d'une clé.
- `for cle, valeur in d.items():` parcourt les paires.
- Le motif de comptage : `compte[x] = compte.get(x, 0) + 1`.
- Un **ensemble** (`set`) n'a pas de doublons ; `set(liste)` les retire. `{}` est un dictionnaire vide, `set()` un ensemble vide.

Prochain chapitre : les fichiers, pour que tes données survivent à la fin du programme.

---

<a id="py-fichiers"></a>

## Chapitre 8 · Fichiers, CSV et JSON

*Lire et écrire des données sur le disque.* Environ 10 min de lecture.

### Garder les données après la fin du programme

Toutes les variables de tes programmes vivent dans la **mémoire vive**. Et tu te souviens du tout premier chapitre : la mémoire vive est **volatile**. Quand le programme se termine, ses variables disparaissent. Tous ces beaux calculs, envolés !

Pour garder des données, il faut les écrire sur le **stockage**, dans des **fichiers**. Et pour en recevoir (les mesures d'un capteur, un export de la base de données, une configuration), il faut savoir les lire. Dans ce chapitre, tu vas apprendre à lire et écrire trois sortes de fichiers : le **texte** simple, le **CSV** pour les tableaux, et le **JSON** pour les données structurées.

> **Astuce**
>
> Les exemples de ce chapitre écrivent de vrais fichiers. Dans le Code Lab de l'académie, ils sont rangés dans un petit disque virtuel, propre à ta session : tu peux expérimenter sans rien abîmer.

### Ouvrir et écrire : with open

Pour travailler avec un fichier, on l'**ouvre** avec la fonction `open()`, de préférence dans un bloc `with` :

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Première ligne\n")
    f.write("Deuxième ligne\n")
print("Fichier écrit")
```

Décortiquons :

- `"notes.txt"` est le chemin du fichier (relatif au dossier courant, comme au chapitre sur le système d'exploitation) ;
- `"w"` est le **mode d'ouverture**, ici l'écriture ;
- `encoding="utf-8"` impose l'encodage, pour que les accents soient écrits et relus correctement : souviens-toi des « Ã© » du chapitre sur le binaire ;
- `as f` donne un nom à l'objet fichier, avec lequel on lit ou on écrit ;
- le bloc `with` **ferme automatiquement** le fichier à la fin du bloc, même si une erreur survient.

`f.write()` écrit du texte tel quel : il n'ajoute pas de retour à la ligne. C'est à toi de mettre `\n`, le caractère spécial qui signifie « passer à la ligne ».

Les trois modes principaux :

| Mode | Effet |
|---|---|
| `"r"` | lire (*read*), le mode par défaut ; erreur si le fichier n'existe pas |
| `"w"` | écrire (*write*) : crée le fichier, ou **efface** son contenu s'il existe déjà |
| `"a"` | ajouter (*append*) : écrit à la fin, sans effacer ce qui existe |

> **Attention**
>
> Le mode `"w"` efface le fichier **sans demander**. Pour compléter un journal jour après jour, utilise `"a"`. Ouvrir le journal de l'année en `"w"`, c'est l'effacer d'un coup : une erreur qu'on ne fait qu'une fois.

### Lire un fichier texte

Pour lire, on ouvre en mode `"r"`, ou sans préciser le mode, puisque c'est la valeur par défaut. Deux façons de faire :

```python
with open("journal.txt", "w", encoding="utf-8") as f:
    f.write("presse;72.5\nfour;210\n")

# 1. Tout le contenu d'un coup, dans un seul texte
with open("journal.txt", encoding="utf-8") as f:
    contenu = f.read()
print(contenu)

# 2. Ligne par ligne, idéal pour les gros fichiers
with open("journal.txt", encoding="utf-8") as f:
    for ligne in f:
        machine, valeur = ligne.strip().split(";")
        print(machine, float(valeur))
```

Chaque ligne lue se termine par le caractère `\n`. La méthode `strip()` retire ce caractère et les espaces autour. Puis `split(";")` découpe le texte à chaque point-virgule, et renvoie une liste : `"presse;72.5"` devient `["presse", "72.5"]`. N'oublie pas : ce qu'on lit dans un fichier est toujours du **texte**, à convertir avec `float()` ou `int()`.

### Les chemins avec pathlib

Le module `pathlib`, fourni avec Python, rend les chemins faciles à manipuler, sous Windows comme sous Linux. On l'importe en haut du programme (les modules sont le sujet d'un prochain chapitre) :

```python
from pathlib import Path

dossier = Path("donnees")
dossier.mkdir(exist_ok=True)              # crée le dossier s'il n'existe pas
fichier = dossier / "mesures.txt"         # l'opérateur / assemble les morceaux du chemin
fichier.write_text("72.5\n", encoding="utf-8")
print(fichier, fichier.exists())          # donnees/mesures.txt True
print(fichier.read_text(encoding="utf-8"))
```

Et le fameux bug du dossier courant ? Dans un vrai script, `Path(__file__).parent` désigne le dossier **où se trouve le script**. En construisant tes chemins à partir de lui, par exemple `Path(__file__).parent / "data" / "mesures.csv"`, ton programme trouve ses fichiers d'où qu'on le lance.

### Les fichiers CSV : des tableaux en texte

Un fichier **CSV** (*Comma-Separated Values*, valeurs séparées par des virgules) est un tableau écrit en texte : une ligne par enregistrement, des colonnes séparées par une virgule, et souvent une première ligne d'en-tête avec le nom des colonnes.

```text
machine,temperature
four,210
presse,72.5
```

Plutôt que de découper les lignes à la main, on utilise le module `csv`. Son lecteur `DictReader` transforme chaque ligne en **dictionnaire**, dont les clés sont les noms des colonnes :

```python
import csv

with open("mesures.csv", "w", encoding="utf-8", newline="") as f:
    f.write("machine,temperature\nfour,210\npresse,72.5\n")

with open("mesures.csv", encoding="utf-8", newline="") as f:
    for ligne in csv.DictReader(f):
        print(ligne["machine"], float(ligne["temperature"]))
```

Pour écrire un CSV, `csv.writer` fait le travail inverse :

```python
import csv

with open("rapport.csv", "w", encoding="utf-8", newline="") as f:
    ecrivain = csv.writer(f)
    ecrivain.writerow(["machine", "alertes"])
    ecrivain.writerow(["four", 3])
print(open("rapport.csv", encoding="utf-8").read())
```

> **Astuce**
>
> Le paramètre `newline=""` est recommandé avec le module `csv`, pour éviter des lignes vides parasites sous Windows. Et un CSV exporté par un Excel français utilise souvent le point-virgule : on le précise alors avec `csv.DictReader(f, delimiter=";")`.

### Les fichiers JSON

Pour des données structurées, avec des niveaux imbriqués, on préfère le **JSON**, que tu connais depuis le chapitre sur le web. Le module `json` convertit les dictionnaires et les listes en JSON, et inversement :

```python
import json

rapport = {"machine": "Presse-Équerre", "alertes": 3, "mesures": [72.5, 81.2]}

with open("rapport.json", "w", encoding="utf-8") as f:
    json.dump(rapport, f, ensure_ascii=False, indent=2)

with open("rapport.json", encoding="utf-8") as f:
    relu = json.load(f)
print(relu["mesures"][1])   # 81.2
```

- `json.dump(objet, f)` écrit dans un fichier, `json.load(f)` relit ;
- `json.dumps(objet)` et `json.loads(texte)`, avec un **s** pour *string*, font la même chose avec un texte plutôt qu'un fichier : très pratique pour les réponses des API ;
- `ensure_ascii=False` garde les accents lisibles dans le fichier, et `indent=2` le met en forme pour les humains.

```python
import json

texte = '{"machine": "Four-02", "temperature": 85.5}'
donnees = json.loads(texte)        # du texte JSON vers un dictionnaire
print(donnees["temperature"] > 80) # True
```

### Quand le fichier n'est pas là

Ouvrir en lecture un fichier qui n'existe pas déclenche une `FileNotFoundError` : le nom est mal écrit, le chemin relatif part du mauvais dossier, ou le fichier n'a tout simplement pas encore été créé.

Pour l'éviter, on peut vérifier avant d'ouvrir :

```python
from pathlib import Path

chemin = Path("absent.csv")
if chemin.exists():
    print(chemin.read_text(encoding="utf-8"))
else:
    print(f"{chemin} est introuvable : vérifie le nom et le dossier courant")
```

Le chapitre suivant montre une autre méthode, plus générale : **attraper** l'erreur quand elle se produit, pour réagir proprement au lieu de planter.

### Dans l'usine Atlas : du capteur au rapport

Chaque nuit, le système de l'usine enchaîne trois étapes, qui mobilisent tout ce chapitre :

1. **lire** le fichier CSV des mesures de la journée, exporté par les capteurs ;
2. **calculer**, pour chaque machine, la moyenne et le nombre d'alertes, rangés dans un dictionnaire ;
3. **écrire** le résultat dans un fichier JSON, que le tableau de bord de l'usine affiche le lendemain matin.

Les données brutes restent intactes dans leur dossier, et le rapport est écrit ailleurs : c'est la règle du rangement de projet vue au chapitre sur le système d'exploitation.

### En résumé

- `with open(chemin, mode, encoding="utf-8") as f:` ouvre un fichier et le referme automatiquement.
- Modes : `"r"` lire, `"w"` écrire (en effaçant), `"a"` ajouter à la fin.
- `f.read()` lit tout ; `for ligne in f:` lit ligne par ligne ; ce qu'on lit est toujours du texte.
- `pathlib.Path` assemble les chemins avec `/` ; `Path(__file__).parent` désigne le dossier du script.
- Le module `csv` lit les tableaux, et `DictReader` donne un dictionnaire par ligne.
- Le module `json` : `dump` et `load` pour les fichiers, `dumps` et `loads` pour les textes.
- Un fichier absent provoque une `FileNotFoundError`.

Prochain chapitre : les erreurs, pour que ton programme réagisse proprement quand quelque chose tourne mal.

---

<a id="py-erreurs"></a>

## Chapitre 9 · Exceptions et débogage

*Lire une erreur, la corriger, la gérer avec try et except.* Environ 10 min de lecture.

### Les erreurs sont normales

Commençons par une bonne nouvelle : tous les développeurs font des erreurs. Tous. Tout le temps. La différence entre un débutant et un expert n'est pas le nombre d'erreurs, mais la **vitesse** à laquelle il les comprend et les corrige. Ce chapitre est là pour te donner cette vitesse.

Quand Python rencontre une situation qu'il ne sait pas gérer (diviser par zéro, lire un fichier absent, convertir « abc » en nombre), il lève une **exception** (*exception*) : il interrompt le programme et affiche une **trace d'erreur** (*traceback*) qui explique ce qui s'est passé.

On distingue trois grandes familles d'erreurs :

- les erreurs de **syntaxe** : le code est mal écrit (deux-points oublié, parenthèse non fermée). Python refuse même de démarrer ;
- les erreurs d'**exécution** : le code est bien écrit, mais une instruction échoue en cours de route (une division par zéro, une clé absente) ;
- les erreurs de **raisonnement** : le programme tourne sans broncher, mais donne un résultat faux. Ce sont les plus sournoises, car personne ne te prévient.

> **Le mot d'Archi**
>
> J'ai compté : depuis ma création, j'ai déclenché 4 812 erreurs. La 4 813e est sûrement en route. Ce n'est pas grave : chaque erreur m'apprend exactement ce qui ne va pas. C'est mon professeur le plus sévère, mais le plus honnête.

### Lire une trace d'erreur

Une trace d'erreur se lit **de bas en haut**. Prenons ce programme :

```python
def moyenne(valeurs):
    return sum(valeurs) / len(valeurs)

print(moyenne([]))
```

Python répond :

```text
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(moyenne([]))
  File "main.py", line 2, in moyenne
    return sum(valeurs) / len(valeurs)
ZeroDivisionError: division by zero
```

1. La **dernière ligne** donne le **type** de l'erreur et son message : une division par zéro.
2. Juste au-dessus, l'endroit **exact** où elle s'est produite : ligne 2, dans la fonction `moyenne`.
3. Encore au-dessus, le chemin qui y a mené : la ligne 4 a appelé `moyenne` avec une liste vide.

Voici les types d'erreurs que tu croiseras le plus souvent :

| Erreur | Signification | Exemple |
|---|---|---|
| `SyntaxError` | code mal écrit | `if x > 3` sans deux-points |
| `NameError` | nom inconnu | une faute de frappe dans un nom de variable |
| `TypeError` | types incompatibles | `"120" + 80` |
| `ValueError` | bonne sorte de valeur, mais mauvais contenu | `int("abc")` |
| `IndexError` | position hors de la liste | `[1, 2][5]` |
| `KeyError` | clé absente du dictionnaire | `{"a": 1}["b"]` |
| `ZeroDivisionError` | division par zéro | `10 / 0` |
| `FileNotFoundError` | fichier introuvable | `open("absent.txt")` |

### Attraper une erreur : try et except

Certaines erreurs sont prévisibles. Un capteur envoie parfois « N/A » au lieu d'un nombre : `float("N/A")` va lever une `ValueError`. Plutôt que de laisser tout le programme planter, on peut **attraper** l'exception avec `try` et `except` :

```python
texte = "N/A"
try:
    valeur = float(texte)
    print(f"Mesure : {valeur}")
except ValueError:
    valeur = None
    print(f"Mesure illisible : {texte!r}, ignorée")
```

Python **essaie** (*try*) d'exécuter le bloc `try`. Si tout se passe bien, le bloc `except` est ignoré. Si une `ValueError` survient, Python abandonne le reste du bloc `try` et saute directement au bloc `except`. Dans les deux cas, le programme continue ensuite normalement. (Le `!r` dans la f-string affiche le texte avec ses guillemets, pour bien voir ce qu'il contient.)

On peut prévoir plusieurs `except` pour plusieurs types d'erreurs, et un bloc `finally`, exécuté dans tous les cas, erreur ou pas.

> **Attention**
>
> Précise **toujours** le type d'erreur attendu : `except ValueError:`. Un `except:` tout seul attrape **toutes** les erreurs, y compris les vrais bugs, comme une faute de frappe dans un nom de variable. Ton programme ne plante plus... mais il fait n'importe quoi en silence, et tu ne sauras jamais pourquoi.

### Attraper, ou laisser planter ?

Faut-il entourer tout son code de `try` ? Surtout pas ! Une règle simple :

- **attrape** une erreur quand tu sais quoi faire à la place. Une mesure illisible ? On l'ignore et on la compte. Un fichier de configuration absent ? On prend les réglages par défaut ;
- **laisse planter** quand l'erreur révèle un bug. Une `NameError`, une `TypeError` inattendue : mieux vaut un arrêt net avec un message clair qu'un programme qui continue sur de mauvaises bases.

C'est ce qu'on appelle « échouer bruyamment » (*fail loudly*). Dans une usine, une machine qui s'arrête en affichant « capteur 3 hors service » vaut infiniment mieux qu'une machine qui continue en se fiant à des mesures fausses.

### Lever sa propre erreur : raise

Toi aussi, tu peux lever une exception, avec `raise`. C'est utile pour qu'une fonction **refuse** des données absurdes, au lieu de calculer un résultat faux :

```python
def regler_seuil(seuil):
    if seuil < 0:
        raise ValueError(f"seuil invalide : {seuil} (il doit être positif)")
    return seuil

print(regler_seuil(80))
print(regler_seuil(-5))   # lève une ValueError avec ton message
```

Le message doit dire **ce qui ne va pas** et, si possible, **ce qui était attendu**. La personne qui le lira (peut-être toi, à 3 heures du matin, pendant une panne) te remerciera.

### Déboguer : la méthode du détective

Un **bug** est une erreur dans un programme. Le **débogage** (*debugging*), c'est l'art de le trouver. Pas de magie, une méthode :

1. **reproduire** : trouver une entrée précise qui provoque le bug à tous les coups ;
2. **lire** la trace d'erreur, s'il y en a une : type, message, ligne ;
3. **formuler une hypothèse** : « je pense que la liste est vide à cet endroit » ;
4. **vérifier** en affichant les valeurs intermédiaires avec `print`. La f-string `f"{total=}"` affiche à la fois le nom et la valeur : `total=42` ;
5. **corriger**, puis **retester** avec l'entrée qui posait problème, et quelques autres.

```python
mesures = [3, 8, 5]
i = len(mesures)
print(f"{i=} {len(mesures)=}")   # i=3 len(mesures)=3
print(mesures[i - 1])            # les index vont de 0 à len - 1 : ici, 5
```

La trace à la main, vue dans le chapitre sur les algorithmes, est aussi une arme redoutable : suis ton code ligne par ligne, en notant la valeur de chaque variable.

> **Astuce**
>
> La méthode du canard en plastique est très sérieuse : explique ton code, ligne par ligne et à voix haute, à un canard en plastique (ou à Archi). Très souvent, tu trouves le bug au milieu de ton explication. Le canard, lui, n'a jamais rien dit. Il écoute très bien.

### Vérifier avec assert

L'instruction `assert` vérifie qu'une condition est vraie. Si elle est fausse, elle lève une `AssertionError`, avec un message facultatif :

```python
def ttc(ht, taux=0.2):
    return round(ht * (1 + taux), 2)

assert ttc(100) == 120.0, "le TTC de 100 doit valoir 120"
assert ttc(0) == 0
print("Tous les tests passent")
```

C'est la base des **tests automatiques** : de petites vérifications qui s'assurent que le code fait bien ce qu'on attend, et qu'on relance à chaque modification. Petit secret : c'est exactement comme ça que l'académie vérifie tes exercices de code. Chaque exercice cache quelques `assert`, qui s'exécutent après ton code.

### Dans l'usine Atlas : un capteur qui dit n'importe quoi

Les capteurs réels ne sont pas parfaits. Le fichier des mesures du four contient parfois `N/A` (capteur débranché), `err` (mesure ratée), ou une ligne vide. Un programme naïf plante à la première ligne bizarre, et le rapport de la nuit n'est jamais produit.

Le programme de l'architecte, lui :

- **attrape** les erreurs de conversion avec `try` et `except ValueError` ;
- **ignore** les valeurs invalides, mais les **compte** ;
- **signale** dans son rapport combien de mesures ont été écartées : si c'est la moitié, le capteur est sans doute en panne, et il faut prévenir la maintenance.

Ne jamais cacher un problème, mais ne jamais tout arrêter pour une seule valeur douteuse : c'est tout l'équilibre de ce chapitre.

### En résumé

- Une **exception** interrompt le programme ; la trace d'erreur se lit **de bas en haut** : type, message, ligne.
- `try: ... except TypeErreur: ...` attrape une erreur prévisible ; précise toujours le type attendu.
- Attrape ce que tu sais gérer ; laisse planter les vrais bugs.
- `raise ValueError("message")` refuse des données absurdes avec un message clair.
- Déboguer : reproduire, lire, formuler une hypothèse, vérifier avec `print`, corriger, retester.
- `assert condition, "message"` vérifie une condition : c'est la base des tests.

Prochain chapitre : les modules, pour profiter du code écrit par des milliers d'autres développeurs.

---

<a id="py-modules"></a>

## Chapitre 10 · Modules et paquets

*Organiser son code et installer des bibliothèques avec pip.* Environ 10 min de lecture.

### Ne pas réinventer la roue

Calculer une racine carrée, tirer un nombre au hasard, lire un CSV, manipuler des dates... Tu pourrais tout coder toi-même. Mais d'autres l'ont déjà fait, testé et amélioré pendant des années. Pourquoi réinventer la roue ?

Un **module** (*module*) est simplement un fichier de code Python qui contient des fonctions (et d'autres choses), prêtes à être réutilisées. Il en existe de trois sortes :

1. la **bibliothèque standard** (*standard library*) : des centaines de modules installés avec Python. On dit que Python est livré « piles incluses » (*batteries included*) : `math`, `random`, `csv`, `json`, `pathlib`... tu en as déjà utilisé plusieurs ;
2. les **paquets externes**, écrits par la communauté et installés à la demande. L'IA en Python repose entièrement sur eux : NumPy, Pandas, scikit-learn, PyTorch ;
3. **tes propres** modules, pour ranger ton code en plusieurs fichiers.

### Importer : import et from

Pour utiliser un module, on l'**importe**, en haut du programme. Trois écritures sont courantes :

```python
import math
print(math.sqrt(16))      # 4.0 : on préfixe par le nom du module
print(math.pi)            # 3.141592653589793

from math import sqrt
print(sqrt(25))           # 5.0 : on importe seulement sqrt, sans préfixe

import statistics as stats
print(stats.mean([72, 75, 81]))   # 76 : un alias, plus court
```

- `import math` importe tout le module ; on écrit ensuite `math.sqrt()`. Le préfixe dit clairement d'où vient la fonction ;
- `from math import sqrt` importe seulement `sqrt`, utilisable directement ;
- `import ... as ...` donne un **alias**, un surnom. Certains sont des conventions universelles : `import numpy as np`, `import pandas as pd`.

> **Attention**
>
> Évite `from math import *`, qui importe tout sans prévenir. Tu ne sais plus d'où vient chaque nom, et un module peut écraser une de tes variables sans que tu t'en rendes compte.

### La bibliothèque standard : quelques trésors

Un petit tour des modules les plus utiles :

| Module | Pour | Exemple |
|---|---|---|
| `math` | les maths | `math.sqrt(2)`, `math.ceil(4.2)` donne 5 |
| `random` | le hasard | `random.randint(1, 6)`, `random.choice(liste)` |
| `statistics` | les statistiques | `statistics.mean`, `median`, `stdev` |
| `datetime` | les dates et heures | `datetime.date.today()` |
| `collections` | des collections pratiques | `Counter` compte les occurrences |
| `csv`, `json`, `pathlib` | les fichiers | vus au chapitre précédent |

Deux exemples concrets :

```python
import statistics
from collections import Counter

mesures = [72, 95, 71, 80, 300]   # 300 : un capteur qui a eu un hoquet
print(statistics.mean(mesures))    # 123.6 : la moyenne, tirée vers le haut par 300
print(statistics.median(mesures))  # 80 : la médiane, la valeur du milieu, insensible au hoquet

defauts = ["rayure", "bosse", "rayure"]
print(Counter(defauts))            # Counter({'rayure': 2, 'bosse': 1})
```

La **médiane** est la valeur du milieu quand on trie les mesures : ici 71, 72, **80**, 95, 300. Contrairement à la moyenne, une valeur aberrante ne la fait pas bouger. Et `Counter` fait en une ligne le comptage que tu as écrit à la main au chapitre sur les dictionnaires.

### Le hasard reproductible : random.seed

Le module `random` produit des nombres « au hasard ». En réalité, ils sont calculés par une formule à partir d'un point de départ, la **graine** (*seed*). Fixe la graine avec `random.seed()`, et tu obtiendras **exactement les mêmes** tirages à chaque exécution :

```python
import random

random.seed(42)
print([random.randint(1, 6) for _ in range(5)])
random.seed(42)
print([random.randint(1, 6) for _ in range(5)])   # la même liste !
```

Tu remarques le `_` dans la compréhension ? Par convention, on nomme ainsi une variable de boucle dont on ne se sert pas : on veut juste répéter 5 fois.

Pourquoi vouloir un hasard reproductible ? En IA, l'entraînement d'un modèle utilise beaucoup de hasard (l'ordre des exemples, les valeurs de départ). Fixer la graine permet de **refaire exactement la même expérience**, pour comparer deux réglages honnêtement ou pour retrouver un bug. Un résultat qu'on ne peut pas reproduire ne vaut pas grand-chose.

### Créer ton propre module

Quand un programme grandit, on le découpe en plusieurs fichiers. Chaque fichier `.py` est un module, qu'on peut importer depuis un autre fichier **du même dossier**.

```python outils_usine.py
def ttc(ht, taux=0.2):
    return round(ht * (1 + taux), 2)

def est_anormale(mesure, seuil=80):
    return mesure > seuil

if __name__ == "__main__":
    # exécuté seulement si on lance CE fichier directement
    print("Test rapide :", ttc(100), est_anormale(85))
```

```python main.py
import outils_usine

print(outils_usine.est_anormale(92))   # True
```

Et ce mystérieux `if __name__ == "__main__":` ? Chaque module a une variable spéciale `__name__`. Quand on lance le fichier directement (`python outils_usine.py`), elle vaut `"__main__"`, et le bloc s'exécute. Quand on l'**importe** depuis `main.py`, elle vaut `"outils_usine"`, et le bloc est ignoré. On y met donc les essais et les démonstrations, qui ne doivent pas se lancer à chaque import.

### Installer des paquets : pip et les environnements virtuels

Les paquets externes se téléchargent depuis **PyPI** (*Python Package Index*), un catalogue de plus de 500 000 paquets, avec l'outil **pip**, dans un terminal :

```text
pip install requests
```

Mais attention : si tous tes projets partagent les mêmes paquets, le jour où un projet a besoin de la version 2 d'un paquet et un autre de la version 1, c'est le drame. La solution : un **environnement virtuel** (*virtual environment*, ou venv) par projet, une installation de Python isolée avec ses propres paquets.

```text
python -m venv .venv              # crée l'environnement dans le dossier .venv
.venv\Scripts\activate            # l'active sous Windows
source .venv/bin/activate         # l'active sous Linux et macOS
pip install requests              # s'installe dans CET environnement seulement
pip freeze > requirements.txt     # note les paquets et leurs versions exactes
pip install -r requirements.txt   # réinstalle tout, ailleurs, à l'identique
```

Le fichier `requirements.txt` voyage avec le code : un collègue, ou un serveur, peut recréer exactement le même environnement.

> **Le mot d'Archi**
>
> « Ça marche sur ma machine ! » est la phrase la plus prononcée de l'histoire de l'informatique. L'environnement virtuel et le requirements.txt sont là pour qu'elle disparaisse. Moi, je ne la prononce plus. Enfin, presque plus.

### Les paquets : des modules rangés en dossiers

Quand les modules se multiplient, on les range dans des dossiers. Un dossier de modules s'appelle un **paquet** (*package*), et contient souvent un fichier `__init__.py` qui le signale à Python :

```text
usine/
├── __init__.py
├── capteurs.py
└── rapports.py
main.py
```

On importe alors avec un point, qui descend dans le dossier : `from usine.capteurs import lire_mesures`. C'est le rangement de projet du chapitre sur le système d'exploitation, appliqué au code.

### Dans l'usine Atlas : la boîte à outils de l'IA

Le système d'IA de l'usine repose sur une pile de paquets externes, chacun spécialiste de son domaine :

- **NumPy** pour calculer sur de grands tableaux de nombres ;
- **Pandas** pour manipuler des tableaux de données, comme un tableur programmable ;
- **scikit-learn** pour l'apprentissage automatique classique ;
- **PyTorch** pour les réseaux de neurones ;
- **FastAPI** pour exposer le modèle par une API web.

Leurs versions exactes sont notées dans le `requirements.txt` du projet. Ainsi, le serveur de l'usine exécute exactement le même code que celui qui a été testé, et l'expérience de la semaine dernière peut être rejouée à l'identique.

### En résumé

- Un **module** est un fichier de code réutilisable ; la **bibliothèque standard** est fournie avec Python.
- `import math` puis `math.sqrt()` ; `from math import sqrt` ; `import pandas as pd` donne un alias.
- `statistics`, `random`, `datetime`, `collections.Counter` : des trésors tout prêts. La médiane résiste aux valeurs aberrantes.
- `random.seed(n)` rend le hasard **reproductible**, indispensable pour des expériences honnêtes.
- `if __name__ == "__main__":` contient le code à exécuter seulement quand on lance le fichier directement.
- `pip install` installe un paquet, dans un **environnement virtuel** par projet ; `requirements.txt` fige les versions.

Prochain chapitre : la programmation orientée objet, la façon dont sont construites toutes ces bibliothèques.

---

<a id="py-poo"></a>

## Chapitre 11 · Programmation orientée objet

*Classes, objets, attributs et méthodes.* Environ 9 min de lecture.

### Des données et des actions, ensemble

Jusqu'ici, tu as rangé les données d'un côté (des variables, des dictionnaires) et les actions de l'autre (des fonctions). Pour une machine de l'usine, ça donne un dictionnaire `{"nom": ..., "temperature": ...}`, et une pile de fonctions qui le reçoivent en paramètre : `chauffer(machine, 10)`, `est_en_alerte(machine)`... Avec dix sortes d'équipements, ça devient vite un joyeux désordre.

La **programmation orientée objet** (POO, *object-oriented programming*) propose de réunir les deux : un **objet** regroupe ses **données**, qu'on appelle ses **attributs**, et les **actions** qu'il sait faire, qu'on appelle ses **méthodes**.

Bonne nouvelle : tu utilises des objets depuis le début, sans le savoir ! En Python, tout est objet :

```python
nom = "presse-01"
print(nom.upper())      # upper est une méthode des textes
mesures = [72, 85]
mesures.append(90)      # append est une méthode des listes
print(mesures)
```

Le point entre l'objet et la méthode, c'est ça, la POO. Dans ce chapitre, tu vas fabriquer tes propres sortes d'objets.

### La classe, le plan ; l'objet, l'exemplaire

Pour créer des objets, on écrit d'abord une **classe** (*class*) : le **plan** qui décrit les attributs et les méthodes d'une sorte d'objet. Puis on fabrique autant d'objets qu'on veut à partir de ce plan. Chaque objet est une **instance** (*instance*) de la classe.

> **Exemple**
>
> La classe, c'est le moule à gaufres. Les objets, ce sont les gaufres. Un seul moule, autant de gaufres que tu veux, et chacune peut avoir sa propre garniture : sucre pour l'une, chocolat pour l'autre. Mais toutes ont la même forme. Et personne n'a jamais mangé le moule.

```python
class Machine:
    pass

presse = Machine()
four = Machine()
print(type(presse))       # <class '__main__.Machine'>
print(presse is four)     # False : deux objets bien distincts
```

Par convention, les noms de classes s'écrivent en **CamelCase**, avec une majuscule à chaque mot : `Machine`, `CapteurTemperature`. C'est l'exception à la règle du snake_case, et c'est voulu : on reconnaît une classe au premier coup d'œil.

### Le constructeur : __init__ et self

Une classe vide ne sert pas à grand-chose. Pour donner des attributs à chaque nouvel objet, on écrit une méthode spéciale, le **constructeur**, qui s'appelle toujours `__init__` (avec deux tirets bas de chaque côté) :

```python
class Machine:
    def __init__(self, nom, temperature=20):
        self.nom = nom
        self.temperature = temperature

presse = Machine("Presse-01", 72.5)
four = Machine("Four-02")
print(presse.nom, presse.temperature)   # Presse-01 72.5
print(four.nom, four.temperature)       # Four-02 20
```

Quand on écrit `Machine("Presse-01", 72.5)`, Python crée un nouvel objet vide, puis appelle automatiquement `__init__` pour le remplir.

Et ce mystérieux `self` ? C'est **l'objet lui-même**, celui qu'on est en train de construire. `self.nom = nom` signifie : « range la valeur du paramètre `nom` dans l'attribut `nom` de **cet** objet-ci ». Python passe `self` tout seul : on ne l'écrit jamais à l'appel.

> **À retenir**
>
> Chaque méthode d'une classe reçoit `self` comme **premier paramètre**. Les attributs s'écrivent `self.attribut` à l'intérieur de la classe, et `objet.attribut` à l'extérieur.

### Les méthodes : ce que l'objet sait faire

Une **méthode** est une fonction définie **dans** la classe. Elle a accès aux attributs de l'objet grâce à `self` :

```python
class Machine:
    def __init__(self, nom, temperature=20, seuil=80):
        self.nom = nom
        self.temperature = temperature
        self.seuil = seuil

    def chauffer(self, degres):
        self.temperature += degres

    def en_alerte(self):
        return self.temperature > self.seuil

presse = Machine("Presse-01", 72.5)
print(presse.en_alerte())   # False
presse.chauffer(10)
print(presse.temperature, presse.en_alerte())   # 82.5 True
```

On appelle une méthode avec un point : `presse.chauffer(10)`. Python traduit ça en `Machine.chauffer(presse, 10)` : l'objet devient `self`, et 10 devient `degres`. Chaque objet garde **ses propres** attributs : chauffer la presse ne change pas la température du four.

### Un bel affichage : __str__

Essaie d'afficher un objet avec `print(presse)` : tu obtiens quelque chose comme `<__main__.Machine object at 0x7f3a...>`. Pas très parlant. La méthode spéciale `__str__` décide du texte qui représente l'objet :

```python
class Machine:
    def __init__(self, nom, temperature=20):
        self.nom = nom
        self.temperature = temperature

    def __str__(self):
        return f"{self.nom} : {self.temperature} °C"

presse = Machine("Presse-01", 72.5)
print(presse)        # Presse-01 : 72.5 °C
print(str(presse))   # le même texte
```

`print()` et `str()` appellent automatiquement `__str__`. Les méthodes aux noms entourés de doubles tirets bas, comme `__init__` et `__str__`, sont des méthodes **spéciales** : Python les appelle lui-même au bon moment.

### L'héritage : partir d'un modèle existant

Le four est une machine, mais une machine particulière : il a, en plus, une température de consigne. Plutôt que de tout réécrire, on crée une classe qui **hérite** de `Machine` :

```python
class Machine:
    def __init__(self, nom, temperature=20):
        self.nom = nom
        self.temperature = temperature

    def __str__(self):
        return f"{self.nom} : {self.temperature} °C"

class Four(Machine):
    def __init__(self, nom, consigne):
        super().__init__(nom, temperature=20)   # le constructeur de Machine fait sa part
        self.consigne = consigne

    def ecart(self):
        return self.consigne - self.temperature

f = Four("Four-02", consigne=210)
print(f)            # Four-02 : 20 °C : __str__ est hérité de Machine
print(f.ecart())    # 190
```

`class Four(Machine):` signifie que `Four` reçoit **tous** les attributs et méthodes de `Machine`, et peut en ajouter, ou en redéfinir. `super()` désigne la classe parente : on lui délègue la partie commune du travail. On dit qu'un four **est une** machine.

### Quand utiliser des classes ?

Les classes sont un outil puissant, mais pas une obligation. Utilise-les quand :

- des **données** et les **actions** qui vont avec forment un tout (une machine, un capteur, un modèle) ;
- tu as besoin de **plusieurs** objets du même genre ;
- plusieurs sortes d'objets partagent un comportement commun, que l'héritage permet d'écrire une seule fois.

Pour un petit calcul, une simple fonction suffit : ne construis pas une cathédrale pour ranger trois chaises. Et pour une classe qui ne fait que porter des données, le module `dataclasses` offre un raccourci qui écrit le constructeur à ta place :

```python
from dataclasses import dataclass

@dataclass
class Mesure:
    machine: str
    valeur: float

m = Mesure("Presse-01", 72.5)
print(m)   # Mesure(machine='Presse-01', valeur=72.5)
```

### Dans l'usine Atlas : des objets partout

Le logiciel de l'usine est construit avec des classes : `Machine`, `Capteur`, `Robot`, `Camera`. Chaque objet connaît son état et sait ce qu'il peut faire : `robot.deplacer(...)`, `camera.capturer()`, `capteur.lire()`.

Et les bibliothèques d'IA que tu utiliseras fonctionnent exactement ainsi. Avec scikit-learn, un modèle est un objet :

```text
modele = RandomForestClassifier()   # créer l'objet
modele.fit(X, y)                    # méthode : l'entraîner sur des exemples
modele.predict(nouvelles_pieces)    # méthode : prédire
```

Avec PyTorch, ton propre réseau de neurones sera une classe qui **hérite** de `nn.Module`. Tout ce chapitre te servira donc très bientôt.

### En résumé

- Un **objet** regroupe des **attributs** (ses données) et des **méthodes** (ses actions).
- Une **classe** est le plan, en CamelCase ; chaque objet créé est une **instance**.
- `__init__(self, ...)` est le **constructeur** : il initialise les attributs d'un nouvel objet.
- `self` désigne l'objet lui-même ; c'est le premier paramètre de chaque méthode.
- `__str__` définit le texte affiché par `print(objet)`.
- `class Four(Machine):` **hérite** de Machine ; `super()` appelle la classe parente.

Fin du monde Python ! Prochaine étape : le Boss, puis le projet. Ensuite, place au génie logiciel.

---
