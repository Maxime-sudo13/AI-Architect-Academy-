## Le DataFrame, un tableur programmable {#dataframe}
NumPy calcule vite sur des nombres. Mais les vraies données de l'usine ressemblent plutôt à un tableur : des colonnes avec des **noms** (« machine », « température », « horodatage »), et des **types différents** d'une colonne à l'autre (du texte, des nombres, des dates). Pour ça, il y a **Pandas**.

L'objet central de Pandas est le **DataFrame** : un **tableau de données** à deux dimensions, avec des colonnes nommées et des lignes repérées par un **index**. Chaque colonne, prise seule, est une **Series**. Sous le capot, chaque colonne est un tableau NumPy : on garde la vitesse, et on gagne le confort.

```python pandas
import pandas as pd

df = pd.read_csv("mesures.csv", parse_dates=["horodatage"])
print(df.head())       # les 5 premières lignes
df.info()              # les colonnes, leurs types, les valeurs manquantes
print(df.describe())   # moyenne, écart-type, quartiles de chaque colonne numérique
print(df.shape)        # (nombre de lignes, nombre de colonnes)
```

Ces trois commandes, `head`, `info` et `describe`, sont le réflexe de tout analyste devant un nouveau jeu de données : on regarde avant de calculer.

:::attention
Comme NumPy, Pandas s'installe avec pip et ne tourne pas dans le Python intégré à l'académie : lis les exemples « python · pandas » ici, essaie-les sur ton ordinateur. Les exercices te font écrire en Python pur ce que Pandas fait en une ligne.
:::

## Sélectionner des colonnes et des lignes {#selection}
On sélectionne une **colonne** par son nom, comme une clé de dictionnaire. Avec une liste de noms, on obtient un DataFrame réduit à ces colonnes :

```python pandas
t = df["temperature"]                  # une Series
petit = df[["machine", "temperature"]] # un DataFrame de deux colonnes
print(t.mean(), t.max())
```

Pour les **lignes**, deux outils :

- `df.loc[...]` sélectionne par **étiquette** d'index (et accepte des conditions) : `df.loc[0:9, ["machine", "temperature"]]` ;
- `df.iloc[...]` sélectionne par **position**, comme une liste : `df.iloc[0]` est la première ligne, `df.iloc[-5:]` les cinq dernières.

## Filtrer avec des conditions {#filtrer}
Comme avec NumPy, une condition sur une colonne produit un **masque** de booléens, qui sert à filtrer les lignes :

```python pandas
chaudes = df[df["temperature"] > 80]
four_chaud = df[(df["temperature"] > 80) & (df["machine"] == "four")]
presse_ou_four = df[df["machine"].isin(["presse", "four"])]
```

:::attention
Pour combiner des conditions, Pandas utilise `&` (ET), `|` (OU) et `~` (NON), **et chaque condition doit être entre parenthèses**. Les mots-clés `and` et `or` de Python ne fonctionnent pas sur des colonnes entières : ils provoquent une erreur au message un peu mystérieux (« The truth value of a Series is ambiguous »). Tout le monde tombe dans ce piège au moins une fois.
:::

## Créer des colonnes {#nouvelles-colonnes}
Une nouvelle colonne se calcule à partir des autres, d'un seul coup, sans boucle :

```python pandas
df["alerte"] = df["temperature"] > 80
df["temperature_f"] = df["temperature"] * 9 / 5 + 32
df["heure"] = df["horodatage"].dt.hour       # l'heure, extraite d'une colonne de dates
df["machine"] = df["machine"].str.strip().str.lower()   # les méthodes de texte, appliquées à toute la colonne
```

Les accesseurs `.dt` (pour les dates) et `.str` (pour le texte) appliquent les méthodes habituelles à chaque valeur de la colonne. On évite autant que possible d'écrire des boucles sur les lignes d'un DataFrame : c'est lent, et presque toujours inutile.

## Grouper et agréger {#grouper}
Voici l'opération reine de l'analyse de données : le **regroupement** (*groupby*). Il découpe le tableau en groupes selon une colonne, applique un calcul à chaque groupe, et rassemble les résultats. C'est exactement le `GROUP BY` du chapitre sur SQL.

```python pandas
par_machine = df.groupby("machine")["temperature"].mean()
print(par_machine)
# machine
# four      212.3
# presse     72.8

resume = df.groupby("machine").agg(
    temperature_moyenne=("temperature", "mean"),
    temperature_max=("temperature", "max"),
    nb_alertes=("alerte", "sum"),            # True compte pour 1
)
par_heure = df.groupby(["machine", "heure"])["temperature"].mean()   # plusieurs clés de regroupement
```

En une ligne, on obtient la température moyenne de chaque machine, ou un tableau de bord complet par machine et par heure.

## Joindre deux tables {#joindre}
Les mesures contiennent un identifiant de machine ; le nom de l'atelier est dans une autre table. Comme avec le `JOIN` de SQL, on les fusionne avec `pd.merge` :

```python pandas
machines = pd.read_csv("machines.csv")   # colonnes : id, nom, atelier
complet = pd.merge(df, machines, left_on="machine_id", right_on="id", how="left")
```

Le paramètre `how` choisit le type de jointure : `"inner"` ne garde que les lignes qui ont une correspondance des deux côtés, `"left"` garde toutes les lignes de la table de gauche, comme un `LEFT JOIN`. Et pour empiler deux tableaux qui ont les mêmes colonnes (les mesures de lundi et celles de mardi), on utilise `pd.concat`.

## Valeurs manquantes et types {#manquantes}
Dans les vraies données, il manque toujours quelque chose. Pandas note les **valeurs manquantes** `NaN` (*Not a Number*). Avant toute analyse, on les compte :

```python pandas
print(df.isna().sum())          # le nombre de valeurs manquantes par colonne
sans_trous = df.dropna(subset=["temperature"])
print(df.dtypes)                # le type de chaque colonne
df["temperature"] = pd.to_numeric(df["temperature"], errors="coerce")   # le texte illisible devient NaN
```

Deux pièges classiques : une colonne de nombres lue comme du **texte** (`object`), à cause d'une seule cellule « N/A » dans le fichier, et des dates lues comme du texte, faute de `parse_dates`. `df.info()` les révèle tout de suite. Que faire des valeurs manquantes ? C'est tout le sujet du chapitre sur la préparation des données.

## Dans l'usine Atlas : le rapport quotidien en dix lignes {#usine}
Chaque matin, le rapport de qualité de la veille est produit par un petit script Pandas :

```python pandas
import pandas as pd

mesures = pd.read_csv("mesures_hier.csv", parse_dates=["horodatage"])
machines = pd.read_csv("machines.csv")
mesures["alerte"] = mesures["temperature"] > 80
mesures["heure"] = mesures["horodatage"].dt.hour
rapport = (
    pd.merge(mesures, machines, left_on="machine_id", right_on="id")
    .groupby(["atelier", "nom"])
    .agg(moyenne=("temperature", "mean"), alertes=("alerte", "sum"))
    .sort_values("alertes", ascending=False)
)
rapport.to_csv("rapport_qualite.csv")
```

Lire, enrichir, joindre, regrouper, trier, exporter : le même enchaînement qu'en SQL, mais dans un script Python versionné et testé.

## En résumé {#resume}
- Un **DataFrame** est un tableau de données à colonnes nommées ; chaque colonne est une **Series**. Réflexes : `head()`, `info()`, `describe()`.
- `df["col"]` sélectionne une colonne ; `loc` par étiquette, `iloc` par position.
- Filtrer : `df[df["t"] > 80]` ; combiner avec `&`, `|`, `~` et des **parenthèses**.
- Créer des colonnes par calcul vectorisé ; `.dt` pour les dates, `.str` pour le texte.
- **Regroupement** : `df.groupby("machine")["temperature"].mean()`, l'équivalent du `GROUP BY`.
- `pd.merge` joint deux tables comme un `JOIN` ; `df.isna().sum()` compte les valeurs manquantes.

Prochain chapitre : visualiser les données, pour voir ce que les chiffres cachent.
