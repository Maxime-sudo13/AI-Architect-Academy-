## Pourquoi NumPy ? {#pourquoi}
Tu sais calculer une moyenne, un écart-type ou un produit scalaire avec des boucles Python. Ça marche très bien pour mille valeurs. Pour cent millions, c'est une autre histoire : une boucle Python traite chaque élément un par un, en vérifiant son type à chaque fois. C'est lent, très lent.

**NumPy** (*Numerical Python*) règle le problème. C'est la bibliothèque de calcul numérique de Python, et le socle de tout l'écosystème de la donnée et de l'IA : Pandas, scikit-learn et Matplotlib sont construits dessus, et les tenseurs de PyTorch fonctionnent sur le même modèle. Son secret :

- les nombres sont rangés de façon **compacte** en mémoire, tous du même type, les uns à côté des autres ;
- les calculs sont écrits en langage C, compilé, et s'appliquent au tableau **entier** d'un coup.

Résultat : des calculs souvent 10 à 100 fois plus rapides qu'une boucle Python, et un code plus court.

:::attention
NumPy s'installe avec `pip install numpy`. Le Python intégré à l'académie fonctionne hors ligne, sans bibliothèque externe : les exemples marqués « python · numpy » se lisent ici et s'essaient sur ton ordinateur. Les exercices te feront écrire en Python pur ce que NumPy fait en coulisses : c'est la meilleure façon de le comprendre.
:::

## Le tableau NumPy {#tableaux}
L'objet central de NumPy est le **tableau** (*array*), de type `ndarray` (*n-dimensional array*). On le crée à partir d'une liste, ou avec des fonctions toutes prêtes :

```python numpy
import numpy as np

a = np.array([72.5, 75.0, 81.2])         # un tableau à une dimension
M = np.array([[72.5, 2.1], [73.0, 2.3]])  # deux dimensions : une matrice
print(M.shape, M.ndim, M.dtype)            # (2, 2) 2 float64

np.zeros((1440, 3))      # une matrice de zéros de forme (1440, 3)
np.ones(5)               # cinq 1
np.arange(0, 10, 2)      # [0 2 4 6 8], comme range
np.linspace(0, 1, 5)     # [0. 0.25 0.5 0.75 1.] : 5 valeurs régulièrement espacées
```

Trois attributs à connaître : `shape`, la **forme** (lignes, colonnes...), `ndim`, le nombre de dimensions, et `dtype`, le type des éléments. Contrairement à une liste, un tableau NumPy est **homogène** : tous ses éléments ont le même type, ce qui permet de les ranger de façon compacte et de calculer vite.

## Calculer sans boucle : la vectorisation {#vectorisation}
Avec NumPy, une opération sur un tableau s'applique à **chaque élément**, sans écrire de boucle. On appelle ça la **vectorisation** (*vectorization*) :

```python numpy
import numpy as np

a = np.array([1, 2, 3])
b = np.array([10, 20, 30])
print(a + b)       # [11 22 33] : enfin une vraie addition de vecteurs !
print(a * 2)       # [2 4 6]
print(a + 10)      # [11 12 13]
print(np.sqrt(b))  # la racine de chaque élément
print(a > 1)       # [False  True  True] : un tableau de booléens
```

Tu te souviens que `+` collait deux listes Python ? Avec des tableaux NumPy, `+` additionne élément par élément, comme en mathématiques. Et les fonctions `np.sqrt`, `np.exp`, `np.log`... s'appliquent à tout le tableau d'un coup.

## Indexer, découper, filtrer {#indexation}
On accède aux éléments comme avec les listes, avec en plus une écriture pratique pour les matrices, `M[ligne, colonne]` :

```python numpy
import numpy as np

M = np.array([[72.5, 2.1, 6.0],
              [90.0, 6.5, 6.2],
              [71.0, 2.0, 5.9]])
print(M[1, 0])     # 90.0 : ligne 1, colonne 0
print(M[:, 0])     # [72.5 90.  71. ] : toute la colonne 0 (les températures)
print(M[0])        # la ligne 0 entière
print(M[1:, :2])   # les lignes à partir de 1, les colonnes 0 et 1
```

Le super-pouvoir, c'est le **masque booléen** : on écrit une condition, qui produit un tableau de `True` et de `False`, et on s'en sert pour filtrer.

```python numpy
t = M[:, 0]
print(t[t > 80])            # [90.] : seulement les températures au-dessus de 80
print(M[M[:, 0] > 80])      # les lignes entières des minutes chaudes
```

C'est l'équivalent d'une liste en compréhension avec un `if`, en une expression et à toute vitesse.

## Agréger selon un axe {#axes}
Les fonctions d'agrégation (`sum`, `mean`, `min`, `max`, `std`...) peuvent résumer tout le tableau, ou travailler **selon un axe** (*axis*) :

- `axis=0` agrège **en descendant** le long des lignes : on obtient un résultat **par colonne** ;
- `axis=1` agrège **en traversant** les colonnes : on obtient un résultat **par ligne**.

```python numpy
mesures = np.array([[72.5, 2.1], [73.5, 2.3], [74.0, 2.2]])   # forme (3, 2) : 3 minutes, 2 capteurs
print(mesures.mean())          # une seule moyenne de tout le tableau
print(mesures.mean(axis=0))    # environ [73.33 2.2] : la moyenne de chaque capteur
print(mesures.max(axis=1))     # [72.5 73.5 74. ] : le maximum de chaque minute
```

Moyen mnémotechnique : l'axe que tu donnes est celui qui **disparaît**. Sur une forme (3, 2), `axis=0` fait disparaître les 3 lignes et laisse 2 valeurs ; `axis=1` fait disparaître les 2 colonnes et laisse 3 valeurs.

## Le broadcasting {#broadcasting}
Que se passe-t-il quand on combine deux tableaux de formes différentes ? NumPy applique des règles de **broadcasting** (la *diffusion*) : il « étire » virtuellement le plus petit pour qu'il corresponde au plus grand, sans copier les données.

Le cas le plus utile : une matrice de forme (n, m) combinée avec un vecteur de longueur m. Le vecteur est appliqué à **chaque ligne**. Par exemple, pour centrer chaque capteur sur sa moyenne :

```python numpy
moyennes = mesures.mean(axis=0)     # forme (2,) : une moyenne par capteur
centrees = mesures - moyennes       # (3, 2) - (2,) : la bonne moyenne retirée à chaque colonne
z = (mesures - moyennes) / mesures.std(axis=0)   # la standardisation de toutes les colonnes d'un coup
```

En une ligne, on calcule le score z de chaque mesure, chacune avec la moyenne et l'écart-type de son propre capteur. Si les formes ne sont pas compatibles, NumPy refuse avec une erreur : `operands could not be broadcast together`.

## L'algèbre linéaire {#algebre}
Tout le chapitre sur les vecteurs et les matrices s'écrit en une ligne avec NumPy :

```python numpy
poids = np.array([0.02, 0.5])
scores = mesures @ poids      # matrice × vecteur : un score par minute
print(np.dot(poids, poids))   # produit scalaire
print(mesures.T.shape)        # la transposée : (2, 3)
print(np.linalg.norm(poids))  # la norme
```

L'opérateur `@` fait le produit matriciel. C'est exactement le calcul que font les couches des réseaux de neurones, et PyTorch utilise la même notation.

## Dans l'usine Atlas {#usine}
Les mesures d'une journée de la presse forment un tableau de forme (1 440, 3). Avec NumPy, l'analyse tient en quelques lignes :

```python numpy
z = (jour - jour.mean(axis=0)) / jour.std(axis=0)   # le score z de chaque mesure, par capteur
anomalies = np.abs(z) > 3                             # un masque booléen (1440, 3)
minutes_suspectes = np.where(anomalies.any(axis=1))[0]
print(f"{len(minutes_suspectes)} minutes suspectes sur 1440")
```

Ce qui demandait trois boucles imbriquées tourne en quelques millisecondes. Et la même écriture traitera un an de mesures sans broncher.

## En résumé {#resume}
- **NumPy** calcule vite sur des tableaux homogènes, grâce à du code compilé ; c'est le socle de l'IA en Python.
- Un tableau a une forme (`shape`), un nombre de dimensions (`ndim`) et un type (`dtype`).
- **Vectorisation** : `a + b`, `a * 2`, `np.sqrt(a)` s'appliquent à chaque élément, sans boucle.
- `M[i, j]`, `M[:, 0]` pour une colonne, et les **masques booléens** `a[a > 80]` pour filtrer.
- `axis=0` donne un résultat par colonne, `axis=1` par ligne : l'axe donné disparaît.
- Le **broadcasting** applique un vecteur à chaque ligne d'une matrice ; `@` fait le produit matriciel.

Prochain chapitre : Pandas, pour manipuler des tableaux de données avec des colonnes nommées.
