## Vrai ou faux {#vrai-faux}
Un programme passe son temps à se poser des questions. « La température dépasse-t-elle 80 °C ? » « Une personne est-elle devant le robot ? » « Le mot de passe est-il correct ? » Chaque fois, la réponse est **oui** ou **non**. Jamais « peut-être », jamais « ça dépend de mon humeur ».

Une valeur qui ne peut être que **vrai** ou **faux** s'appelle un **booléen** (*boolean*), en hommage au mathématicien anglais George Boole. En 1847, il a eu l'idée de faire des calculs avec le vrai et le faux, comme on en fait avec des nombres. Cent ans plus tard, cette idée faisait tourner les premiers ordinateurs.

Tu as déjà vu que l'ordinateur ne connaît que 0 et 1. Ce n'est pas un hasard : faux, c'est 0 ; vrai, c'est 1.

Une **comparaison** produit un booléen :

- `85 > 80` est vrai ;
- `72 > 80` est faux ;
- `3 == 3` est vrai (le double égal signifie « est égal à ») ;
- `3 != 4` est vrai (« est différent de »).

Le plus intéressant arrive quand on **combine** plusieurs questions. Pour cela, trois opérateurs suffisent : **ET**, **OU** et **NON**.

## ET : toutes les conditions {#et}
**A ET B** (*AND*) est vrai **seulement si A et B sont vrais tous les deux**. Il suffit qu'une seule condition soit fausse pour que tout soit faux.

On résume un opérateur dans une **table de vérité** (*truth table*), qui liste tous les cas possibles :

| A | B | A ET B |
|---|---|---|
| faux | faux | faux |
| faux | vrai | faux |
| vrai | faux | faux |
| vrai | vrai | **vrai** |

:::exemple
Une porte blindée à deux serrures : il faut la clé du haut **et** la clé du bas. Avec une seule clé, tu restes dehors.
:::

Dans l'usine : « le tapis démarre si le carter de protection est fermé **ET** si l'opérateur appuie sur Marche ». Carter ouvert ? Le tapis ne bouge pas, même si on appuie.

## OU : au moins une {#ou}
**A OU B** (*OR*) est vrai **dès qu'au moins une des deux conditions est vraie**. Il n'est faux que si les deux sont fausses.

| A | B | A OU B |
|---|---|---|
| faux | faux | **faux** |
| faux | vrai | vrai |
| vrai | faux | vrai |
| vrai | vrai | vrai |

:::attention
Le OU logique n'est pas le « ou » du menu de restaurant. Au restaurant, « fromage ou dessert » veut dire l'un ou l'autre, pas les deux. En logique, A OU B reste vrai quand les **deux** sont vrais. Le « l'un ou l'autre mais pas les deux » existe aussi : c'est le **OU exclusif** (*XOR*), vrai seulement quand A et B sont différents.
:::

Dans l'usine : « l'alarme sonne si une personne est détectée **OU** si le four surchauffe ». Une seule de ces raisons suffit à donner l'alerte. Et si les deux arrivent en même temps, l'alarme sonne bien sûr aussi.

## NON : l'inverse {#non}
**NON A** (*NOT*) inverse la valeur : NON vrai donne faux, NON faux donne vrai.

| A | NON A |
|---|---|
| faux | vrai |
| vrai | faux |

Il sert à exprimer une absence ou un contraire. « Le robot avance s'il n'y a **pas** d'obstacle » s'écrit : le robot avance si NON obstacle.

:::archi
Si NON vrai donne faux, alors NON NON vrai donne vrai. Une double négation s'annule : « je ne suis pas pas content » veut dire que je suis content. Mais ne parle pas comme ça à tes collègues.
:::

## Combiner : l'ordre et les parenthèses {#combiner}
On peut enchaîner les opérateurs. Comme en calcul, où la multiplication passe avant l'addition, il existe un ordre de priorité : **NON d'abord, puis ET, puis OU**.

Prenons une lampe d'atelier qui s'allume « s'il y a du mouvement ET qu'il fait nuit, OU si on appuie sur le bouton ». Deux écritures sont possibles, et elles ne disent pas la même chose :

- **(mouvement ET nuit) OU bouton** : le bouton allume la lampe à toute heure ;
- **mouvement ET (nuit OU bouton)** : sans mouvement, la lampe reste éteinte, même si on appuie sur le bouton.

En plein jour, avec quelqu'un qui appuie sur le bouton sans bouger, la première lampe s'allume et la seconde non.

:::retenir
Dès qu'une règle mélange ET et OU, mets des **parenthèses**. Elles rendent la règle impossible à mal lire, pour l'ordinateur comme pour tes collègues.
:::

## Les lois de De Morgan {#de-morgan}
Le mathématicien Augustus De Morgan a remarqué deux règles très pratiques pour faire entrer un NON dans des parenthèses :

- **NON (A ET B)** = **(NON A) OU (NON B)** ;
- **NON (A OU B)** = **(NON A) ET (NON B)**.

Le NON entre dans la parenthèse, et en passant, il transforme le ET en OU, et le OU en ET.

:::exemple
« Il n'est pas vrai qu'il fait beau ET chaud » veut dire « il ne fait pas beau, OU il ne fait pas chaud » (ou les deux). Et « je ne veux ni thé ni café », c'est-à-dire NON (thé OU café), veut dire « pas de thé ET pas de café ».
:::

Ces lois servent tous les jours pour simplifier une condition compliquée, ou pour écrire son contraire sans se tromper.

## En Python : and, or, not {#en-python}
Dans le monde suivant, tu programmeras en Python. Les booléens s'y écrivent `True` et `False`, avec une majuscule, et les opérateurs en anglais : `and`, `or`, `not`.

```python
presence = False
temperature = 85

print(temperature > 80)                    # True
print(presence or temperature > 80)        # True : une raison suffit
print(presence and temperature > 80)       # False : il faudrait les deux
print(not presence)                        # True : personne n'est là
```

Python accepte aussi les **comparaisons enchaînées**, très lisibles : `6 <= heure < 22` veut dire « heure est entre 6 inclus et 22 exclu ». C'est exactement `6 <= heure and heure < 22`.

## Dans l'usine Atlas : la sécurité avant tout {#usine}
Les règles de sécurité de l'usine sont de la logique booléenne. Prenons l'arrêt d'urgence du robot : il doit s'arrêter si une personne est détectée **ou** si la température dépasse 80 °C.

- La bonne règle : `presence or temperature > 80`. Une seule raison suffit.
- La règle piège : `presence and temperature > 80`. Elle n'arrête le robot que si quelqu'un est là **et** que le four surchauffe. Une personne devant un robot à 25 °C ? Le robot continue. Une erreur d'un seul mot, et c'est un accident.

Pour vérifier une règle de sécurité, on ne se contente pas de la relire : on la teste sur **tous les cas** de sa table de vérité. Avec deux conditions, il n'y a que quatre cas : aucune excuse pour en oublier un.

:::essaie
Dans le labo de la salle des machines, la station « Les portes logiques » te fait câbler les règles de l'usine avec des portes ET, OU et NON, puis les tester sur tous les cas.
:::

## En résumé {#resume}
- Un **booléen** vaut vrai ou faux. Une comparaison, comme `85 > 80`, produit un booléen.
- **A ET B** est vrai seulement si les deux sont vrais. **A OU B** est vrai si au moins l'un l'est. **NON** inverse la valeur.
- Priorité : NON, puis ET, puis OU. Les **parenthèses** lèvent toute ambiguïté.
- **De Morgan** : NON (A ET B) = (NON A) OU (NON B), et NON (A OU B) = (NON A) ET (NON B).
- En Python : `True`, `False`, `and`, `or`, `not`.

Prochain chapitre : les algorithmes, pour enchaîner ces décisions en une méthode complète.
