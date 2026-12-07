## Prédire un nombre {#probleme}
Le four de l'usine consomme de l'électricité. Plus il cuit de pièces, plus il consomme. Le service énergie voudrait **prévoir** la consommation de demain à partir du nombre de pièces planifiées, pour acheter son électricité au meilleur prix. C'est un problème de **régression** : prédire une **quantité**.

Voici l'historique de quelques journées :

| Pièces cuites | Consommation (kWh) |
|---|---|
| 100 | 520 |
| 200 | 690 |
| 300 | 910 |
| 400 | 1 090 |

Dessine ces points sur un graphique (le nuage de points du monde précédent) : ils sont presque alignés. L'idée de la régression linéaire est de tracer **la droite qui passe au plus près de tous les points**, puis de s'en servir pour prédire.

## Le modèle linéaire : une droite {#droite}
Une droite s'écrit :

y = a × x + b

- **a** est la **pente** : de combien y augmente quand x augmente de 1. Ici, la consommation supplémentaire pour **chaque pièce** en plus ;
- **b** est l'**ordonnée à l'origine** : la valeur de y quand x vaut 0. Ici, ce que le four consomme même à vide, juste pour rester chaud.

Ce modèle a donc deux **paramètres**, a et b. Les « apprendre », c'est trouver les valeurs qui collent le mieux aux données. Sur notre historique, on trouvera a = 1,93 et b = 320 : pour 250 pièces, le modèle prédit 1,93 × 250 + 320 = 802,5 kWh.

Un grand avantage de ce modèle : il est **interprétable**. « Chaque pièce coûte environ 1,9 kWh, et le four consomme 320 kWh à vide » : n'importe quel responsable comprend cette phrase.

## Mesurer l'erreur : les moindres carrés {#erreur}
Aucune droite ne passe exactement par tous les points. Pour chaque exemple, l'écart entre la vraie valeur et la prédiction s'appelle le **résidu** (*residual*) : y_vrai − y_prédit.

Pour juger une droite, on résume tous les résidus en un seul nombre. Le plus courant est l'**erreur quadratique moyenne** (*mean squared error*, MSE) : la moyenne des carrés des résidus.

```python
def mse(y_vrai, y_pred):
    return sum((v - p) ** 2 for v, p in zip(y_vrai, y_pred)) / len(y_vrai)

print(mse([520, 690, 910], [505, 695, 885]))   # (15² + 5² + 25²) / 3, environ 291.67
```

Pourquoi des carrés ? D'abord pour que les erreurs positives et négatives ne s'annulent pas. Ensuite, pour **pénaliser davantage les grosses erreurs** : une erreur de 10 compte 100, une erreur de 20 compte 400. La meilleure droite est celle qui rend cette somme de carrés la plus petite possible : c'est la méthode des **moindres carrés**.

## Trouver la meilleure droite {#apprendre}
Pour une seule caractéristique, les mathématiciens ont trouvé une formule exacte, qui réutilise les outils du chapitre sur les statistiques :

- a = covariance(x, y) ÷ variance(x) ;
- b = moyenne(y) − a × moyenne(x).

```python
x = [100, 200, 300, 400]
y = [520, 690, 910, 1090]
mx, my = sum(x) / len(x), sum(y) / len(y)
cov = sum((a - mx) * (b - my) for a, b in zip(x, y)) / len(x)
var = sum((a - mx) ** 2 for a in x) / len(x)
pente = cov / var
origine = my - pente * mx
print(round(pente, 2), round(origine, 1))     # 1.93 320.0
print(round(pente * 250 + origine, 1))        # 802.5 kWh prévus pour 250 pièces
```

L'autre méthode, qui marche pour **n'importe quel** modèle, est celle du monde précédent : partir de valeurs quelconques de a et b, puis **descendre le gradient** de l'erreur quadratique, pas à pas. C'est plus lent pour une simple droite, mais c'est exactement ainsi qu'on entraîne les réseaux de neurones, pour lesquels aucune formule exacte n'existe.

## Plusieurs caractéristiques {#plusieurs}
La consommation dépend aussi de la température de l'atelier : par temps froid, le four perd plus de chaleur. Avec plusieurs caractéristiques, la droite devient :

y = w₁ × x₁ + w₂ × x₂ + ... + b

Tu reconnais le **produit scalaire** du chapitre sur les vecteurs : y = w · x + b. Chaque caractéristique a son poids, et le modèle se lit toujours facilement : « chaque degré de moins dans l'atelier coûte 4 kWh ».

:::attention
Pour comparer l'importance des poids entre eux, les caractéristiques doivent être à la même échelle (standardisées) : un poids minuscule sur une caractéristique exprimée en grammes peut compter autant qu'un gros poids sur une caractéristique exprimée en tonnes.
:::

## Évaluer : MAE, RMSE et R² {#evaluer}
Trois indicateurs résument la qualité d'une régression :

- la **MAE** (erreur absolue moyenne) : la moyenne des écarts, sans les carrés. Elle se lit directement : « on se trompe en moyenne de 22 kWh » ;
- la **RMSE** : la racine de la MSE. Elle revient dans l'unité des données, mais pénalise toujours les grosses erreurs ;
- le **R²**, ou **coefficient de détermination** : la part de la variation de y expliquée par le modèle. Il vaut 1 pour un modèle parfait, et 0 pour un modèle qui ne fait pas mieux que prédire **toujours la moyenne**. Il peut même être négatif pour un modèle pire que ça !

Ce dernier point illustre un principe essentiel : on compare toujours un modèle à une **référence** très simple, ici « prédire la moyenne ». Si le modèle ne la bat pas nettement, il ne sert à rien.

## Les limites de la droite {#limites}
La régression linéaire est simple, rapide et lisible, mais elle a ses limites :

- elle suppose une relation **linéaire**. Si les défauts augmentent quand il fait trop froid **et** quand il fait trop chaud (une courbe en U), une droite passe complètement à côté. On peut ajouter des caractéristiques transformées (x², par exemple), ou passer à des modèles plus souples, comme les arbres ;
- elle est sensible aux **valeurs aberrantes** : à cause des carrés, un seul point extrême tire toute la droite vers lui ;
- l'**extrapolation** est dangereuse : un modèle appris sur des journées de 100 à 400 pièces ne sait rien de ce qui se passe à 2 000 pièces. La droite continuera tranquillement, alors que le four aura peut-être atteint sa limite physique depuis longtemps.

:::archi
J'ai entraîné un modèle sur ma consommation de café de lundi à vendredi. Il prédit que je boirai 47 cafés le jour de mes 100 ans. Je préfère croire que c'est une extrapolation.
:::

## Avec scikit-learn {#sklearn}
Avec scikit-learn, la régression linéaire tient en quelques lignes, et l'interface `fit` / `predict` reste la même :

```python sklearn
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

modele = LinearRegression()
modele.fit(X_entrainement, y_entrainement)
print(modele.coef_, modele.intercept_)          # les poids w et l'ordonnée b
predictions = modele.predict(X_test)
print(mean_absolute_error(y_test, predictions), r2_score(y_test, predictions))
```

## Dans l'usine Atlas {#usine}
Le service énergie utilise désormais une régression linéaire à trois caractéristiques : le nombre de pièces planifiées, la température extérieure prévue, et le type de pièce (encodé en one-hot). Sa MAE est de 25 kWh par jour, contre 140 kWh pour la référence « même consommation que la moyenne ». Le modèle est simple, et chaque poids a un sens physique que les techniciens ont validé.

La même technique sert au prédicteur de pannes, dans sa version régression : prédire le **nombre de jours** avant la prochaine panne. Mais une relation aussi complexe ne sera pas linéaire : il faudra des modèles plus riches, que tu découvriras bientôt.

## En résumé {#resume}
- La **régression** prédit un nombre ; la **régression linéaire** trace la droite y = a × x + b la plus proche des points.
- Le **résidu** est l'écart entre la vraie valeur et la prédiction ; l'**erreur quadratique moyenne** (MSE) moyenne leurs carrés.
- Moindres carrés : a = covariance ÷ variance de x, b = moyenne(y) − a × moyenne(x) ; ou descente de gradient.
- Avec plusieurs caractéristiques : y = w · x + b, un produit scalaire.
- MAE, RMSE et **R²** (le **coefficient de détermination**) évaluent le modèle ; toujours comparer à la référence « prédire la moyenne ».
- Limites : relations non linéaires, valeurs aberrantes, extrapolation.

Prochain chapitre : la classification, pour prédire une catégorie.
