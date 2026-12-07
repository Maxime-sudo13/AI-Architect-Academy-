## Résumer mille nombres en quelques-uns {#resumer}
Le capteur de la presse produit 1 440 mesures par jour. Personne ne peut lire 1 440 nombres et en tirer une conclusion. Les **statistiques descriptives** résument une série de données en quelques indicateurs bien choisis :

- où se situent les valeurs ? C'est la **tendance centrale** ;
- à quel point sont-elles étalées ? C'est la **dispersion** ;
- y a-t-il des valeurs bizarres ? Ce sont les **valeurs aberrantes** ;
- deux grandeurs varient-elles ensemble ? C'est la **corrélation**.

Python t'aide avec le module `statistics`, que tu as rencontré dans le chapitre sur les modules. Mais tu vas surtout comprendre ce que chaque indicateur raconte, et quand il ment.

## Moyenne et médiane {#tendance}
La **moyenne** (*mean*) est la somme des valeurs divisée par leur nombre. La **médiane** (*median*) est la valeur du milieu, une fois les valeurs triées : la moitié des valeurs est en dessous, l'autre moitié au-dessus. (Avec un nombre pair de valeurs, on prend la moyenne des deux du milieu.)

```python
import statistics

cycles = [10, 11, 10, 12, 57]   # temps de cycle en secondes ; 57 : un bourrage
print(statistics.mean(cycles))    # 20 : tirée vers le haut par le bourrage
print(statistics.median(cycles))  # 11 : le temps habituel
```

La moyenne est **sensible** aux valeurs extrêmes : un seul bourrage la fait doubler. La médiane, elle, est **robuste** : elle reste à 11, le temps de cycle normal. Pour décrire « le cas habituel » en présence de valeurs extrêmes (des salaires, des temps de réponse, des pannes), la médiane est souvent plus honnête.

:::exemple
Dix personnes dans un café gagnent environ 2 000 € par mois. Un milliardaire entre. Le revenu **moyen** de la salle bondit à plusieurs dizaines de millions, alors que personne d'autre n'est devenu plus riche. Le revenu **médian**, lui, n'a presque pas bougé.
:::

## La dispersion : variance et écart-type {#dispersion}
Deux machines produisent des pièces de longueur moyenne 100 mm. Mais la première fait 99,9 / 100,1 / 100,0, et la seconde 98 / 102 / 100. Même moyenne, qualité très différente ! Il faut mesurer l'**étalement** des valeurs.

- L'**étendue** est l'écart entre le maximum et le minimum : simple, mais sensible au moindre extrême.
- La **variance** est la moyenne des **carrés des écarts** à la moyenne. On met au carré pour que les écarts au-dessus et en dessous ne s'annulent pas.
- L'**écart-type** (*standard deviation*), noté σ (sigma), est la **racine carrée** de la variance. Il s'exprime dans la même unité que les données : des millimètres, ici.

```python
import math

def ecart_type(valeurs):
    m = sum(valeurs) / len(valeurs)
    variance = sum((x - m) ** 2 for x in valeurs) / len(valeurs)
    return math.sqrt(variance)

print(round(ecart_type([99.9, 100.1, 100.0]), 3))   # 0.082 : très régulière
print(round(ecart_type([98, 102, 100]), 3))         # 1.633 : bien plus dispersée
```

On a divisé par le nombre de valeurs : c'est l'écart-type de la **population** (`statistics.pstdev`). Quand on estime la dispersion d'un grand ensemble à partir d'un échantillon, on divise par n − 1 (`statistics.stdev`) : la différence est minime dès qu'on a beaucoup de valeurs.

## Quartiles et boîtes à moustaches {#quartiles}
La médiane coupe les données en deux. Les **quartiles** les coupent en quatre : un quart des valeurs est sous le premier quartile Q1, trois quarts sous le troisième quartile Q3. L'**écart interquartile** Q3 − Q1 mesure l'étalement des 50 % de valeurs du milieu, sans se laisser perturber par les extrêmes.

Règle pratique pour repérer les valeurs aberrantes : une valeur est suspecte si elle tombe à plus de 1,5 fois l'écart interquartile en dessous de Q1 ou au-dessus de Q3. Un graphique, la **boîte à moustaches** (*box plot*), dessine tout ça d'un coup d'œil.

Plus généralement, le **percentile** 95 (ou p95) est la valeur sous laquelle tombent 95 % des données. Tu le retrouveras pour mesurer les temps de réponse d'un service : « 95 % des requêtes répondent en moins de 200 ms ».

## La loi normale et la règle des 68-95-99,7 {#normale}
Pour des données qui suivent une **loi normale**, la courbe en cloche du chapitre précédent, l'écart-type a un sens très concret :

- environ **68 %** des valeurs sont à moins d'**un** écart-type de la moyenne ;
- environ **95 %** à moins de **deux** écarts-types ;
- environ **99,7 %** à moins de **trois** écarts-types.

Si les pièces mesurent en moyenne 100 mm avec un écart-type de 2 mm, alors 95 % d'entre elles mesurent entre 96 et 104 mm.

Le **score z** (*z-score*) d'une valeur dit à combien d'écarts-types elle se trouve de la moyenne : z = (x − moyenne) ÷ écart-type. Une pièce de 106 mm a un score z de (106 − 100) ÷ 2 = 3. Au-delà de 3 en valeur absolue, une valeur est très inhabituelle (moins de 0,3 % des cas) : c'est un critère simple et efficace de **détection d'anomalie**.

## La corrélation {#correlation}
La température du four et le taux de défauts varient-ils ensemble ? Le **coefficient de corrélation** (*correlation*) de Pearson, noté r, mesure la force du lien **linéaire** entre deux grandeurs. Il va de −1 à 1 :

- r proche de **1** : quand l'une augmente, l'autre augmente, presque en ligne droite ;
- r proche de **−1** : quand l'une augmente, l'autre diminue ;
- r proche de **0** : pas de lien linéaire.

On le calcule à partir de la **covariance** (la moyenne des produits des écarts à la moyenne de chaque grandeur), divisée par le produit des deux écarts-types :

```python
import math

def correlation(x, y):
    mx, my = sum(x) / len(x), sum(y) / len(y)
    cov = sum((a - mx) * (b - my) for a, b in zip(x, y)) / len(x)
    sx = math.sqrt(sum((a - mx) ** 2 for a in x) / len(x))
    sy = math.sqrt(sum((b - my) ** 2 for b in y) / len(y))
    return cov / (sx * sy)

temperature = [200, 205, 210, 215, 220]
defauts = [1, 2, 2, 4, 5]
print(round(correlation(temperature, defauts), 2))   # 0.96 : un lien fort
```

:::attention
Une corrélation proche de 0 ne veut pas dire « aucun lien » : elle dit « aucun lien **linéaire** ». Une relation en forme de U (trop froid et trop chaud donnent tous deux des défauts) peut avoir une corrélation nulle. D'où l'importance de regarder un graphique, ce que tu feras bientôt.
:::

## Corrélation n'est pas causalité {#causalite}
C'est la phrase que tout data scientist répète en dormant. Les ventes de glaces et les noyades sont fortement corrélées. Les glaces provoquent-elles des noyades ? Non : les deux augmentent **l'été**. Une troisième variable, la chaleur, cause les deux. On l'appelle une **variable cachée** (*confounding variable*).

À l'usine, l'équipe de nuit produit plus de défauts. Faut-il la former ? Peut-être pas : la nuit, l'atelier est plus froid, et c'est peut-être la température qui fait les défauts. Pour prouver une cause, il faut une **expérience contrôlée** : changer une seule chose à la fois et mesurer l'effet. Une corrélation est un **indice** qui mérite une enquête, pas une preuve.

## Dans l'usine Atlas : les cartes de contrôle {#usine}
L'industrie utilise depuis les années 1920 un outil statistique simple et redoutable : la **carte de contrôle** (*control chart*). On trace les mesures au fil du temps, avec trois lignes horizontales : la moyenne habituelle, et deux **limites** à plus ou moins trois écarts-types.

Tant que les points restent entre les limites, le procédé est **sous contrôle** : les variations sont normales. Un point qui sort des limites, ou une série de points qui dérive lentement d'un côté, signale un problème à corriger avant même que les pièces ne deviennent mauvaises. Moyenne, écart-type et score z : tout ce chapitre, au service de la production.

## En résumé {#resume}
- La **moyenne** est sensible aux extrêmes ; la **médiane** (la valeur du milieu) est robuste.
- La **variance** est la moyenne des carrés des écarts ; l'**écart-type** en est la racine, dans l'unité des données.
- **Quartiles** et écart interquartile résistent aux extrêmes ; le **percentile 95** est la valeur sous laquelle tombent 95 % des données.
- Loi normale : **68 %** des valeurs à un écart-type, **95 %** à deux, **99,7 %** à trois. Un **score z** au-delà de 3 signale une anomalie.
- La **corrélation** r (de −1 à 1) mesure un lien linéaire ; **corrélation n'est pas causalité**.

Prochain chapitre : NumPy, pour faire tous ces calculs à grande vitesse.
