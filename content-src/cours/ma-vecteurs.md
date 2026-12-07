## Pourquoi des maths en IA ? {#pourquoi}
Respire : pas besoin d'être un génie des mathématiques pour devenir architecte IA. Mais il faut comprendre **ce que font** les modèles, et ils ne font qu'une chose : des calculs sur des nombres. Tu le sais depuis le premier monde : pour un ordinateur, une image, un texte ou une mesure, ce ne sont que des nombres.

Ce monde te donne les outils pour manipuler ces nombres : les vecteurs et les matrices, les dérivées, les probabilités et les statistiques, puis les bibliothèques NumPy et Pandas qui font tout ça très vite. Chaque notion sera expliquée simplement, avec des exemples de l'usine, et du code Python pour vérifier par toi-même.

:::archi
Je te rassure : moi aussi, j'ai eu peur des maths. Puis j'ai compris que derrière chaque formule, il y a une idée simple. Les formules, ce sont juste des idées qui portent un costume trop serré.
:::

## Un vecteur, une liste de nombres qui décrit quelque chose {#vecteur}
Un **vecteur** (*vector*) est une liste ordonnée de nombres. Chaque nombre décrit un aspect de quelque chose. L'état de la presse à un instant donné peut ainsi s'écrire :

```python
presse = [72.5, 2.1, 6.0]   # température (°C), vibration (mm/s), pression (bar)
print(len(presse))          # 3 : c'est un vecteur de dimension 3
```

Le nombre d'éléments s'appelle la **dimension** du vecteur. Et l'ordre compte : le premier nombre est toujours la température, le deuxième la vibration... Chaque position est une **caractéristique** (*feature*).

Géométriquement, un vecteur de dimension 2, comme `[3, 4]`, est un point dans un plan, ou une flèche qui part de l'origine pour aller à ce point. En dimension 3, c'est un point dans l'espace. Au-delà, on ne peut plus le dessiner, mais les calculs restent exactement les mêmes. En IA, on manipule couramment des vecteurs de dimension 768 ou 4 096. Personne ne les imagine : tout le monde les calcule.

## Additionner et multiplier des vecteurs {#operations}
On additionne deux vecteurs **élément par élément** : le premier avec le premier, le deuxième avec le deuxième...

`[1, 2, 3] + [10, 20, 30] = [11, 22, 33]`

Et multiplier un vecteur par un nombre (on dit un **scalaire**) multiplie chacun de ses éléments : `2 × [1, 2, 3] = [2, 4, 6]`.

:::attention
En Python, le `+` entre deux listes ne fait **pas** une addition de vecteurs : il **colle** les listes ! `[1, 2, 3] + [10, 20, 30]` donne `[1, 2, 3, 10, 20, 30]`. Pour calculer sur des vecteurs avec des listes, il faut une boucle... ou NumPy, que tu verras bientôt.
:::

Pour parcourir deux listes **en même temps**, Python offre la fonction `zip`, qui forme des paires : le premier élément de chaque liste, puis le deuxième...

```python
a = [1, 2, 3]
b = [10, 20, 30]
print(list(zip(a, b)))                  # [(1, 10), (2, 20), (3, 30)]
somme = [x + y for x, y in zip(a, b)]
double = [2 * x for x in a]
print(somme, double)                    # [11, 22, 33] [2, 4, 6]
```

## Longueur et distance {#norme}
La **norme** (*norm*) d'un vecteur est sa longueur. Pour `[3, 4]`, c'est le théorème de Pythagore : la racine de 3² + 4², soit 5. En dimension quelconque, c'est la même idée : la racine carrée de la somme des carrés.

La **distance** entre deux vecteurs, c'est la norme de leur différence : à quel point deux états se ressemblent-ils ?

```python
import math

def distance(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))

hier = [72, 2]          # température, vibration
aujourdhui = [75, 6]
print(distance([0, 0], [3, 4]))   # 5.0
print(distance(hier, aujourdhui)) # 5.0 : l'état de la presse a nettement changé
```

L'écriture `sum(... for x, y in zip(a, b))` est une petite variante de la liste en compréhension : elle calcule chaque terme et les additionne directement, sans fabriquer de liste.

Mesurer des distances entre vecteurs, c'est mesurer des **ressemblances**. Deux pièces aux mesures proches ont des vecteurs proches. Tu retrouveras cette idée partout : pour regrouper des données, détecter des anomalies ou chercher des documents par le sens.

## Le produit scalaire {#produit-scalaire}
Voici l'opération la plus importante de toute l'IA. Le **produit scalaire** (*dot product*) de deux vecteurs de même dimension est la **somme des produits** de leurs éléments, deux à deux :

`[1, 2, 3] · [4, 5, 6] = 1×4 + 2×5 + 3×6 = 4 + 10 + 18 = 32`

Le résultat est un seul nombre. À quoi ça sert ? À calculer un **score pondéré**. Supposons que le risque de panne dépende de la température, de la vibration et de la pression, avec des **poids** qui disent l'importance de chacune :

```python
etat = [72.5, 2.1, 6.0]     # les mesures
poids = [0.02, 0.5, 0.1]    # l'importance de chaque mesure
score = sum(m * p for m, p in zip(etat, poids))
print(round(score, 2))      # 1.45 + 1.05 + 0.6 = 3.1
```

Retiens bien ce calcul : un score égal au produit scalaire des mesures et des poids, plus éventuellement une constante. C'est exactement ce que calcule un **neurone artificiel**, et c'est le cœur des modèles linéaires que tu verras en machine learning. Les modèles géants ne font rien d'autre, des milliards de fois.

## Une matrice, un tableau de nombres {#matrice}
Une **matrice** (*matrix*) est un tableau de nombres rangés en **lignes** et en **colonnes**. Sa **forme** (*shape*) se note (nombre de lignes, nombre de colonnes).

Un jeu de données est une matrice : **une ligne par exemple**, **une colonne par caractéristique**. Les mesures de la presse sur une journée, une par minute, avec trois capteurs, forment une matrice de forme (1 440, 3).

En Python, on la représente par une liste de lignes :

```python
M = [
    [72.5, 2.1, 6.0],   # minute 0
    [73.0, 2.3, 6.1],   # minute 1
]
print(len(M), len(M[0]))   # 2 3 : la forme est (2, 3)
print(M[1][0])             # 73.0 : ligne 1, colonne 0
```

Une image en niveaux de gris est aussi une matrice : un nombre par pixel. Une image en couleur ajoute une troisième dimension (rouge, vert, bleu) : on parle alors de **tenseur**, le nom général des tableaux à plusieurs dimensions. Tu le retrouveras avec PyTorch.

## Multiplier une matrice par un vecteur {#produit-matriciel}
Multiplier une matrice par un vecteur, c'est faire le **produit scalaire de chaque ligne** avec ce vecteur. On obtient un vecteur de résultats, un par ligne :

```python
M = [
    [72.5, 2.1, 6.0],
    [90.0, 6.5, 6.2],
]
poids = [0.02, 0.5, 0.1]
scores = [sum(m * p for m, p in zip(ligne, poids)) for ligne in M]
print([round(s, 2) for s in scores])   # [3.1, 5.67] : un score de risque par minute
```

D'un seul calcul, on a scoré toutes les minutes de la journée. Une condition : le nombre de **colonnes** de la matrice doit être égal à la **longueur** du vecteur. Une matrice (2, 3) se multiplie par un vecteur de longueur 3, et donne un vecteur de longueur 2.

On peut aussi multiplier deux matrices entre elles : chaque colonne de la seconde joue le rôle d'un vecteur de poids. Un réseau de neurones n'est presque qu'une succession de multiplications de matrices. Souviens-toi du premier chapitre : c'est précisément le travail rêvé des cartes graphiques.

## Transposer {#transposee}
La **transposée** d'une matrice échange ses lignes et ses colonnes : la ligne i devient la colonne i. Une matrice de forme (2, 3) devient une matrice de forme (3, 2).

```text
[[1, 2, 3],        transposée        [[1, 4],
 [4, 5, 6]]       ------------>       [2, 5],
                                       [3, 6]]
```

À quoi ça sert ? À remettre des données dans le bon sens pour un calcul. Par exemple, la transposée de la matrice des mesures range chaque **capteur** sur une ligne : pratique pour calculer la moyenne de chaque capteur.

## Dans l'usine Atlas {#usine}
Tout le système de l'usine parle en vecteurs et en matrices :

- l'état de chaque machine à chaque minute est un vecteur de mesures ;
- une journée de mesures est une matrice (1 440, 3) ;
- le score de risque de toute la journée se calcule d'un coup, en multipliant cette matrice par un vecteur de poids ;
- chaque image de la caméra est un tenseur de forme (224, 224, 3), soit 150 528 nombres.

Et les poids ? Dans ce chapitre, on les a choisis à la main. Tout l'art du machine learning est de les **apprendre** automatiquement à partir d'exemples. Pour ça, il faut savoir dans quel sens les ajuster : c'est le sujet du chapitre suivant.

## En résumé {#resume}
- Un **vecteur** est une liste ordonnée de nombres ; chaque position est une caractéristique.
- On additionne des vecteurs élément par élément (en Python, avec `zip`, pas avec `+` sur des listes).
- La **norme** est la longueur d'un vecteur ; la **distance** entre deux vecteurs mesure leur ressemblance.
- Le **produit scalaire** est la somme des produits terme à terme : un score pondéré, le calcul de base d'un neurone.
- Une **matrice** a une forme (lignes, colonnes) ; un jeu de données est une matrice (exemples, caractéristiques).
- Matrice × vecteur = un produit scalaire par ligne ; il faut autant de colonnes que d'éléments dans le vecteur.
- La **transposée** échange lignes et colonnes.

Prochain chapitre : les dérivées, pour savoir dans quel sens ajuster les poids.
