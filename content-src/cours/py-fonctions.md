## Écrire une fois, utiliser partout {#pourquoi}
Tu utilises déjà des fonctions depuis le début : `print()`, `len()`, `round()`, `type()`, `int()`... Ce sont des **fonctions intégrées** (*built-in functions*), fournies avec Python. Tu leur donnes une valeur entre parenthèses, elles font leur travail, et parfois te rendent un résultat.

Dans ce chapitre, tu vas fabriquer **tes propres** fonctions. Pourquoi ? Imagine que tu calcules un prix toutes taxes comprises à dix endroits de ton programme. Le jour où le taux change, il faut corriger dix endroits, et tu en oublieras forcément un. Avec une fonction, le calcul est écrit **une seule fois**, et on l'appelle partout.

:::exemple
Une fonction, c'est une machine à café. Tu fournis l'eau et la dose (les entrées), tu appuies sur le bouton, elle te rend un café (le résultat). Tu n'as pas besoin de savoir ce qui se passe à l'intérieur pour t'en servir. Et tu n'as pas à reconstruire la machine à chaque tasse.
:::

## Définir une fonction : def {#def}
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

:::archi
Écrire la recette du gâteau ne fait pas cuire le gâteau. Si ton programme ne fait rien, vérifie que tu as bien appelé ta fonction, et pas seulement défini. Ça m'est arrivé. Une après-midi entière. Je n'en parlerai plus.
:::

## Renvoyer un résultat : return {#return}
La fonction `saluer` affiche un message, mais ne rend rien. La plupart des fonctions, elles, **calculent** quelque chose et le **renvoient** avec `return` :

```python
def ttc(ht):
    return ht * 1.2

prix = ttc(100)       # la valeur renvoyée est rangée dans prix
print(prix)           # 120.0
print(ttc(50) + 10)   # on peut l'utiliser directement dans un calcul : 70.0
```

L'appel `ttc(100)` est **remplacé** par la valeur renvoyée, qu'on appelle la **valeur de retour** (*return value*), exactement comme `len("abc")` est remplacé par 3.

:::attention
`print` et `return`, ce n'est pas du tout la même chose ! `print` **affiche** une valeur à l'écran, pour un humain, puis l'oublie. `return` **rend** la valeur au programme, qui peut la ranger dans une variable et s'en resservir. Une fonction qui affiche son résultat au lieu de le renvoyer est inutilisable dans un calcul.
:::

Deux règles à connaître :

- `return` **arrête** la fonction immédiatement : les lignes suivantes du corps ne sont pas exécutées. Une fonction peut donc avoir plusieurs `return`, par exemple un dans chaque branche d'un `if` ;
- une fonction **sans** `return` renvoie quand même quelque chose : la valeur spéciale `None`, qui signifie « rien ».

```python
def double(x):
    x * 2           # calculé... puis jeté : pas de return !

print(double(3))    # None
```

## Paramètres et arguments {#parametres}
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

## Ce qui se passe dans la fonction reste dans la fonction {#portee}
Les variables créées **à l'intérieur** d'une fonction, paramètres compris, sont **locales** : elles n'existent que pendant l'exécution de la fonction, et disparaissent ensuite. C'est la notion de **portée** (*scope*).

```python
def calculer():
    resultat = 42
    return resultat

calculer()
print(resultat)   # NameError : resultat n'existe pas ici
```

C'est une excellente chose : chaque fonction travaille dans sa bulle, sans risquer d'écraser les variables du reste du programme.

:::retenir
La bonne pratique : une fonction reçoit tout ce dont elle a besoin par ses **paramètres**, et donne son résultat par `return`. Ainsi, elle ne dépend de rien d'autre, et on peut la tester toute seule.
:::

## Les fonctions intégrées utiles {#integrees}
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

:::astuce
Dans une condition, une liste vide compte comme `False`, et une liste non vide comme `True`. On peut donc écrire `if not valeurs:` à la place de `if len(valeurs) == 0:`. C'est la même chose, en plus court. Il en va de même pour `0` et pour le texte vide `""`, qui comptent comme faux.
:::

## Documenter : la docstring {#docstring}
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

## Dans l'usine Atlas : un pipeline de fonctions {#usine}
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

## En résumé {#resume}
- `def nom(parametres):` **définit** une fonction ; elle ne s'exécute que quand on l'**appelle** : `nom(arguments)`.
- `return` renvoie un résultat et arrête la fonction ; sans `return`, elle renvoie `None`.
- `print` affiche pour un humain ; `return` rend la valeur au programme.
- Les paramètres peuvent avoir une **valeur par défaut** : `def ttc(ht, taux=0.2):`.
- Les variables créées dans une fonction sont **locales**.
- `len`, `sum`, `min`, `max`, `sorted` travaillent sur les listes ; une liste vide compte comme `False`.

Prochain chapitre : les listes, en profondeur.
