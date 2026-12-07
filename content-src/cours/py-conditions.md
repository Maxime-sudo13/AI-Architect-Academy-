## Si... alors : if {#si}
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

:::archi
Le deux-points oublié est l'erreur numéro un du débutant. Python te répondra `SyntaxError: expected ':'`. Il est un peu maniaque, mais au moins il dit exactement ce qu'il veut.
:::

## L'indentation : la grammaire de Python {#indentation}
Le décalage des lignes s'appelle l'**indentation** (*indentation*). Dans beaucoup de langages, c'est une simple question de présentation. En Python, c'est la **grammaire** : l'indentation dit à Python quelles lignes appartiennent au bloc. Elle n'est donc pas facultative.

La règle : **4 espaces** par niveau. Dans un éditeur de code, la touche Tab insère ces 4 espaces pour toi.

```python
temperature = 60
if temperature > 80:
    print("Dans le bloc : seulement si la condition est vraie")
print("Hors du bloc : toujours exécuté")
```

Si l'indentation est incohérente (3 espaces ici, 4 là), Python refuse de démarrer avec une `IndentationError`. Si tu oublies d'indenter une ligne qui devait être dans le bloc, c'est plus sournois : pas d'erreur, mais la ligne s'exécute à chaque fois, et ton programme ne fait pas ce que tu crois.

## Sinon : else {#sinon}
Souvent, on veut faire une chose si la condition est vraie, et **une autre** sinon. C'est le rôle de `else` (« sinon ») :

```python
pieces_rejetees = 3
if pieces_rejetees == 0:
    print("Production parfaite")
else:
    print(f"{pieces_rejetees} pièces à examiner")
```

`else` n'a pas de condition : il attrape tous les cas où la condition du `if` est fausse. Note le deux-points après `else`, et l'indentation de son bloc. Exactement un des deux blocs s'exécute, jamais les deux, jamais aucun.

## Plusieurs cas : elif {#elif}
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

:::attention
Inverse les deux premières conditions, et tout se dérègle : avec `if vibration < 5` en premier, une vibration de 1 serait classée « moyenne », car 1 < 5 est vrai et Python s'arrête là. Range toujours tes conditions de la plus restrictive à la plus large.
:::

## Comparer : ==, !=, <, >= {#comparaisons}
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

:::attention
Dans une condition, on compare avec `==`, jamais avec `=`. Écrire `if temperature = 80:` provoque une `SyntaxError` : Python refuse d'affecter une valeur là où il attend une question.
:::

## Combiner : and, or, not {#combiner}
Pour combiner plusieurs conditions, on retrouve les opérateurs du chapitre sur la logique : `and` (ET), `or` (OU) et `not` (NON).

```python
presence = False
temperature = 95
if presence or temperature > 90:
    print("Arrêt de la machine")
```

Il suffit d'une raison pour arrêter : c'est un `or`. Avec un `and`, il faudrait les deux à la fois.

Un piège classique : vouloir tester qu'une vitesse est entre 10 et 50, et écrire `vitesse > 10 or vitesse < 50`. Prends 200 : 200 > 10 est vrai, donc toute la condition est vraie ! Avec `or`, une seule condition suffit, et toute vitesse passe le test. Pour un intervalle, les **deux** conditions doivent être vraies : il faut un `and`, ou mieux, une comparaison enchaînée `10 < vitesse < 50`.

:::astuce
Pour vérifier une condition, teste-la sur des valeurs **à la limite** : juste en dessous, pile sur la borne, juste au-dessus. C'est là que se cachent les bugs.
:::

## Un avant-goût des fonctions {#fonction}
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

## Dans l'usine Atlas : les règles d'abord {#usine}
Avant même d'utiliser un modèle d'IA, un système industriel commence par des **règles** écrites avec des conditions : des seuils de sécurité, des cas certains, des garde-fous. Elles sont simples, rapides, et surtout faciles à tester et à vérifier.

Et l'ordre de ces règles est une question de sécurité. La règle d'arrêt d'urgence (une personne détectée, une surchauffe) doit être testée **en premier**. Si une règle de « fonctionnement normal » passait avant elle, elle pourrait l'emporter et masquer le danger. En matière de sécurité, la première condition vraie l'emporte : autant que ce soit la bonne.

## En résumé {#resume}
- `if condition:` exécute le bloc indenté seulement si la condition est vraie. N'oublie pas le deux-points.
- L'**indentation** (4 espaces) délimite les blocs : en Python, elle fait partie de la syntaxe.
- `else:` couvre tous les autres cas ; `elif condition:` teste un cas supplémentaire.
- Python teste les conditions dans l'ordre et s'arrête à la **première vraie** : l'ordre compte.
- `=` affecte, `==` compare. On combine avec `and`, `or`, `not`.
- Une fonction se définit avec `def nom(parametre):` et renvoie un résultat avec `return`.

Prochain chapitre : les boucles, pour répéter une action sans copier-coller.
