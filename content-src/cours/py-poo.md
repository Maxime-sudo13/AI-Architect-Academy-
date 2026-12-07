## Des données et des actions, ensemble {#pourquoi}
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

## La classe, le plan ; l'objet, l'exemplaire {#classe}
Pour créer des objets, on écrit d'abord une **classe** (*class*) : le **plan** qui décrit les attributs et les méthodes d'une sorte d'objet. Puis on fabrique autant d'objets qu'on veut à partir de ce plan. Chaque objet est une **instance** (*instance*) de la classe.

:::exemple
La classe, c'est le moule à gaufres. Les objets, ce sont les gaufres. Un seul moule, autant de gaufres que tu veux, et chacune peut avoir sa propre garniture : sucre pour l'une, chocolat pour l'autre. Mais toutes ont la même forme. Et personne n'a jamais mangé le moule.
:::

```python
class Machine:
    pass

presse = Machine()
four = Machine()
print(type(presse))       # <class '__main__.Machine'>
print(presse is four)     # False : deux objets bien distincts
```

Par convention, les noms de classes s'écrivent en **CamelCase**, avec une majuscule à chaque mot : `Machine`, `CapteurTemperature`. C'est l'exception à la règle du snake_case, et c'est voulu : on reconnaît une classe au premier coup d'œil.

## Le constructeur : __init__ et self {#init}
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

:::retenir
Chaque méthode d'une classe reçoit `self` comme **premier paramètre**. Les attributs s'écrivent `self.attribut` à l'intérieur de la classe, et `objet.attribut` à l'extérieur.
:::

## Les méthodes : ce que l'objet sait faire {#methodes}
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

## Un bel affichage : __str__ {#affichage}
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

## L'héritage : partir d'un modèle existant {#heritage}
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

## Quand utiliser des classes ? {#quand}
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

## Dans l'usine Atlas : des objets partout {#usine}
Le logiciel de l'usine est construit avec des classes : `Machine`, `Capteur`, `Robot`, `Camera`. Chaque objet connaît son état et sait ce qu'il peut faire : `robot.deplacer(...)`, `camera.capturer()`, `capteur.lire()`.

Et les bibliothèques d'IA que tu utiliseras fonctionnent exactement ainsi. Avec scikit-learn, un modèle est un objet :

```text
modele = RandomForestClassifier()   # créer l'objet
modele.fit(X, y)                    # méthode : l'entraîner sur des exemples
modele.predict(nouvelles_pieces)    # méthode : prédire
```

Avec PyTorch, ton propre réseau de neurones sera une classe qui **hérite** de `nn.Module`. Tout ce chapitre te servira donc très bientôt.

## En résumé {#resume}
- Un **objet** regroupe des **attributs** (ses données) et des **méthodes** (ses actions).
- Une **classe** est le plan, en CamelCase ; chaque objet créé est une **instance**.
- `__init__(self, ...)` est le **constructeur** : il initialise les attributs d'un nouvel objet.
- `self` désigne l'objet lui-même ; c'est le premier paramètre de chaque méthode.
- `__str__` définit le texte affiché par `print(objet)`.
- `class Four(Machine):` **hérite** de Machine ; `super()` appelle la classe parente.

Fin du monde Python ! Prochaine étape : le Boss, puis le projet. Ensuite, place au génie logiciel.
