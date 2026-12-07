# Monde 5 · Machine Learning

*Étape 6*

1. [Qu’est-ce que le machine learning](#ml-intro)
2. [Régression](#ml-regression)
3. [Classification](#ml-classification)
4. [Validation](#ml-validation)
5. [Métriques](#ml-metriques)
6. [Surapprentissage](#ml-surapprentissage)
7. [Arbres et boosting](#ml-arbres)
8. [Clustering](#ml-clustering)
9. [Pipeline scikit-learn](#ml-pipeline)

<a id="ml-intro"></a>

## Chapitre 1 · Qu’est-ce que le machine learning

*Apprendre une règle à partir d’exemples : supervisé ou non.* Environ 11 min de lecture.

### Écrire les règles, ou les apprendre ?

Depuis le début de ta formation, tu écris des **règles** : « si la température dépasse 80 °C, alors alerte ». Tu donnes à l'ordinateur des règles et des données, il te rend des réponses. C'est la **programmation classique**.

Mais certaines règles sont impossibles à écrire. Essaie de décrire, avec des `if`, à quoi ressemble une rayure sur une pièce métallique photographiée : sa forme, sa couleur, sa taille, sous tous les éclairages, sur toutes les pièces... Tu y passerais ta vie.

Le **machine learning** (*apprentissage automatique*) inverse le problème. On donne à l'ordinateur des **données** et les **réponses attendues** (des milliers de photos, chacune marquée « rayure » ou « pas de rayure »), et c'est lui qui **apprend la règle**. Le résultat de cet apprentissage s'appelle un **modèle**.

```text
Programmation classique :  règles + données   →  réponses
Machine learning        :  données + réponses →  règles (le modèle)
```

> **Le mot d'Archi**
>
> Quand j'étais petit robot, on m'a appris à reconnaître les chats en m'écrivant 4 000 règles. Je confondais encore les chats avec les coussins. Puis on m'a montré 10 000 photos de chats. Aujourd'hui, je reconnais les chats. Les coussins, je les évite.

### Le vocabulaire de base

Quelques mots reviennent dans tous les projets de machine learning :

- un **exemple** (*sample*) : une observation, comme une journée d'une machine ;
- les **caractéristiques** (*features*), notées X : les informations d'entrée de chaque exemple, comme la température moyenne, la vibration, les heures depuis la dernière maintenance ;
- l'**étiquette** (*label*), ou la **cible** (*target*), notée y : la réponse attendue, comme « panne dans les 7 jours : oui ou non » ;
- le **modèle** : la fonction qui calcule y à partir de X, avec ses **paramètres** (par exemple les poids d'un score pondéré) ;
- l'**entraînement** (*training*) : la phase où l'on ajuste les paramètres sur des exemples dont on connaît la réponse ;
- l'**inférence**, ou **prédiction** : l'utilisation du modèle entraîné sur de nouvelles données, dont on ne connaît pas encore la réponse.

Tu reconnais la matrice du monde précédent : un jeu de données, c'est une matrice X (une ligne par exemple, une colonne par caractéristique) et un vecteur y (une étiquette par exemple).

### L'apprentissage supervisé

Quand les exemples d'entraînement ont leur étiquette, on parle d'**apprentissage supervisé** (*supervised learning*) : un professeur a fourni les bonnes réponses. C'est la famille la plus utilisée en industrie. Elle se divise en deux :

- la **régression** prédit un **nombre** : la consommation d'énergie de demain, le nombre d'heures avant la panne d'un roulement ;
- la **classification** prédit une **catégorie** : conforme ou défectueuse, le type de défaut (rayure, bosse, fissure).

Le plus simple des modèles supervisés tient en une phrase : pour un nouvel exemple, cherche l'exemple d'entraînement **le plus proche**, et donne sa réponse. C'est la méthode des **plus proches voisins** (*nearest neighbors*) :

```python
exemples = [(60, "ok"), (75, "ok"), (95, "panne"), (110, "panne")]   # (température, étiquette)

def predire(x):
    temperature, etiquette = min(exemples, key=lambda e: abs(e[0] - x))
    return etiquette

print(predire(70), predire(100), predire(86))   # ok panne panne
```

Ici, `min(..., key=...)` cherche l'exemple qui minimise la distance à x. Le `lambda e: abs(e[0] - x)` est une petite fonction écrite en une ligne, sans nom : elle reçoit un exemple et renvoie sa distance à x.

### L'apprentissage non supervisé

Parfois, on n'a **pas** d'étiquettes : personne n'a annoté les données. L'**apprentissage non supervisé** (*unsupervised learning*) cherche alors une **structure** cachée dans les données :

- le **clustering** regroupe les exemples qui se ressemblent : trois façons de fonctionner pour une même machine, des familles de clients ;
- la **détection d'anomalies** repère ce qui ne ressemble à rien de connu : une vibration jamais vue ;
- la **réduction de dimension** résume beaucoup de caractéristiques en quelques-unes, par exemple pour dessiner les données en deux dimensions.

Il n'y a pas de « bonne réponse » à laquelle se comparer : c'est l'expert du métier qui juge si les groupes trouvés ont un sens.

### Et les autres familles

Deux autres familles complètent le tableau :

- l'**apprentissage par renforcement** (*reinforcement learning*) : un agent agit dans un environnement, reçoit des **récompenses** ou des pénalités, et apprend par essais et erreurs la stratégie qui maximise ses récompenses. C'est ainsi qu'on entraîne des programmes à jouer, ou des robots à saisir des objets en simulation ;
- l'**apprentissage auto-supervisé** (*self-supervised learning*) : les étiquettes sont fabriquées à partir des données elles-mêmes. Un grand modèle de langage apprend en devinant le mot suivant de milliards de phrases : la « bonne réponse » est simplement le vrai mot suivant. Tu le verras en détail dans le monde sur le deep learning.

### Le vrai but : généraliser

Un modèle qui récite parfaitement ses exemples d'entraînement n'a rien prouvé. Ce qui compte, c'est sa performance sur des données qu'il n'a **jamais vues** : sa capacité à **généraliser**. C'est la **généralisation** (*generalization*).

> **Exemple**
>
> Un élève apprend par cœur les corrigés des exercices de l'année. Le jour de l'examen, les questions sont nouvelles : il est perdu. Un autre élève a compris la méthode : il réussit des exercices qu'il n'a jamais vus. Le premier a mémorisé, le second a généralisé. On veut des modèles du second genre.

C'est pourquoi on évalue toujours un modèle sur des données mises de côté, qu'il n'a pas vues pendant l'entraînement. Tout un chapitre y sera consacré : la validation.

### Quand utiliser le machine learning ?

Le machine learning est puissant, mais ce n'est pas la réponse à tout. Il est pertinent quand :

- la règle est trop complexe pour être écrite à la main (reconnaître un défaut sur une image) ;
- il existe des **données** en quantité et en qualité suffisantes, avec les étiquettes si l'on veut du supervisé ;
- une part d'erreur est **acceptable**, et on sait la mesurer et la gérer.

Il vaut mieux s'en passer quand une règle simple suffit et qu'on la connaît (« arrêt si une personne est détectée » : un `if` est plus sûr, plus rapide et plus facile à vérifier), quand il n'y a pas de données, ou quand la loi exige une décision parfaitement explicable.

> **À retenir**
>
> Un bon architecte commence toujours par se demander : « une règle simple ferait-elle l'affaire ? ». Le meilleur modèle d'IA est parfois un `if` bien placé.

### scikit-learn : fit et predict

En Python, la bibliothèque de référence du machine learning « classique » s'appelle **scikit-learn**. Tous ses modèles partagent la même interface, en deux méthodes :

```python sklearn
from sklearn.neighbors import KNeighborsClassifier

X = [[60, 2.0], [75, 2.4], [95, 6.1], [110, 7.0]]   # température, vibration
y = ["ok", "ok", "panne", "panne"]

modele = KNeighborsClassifier(n_neighbors=1)
modele.fit(X, y)                       # l'entraînement
print(modele.predict([[90, 5.5]]))     # l'inférence : ['panne']
```

`fit(X, y)` entraîne, `predict(X)` prédit. Remplacer ce modèle par un autre (une régression logistique, une forêt aléatoire) ne change que la ligne de création : tout le reste du code reste identique. C'est la même idée d'interface commune que dans le chapitre sur l'architecture logicielle.

### Dans l'usine Atlas : le prédicteur de pannes

Le projet de ce monde est un **prédicteur de pannes**. Avant d'écrire une ligne de code, on cadre le problème avec le vocabulaire de ce chapitre :

- **la question** : cette machine tombera-t-elle en panne dans les 7 prochains jours ?
- **la famille** : apprentissage supervisé, car l'usine a un historique de pannes ; et **classification** (oui ou non). On aurait aussi pu prédire le nombre de jours avant la panne : une régression ;
- **un exemple** : une machine, un jour donné ;
- **les caractéristiques** : la température et la vibration moyennes des derniers jours, leurs tendances, les heures depuis la dernière maintenance, l'âge de la machine ;
- **l'étiquette** : y a-t-il eu une panne dans les 7 jours qui ont suivi ?
- **le critère de succès** : sur des données nouvelles, attraper au moins 9 pannes sur 10, sans noyer la maintenance sous les fausses alertes.

Les chapitres suivants te donneront chaque outil pour le construire.

### En résumé

- Le **machine learning** apprend une règle (un modèle) à partir de données et de réponses, au lieu de l'écrire à la main.
- Vocabulaire : exemples, **caractéristiques** X, **étiquette** y, modèle et paramètres, entraînement, inférence.
- **Apprentissage supervisé** : avec étiquettes ; **régression** pour un nombre, **classification** pour une catégorie.
- **Non supervisé** : sans étiquettes ; clustering, détection d'anomalies, réduction de dimension. Il existe aussi le renforcement et l'auto-supervisé.
- Le vrai but est de **généraliser** à des données jamais vues.
- Avec scikit-learn : `fit(X, y)` pour entraîner, `predict(X)` pour prédire. Et parfois, une règle simple vaut mieux qu'un modèle.

Prochain chapitre : la régression, pour prédire une quantité.

---

<a id="ml-regression"></a>

## Chapitre 2 · Régression

*Prédire une quantité : régression linéaire et ses limites.* Environ 10 min de lecture.

### Prédire un nombre

Le four de l'usine consomme de l'électricité. Plus il cuit de pièces, plus il consomme. Le service énergie voudrait **prévoir** la consommation de demain à partir du nombre de pièces planifiées, pour acheter son électricité au meilleur prix. C'est un problème de **régression** : prédire une **quantité**.

Voici l'historique de quelques journées :

| Pièces cuites | Consommation (kWh) |
|---|---|
| 100 | 520 |
| 200 | 690 |
| 300 | 910 |
| 400 | 1 090 |

Dessine ces points sur un graphique (le nuage de points du monde précédent) : ils sont presque alignés. L'idée de la régression linéaire est de tracer **la droite qui passe au plus près de tous les points**, puis de s'en servir pour prédire.

### Le modèle linéaire : une droite

Une droite s'écrit :

y = a × x + b

- **a** est la **pente** : de combien y augmente quand x augmente de 1. Ici, la consommation supplémentaire pour **chaque pièce** en plus ;
- **b** est l'**ordonnée à l'origine** : la valeur de y quand x vaut 0. Ici, ce que le four consomme même à vide, juste pour rester chaud.

Ce modèle a donc deux **paramètres**, a et b. Les « apprendre », c'est trouver les valeurs qui collent le mieux aux données. Sur notre historique, on trouvera a = 1,93 et b = 320 : pour 250 pièces, le modèle prédit 1,93 × 250 + 320 = 802,5 kWh.

Un grand avantage de ce modèle : il est **interprétable**. « Chaque pièce coûte environ 1,9 kWh, et le four consomme 320 kWh à vide » : n'importe quel responsable comprend cette phrase.

### Mesurer l'erreur : les moindres carrés

Aucune droite ne passe exactement par tous les points. Pour chaque exemple, l'écart entre la vraie valeur et la prédiction s'appelle le **résidu** (*residual*) : y_vrai − y_prédit.

Pour juger une droite, on résume tous les résidus en un seul nombre. Le plus courant est l'**erreur quadratique moyenne** (*mean squared error*, MSE) : la moyenne des carrés des résidus.

```python
def mse(y_vrai, y_pred):
    return sum((v - p) ** 2 for v, p in zip(y_vrai, y_pred)) / len(y_vrai)

print(mse([520, 690, 910], [505, 695, 885]))   # (15² + 5² + 25²) / 3, environ 291.67
```

Pourquoi des carrés ? D'abord pour que les erreurs positives et négatives ne s'annulent pas. Ensuite, pour **pénaliser davantage les grosses erreurs** : une erreur de 10 compte 100, une erreur de 20 compte 400. La meilleure droite est celle qui rend cette somme de carrés la plus petite possible : c'est la méthode des **moindres carrés**.

### Trouver la meilleure droite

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

### Plusieurs caractéristiques

La consommation dépend aussi de la température de l'atelier : par temps froid, le four perd plus de chaleur. Avec plusieurs caractéristiques, la droite devient :

y = w₁ × x₁ + w₂ × x₂ + ... + b

Tu reconnais le **produit scalaire** du chapitre sur les vecteurs : y = w · x + b. Chaque caractéristique a son poids, et le modèle se lit toujours facilement : « chaque degré de moins dans l'atelier coûte 4 kWh ».

> **Attention**
>
> Pour comparer l'importance des poids entre eux, les caractéristiques doivent être à la même échelle (standardisées) : un poids minuscule sur une caractéristique exprimée en grammes peut compter autant qu'un gros poids sur une caractéristique exprimée en tonnes.

### Évaluer : MAE, RMSE et R²

Trois indicateurs résument la qualité d'une régression :

- la **MAE** (erreur absolue moyenne) : la moyenne des écarts, sans les carrés. Elle se lit directement : « on se trompe en moyenne de 22 kWh » ;
- la **RMSE** : la racine de la MSE. Elle revient dans l'unité des données, mais pénalise toujours les grosses erreurs ;
- le **R²**, ou **coefficient de détermination** : la part de la variation de y expliquée par le modèle. Il vaut 1 pour un modèle parfait, et 0 pour un modèle qui ne fait pas mieux que prédire **toujours la moyenne**. Il peut même être négatif pour un modèle pire que ça !

Ce dernier point illustre un principe essentiel : on compare toujours un modèle à une **référence** très simple, ici « prédire la moyenne ». Si le modèle ne la bat pas nettement, il ne sert à rien.

### Les limites de la droite

La régression linéaire est simple, rapide et lisible, mais elle a ses limites :

- elle suppose une relation **linéaire**. Si les défauts augmentent quand il fait trop froid **et** quand il fait trop chaud (une courbe en U), une droite passe complètement à côté. On peut ajouter des caractéristiques transformées (x², par exemple), ou passer à des modèles plus souples, comme les arbres ;
- elle est sensible aux **valeurs aberrantes** : à cause des carrés, un seul point extrême tire toute la droite vers lui ;
- l'**extrapolation** est dangereuse : un modèle appris sur des journées de 100 à 400 pièces ne sait rien de ce qui se passe à 2 000 pièces. La droite continuera tranquillement, alors que le four aura peut-être atteint sa limite physique depuis longtemps.

> **Le mot d'Archi**
>
> J'ai entraîné un modèle sur ma consommation de café de lundi à vendredi. Il prédit que je boirai 47 cafés le jour de mes 100 ans. Je préfère croire que c'est une extrapolation.

### Avec scikit-learn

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

### Dans l'usine Atlas

Le service énergie utilise désormais une régression linéaire à trois caractéristiques : le nombre de pièces planifiées, la température extérieure prévue, et le type de pièce (encodé en one-hot). Sa MAE est de 25 kWh par jour, contre 140 kWh pour la référence « même consommation que la moyenne ». Le modèle est simple, et chaque poids a un sens physique que les techniciens ont validé.

La même technique sert au prédicteur de pannes, dans sa version régression : prédire le **nombre de jours** avant la prochaine panne. Mais une relation aussi complexe ne sera pas linéaire : il faudra des modèles plus riches, que tu découvriras bientôt.

### En résumé

- La **régression** prédit un nombre ; la **régression linéaire** trace la droite y = a × x + b la plus proche des points.
- Le **résidu** est l'écart entre la vraie valeur et la prédiction ; l'**erreur quadratique moyenne** (MSE) moyenne leurs carrés.
- Moindres carrés : a = covariance ÷ variance de x, b = moyenne(y) − a × moyenne(x) ; ou descente de gradient.
- Avec plusieurs caractéristiques : y = w · x + b, un produit scalaire.
- MAE, RMSE et **R²** (le **coefficient de détermination**) évaluent le modèle ; toujours comparer à la référence « prédire la moyenne ».
- Limites : relations non linéaires, valeurs aberrantes, extrapolation.

Prochain chapitre : la classification, pour prédire une catégorie.

---

<a id="ml-classification"></a>

## Chapitre 3 · Classification

*Prédire une catégorie : régression logistique, seuil.* Environ 10 min de lecture.

### Prédire une catégorie

La régression prédit un nombre. Mais beaucoup de questions de l'usine ont une réponse en **catégories** : cette pièce est-elle conforme ou défectueuse ? Cette machine tombera-t-elle en panne cette semaine, oui ou non ? Ce défaut est-il une rayure, une bosse ou une fissure ? C'est la **classification** (*classification*).

- Avec deux catégories, on parle de classification **binaire**. On les code souvent 1 (la classe qui nous intéresse, dite « positive » : panne, défaut) et 0 (« négative »).
- Avec plus de deux catégories, c'est une classification **multiclasse**.

On pourrait faire une régression et arrondir le résultat à 0 ou 1. Mais une droite produit n'importe quel nombre, 3,7 ou −12, ce qui n'a aucun sens pour une catégorie. Il nous faut un modèle qui donne une **probabilité**, entre 0 et 1.

### D'un score à une probabilité : la sigmoïde

L'idée est simple. On garde le score linéaire du chapitre précédent, z = w · x + b, qui peut prendre n'importe quelle valeur, et on le fait passer dans une fonction qui l'écrase entre 0 et 1 : la **sigmoïde** (*sigmoid*).

σ(z) = 1 ÷ (1 + e⁻ᶻ)

```python
import math

def sigmoide(z):
    return 1 / (1 + math.exp(-z))

for z in [-6, -2, 0, 2, 6]:
    print(z, round(sigmoide(z), 3))
# -6 0.002 / -2 0.119 / 0 0.5 / 2 0.881 / 6 0.998
```

Sa courbe en forme de S se lit facilement : un score très négatif donne une probabilité proche de 0, un score très positif une probabilité proche de 1, et un score nul donne exactement 0,5. Le nombre e (environ 2,718) et sa fonction exponentielle `math.exp` apparaissent partout en IA ; ici, il suffit de savoir que e⁻ᶻ devient énorme quand z est très négatif, et minuscule quand z est très positif.

### La régression logistique

Ce modèle, un score linéaire passé dans une sigmoïde, s'appelle la **régression logistique** (*logistic regression*). Malgré son nom, c'est bien un modèle de **classification** : le mot « régression » vient de son histoire, pas de son usage.

Pour l'entraîner, on ne peut plus utiliser l'erreur quadratique. On utilise la **perte logistique** (*log loss*), aussi appelée **entropie croisée** (*cross-entropy*) : elle pénalise très fortement un modèle qui annonce une probabilité de 0,01 pour une pièce qui s'avère défectueuse. Plus le modèle est sûr de lui **et** se trompe, plus la perte est élevée. On la minimise par descente de gradient, comme d'habitude.

Le résultat est un modèle simple, rapide, interprétable (chaque caractéristique a un poids, qui pousse vers une classe ou l'autre) et qui fournit de vraies probabilités. C'est souvent le premier modèle à essayer, et une excellente référence.

### Le seuil de décision

Le modèle donne une probabilité ; l'usine a besoin d'une **décision** : on arrête la machine ou pas ? Le **seuil de décision** (*decision threshold*) fait la traduction : si la probabilité dépasse le seuil, on décide « panne ».

Le seuil par défaut vaut 0,5, mais rien n'oblige à le garder. Le déplacer, c'est arbitrer entre deux types d'erreurs :

- **baisser** le seuil (0,2 par exemple) : on signale davantage de pannes. On en rate moins, mais on déclenche plus de **fausses alertes** ;
- **monter** le seuil (0,8) : on ne signale que les cas très probables. Moins de fausses alertes, mais plus de pannes **manquées**.

Le bon seuil dépend des **coûts** de chaque erreur, comme dans le chapitre sur les probabilités. Si une panne manquée coûte 20 000 € et une inspection inutile 300 €, il vaut mieux inspecter large : un seuil bas.

```python
probas = [0.15, 0.35, 0.55, 0.92]
for seuil in [0.5, 0.3]:
    print(seuil, [1 if p >= seuil else 0 for p in probas])
# 0.5 [0, 0, 1, 1]
# 0.3 [0, 1, 1, 1] : une alerte de plus
```

### La frontière de décision

Avec deux caractéristiques, par exemple la température et la vibration, chaque machine est un point sur un graphique. La **frontière de décision** (*decision boundary*) est la ligne qui sépare la zone où le modèle prédit « panne » de la zone où il prédit « ok ».

Pour la régression logistique, cette frontière est une **droite** (en dimension plus grande, un plan). C'est parfait si les deux classes se séparent bien par une droite. Mais si les pannes se trouvent à la fois quand il fait très froid et très chaud, aucune droite ne peut les isoler : il faudra des caractéristiques transformées, ou des modèles capables de tracer des frontières courbes, comme les arbres ou les réseaux de neurones.

### Plus de deux classes

Pour distinguer trois types de défauts, le modèle calcule **un score par classe**, puis les transforme en probabilités avec la fonction **softmax** : on prend l'exponentielle de chaque score, et on divise par la somme. Toutes les probabilités sont alors positives, et leur somme vaut 1.

```python
import math

def softmax(scores):
    m = max(scores)                          # astuce de stabilité
    exps = [math.exp(s - m) for s in scores]
    total = sum(exps)
    return [round(e / total, 3) for e in exps]

print(softmax([2.0, 1.0, 0.1]))   # [0.659, 0.242, 0.099] : rayure, bosse, fissure
```

La prédiction est la classe de plus forte probabilité. L'astuce de stabilité, retirer le score maximum avant l'exponentielle, ne change pas le résultat, mais évite que `math.exp` ne déborde sur des scores très grands (essaie `math.exp(1000)` : Python refuse). Retiens cette fonction : les grands modèles de langage s'en servent pour choisir chaque mot qu'ils écrivent.

### Les classes déséquilibrées

À l'usine, 99 % des pièces sont conformes. Un « modèle » paresseux qui répond **toujours** « conforme » a donc raison 99 fois sur 100 : 99 % d'**exactitude** ! Et il est parfaitement inutile, puisqu'il ne détecte aucun défaut.

C'est le piège des **classes déséquilibrées**, omniprésent dans l'industrie, la fraude ou la médecine : ce qu'on cherche est rare. Les remèdes :

- ne pas juger le modèle sur la seule exactitude, mais sur des métriques adaptées, qui regardent la classe rare (le sujet d'un prochain chapitre) ;
- donner plus de **poids** aux exemples de la classe rare pendant l'entraînement ;
- **rééchantillonner** : dupliquer des exemples rares, ou en retirer des fréquents ;
- choisir le seuil de décision en fonction des coûts.

### Avec scikit-learn

```python sklearn
from sklearn.linear_model import LogisticRegression

modele = LogisticRegression(class_weight="balanced")   # compense le déséquilibre des classes
modele.fit(X_entrainement, y_entrainement)
probas = modele.predict_proba(X_test)[:, 1]   # la probabilité de la classe 1 (panne)
decisions = probas >= 0.3                      # notre propre seuil, choisi selon les coûts
```

`predict` applique le seuil de 0,5 ; `predict_proba` donne les probabilités, pour choisir son seuil soi-même.

### Dans l'usine Atlas

Le prédicteur de pannes est d'abord une régression logistique : simple, rapide, explicable. Il calcule chaque matin, pour chaque machine, la probabilité d'une panne dans les 7 jours.

Le seuil a été choisi avec l'équipe de maintenance, en comparant les coûts : une panne manquée arrête la ligne (20 000 €), une inspection inutile mobilise un technicien une heure (300 €). Le seuil retenu, 0,25, déclenche environ trois inspections par vraie panne... et en rate très peu. Les poids du modèle ont même appris quelque chose aux techniciens : la **tendance** de la vibration sur trois jours compte plus que sa valeur du jour.

### En résumé

- La **classification** prédit une catégorie : binaire (1 positif, 0 négatif) ou multiclasse.
- La **sigmoïde** transforme un score en probabilité entre 0 et 1 ; σ(0) = 0,5.
- La **régression logistique** = score linéaire + sigmoïde, entraînée avec la perte logistique (entropie croisée).
- Le **seuil de décision** transforme une probabilité en décision ; on le choisit selon le coût des erreurs.
- La **frontière de décision** d'un modèle linéaire est une droite.
- **Softmax** transforme plusieurs scores en probabilités qui somment à 1.
- Classes **déséquilibrées** : une exactitude élevée peut cacher un modèle inutile.

Prochain chapitre : la validation, pour mesurer honnêtement la qualité d'un modèle.

---

<a id="ml-validation"></a>

## Chapitre 4 · Validation

*Train, validation, test, validation croisée, fuite de données.* Environ 10 min de lecture.

### Ne pas noter un élève sur des exercices qu'il connaît déjà

Un professeur donne à ses élèves vingt exercices corrigés pour réviser. Le jour de l'examen, il leur redonne... exactement les mêmes vingt exercices. Tout le monde a 20 sur 20. Le professeur a-t-il mesuré ce que ses élèves savent faire ? Non : il a mesuré leur mémoire.

Évaluer un modèle sur les données qui ont servi à l'entraîner, c'est la même erreur. Le modèle a pu les **mémoriser**, et son score sera trop optimiste. Ce qui compte, souviens-toi, c'est la capacité à **généraliser** : bien prédire sur des données jamais vues. Pour la mesurer honnêtement, il faut mettre des données **de côté**, et ne jamais les montrer au modèle pendant son apprentissage.

### Entraînement, validation, test

On découpe donc les données en trois parties, qui ont chacune un rôle précis :

1. le jeu d'**entraînement** (*training set*), souvent 70 % des données : le modèle y ajuste ses paramètres ;
2. le jeu de **validation** (*validation set*), environ 15 % : on s'en sert pour **choisir** entre plusieurs modèles, et pour régler leurs **hyperparamètres** ;
3. le **jeu de test** (*test set*), environ 15 % : on ne l'utilise **qu'une seule fois**, à la toute fin, pour mesurer la performance finale.

Un **hyperparamètre** (*hyperparameter*) est un réglage choisi **avant** l'entraînement, et que le modèle n'apprend pas lui-même : le nombre de voisins à regarder, la profondeur maximale d'un arbre, le pas d'apprentissage. On les règle en comparant les scores sur le jeu de validation.

Pourquoi un jeu de test en plus de la validation ? Parce qu'à force de choisir ce qui marche le mieux sur la validation, on finit par s'adapter à elle, un peu comme si on avait entrevu l'examen. Le test, intact jusqu'au bout, donne l'estimation honnête.

> **À retenir**
>
> Le jeu de test est un coffre-fort : on ne l'ouvre qu'une fois, à la fin. Si on regarde son score, qu'on modifie le modèle, et qu'on le regarde à nouveau, il est devenu un deuxième jeu de validation, et on n'a plus d'estimation honnête.

### Mélanger et stratifier

Si les données sont rangées dans un ordre particulier (toutes les pannes à la fin du fichier, par exemple), découper sans réfléchir mettrait toutes les pannes dans le test. On **mélange** donc les exemples au hasard avant de les découper, avec une graine fixée pour pouvoir refaire exactement le même découpage.

Quand une classe est rare, on **stratifie** : on découpe de façon à garder la même proportion de chaque classe dans chaque jeu. Avec 1 % de pannes, un découpage purement aléatoire pourrait laisser un jeu de test avec trois pannes seulement, ou aucune.

```python sklearn
from sklearn.model_selection import train_test_split

X_ent, X_test, y_ent, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)
```

### Les données dans le temps

Attention, le mélange aléatoire est **interdit** pour les données qui évoluent dans le temps : mesures de capteurs, ventes, cours de bourse. Le modèle servira à prédire le **futur** à partir du **passé**. Si on mélange les dates, le modèle s'entraîne sur des mesures de mars pour « prédire » janvier : il a vu l'avenir, et son score est faux.

Pour une série chronologique, on découpe **par le temps** : on s'entraîne sur le passé (par exemple 2024 et 2025), et on teste sur la période suivante (le début de 2026). C'est exactement la situation réelle du modèle une fois en service.

```python
mesures = list(range(10))        # 10 jours, dans l'ordre chronologique
coupure = int(len(mesures) * 0.8)
entrainement, test = mesures[:coupure], mesures[coupure:]
print(entrainement, test)        # le passé pour apprendre, les 2 derniers jours pour tester
```

### La validation croisée

Avec peu de données, un seul découpage est fragile : le score dépend beaucoup des exemples tombés par hasard dans la validation. La **validation croisée** (*cross-validation*) à k plis répète l'expérience :

1. on découpe les données en k parts, les **plis** (*folds*), souvent 5 ;
2. on entraîne k fois : à chaque fois, un pli différent sert à la validation, et les k − 1 autres à l'entraînement ;
3. on obtient k scores, dont on fait la **moyenne**, et dont l'**écart** dit si le modèle est stable.

Chaque exemple sert ainsi **une fois** à la validation, et k − 1 fois à l'entraînement. C'est plus long (k entraînements au lieu d'un), mais bien plus fiable. Pour des séries chronologiques, on utilise une variante qui respecte l'ordre du temps : chaque pli de validation vient après ses données d'entraînement.

### La fuite de données

La **fuite de données** (*data leakage*) est l'erreur la plus traîtresse du machine learning : une information qui ne sera **pas disponible** au moment de la prédiction réelle se glisse dans l'entraînement. Le score mesuré est magnifique... et s'effondre en production. Les cas classiques :

- **une caractéristique du futur** : pour prédire une panne, utiliser « la date de la réparation » ou « le coût de l'intervention ». Ces informations n'existent qu'**après** la panne ! Le modèle triche ;
- **une préparation faite sur toutes les données** : calculer la moyenne et l'écart-type de la standardisation sur l'ensemble des données, test compris. Le jeu d'entraînement contient alors un peu d'information sur le test (on l'avait signalé dans le chapitre sur la préparation des données) ;
- **des doublons** ou des quasi-doublons à cheval entre l'entraînement et le test ;
- **un même groupe des deux côtés** : les mesures de la presse n° 7 dans l'entraînement **et** dans le test. Le modèle apprend à reconnaître la presse n° 7 plutôt que des règles générales, et échouera sur une machine neuve. On découpe alors **par groupe** : toutes les mesures d'une machine vont du même côté.

> **Attention**
>
> Un score trop beau pour être vrai l'est souvent. Devant 99,8 % de réussite sur un problème difficile, le premier réflexe d'un professionnel n'est pas de fêter : c'est de chercher la fuite.

### Toujours comparer à une référence

Un score seul ne veut rien dire. 92 % de bonnes réponses, c'est excellent... sauf si 93 % des pièces sont conformes, et qu'une règle qui dit toujours « conforme » fait mieux ! On compare donc toujours le modèle à une **référence** (*baseline*) très simple :

- en classification : prédire toujours la classe la plus fréquente ;
- en régression : prédire toujours la moyenne ;
- pour une série chronologique : prédire que demain ressemblera à aujourd'hui ;
- ou la règle métier utilisée jusqu'ici.

Un modèle qui ne bat pas nettement sa référence ne mérite pas d'être déployé, quelle que soit sa sophistication.

### Dans l'usine Atlas

Pour le prédicteur de pannes, l'équipe a défini son protocole de validation **avant** d'entraîner le moindre modèle :

- découpage **par le temps** : entraînement sur 2024 et 2025, validation sur les six premiers mois de 2026, test sur les mois suivants ;
- vérification sur des **machines jamais vues** : trois machines entières sont réservées au test, pour mesurer si le modèle s'adapte à une machine neuve ;
- **aucune caractéristique postérieure** au jour de la prédiction : une revue de chaque colonne a écarté « durée de l'arrêt » et « pièce remplacée » ;
- standardisation apprise sur l'entraînement seulement ;
- et une référence : la règle actuelle des techniciens (« inspecter si la vibration dépasse 6 mm/s »), que le modèle doit battre.

### En résumé

- On n'évalue jamais un modèle sur ses données d'entraînement : il faut des données **jamais vues**.
- Trois jeux : **entraînement** (apprendre), **validation** (choisir le modèle et ses **hyperparamètres**), **test** (mesurer une seule fois, à la fin).
- On mélange et on **stratifie** ; mais pour des données dans le temps, on découpe **par le temps**.
- La **validation croisée** à k plis : chaque exemple valide une fois ; on moyenne les k scores.
- La **fuite de données** : une information indisponible au moment de la prédiction entre dans l'entraînement (caractéristique du futur, préparation sur tout, doublons, mêmes groupes des deux côtés).
- On compare toujours à une **référence** simple.

Prochain chapitre : les métriques, pour choisir comment mesurer la qualité d'un modèle.

---

<a id="ml-metriques"></a>

## Chapitre 5 · Métriques

*Précision, rappel, F1, AUC, erreur quadratique.* Environ 10 min de lecture.

### L'exactitude et ses limites

La mesure la plus intuitive de la qualité d'un classifieur est l'**exactitude** (*accuracy*) : la part de prédictions correctes. 950 bonnes réponses sur 1 000, c'est 95 %.

Mais tu connais déjà son piège : avec des classes déséquilibrées, elle ment. Si 99 % des pièces sont conformes, un modèle qui dit toujours « conforme » affiche 99 % d'exactitude sans jamais détecter un seul défaut. Pour savoir ce que vaut vraiment un modèle, il faut regarder **quelles** erreurs il fait. C'est le rôle de la matrice de confusion.

### La matrice de confusion

La **matrice de confusion** (*confusion matrix*) range les prédictions dans un tableau à quatre cases, en croisant la réalité et la prédiction. Prenons le prédicteur de pannes, où « positif » veut dire « panne » :

| | Panne prédite | Pas de panne prédite |
|---|---|---|
| **Panne réelle** | VP : vrai positif | FN : faux négatif |
| **Pas de panne réelle** | FP : faux positif | VN : vrai négatif |

- **Vrai positif** (VP) : le modèle a annoncé une panne, et elle est arrivée. Bravo.
- **Faux positif** (FP) : il a annoncé une panne, et rien ne s'est passé. Une fausse alerte : un technicien s'est déplacé pour rien.
- **Faux négatif** (FN) : il n'a rien dit, et la machine est tombée en panne. L'erreur la plus grave ici.
- **Vrai négatif** (VN) : il n'a rien dit, et tout allait bien.

```python
y_vrai = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 1, 0, 1, 0, 0, 1, 0]
vp = sum(1 for v, p in zip(y_vrai, y_pred) if v == 1 and p == 1)
fp = sum(1 for v, p in zip(y_vrai, y_pred) if v == 0 and p == 1)
fn = sum(1 for v, p in zip(y_vrai, y_pred) if v == 1 and p == 0)
vn = sum(1 for v, p in zip(y_vrai, y_pred) if v == 0 and p == 0)
print(vp, fp, fn, vn)   # 3 1 1 3
```

### Précision et rappel

De ces quatre cases, on tire deux mesures essentielles, qui répondent à deux questions différentes :

- la **précision** (*precision*) : **quand le modèle annonce une panne, a-t-il raison ?** Précision = VP ÷ (VP + FP). Sur 100 alertes, 30 étaient de vraies pannes : précision de 30 % ;
- le **rappel** (*recall*) : **parmi les vraies pannes, combien le modèle en a-t-il attrapé ?** Rappel = VP ÷ (VP + FN). Sur 20 pannes réelles, il en a signalé 18 : rappel de 90 %.

> **Exemple**
>
> Un pêcheur jette son filet pour attraper des thons. Le **rappel**, c'est la part des thons du coin qu'il a attrapés. La **précision**, c'est la part de thons dans son filet (le reste, ce sont des bottes et des algues). Un filet immense attrape tous les thons, mais aussi beaucoup de bottes : bon rappel, mauvaise précision. Une canne à pêche très sélective n'attrape que des thons, mais en laisse filer beaucoup : bonne précision, mauvais rappel.

Attention à ne pas confondre : en français courant, « précision » évoque l'exactitude. En machine learning, la précision est **seulement** la fiabilité des alertes positives.

### Le compromis précision-rappel

Précision et rappel tirent en sens inverse, et c'est le **seuil de décision** du chapitre sur la classification qui règle leur équilibre :

- **baisser** le seuil : plus d'alertes, donc plus de pannes attrapées (le rappel monte), mais plus de fausses alertes (la précision baisse) ;
- **monter** le seuil : des alertes plus sûres (la précision monte), mais plus de pannes ratées (le rappel baisse).

Pour résumer les deux en un seul nombre, on utilise souvent le **score F1** (*F1 score*) : la **moyenne harmonique** de la précision et du rappel, F1 = 2 × P × R ÷ (P + R). Contrairement à la moyenne ordinaire, elle reste basse si l'une des deux est mauvaise : un modèle avec 100 % de rappel et 2 % de précision a une moyenne ordinaire de 51 %, mais un F1 d'environ 4 %.

```python
def f1(p, r):
    return 0 if p + r == 0 else 2 * p * r / (p + r)

print(round(f1(1.0, 0.02), 3), round(f1(0.3, 0.9), 3))   # 0.039 0.45
```

### Courbe ROC et AUC

Plutôt que de juger un modèle à un seul seuil, on peut regarder **tous** les seuils à la fois. La **courbe ROC** trace, pour chaque seuil possible, le taux de vrais positifs (le rappel) en fonction du taux de faux positifs (la part des pièces saines déclenchant une alerte).

L'**aire sous cette courbe**, l'**AUC** (*Area Under the Curve*), résume le tout en un nombre :

- **AUC = 1** : le modèle classe parfaitement, toutes les pannes avant toutes les non-pannes ;
- **AUC = 0,5** : il ne fait pas mieux que le **hasard** ;
- entre les deux, plus c'est haut, mieux il **ordonne** les cas, du plus suspect au moins suspect.

L'AUC a une interprétation élégante : c'est la probabilité qu'une panne tirée au hasard reçoive un score plus élevé qu'une non-panne tirée au hasard. Quand la classe positive est très rare, on regarde aussi la courbe **précision-rappel**, plus sévère et souvent plus parlante.

### Les métriques de régression

Pour une régression, tu connais déjà les principales :

- la **MAE**, erreur absolue moyenne : « on se trompe en moyenne de 3 jours » ;
- la **RMSE**, qui pénalise davantage les grosses erreurs ;
- le **R²**, la part de variation expliquée ;
- et parfois la **MAPE**, l'erreur en pourcentage : « on se trompe en moyenne de 8 % ». Pratique pour comparer des grandeurs d'échelles différentes, mais trompeuse quand les vraies valeurs sont proches de zéro.

Le choix dépend du métier : si une erreur de 10 jours est bien plus de deux fois pire qu'une erreur de 5 jours, la RMSE est plus adaptée que la MAE.

### Choisir la métrique du métier

La bonne métrique n'est pas une question technique : c'est une question de **conséquences**. Pour chaque type d'erreur, on demande au métier : combien ça coûte ?

- une panne manquée (faux négatif) arrête la ligne : 20 000 € ;
- une fausse alerte (faux positif) mobilise un technicien une heure : 300 €.

Avec de tels écarts, on privilégie le **rappel** : rater une panne coûte soixante fois plus cher qu'une fausse alerte. On peut même calculer le **coût total** de chaque seuil, FN × 20 000 + FP × 300, et choisir le seuil qui le minimise : c'est l'espérance du chapitre sur les probabilités, appliquée au modèle.

> **À retenir**
>
> La métrique se choisit **avant** l'entraînement, avec les personnes qui subiront les erreurs, et elle s'écrit dans le cahier des charges : « rappel d'au moins 90 %, avec une précision d'au moins 25 % ». Sinon, on finit toujours par choisir après coup la métrique qui flatte le modèle.

### Dans l'usine Atlas

Le prédicteur de pannes est jugé sur des critères fixés avec la maintenance : un **rappel** d'au moins 90 % (ne presque jamais rater une panne) et une **précision** d'au moins 25 % (pas plus de trois fausses alertes par vraie panne, sinon les techniciens cesseraient de répondre). Sur le jeu de test, le modèle retenu atteint 92 % de rappel et 31 % de précision, avec une AUC de 0,94.

Le tableau de bord du modèle affiche chaque semaine sa matrice de confusion réelle, en comparant les alertes aux pannes effectivement survenues. Ainsi, on saura vite si sa qualité se dégrade : c'est le sujet de la surveillance, dans le monde sur le MLOps.

### En résumé

- L'**exactitude** trompe quand les classes sont déséquilibrées.
- La **matrice de confusion** compte les vrais positifs (VP), faux positifs (FP), faux négatifs (FN) et vrais négatifs (VN).
- **Précision** = VP ÷ (VP + FP) : la fiabilité des alertes. **Rappel** = VP ÷ (VP + FN) : la part des cas réels détectés.
- Le seuil arbitre entre précision et rappel ; le **score F1** est leur moyenne harmonique.
- L'**AUC** juge le classement des cas sur tous les seuils : 0,5 = hasard, 1 = parfait.
- En régression : MAE, RMSE, R², MAPE.
- La métrique se choisit avec le métier, à partir du **coût** de chaque type d'erreur.

Prochain chapitre : le surapprentissage, quand un modèle apprend trop bien.

---

<a id="ml-surapprentissage"></a>

## Chapitre 6 · Surapprentissage

*Biais, variance, régularisation et courbes d’apprentissage.* Environ 9 min de lecture.

### Apprendre par cœur

Le chapitre sur la validation l'a montré : un modèle peut briller sur ses données d'entraînement et décevoir sur des données nouvelles. Ce phénomène porte un nom, le **surapprentissage** (*overfitting*) : le modèle a appris **par cœur** ses exemples, y compris leurs détails sans importance et leur **bruit** (les petites erreurs de mesure, les coïncidences), au lieu d'en extraire les règles générales.

Le défaut inverse existe aussi : le **sous-apprentissage** (*underfitting*). Le modèle est trop simple pour capturer la vraie relation. Il se trompe partout, même sur ses données d'entraînement.

> **Exemple**
>
> Pour apprendre à reconnaître les chiens, un enfant qui sous-apprend retient « quatre pattes » : il prend aussi les chats et les tables pour des chiens. Un enfant qui surapprend retient « Rex, le labrador beige du voisin, avec une tache sur l'oreille » : il ne reconnaît aucun autre chien. Celui qui apprend bien retient « quatre pattes, des oreilles, une truffe, il aboie » : il reconnaît les chiens qu'il n'a jamais vus.

### Reconnaître le surapprentissage

Le diagnostic se fait en comparant deux scores : celui obtenu sur l'**entraînement**, et celui obtenu sur la **validation**.

| Entraînement | Validation | Diagnostic |
|---|---|---|
| 99 % | 70 % | **surapprentissage** : un grand écart entre les deux |
| 62 % | 60 % | **sous-apprentissage** : les deux sont mauvais |
| 93 % | 91 % | un bon équilibre |

Un grand écart entre l'entraînement et la validation est le signe typique du surapprentissage. Deux scores faibles et proches signalent le sous-apprentissage.

### Biais et variance

Les statisticiens décrivent ces deux défauts avec deux mots :

- le **biais** (*bias*) est l'erreur **systématique** d'un modèle trop simple : il rate la vraie relation, quelles que soient les données qu'on lui donne. Biais élevé = sous-apprentissage ;
- la **variance** (*variance*) est la **sensibilité** du modèle aux données d'entraînement précises qu'il a reçues : entraîné sur un autre échantillon, il aurait donné un résultat très différent. Variance élevée = surapprentissage.

> **Exemple**
>
> Imagine des fléchettes. Un joueur à fort biais groupe ses fléchettes, mais toutes à côté du centre : il vise mal, toujours de la même façon. Un joueur à forte variance les éparpille partout autour du centre : en moyenne il vise juste, mais chaque lancer est imprévisible. On veut un joueur précis et régulier : faible biais et faible variance.

Le problème, c'est que les deux s'opposent. Rendre un modèle plus souple réduit son biais, mais augmente sa variance. C'est le **compromis biais-variance** : on cherche le juste milieu.

### La complexité du modèle

Ce juste milieu dépend de la **complexité** du modèle : le nombre de paramètres, la profondeur d'un arbre, le degré d'une courbe.

Imagine qu'on veuille relier dix mesures par une courbe :

- une **droite** est trop rigide si la vraie relation est courbe : sous-apprentissage ;
- une courbe **douce** suit la tendance : bon équilibre ;
- une courbe **très tordue** passe exactement par les dix points, en zigzaguant entre eux : erreur nulle sur l'entraînement, mais prédictions absurdes entre les points. C'est le surapprentissage parfait.

Si l'on trace l'erreur en fonction de la complexité, l'erreur d'entraînement **baisse toujours** (plus le modèle est souple, mieux il colle à ses exemples), tandis que l'erreur de validation **baisse puis remonte**, en forme de U. Le meilleur modèle est au fond du U.

### La régularisation

La **régularisation** (*regularization*) est une famille de techniques qui freinent le modèle pour l'empêcher de trop coller à ses données :

- **pénaliser les grands poids** : on ajoute à l'erreur une pénalité qui grandit avec la taille des poids. La régularisation **L2** (ou *ridge*) ajoute λ × la somme des carrés des poids ; la **L1** (ou *lasso*) ajoute λ × la somme de leurs valeurs absolues, et pousse même certains poids à zéro. L'hyperparamètre λ règle la force du frein ;
- **l'arrêt précoce** (*early stopping*) : pendant l'entraînement, on surveille l'erreur de validation, et on s'arrête quand elle recommence à monter ;
- **limiter la structure** : une profondeur maximale pour un arbre, moins de caractéristiques ;
- pour les réseaux de neurones, le *dropout*, que tu verras plus tard.

```python
def perte_regularisee(mse, poids, lam):
    return mse + lam * sum(w ** 2 for w in poids)

print(perte_regularisee(2.0, [1, 2], 0.1))     # 2.0 + 0.1 × (1 + 4) = 2.5
print(perte_regularisee(2.0, [10, 20], 0.1))   # 52.0 : les grands poids coûtent cher
```

Le modèle doit maintenant trouver un compromis : bien coller aux données, **sans** utiliser de poids énormes. Il garde les tendances fortes et ignore les détails fragiles.

### Plus de données, meilleures données

Le remède le plus efficace contre le surapprentissage reste souvent le plus simple : **plus de données**. Avec dix exemples, une courbe tordue peut tous les apprendre par cœur ; avec dix mille, elle est obligée de capturer la vraie tendance. Plus de données réduit la variance.

Quand on ne peut pas collecter plus, d'autres pistes existent :

- l'**augmentation de données** (*data augmentation*) : fabriquer de nouveaux exemples réalistes à partir des existants, par exemple en tournant ou en éclairant différemment les photos de pièces ;
- **retirer les caractéristiques inutiles**, qui n'apportent que du bruit ;
- **nettoyer les étiquettes** : un modèle qui apprend des erreurs d'étiquetage apprend des absurdités.

### Les courbes d'apprentissage

Pour choisir le bon remède, on trace les **courbes d'apprentissage** (*learning curves*) : le score d'entraînement et le score de validation, en fonction de la quantité de données d'entraînement.

- **Les deux courbes se rejoignent à un niveau trop bas** : le modèle sous-apprend. Ajouter des données ne servira à rien ; il faut un modèle plus riche ou de meilleures caractéristiques.
- **Un écart persiste entre les deux** : le modèle surapprend. Plus de données, de la régularisation ou un modèle plus simple aideront.
- **Les courbes se rejoignent à un bon niveau** : bravo, le modèle est bien réglé.

Ce diagnostic évite des semaines de travail dans la mauvaise direction : collecter des données pendant trois mois pour un modèle qui sous-apprend, c'est fatigant et parfaitement inutile.

### Dans l'usine Atlas

La première version du prédicteur de pannes utilisait un arbre de décision très profond. En entraînement : 98 % de rappel. En validation : 61 %. Surapprentissage flagrant. En examinant l'arbre, l'équipe a découvert qu'il avait appris à reconnaître des machines précises, par de petits détails propres à chacune, plutôt que les signes généraux d'une panne.

Le plan de correction : limiter la profondeur des arbres, valider par groupes de machines (pour détecter ce genre de triche), ajouter un an d'historique, et retirer les caractéristiques qui identifiaient trop directement une machine. Les courbes d'apprentissage ont ensuite confirmé que les deux scores se rejoignaient, autour de 90 %.

### En résumé

- **Surapprentissage** : le modèle apprend par cœur, bruit compris ; il réussit l'entraînement mais échoue en validation.
- **Sous-apprentissage** : le modèle est trop simple et se trompe partout.
- **Biais** élevé = trop simple ; **variance** élevée = trop sensible aux données. Le compromis biais-variance cherche le juste milieu.
- L'erreur de validation trace un U en fonction de la complexité.
- **Régularisation** : pénalités L2 et L1 sur les poids, arrêt précoce, modèles plus contraints.
- Plus de données réduit la variance ; les **courbes d'apprentissage** disent quel remède choisir.

Prochain chapitre : les arbres de décision et leurs forêts, des modèles redoutables sur les données en tableau.

---

<a id="ml-arbres"></a>

## Chapitre 7 · Arbres et boosting

*Arbres de décision, forêts aléatoires, gradient boosting.* Environ 9 min de lecture.

### Un arbre de décision, une suite de questions

Tu connais le jeu des questions : « Est-ce un animal ? Oui. Vit-il dans l'eau ? Non. A-t-il des plumes ? Oui... » Chaque réponse oriente la question suivante, jusqu'à la réponse finale. Un **arbre de décision** (*decision tree*) fonctionne exactement ainsi :

```text
La vibration dépasse-t-elle 4,5 mm/s ?
├── oui → La température dépasse-t-elle 90 °C ?
│         ├── oui → PANNE probable
│         └── non → à surveiller
└── non → OK
```

Chaque question est un **nœud** ; chaque réponse finale est une **feuille**. Pour classer une machine, on part du haut (la **racine**) et on suit les réponses jusqu'à une feuille.

L'énorme avantage : un arbre se **lit**. Les techniciens comprennent ses règles, peuvent les discuter, et les reconnaissent souvent : « oui, une vibration forte avec une température élevée, c'est le roulement qui lâche ». De plus, un arbre n'a pas besoin que les caractéristiques soient à la même échelle, et il capture naturellement les relations non linéaires.

### Comment l'arbre choisit ses questions

Personne n'écrit les questions à la main : l'arbre les **apprend** à partir des exemples. À chaque nœud, l'algorithme essaie toutes les questions possibles, c'est-à-dire chaque caractéristique avec chaque seuil (« vibration > 3 ? », « vibration > 4,5 ? », « température > 90 ? »...), et garde celle qui **sépare le mieux** les classes : celle après laquelle chaque côté est le plus « pur » possible, avec presque uniquement des pannes d'un côté et presque uniquement des machines saines de l'autre.

Puis il recommence sur chaque côté, jusqu'à des feuilles pures, ou jusqu'à une limite fixée à l'avance. On dit que l'algorithme est **glouton** (*greedy*) : à chaque étape, il prend la meilleure question du moment, sans revenir en arrière.

### L'impureté de Gini

Pour mesurer la « pureté » d'un groupe d'exemples, on utilise souvent l'**impureté de Gini** (*Gini impurity*) :

Gini = 1 − (somme des carrés des proportions de chaque classe)

- un groupe **pur**, avec une seule classe (100 % de pannes) : Gini = 1 − 1² = **0** ;
- un groupe **mélangé à 50/50** : Gini = 1 − (0,5² + 0,5²) = **0,5**, le maximum pour deux classes.

```python
def gini(etiquettes):
    n = len(etiquettes)
    return 1 - sum((etiquettes.count(c) / n) ** 2 for c in set(etiquettes))

print(gini(["panne", "panne", "panne"]))      # 0.0 : pur
print(gini(["panne", "ok"]))                  # 0.5 : le grand mélange
print(round(gini(["panne", "ok", "ok"]), 3))  # 0.444
```

Pour juger une question, on calcule le Gini de chaque côté, **pondéré** par le nombre d'exemples de chaque côté. La meilleure question est celle qui donne le Gini pondéré le plus bas.

### Profondeur et surapprentissage

Laissé libre, un arbre continue de poser des questions jusqu'à isoler chaque exemple dans sa propre feuille : il apprend tout par cœur. C'est le surapprentissage du chapitre précédent, à l'état pur.

On le freine avec des **hyperparamètres** :

- `max_depth` : la profondeur maximale, c'est-à-dire le nombre maximal de questions à la suite ;
- `min_samples_leaf` : le nombre minimal d'exemples dans une feuille. Une règle tirée de deux exemples seulement n'est pas fiable.

On choisit ces valeurs sur le jeu de validation. Un arbre seul reste un modèle à forte variance : un petit changement dans les données peut changer complètement ses premières questions. D'où l'idée de génie de la section suivante.

### La forêt aléatoire

Si un arbre seul est instable, pourquoi ne pas en faire **pousser des centaines** et les faire **voter** ? C'est la **forêt aléatoire** (*random forest*). Pour que les arbres ne soient pas tous identiques, on introduit du hasard :

- chaque arbre s'entraîne sur un **échantillon tiré au hasard** des données (avec remise) ;
- à chaque nœud, il ne peut choisir sa question que parmi un **sous-ensemble aléatoire** des caractéristiques.

Chaque arbre est imparfait, mais leurs erreurs sont différentes et se compensent. La prédiction finale est le **vote majoritaire** des arbres (ou la moyenne de leurs prédictions, en régression). C'est la sagesse des foules : la moyenne de nombreux avis indépendants est souvent meilleure que le meilleur avis isolé. La variance chute, et la forêt est l'un des modèles les plus robustes qui existent.

```python
votes = ["panne", "ok", "panne", "panne", "ok"]   # les prédictions de 5 arbres
print(max(set(votes), key=votes.count))           # panne : le vote majoritaire
```

### Le gradient boosting

Le **gradient boosting** combine aussi de nombreux arbres, mais d'une tout autre façon : **en série**. Chaque nouvel arbre, petit et simple, est entraîné pour **corriger les erreurs** de tous les arbres précédents. Le premier fait une prédiction grossière ; le deuxième apprend ce que le premier a raté ; le troisième corrige ce qu'il reste ; et ainsi de suite, pendant des centaines d'arbres.

> **Exemple**
>
> La forêt aléatoire, c'est un comité de cent experts qui votent chacun de leur côté. Le boosting, c'est une chaîne de correcteurs : le premier écrit un brouillon, le deuxième corrige ses fautes, le troisième corrige ce qui reste, et le texte s'améliore à chaque passage.

Les bibliothèques **XGBoost**, **LightGBM** et **CatBoost** en sont des versions très optimisées. Sur les données en **tableau** (des lignes et des colonnes, comme les mesures de capteurs), le gradient boosting est souvent le modèle le plus performant, et il gagne régulièrement les compétitions de data science. Il demande en revanche plus de réglages qu'une forêt : le nombre d'arbres, leur profondeur, et un pas d'apprentissage qui dose la correction apportée par chaque arbre.

### Quelles caractéristiques comptent ?

Les modèles à base d'arbres indiquent l'**importance** de chaque caractéristique : à quel point elle a servi à faire de bonnes séparations. C'est précieux pour comprendre le modèle, et pour en discuter avec le métier.

Deux précautions cependant. Deux caractéristiques très corrélées (la vibration du jour et sa moyenne sur trois jours) se partagent l'importance, et chacune paraît moins utile qu'elle ne l'est. Et une caractéristique importante n'est pas forcément une **cause** : souviens-toi, corrélation n'est pas causalité. Des méthodes comme SHAP permettent d'aller plus loin et d'expliquer chaque prédiction individuelle : « cette machine est signalée surtout à cause de sa vibration en hausse ».

### Dans l'usine Atlas

Pour le prédicteur de pannes, l'équipe a comparé trois modèles sur le même protocole de validation :

| Modèle | Rappel | Précision |
|---|---|---|
| régression logistique | 85 % | 24 % |
| forêt aléatoire | 89 % | 29 % |
| gradient boosting | 92 % | 31 % |

Le gradient boosting l'emporte, et c'est lui qui part en production. Mais un petit arbre de profondeur 3, moins performant, a été gardé pour **expliquer** les grandes règles aux techniciens, qui s'en servent même pour former les nouveaux arrivants. Et l'importance des caractéristiques a confirmé l'intuition de l'atelier : la tendance de la vibration passe avant tout le reste.

### En résumé

- Un **arbre de décision** enchaîne des questions (nœuds) jusqu'à une réponse (feuille) ; il se lit facilement.
- Il choisit à chaque nœud la question qui sépare le mieux les classes, mesurée par l'**impureté de Gini** : 0 pour un groupe pur, 0,5 pour un mélange 50/50.
- Un arbre trop profond surapprend : on limite `max_depth` et `min_samples_leaf`.
- La **forêt aléatoire** fait voter des centaines d'arbres entraînés sur des données et des caractéristiques tirées au hasard.
- Le **gradient boosting** enchaîne des arbres qui corrigent chacun les erreurs des précédents ; souvent le meilleur sur les données en tableau.
- L'importance des caractéristiques aide à comprendre le modèle, sans prouver de causalité.

Prochain chapitre : le clustering, pour trouver des groupes sans aucune étiquette.

---

<a id="ml-clustering"></a>

## Chapitre 8 · Clustering

*Regrouper sans étiquettes : k-means, détection d’anomalies.* Environ 8 min de lecture.

### Trouver des groupes sans réponses

Jusqu'ici, chaque exemple avait sa bonne réponse : panne ou pas, conforme ou pas. Mais souvent, personne n'a étiqueté les données. L'usine a des millions de mesures de vibration, et aucune ne porte d'étiquette. Peut-on quand même en tirer quelque chose ?

Oui : on peut chercher des **groupes** d'exemples qui se ressemblent. C'est le **partitionnement**, plus connu sous son nom anglais, le **clustering**. Il fait partie de l'apprentissage **non supervisé** : pas de professeur, pas de bonnes réponses, seulement des données dans lesquelles on cherche une structure.

Quelques usages typiques :

- découvrir les **modes de fonctionnement** d'une machine (à vide, en charge normale, en surcharge) ;
- regrouper des clients aux comportements proches ;
- regrouper des documents qui parlent du même sujet ;
- repérer ce qui n'appartient à **aucun** groupe : une anomalie.

### L'algorithme des k-moyennes

L'algorithme de clustering le plus célèbre s'appelle les **k-moyennes** (*k-means*). Chaque groupe est représenté par son centre, qu'on appelle un **centroïde** (*centroid*). L'algorithme alterne deux étapes très simples :

1. **choisir** le nombre de groupes k, et placer k centres de départ (souvent sur des points tirés au hasard) ;
2. **affecter** chaque point au centre le plus proche ;
3. **recalculer** chaque centre comme la **moyenne** des points de son groupe ;
4. **recommencer** les étapes 2 et 3 jusqu'à ce que plus rien ne bouge.

Voyons-le tourner sur des vibrations, en une dimension pour commencer :

```python
points = [1.0, 1.4, 1.2, 5.1, 4.8, 5.3, 9.0, 8.7]   # vibrations en mm/s
centres = [1.0, 5.0, 9.0]
for _ in range(5):
    groupes = [[] for _ in centres]
    for p in points:
        i = min(range(len(centres)), key=lambda c: abs(p - centres[c]))   # le centre le plus proche
        groupes[i].append(p)
    centres = [sum(g) / len(g) for g in groupes]
print([round(c, 2) for c in centres])   # [1.2, 5.07, 8.85] : trois modes de fonctionnement
```

En deux ou trois dimensions, c'est exactement la même chose, avec la distance entre vecteurs du monde précédent à la place de la simple différence.

### Combien de groupes ?

L'algorithme demande k, le nombre de groupes, mais comment le choisir quand on ne connaît pas la réponse ? Deux outils aident :

- la **méthode du coude** (*elbow method*) : on lance k-means pour k = 1, 2, 3... et on trace l'**inertie**, la somme des distances au carré entre chaque point et son centre. Elle baisse toujours quand k augmente (avec autant de groupes que de points, elle vaut zéro !), mais à partir d'un certain k, elle ne baisse presque plus : la courbe fait un **coude**. C'est souvent un bon choix ;
- le **score de silhouette** : pour chaque point, il compare la distance aux points de son groupe et celle aux points du groupe voisin. Plus il est proche de 1, mieux les groupes sont séparés.

Et surtout, le **sens métier** : si l'expert reconnaît dans trois groupes « à vide, en charge, en surcharge », c'est un argument plus fort que n'importe quel score.

### Les limites de k-means

K-means est simple et rapide, mais il a ses caprices :

- il est **sensible à l'échelle** : il calcule des distances, donc une caractéristique exprimée en grands nombres (une température autour de 200) écrase les autres (une vibration autour de 2). On **standardise** toujours les caractéristiques avant, comme vu dans le chapitre sur la préparation des données ;
- il suppose des groupes plutôt **ronds** et de tailles comparables. Des groupes allongés ou imbriqués le trompent ; d'autres algorithmes, comme DBSCAN, s'en sortent mieux ;
- les **valeurs aberrantes** tirent les centres vers elles, puisqu'un centre est une moyenne ;
- le résultat dépend des **centres de départ** : on relance l'algorithme plusieurs fois, avec des départs différents, et on garde le meilleur résultat. Et on fixe la graine du hasard pour pouvoir le reproduire.

### Détecter des anomalies

La **détection d'anomalies** (*anomaly detection*) cherche ce qui ne ressemble à rien de connu. C'est précieux justement quand les pannes sont trop rares, ou trop variées, pour en avoir des exemples étiquetés.

Une méthode simple s'appuie sur le clustering : on apprend les groupes du fonctionnement **normal**, puis on mesure, pour chaque nouvelle mesure, la distance à son centre le plus proche. Si elle est très éloignée de **tous** les centres, elle ne correspond à aucun mode connu : c'est une anomalie à examiner.

D'autres méthodes existent : le score z du chapitre sur les statistiques (pour une seule mesure), ou les forêts d'isolement (*isolation forest*), qui repèrent les points faciles à isoler du reste. Dans tous les cas, une anomalie n'est pas forcément une panne : c'est un **signal** qui mérite le regard d'un expert.

### Réduire les dimensions pour voir

Avec vingt capteurs, chaque mesure est un point en vingt dimensions : impossible à dessiner. Les méthodes de **réduction de dimension** résument les données en deux ou trois dimensions, en perdant le moins d'information possible.

La plus connue, l'**analyse en composantes principales** (ACP, ou *PCA*), cherche les directions dans lesquelles les données varient le plus, et projette les points sur les deux premières. Sur ce dessin en deux dimensions, on voit souvent apparaître les groupes et les points isolés d'un coup d'œil. C'est aussi un moyen de compresser des données avant de les donner à un autre modèle.

### Dans l'usine Atlas

Sur six mois de mesures de vibration et de température de la presse, standardisées, le clustering en k-moyennes a trouvé trois groupes. L'équipe les a présentés aux régleurs, qui les ont reconnus aussitôt : la presse **à vide**, en **charge normale**, et en **gros emboutissage**.

Depuis, chaque nouvelle mesure est comparée aux trois centres. Si elle est trop loin de tous, une alerte « comportement inhabituel » part vers la maintenance. Cette alerte a déjà signalé deux débuts d'usure de roulement, des semaines avant la panne, sans que personne n'ait jamais étiqueté une seule mesure. Et les distances au centre le plus proche sont même devenues une nouvelle caractéristique du prédicteur de pannes.

### En résumé

- Le **partitionnement** (clustering) regroupe des données sans étiquettes : c'est de l'apprentissage non supervisé.
- Les **k-moyennes** alternent deux étapes : affecter chaque point au **centroïde** le plus proche, puis recalculer chaque centroïde comme la moyenne de son groupe.
- On choisit k avec la méthode du coude, le score de silhouette, et surtout le sens métier.
- K-means exige des caractéristiques **standardisées**, préfère les groupes ronds et dépend des centres de départ.
- **Détection d'anomalies** : un point loin de tous les groupes connus mérite un examen.
- L'**ACP** réduit les dimensions pour visualiser ou compresser.

Prochain chapitre : le pipeline, pour assembler toutes les étapes sans fuite.

---

<a id="ml-pipeline"></a>

## Chapitre 9 · Pipeline scikit-learn

*Enchaîner préparation, modèle et évaluation sans fuite.* Environ 9 min de lecture.

### Le problème : des étapes éparpillées

Un projet de machine learning enchaîne beaucoup d'étapes : imputer les valeurs manquantes, encoder les catégories, standardiser, entraîner, évaluer. Écrites à la main, l'une après l'autre, elles posent deux problèmes redoutables.

**Premier problème : la fuite.** Si on standardise toutes les données d'un coup **avant** de les découper, la moyenne et l'écart-type utilisés contiennent de l'information sur le jeu de test. C'est la fuite de données du chapitre sur la validation. La règle : les paramètres de chaque préparation (une moyenne, une médiane, la liste des catégories) s'apprennent sur l'**entraînement seulement**.

**Second problème : la production.** Le jour où le modèle tourne à l'usine, chaque nouvelle mesure doit subir **exactement** les mêmes transformations, avec **exactement** les mêmes paramètres qu'à l'entraînement. Une étape oubliée, une médiane recalculée sur les données du jour, et le modèle reçoit des données qu'il ne reconnaît pas. Il prédit alors n'importe quoi, sans rien signaler.

La solution à ces deux problèmes porte un nom : le **pipeline**.

### fit, transform, predict : le contrat de scikit-learn

scikit-learn organise toutes ses briques autour d'un contrat simple, que tu as déjà croisé avec `fit` et `predict` :

- un **transformateur** (*transformer*) prépare les données. Il a une méthode `fit(X)`, qui **apprend** ses paramètres (par exemple la moyenne et l'écart-type de chaque colonne), et une méthode `transform(X)`, qui **applique** la transformation avec ces paramètres mémorisés ;
- un **estimateur** (*estimator*), le modèle, a `fit(X, y)` pour s'entraîner et `predict(X)` pour prédire.

Voici un transformateur écrit à la main, pour bien voir le principe :

```python
import math

class Standardiseur:
    def fit(self, valeurs):
        self.moyenne = sum(valeurs) / len(valeurs)
        self.ecart = math.sqrt(sum((v - self.moyenne) ** 2 for v in valeurs) / len(valeurs))
        return self          # convention : fit renvoie l'objet lui-même

    def transform(self, valeurs):
        return [round((v - self.moyenne) / self.ecart, 3) for v in valeurs]

s = Standardiseur().fit([70, 75, 80])   # apprend sur l'entraînement seulement
print(s.transform([75, 90]))            # applique les mêmes paramètres à de nouvelles données
```

`fit` renvoie `self` par convention : on peut ainsi enchaîner `Standardiseur().fit(...).transform(...)` sur une seule ligne.

### Le pipeline : une seule chaîne

Un **pipeline** (*pipeline*) enchaîne des transformateurs et un modèle en **un seul objet**, qui respecte lui-même le contrat `fit` / `predict` :

```python sklearn
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

modele = Pipeline([
    ("imputation", SimpleImputer(strategy="median")),
    ("echelle", StandardScaler()),
    ("classifieur", LogisticRegression(class_weight="balanced")),
])
modele.fit(X_entrainement, y_entrainement)   # chaque étape apprend sur l'entraînement seulement
predictions = modele.predict(X_test)         # les mêmes étapes, avec les paramètres appris
```

Quand on appelle `fit`, le pipeline fait `fit` puis `transform` sur chaque étape, dans l'ordre, et entraîne le modèle final sur les données transformées. Quand on appelle `predict`, il applique seulement les `transform`, avec les paramètres mémorisés, puis le `predict` du modèle. Impossible d'oublier une étape, impossible d'apprendre sur le test.

### Traiter chaque type de colonne

Les vraies données mélangent des colonnes numériques (température, vibration) et des colonnes de catégories (type de machine, atelier). Chacune demande sa propre préparation. Le **ColumnTransformer** applique une chaîne différente à chaque groupe de colonnes :

```python sklearn
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder

preparation = ColumnTransformer([
    ("nombres", Pipeline([("imputation", SimpleImputer(strategy="median")),
                          ("echelle", StandardScaler())]), ["temperature", "vibration", "heures"]),
    ("categories", OneHotEncoder(handle_unknown="ignore"), ["type_machine", "atelier"]),
])
modele = Pipeline([("preparation", preparation), ("classifieur", LogisticRegression())])
```

`handle_unknown="ignore"` prévoit le cas d'une catégorie jamais vue à l'entraînement, comme un nouvel atelier : au lieu de planter en production, l'encodeur la traite comme « aucune catégorie connue ».

### Régler les hyperparamètres sans tricher

Pour choisir les meilleurs hyperparamètres, on utilise une **recherche par grille** (*grid search*) : essayer toutes les combinaisons d'une liste de valeurs, et garder la meilleure selon une validation croisée.

```python sklearn
from sklearn.model_selection import GridSearchCV

grille = {"classifieur__C": [0.1, 1, 10]}     # l'étape, deux tirets bas, puis le paramètre
recherche = GridSearchCV(modele, grille, cv=5, scoring="recall")
recherche.fit(X_entrainement, y_entrainement)
print(recherche.best_params_, recherche.best_score_)
```

L'essentiel est de donner **tout le pipeline** à la recherche, et pas seulement le modèle. Ainsi, dans chaque pli de la validation croisée, l'imputation et la standardisation sont **réapprises** sur la partie entraînement du pli : aucune fuite, même pendant la recherche. Et le jeu de test, lui, reste dans son coffre jusqu'à la toute fin.

### Sauvegarder et servir le modèle

Une fois entraîné, le pipeline complet est **sauvegardé** dans un fichier. Transformer un objet Python en fichier s'appelle la **sérialisation** (*serialization*) ; pour scikit-learn, on utilise `joblib` :

```python sklearn
import joblib

joblib.dump(modele, "predicteur_pannes_v3.joblib")      # après l'entraînement
modele = joblib.load("predicteur_pannes_v3.joblib")     # dans l'API, au démarrage
```

L'API de prédiction (une application FastAPI, comme dans le monde sur le génie logiciel) charge ce fichier au démarrage et appelle `modele.predict_proba` à chaque requête. Comme le pipeline contient toute la préparation, l'API lui donne les mesures **brutes** : aucun risque d'oublier une étape.

> **À retenir**
>
> Pour pouvoir reproduire et expliquer un modèle, on garde ensemble : le fichier du modèle, la **version du code** qui l'a entraîné (un commit Git), la **version des données**, les versions des **bibliothèques**, et ses **scores** de validation et de test. On résume souvent tout ça dans une **fiche du modèle** (*model card*) : à quoi il sert, sur quelles données il a appris, ses performances et ses limites connues.

### Dans l'usine Atlas : le prédicteur de pannes de bout en bout

Le prédicteur de pannes est maintenant un pipeline complet :

1. un `ColumnTransformer` qui impute et standardise les mesures, et encode le type de machine ;
2. un modèle de gradient boosting ;
3. une recherche par grille avec validation croisée **par groupes de machines** et **dans l'ordre du temps** ;
4. une évaluation finale, une seule fois, sur le jeu de test : 92 % de rappel, 31 % de précision ;
5. la sauvegarde `predicteur_pannes_v3.joblib`, avec sa fiche de modèle ;
6. une API qui renvoie chaque matin la probabilité de panne de chaque machine.

C'est le projet de ce monde. La suite de l'aventure ? Surveiller ce modèle en production, et le réentraîner quand le monde change : tu verras comment dans le monde sur le MLOps.

### En résumé

- Préparer à la main expose à la **fuite** (paramètres appris sur le test) et aux **écarts en production**.
- Contrat de scikit-learn : un **transformateur** a `fit` (apprendre) et `transform` (appliquer) ; un estimateur a `fit` et `predict`.
- Un **pipeline** enchaîne transformateurs et modèle en un seul objet : `fit` apprend sur l'entraînement, `predict` applique les mêmes étapes.
- Le `ColumnTransformer` prépare différemment les colonnes numériques et les catégories.
- La **recherche par grille** sur tout le pipeline, avec validation croisée, règle les hyperparamètres sans fuite.
- La **sérialisation** (`joblib`) sauvegarde le pipeline entier ; on versionne aussi le code, les données et les scores.

Fin du monde du machine learning ! Prochaine étape : le Boss, puis le projet du prédicteur de pannes.

---
