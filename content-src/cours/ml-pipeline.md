## Le problème : des étapes éparpillées {#probleme}
Un projet de machine learning enchaîne beaucoup d'étapes : imputer les valeurs manquantes, encoder les catégories, standardiser, entraîner, évaluer. Écrites à la main, l'une après l'autre, elles posent deux problèmes redoutables.

**Premier problème : la fuite.** Si on standardise toutes les données d'un coup **avant** de les découper, la moyenne et l'écart-type utilisés contiennent de l'information sur le jeu de test. C'est la fuite de données du chapitre sur la validation. La règle : les paramètres de chaque préparation (une moyenne, une médiane, la liste des catégories) s'apprennent sur l'**entraînement seulement**.

**Second problème : la production.** Le jour où le modèle tourne à l'usine, chaque nouvelle mesure doit subir **exactement** les mêmes transformations, avec **exactement** les mêmes paramètres qu'à l'entraînement. Une étape oubliée, une médiane recalculée sur les données du jour, et le modèle reçoit des données qu'il ne reconnaît pas. Il prédit alors n'importe quoi, sans rien signaler.

La solution à ces deux problèmes porte un nom : le **pipeline**.

## fit, transform, predict : le contrat de scikit-learn {#fit-transform}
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

## Le pipeline : une seule chaîne {#pipeline}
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

## Traiter chaque type de colonne {#colonnes}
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

## Régler les hyperparamètres sans tricher {#recherche}
Pour choisir les meilleurs hyperparamètres, on utilise une **recherche par grille** (*grid search*) : essayer toutes les combinaisons d'une liste de valeurs, et garder la meilleure selon une validation croisée.

```python sklearn
from sklearn.model_selection import GridSearchCV

grille = {"classifieur__C": [0.1, 1, 10]}     # l'étape, deux tirets bas, puis le paramètre
recherche = GridSearchCV(modele, grille, cv=5, scoring="recall")
recherche.fit(X_entrainement, y_entrainement)
print(recherche.best_params_, recherche.best_score_)
```

L'essentiel est de donner **tout le pipeline** à la recherche, et pas seulement le modèle. Ainsi, dans chaque pli de la validation croisée, l'imputation et la standardisation sont **réapprises** sur la partie entraînement du pli : aucune fuite, même pendant la recherche. Et le jeu de test, lui, reste dans son coffre jusqu'à la toute fin.

## Sauvegarder et servir le modèle {#sauver}
Une fois entraîné, le pipeline complet est **sauvegardé** dans un fichier. Transformer un objet Python en fichier s'appelle la **sérialisation** (*serialization*) ; pour scikit-learn, on utilise `joblib` :

```python sklearn
import joblib

joblib.dump(modele, "predicteur_pannes_v3.joblib")      # après l'entraînement
modele = joblib.load("predicteur_pannes_v3.joblib")     # dans l'API, au démarrage
```

L'API de prédiction (une application FastAPI, comme dans le monde sur le génie logiciel) charge ce fichier au démarrage et appelle `modele.predict_proba` à chaque requête. Comme le pipeline contient toute la préparation, l'API lui donne les mesures **brutes** : aucun risque d'oublier une étape.

:::retenir
Pour pouvoir reproduire et expliquer un modèle, on garde ensemble : le fichier du modèle, la **version du code** qui l'a entraîné (un commit Git), la **version des données**, les versions des **bibliothèques**, et ses **scores** de validation et de test. On résume souvent tout ça dans une **fiche du modèle** (*model card*) : à quoi il sert, sur quelles données il a appris, ses performances et ses limites connues.
:::

## Dans l'usine Atlas : le prédicteur de pannes de bout en bout {#usine}
Le prédicteur de pannes est maintenant un pipeline complet :

1. un `ColumnTransformer` qui impute et standardise les mesures, et encode le type de machine ;
2. un modèle de gradient boosting ;
3. une recherche par grille avec validation croisée **par groupes de machines** et **dans l'ordre du temps** ;
4. une évaluation finale, une seule fois, sur le jeu de test : 92 % de rappel, 31 % de précision ;
5. la sauvegarde `predicteur_pannes_v3.joblib`, avec sa fiche de modèle ;
6. une API qui renvoie chaque matin la probabilité de panne de chaque machine.

C'est le projet de ce monde. La suite de l'aventure ? Surveiller ce modèle en production, et le réentraîner quand le monde change : tu verras comment dans le monde sur le MLOps.

## En résumé {#resume}
- Préparer à la main expose à la **fuite** (paramètres appris sur le test) et aux **écarts en production**.
- Contrat de scikit-learn : un **transformateur** a `fit` (apprendre) et `transform` (appliquer) ; un estimateur a `fit` et `predict`.
- Un **pipeline** enchaîne transformateurs et modèle en un seul objet : `fit` apprend sur l'entraînement, `predict` applique les mêmes étapes.
- Le `ColumnTransformer` prépare différemment les colonnes numériques et les catégories.
- La **recherche par grille** sur tout le pipeline, avec validation croisée, règle les hyperparamètres sans fuite.
- La **sérialisation** (`joblib`) sauvegarde le pipeline entier ; on versionne aussi le code, les données et les scores.

Fin du monde du machine learning ! Prochaine étape : le Boss, puis le projet du prédicteur de pannes.
