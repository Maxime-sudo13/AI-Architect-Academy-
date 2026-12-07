## Les erreurs sont normales {#normal}
Commençons par une bonne nouvelle : tous les développeurs font des erreurs. Tous. Tout le temps. La différence entre un débutant et un expert n'est pas le nombre d'erreurs, mais la **vitesse** à laquelle il les comprend et les corrige. Ce chapitre est là pour te donner cette vitesse.

Quand Python rencontre une situation qu'il ne sait pas gérer (diviser par zéro, lire un fichier absent, convertir « abc » en nombre), il lève une **exception** (*exception*) : il interrompt le programme et affiche une **trace d'erreur** (*traceback*) qui explique ce qui s'est passé.

On distingue trois grandes familles d'erreurs :

- les erreurs de **syntaxe** : le code est mal écrit (deux-points oublié, parenthèse non fermée). Python refuse même de démarrer ;
- les erreurs d'**exécution** : le code est bien écrit, mais une instruction échoue en cours de route (une division par zéro, une clé absente) ;
- les erreurs de **raisonnement** : le programme tourne sans broncher, mais donne un résultat faux. Ce sont les plus sournoises, car personne ne te prévient.

:::archi
J'ai compté : depuis ma création, j'ai déclenché 4 812 erreurs. La 4 813e est sûrement en route. Ce n'est pas grave : chaque erreur m'apprend exactement ce qui ne va pas. C'est mon professeur le plus sévère, mais le plus honnête.
:::

## Lire une trace d'erreur {#lire}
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

## Attraper une erreur : try et except {#try}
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

:::attention
Précise **toujours** le type d'erreur attendu : `except ValueError:`. Un `except:` tout seul attrape **toutes** les erreurs, y compris les vrais bugs, comme une faute de frappe dans un nom de variable. Ton programme ne plante plus... mais il fait n'importe quoi en silence, et tu ne sauras jamais pourquoi.
:::

## Attraper, ou laisser planter ? {#quand}
Faut-il entourer tout son code de `try` ? Surtout pas ! Une règle simple :

- **attrape** une erreur quand tu sais quoi faire à la place. Une mesure illisible ? On l'ignore et on la compte. Un fichier de configuration absent ? On prend les réglages par défaut ;
- **laisse planter** quand l'erreur révèle un bug. Une `NameError`, une `TypeError` inattendue : mieux vaut un arrêt net avec un message clair qu'un programme qui continue sur de mauvaises bases.

C'est ce qu'on appelle « échouer bruyamment » (*fail loudly*). Dans une usine, une machine qui s'arrête en affichant « capteur 3 hors service » vaut infiniment mieux qu'une machine qui continue en se fiant à des mesures fausses.

## Lever sa propre erreur : raise {#raise}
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

## Déboguer : la méthode du détective {#deboguer}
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

:::astuce
La méthode du canard en plastique est très sérieuse : explique ton code, ligne par ligne et à voix haute, à un canard en plastique (ou à Archi). Très souvent, tu trouves le bug au milieu de ton explication. Le canard, lui, n'a jamais rien dit. Il écoute très bien.
:::

## Vérifier avec assert {#assert}
L'instruction `assert` vérifie qu'une condition est vraie. Si elle est fausse, elle lève une `AssertionError`, avec un message facultatif :

```python
def ttc(ht, taux=0.2):
    return round(ht * (1 + taux), 2)

assert ttc(100) == 120.0, "le TTC de 100 doit valoir 120"
assert ttc(0) == 0
print("Tous les tests passent")
```

C'est la base des **tests automatiques** : de petites vérifications qui s'assurent que le code fait bien ce qu'on attend, et qu'on relance à chaque modification. Petit secret : c'est exactement comme ça que l'académie vérifie tes exercices de code. Chaque exercice cache quelques `assert`, qui s'exécutent après ton code.

## Dans l'usine Atlas : un capteur qui dit n'importe quoi {#usine}
Les capteurs réels ne sont pas parfaits. Le fichier des mesures du four contient parfois `N/A` (capteur débranché), `err` (mesure ratée), ou une ligne vide. Un programme naïf plante à la première ligne bizarre, et le rapport de la nuit n'est jamais produit.

Le programme de l'architecte, lui :

- **attrape** les erreurs de conversion avec `try` et `except ValueError` ;
- **ignore** les valeurs invalides, mais les **compte** ;
- **signale** dans son rapport combien de mesures ont été écartées : si c'est la moitié, le capteur est sans doute en panne, et il faut prévenir la maintenance.

Ne jamais cacher un problème, mais ne jamais tout arrêter pour une seule valeur douteuse : c'est tout l'équilibre de ce chapitre.

## En résumé {#resume}
- Une **exception** interrompt le programme ; la trace d'erreur se lit **de bas en haut** : type, message, ligne.
- `try: ... except TypeErreur: ...` attrape une erreur prévisible ; précise toujours le type attendu.
- Attrape ce que tu sais gérer ; laisse planter les vrais bugs.
- `raise ValueError("message")` refuse des données absurdes avec un message clair.
- Déboguer : reproduire, lire, formuler une hypothèse, vérifier avec `print`, corriger, retester.
- `assert condition, "message"` vérifie une condition : c'est la base des tests.

Prochain chapitre : les modules, pour profiter du code écrit par des milliers d'autres développeurs.
