## Mesurer l'incertitude {#incertitude}
Une IA n'est jamais sûre de rien. Le modèle de contrôle qualité ne dit pas « cette pièce est défectueuse » : il dit « j'estime à 97 % que cette pièce est défectueuse ». Pour concevoir un système qui prend des décisions à partir de ces chiffres, il faut parler la langue de l'incertitude : les **probabilités** (*probability*).

Une probabilité est un nombre entre **0** (impossible) et **1** (certain). On l'écrit aussi en pourcentage : 0,25 = 25 %. Intuitivement, c'est la **fréquence** à laquelle un événement se produirait si l'on répétait l'expérience un très grand nombre de fois. « Une pièce sur cent est défectueuse » se traduit par une probabilité de 0,01.

## Événements et calculs de base {#evenements}
Quand toutes les issues sont **également probables**, la probabilité d'un événement se calcule en comptant :

P(événement) = nombre de cas favorables ÷ nombre de cas possibles.

Avec un dé équilibré, P(obtenir 6) = 1/6, et P(obtenir un nombre pair) = 3/6 = 1/2, puisque 2, 4 et 6 sont pairs.

Trois règles font le reste du travail :

1. **le contraire** : P(non A) = 1 − P(A). Si 3 % des pièces sont défectueuses, 97 % sont bonnes ;
2. **le OU d'événements incompatibles** (qui ne peuvent pas arriver en même temps) : on additionne. P(obtenir 1 ou 2) = 1/6 + 1/6 = 1/3 ;
3. **le ET d'événements indépendants** (l'un n'influence pas l'autre) : on multiplie. Si deux machines indépendantes tombent chacune en panne avec une probabilité de 0,1, la probabilité qu'elles tombent **toutes les deux** en panne le même jour vaut 0,1 × 0,1 = 0,01.

:::attention
La multiplication n'est valable que pour des événements **indépendants**. Si les deux machines partagent la même alimentation électrique, une coupure les arrête ensemble : les pannes ne sont plus indépendantes, et le risque réel est bien plus élevé que 0,01. Une hypothèse d'indépendance trop optimiste est un grand classique des mauvaises conceptions.
:::

## Simuler le hasard en Python {#simulation}
Quand un calcul est compliqué, on peut **simuler** : répéter l'expérience des milliers de fois avec le module `random`, et compter. C'est la **loi des grands nombres** : plus on répète, plus la fréquence observée se rapproche de la vraie probabilité.

```python
import random

random.seed(7)
n = 20_000
sept = 0
for _ in range(n):
    if random.randint(1, 6) + random.randint(1, 6) == 7:
        sept += 1
print(sept / n)   # environ 0.1667, soit 1/6
```

Vérifions par le calcul : sur les 36 combinaisons possibles de deux dés, six donnent 7 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1). Probabilité : 6/36 = 1/6. La simulation et le calcul sont d'accord. (Le `20_000` s'écrit avec un tiret bas pour se lire facilement : Python l'ignore.)

## Les probabilités conditionnelles {#conditionnelle}
Souvent, on dispose d'une information en plus. « Quelle est la probabilité qu'une pièce soit défectueuse, **sachant qu'**elle vient de la presse ? » C'est une **probabilité conditionnelle** (*conditional probability*), notée P(A | B), qui se lit « probabilité de A sachant B » :

P(A | B) = P(A et B) ÷ P(B)

Concrètement, on se restreint au monde où B est vrai, et on regarde la part de A dans ce monde-là. Exemple : sur 1 000 pièces, 200 viennent de la presse, et 10 de celles-ci sont défectueuses.

- P(défectueuse | presse) = 10 ÷ 200 = **5 %** ;
- alors que, sur l'ensemble de l'usine, il y a peut-être 30 défauts sur 1 000, soit 3 %.

La presse fait donc nettement plus de défauts que la moyenne : une information précieuse pour la maintenance.

## Bayes et le piège des fausses alarmes {#bayes}
Voici le raisonnement le plus contre-intuitif du monde, et l'un des plus utiles pour un architecte IA. Un défaut rare touche **1 %** des pièces. Le détecteur repère **95 %** des défauts, mais il sonne aussi, à tort, sur **5 %** des pièces saines. L'alarme sonne. La pièce est-elle défectueuse ?

Ton intuition dit « à 95 % ». Comptons sur 10 000 pièces :

| | Défectueuses (100) | Saines (9 900) |
|---|---|---|
| L'alarme sonne | 95 | 495 |
| L'alarme ne sonne pas | 5 | 9 405 |

L'alarme sonne 95 + 495 = 590 fois, et seulement 95 fois pour un vrai défaut. P(défaut | alarme) = 95 ÷ 590 ≈ **16 %** ! Plus de quatre alarmes sur cinq sont fausses, parce que les pièces saines sont tellement plus nombreuses que même un petit taux d'erreur sur elles produit une avalanche de fausses alertes.

C'est le **théorème de Bayes**, qui permet de « retourner » une probabilité conditionnelle :

P(défaut | alarme) = P(alarme | défaut) × P(défaut) ÷ P(alarme)

:::retenir
Quand l'événement recherché est **rare**, même un bon détecteur produit surtout des fausses alarmes. Avant de mettre une alerte en production, compte toujours combien de vraies et de fausses alertes elle déclenchera. Un système qui crie au loup sans arrêt finit ignoré... le jour où le loup arrive.
:::

## Les lois de probabilité {#lois}
Une **loi de probabilité** (une distribution) décrit comment les valeurs possibles d'une grandeur se répartissent. Trois lois reviennent sans cesse :

- la loi **uniforme** : toutes les valeurs sont également probables, comme les faces d'un dé ;
- la loi **binomiale** : le nombre de « succès » sur n essais indépendants. Combien de pièces défectueuses dans un lot de 50, si chacune l'est avec une probabilité de 0,02 ?
- la loi **normale** (ou gaussienne), la fameuse **courbe en cloche** : les valeurs se concentrent autour d'une moyenne, et deviennent de plus en plus rares en s'en éloignant. Les longueurs des pièces, les erreurs de mesure, la taille des adultes suivent à peu près une loi normale.

```python
import random

random.seed(1)
longueurs = [random.gauss(100, 0.2) for _ in range(10_000)]   # moyenne 100 mm, écart-type 0,2 mm
proches = [x for x in longueurs if 99.6 <= x <= 100.4]
print(len(proches) / len(longueurs))   # environ 0.95
```

La loi normale se décrit avec deux nombres : sa moyenne (le centre de la cloche) et son écart-type (sa largeur). Tu les étudieras en détail au chapitre suivant.

## L'espérance : la moyenne à long terme {#esperance}
L'**espérance** (*expected value*) est la valeur moyenne qu'on obtiendrait en répétant l'expérience un très grand nombre de fois. On la calcule en additionnant chaque valeur possible multipliée par sa probabilité :

E = valeur₁ × p₁ + valeur₂ × p₂ + ...

Pour un dé : (1 + 2 + 3 + 4 + 5 + 6) × 1/6 = 3,5. Aucune face ne vaut 3,5, mais c'est la moyenne à long terme.

L'espérance est l'outil des **décisions**. Une pièce douteuse coûte 2 € à inspecter. Si on ne l'inspecte pas et qu'elle est défectueuse (probabilité 0,1), elle coûtera 50 € de retour client. Coût espéré sans inspection : 0,1 × 50 = 5 €. Inspecter (2 €) est donc la meilleure décision en moyenne.

## Dans l'usine Atlas {#usine}
Les probabilités guident tout le système d'alerte de l'usine :

- le modèle de vision renvoie une probabilité de défaut, et c'est un **seuil** qui décide de l'action ;
- avant de choisir ce seuil, l'architecte calcule avec Bayes la part de fausses alarmes qu'il produira ;
- il compare les **coûts espérés** : une fausse alarme coûte quelques minutes d'opérateur, un défaut manqué coûte un client mécontent ;
- et il vérifie l'hypothèse d'indépendance : deux capteurs branchés sur le même câble ne sont pas deux témoins indépendants.

## En résumé {#resume}
- Une **probabilité** va de 0 à 1 ; avec des issues équiprobables : cas favorables ÷ cas possibles.
- Contraire : 1 − P(A) ; OU d'événements incompatibles : on additionne ; ET d'événements indépendants : on multiplie.
- La **simulation** estime une probabilité en répétant l'expérience (loi des grands nombres).
- **Probabilité conditionnelle** : P(A | B) = P(A et B) ÷ P(B).
- **Bayes** : quand l'événement est rare, la plupart des alarmes sont fausses ; il faut compter vraies et fausses alertes.
- Lois courantes : uniforme, binomiale, **loi normale** (courbe en cloche).
- L'**espérance** est la moyenne à long terme ; elle aide à choisir la décision la moins coûteuse.

Prochain chapitre : les statistiques, pour résumer et comprendre des milliers de mesures.
