# Monde 4 · Mathematics & Data

*Étape 5*

1. [Vecteurs et matrices](#ma-vecteurs)
2. [Dérivées et gradient](#ma-derivees)
3. [Probabilités](#ma-probas)
4. [Statistiques descriptives](#ma-stats)
5. [NumPy](#ma-numpy)
6. [Pandas](#ma-pandas)
7. [Visualiser les données](#ma-visu)
8. [Préparer les données](#ma-preparation)

<a id="ma-vecteurs"></a>

## Chapitre 1 · Vecteurs et matrices

*Représenter des données et les transformer.* Environ 12 min de lecture.

### Pourquoi des maths en IA ?

Respire : pas besoin d'être un génie des mathématiques pour devenir architecte IA. Mais il faut comprendre **ce que font** les modèles, et ils ne font qu'une chose : des calculs sur des nombres. Tu le sais depuis le premier monde : pour un ordinateur, une image, un texte ou une mesure, ce ne sont que des nombres.

Ce monde te donne les outils pour manipuler ces nombres : les vecteurs et les matrices, les dérivées, les probabilités et les statistiques, puis les bibliothèques NumPy et Pandas qui font tout ça très vite. Chaque notion sera expliquée simplement, avec des exemples de l'usine, et du code Python pour vérifier par toi-même.

> **Le mot d'Archi**
>
> Je te rassure : moi aussi, j'ai eu peur des maths. Puis j'ai compris que derrière chaque formule, il y a une idée simple. Les formules, ce sont juste des idées qui portent un costume trop serré.

### Un vecteur, une liste de nombres qui décrit quelque chose

Un **vecteur** (*vector*) est une liste ordonnée de nombres. Chaque nombre décrit un aspect de quelque chose. L'état de la presse à un instant donné peut ainsi s'écrire :

```python
presse = [72.5, 2.1, 6.0]   # température (°C), vibration (mm/s), pression (bar)
print(len(presse))          # 3 : c'est un vecteur de dimension 3
```

Le nombre d'éléments s'appelle la **dimension** du vecteur. Et l'ordre compte : le premier nombre est toujours la température, le deuxième la vibration... Chaque position est une **caractéristique** (*feature*).

Géométriquement, un vecteur de dimension 2, comme `[3, 4]`, est un point dans un plan, ou une flèche qui part de l'origine pour aller à ce point. En dimension 3, c'est un point dans l'espace. Au-delà, on ne peut plus le dessiner, mais les calculs restent exactement les mêmes. En IA, on manipule couramment des vecteurs de dimension 768 ou 4 096. Personne ne les imagine : tout le monde les calcule.

### Additionner et multiplier des vecteurs

On additionne deux vecteurs **élément par élément** : le premier avec le premier, le deuxième avec le deuxième...

`[1, 2, 3] + [10, 20, 30] = [11, 22, 33]`

Et multiplier un vecteur par un nombre (on dit un **scalaire**) multiplie chacun de ses éléments : `2 × [1, 2, 3] = [2, 4, 6]`.

> **Attention**
>
> En Python, le `+` entre deux listes ne fait **pas** une addition de vecteurs : il **colle** les listes ! `[1, 2, 3] + [10, 20, 30]` donne `[1, 2, 3, 10, 20, 30]`. Pour calculer sur des vecteurs avec des listes, il faut une boucle... ou NumPy, que tu verras bientôt.

Pour parcourir deux listes **en même temps**, Python offre la fonction `zip`, qui forme des paires : le premier élément de chaque liste, puis le deuxième...

```python
a = [1, 2, 3]
b = [10, 20, 30]
print(list(zip(a, b)))                  # [(1, 10), (2, 20), (3, 30)]
somme = [x + y for x, y in zip(a, b)]
double = [2 * x for x in a]
print(somme, double)                    # [11, 22, 33] [2, 4, 6]
```

### Longueur et distance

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

### Le produit scalaire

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

### Une matrice, un tableau de nombres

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

### Multiplier une matrice par un vecteur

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

### Transposer

La **transposée** d'une matrice échange ses lignes et ses colonnes : la ligne i devient la colonne i. Une matrice de forme (2, 3) devient une matrice de forme (3, 2).

```text
[[1, 2, 3],        transposée        [[1, 4],
 [4, 5, 6]]       ------------>       [2, 5],
                                       [3, 6]]
```

À quoi ça sert ? À remettre des données dans le bon sens pour un calcul. Par exemple, la transposée de la matrice des mesures range chaque **capteur** sur une ligne : pratique pour calculer la moyenne de chaque capteur.

### Dans l'usine Atlas

Tout le système de l'usine parle en vecteurs et en matrices :

- l'état de chaque machine à chaque minute est un vecteur de mesures ;
- une journée de mesures est une matrice (1 440, 3) ;
- le score de risque de toute la journée se calcule d'un coup, en multipliant cette matrice par un vecteur de poids ;
- chaque image de la caméra est un tenseur de forme (224, 224, 3), soit 150 528 nombres.

Et les poids ? Dans ce chapitre, on les a choisis à la main. Tout l'art du machine learning est de les **apprendre** automatiquement à partir d'exemples. Pour ça, il faut savoir dans quel sens les ajuster : c'est le sujet du chapitre suivant.

### En résumé

- Un **vecteur** est une liste ordonnée de nombres ; chaque position est une caractéristique.
- On additionne des vecteurs élément par élément (en Python, avec `zip`, pas avec `+` sur des listes).
- La **norme** est la longueur d'un vecteur ; la **distance** entre deux vecteurs mesure leur ressemblance.
- Le **produit scalaire** est la somme des produits terme à terme : un score pondéré, le calcul de base d'un neurone.
- Une **matrice** a une forme (lignes, colonnes) ; un jeu de données est une matrice (exemples, caractéristiques).
- Matrice × vecteur = un produit scalaire par ligne ; il faut autant de colonnes que d'éléments dans le vecteur.
- La **transposée** échange lignes et colonnes.

Prochain chapitre : les dérivées, pour savoir dans quel sens ajuster les poids.

---

<a id="ma-derivees"></a>

## Chapitre 2 · Dérivées et gradient

*Savoir dans quel sens ajuster un paramètre.* Environ 10 min de lecture.

### La pente : comment une chose varie

Au chapitre précédent, on a calculé un score de risque avec des poids choisis à la main. Mais comment trouver les **bons** poids ? En les ajustant petit à petit, dans le sens qui diminue l'erreur. Encore faut-il savoir **dans quel sens** tourner chaque bouton. C'est exactement ce que dit une dérivée.

Commençons par une idée que tu connais : la **pente**. Si la température du four passe de 70 °C à 76 °C en 3 minutes, elle monte en moyenne de (76 − 70) ÷ 3 = **2 °C par minute**.

La pente, c'est « de combien change le résultat quand on change l'entrée d'une unité » :

- une pente **positive** : le résultat augmente quand l'entrée augmente ;
- une pente **négative** : le résultat diminue ;
- une pente **nulle** : le résultat ne bouge pas, c'est plat.

### La dérivée, une pente à un instant précis

La pente moyenne sur 3 minutes ne dit pas tout : le four a peut-être chauffé vite au début, puis lentement. La **dérivée** (*derivative*) est la pente **à un instant précis**, comme la vitesse affichée par le compteur d'une voiture est la vitesse **à cet instant**, et non la moyenne du trajet.

Pour une fonction f, on note sa dérivée f′ (« f prime »). On peut l'approcher très simplement : on bouge l'entrée d'un tout petit pas h, et on regarde de combien la sortie a bougé.

f′(x) ≈ (f(x + h) − f(x)) ÷ h, avec h très petit.

```python
def carre(x):
    return x ** 2

def pente_numerique(f, x, h=0.000001):
    return (f(x + h) - f(x)) / h

print(round(pente_numerique(carre, 3), 3))   # 6.0 : en x = 3, la courbe de x² monte de 6 par unité
print(round(pente_numerique(carre, 0), 3))   # 0.0 : en x = 0, c'est plat
```

Tu remarques qu'on a passé la **fonction** `carre` en paramètre d'une autre fonction, sans parenthèses ? En Python, une fonction est une valeur comme une autre : on peut la ranger dans une variable ou la transmettre. Ici, `pente_numerique` calcule la pente de n'importe quelle fonction qu'on lui donne.

### Quelques dérivées utiles

Les mathématiciens ont établi des règles pour obtenir les dérivées exactes. Quelques-unes suffisent pour comprendre l'essentiel :

| Fonction | Dérivée | En clair |
|---|---|---|
| une constante, comme 7 | 0 | ce qui ne bouge pas a une pente nulle |
| a × x + b | a | une droite a la même pente partout |
| x² | 2x | la pente grandit avec x |
| (x − 3)² | 2(x − 3) | même chose, décalée de 3 |

Et la dérivée d'une somme est la somme des dérivées. Bonne nouvelle : tu n'auras jamais à dériver à la main un réseau de neurones. Les bibliothèques comme PyTorch calculent toutes les dérivées automatiquement. Ce qui compte, c'est de comprendre ce qu'elles signifient.

### Trouver le bas de la vallée

Imagine l'**erreur** d'un modèle comme un paysage de collines et de vallées : l'altitude est l'erreur, la position est la valeur du paramètre. On cherche le fond de la vallée : l'erreur la plus basse.

Au fond d'une vallée, le sol est plat : la **dérivée vaut 0**. Et ailleurs, le signe de la dérivée indique la direction à prendre :

- dérivée **positive** : le terrain monte vers la droite, donc on descend en allant vers la **gauche** (on diminue x) ;
- dérivée **négative** : le terrain descend vers la droite, donc on va vers la **droite** (on augmente x).

Dans les deux cas, la règle est la même : on se déplace **à l'opposé** du signe de la dérivée.

> **Exemple**
>
> Tu es en randonnée dans un brouillard épais, et tu veux rejoindre le fond de la vallée. Tu ne vois rien, mais tu sens la pente sous tes pieds. Alors tu fais un pas dans le sens où ça descend. Puis tu recommences. Pas après pas, tu arrives en bas. C'est exactement l'algorithme de la section suivante.

### La descente de gradient

La **descente de gradient** (*gradient descent*) répète cette idée en boucle :

x ← x − pas × f′(x)

Le **pas d'apprentissage** (*learning rate*), souvent noté η (êta), règle la longueur de chaque pas. Essayons de trouver le minimum de f(x) = (x − 3)², dont la dérivée vaut 2(x − 3). On sait que la réponse est 3 ; voyons si l'algorithme la trouve tout seul :

```python
x = 0.0
pas = 0.1
for etape in range(50):
    derivee = 2 * (x - 3)
    x = x - pas * derivee
print(round(x, 4))   # 3.0 : le fond de la vallée
```

Le choix du pas est délicat :

- **trop petit**, on avance à pas de fourmi : il faut des milliers d'étapes ;
- **trop grand**, on saute par-dessus le fond de la vallée, on rebondit d'un versant à l'autre, et on peut même s'envoler toujours plus haut : l'algorithme **diverge**.

Essaie le code ci-dessus avec `pas = 1.1` : x s'éloigne de 3 à chaque étape. Régler le pas d'apprentissage est l'un des premiers réglages de tout entraînement de modèle.

### Plusieurs paramètres : le gradient

Un vrai modèle a beaucoup de paramètres : des milliers, des millions, voire des milliards de poids. L'erreur dépend de tous à la fois. Pour chacun, on calcule une **dérivée partielle** : la pente de l'erreur quand on bouge **ce** paramètre-là, en gardant les autres fixes.

Toutes ces dérivées partielles, rangées dans un vecteur, forment le **gradient** (*gradient*). Il pointe dans la direction où l'erreur **monte** le plus vite. La descente de gradient fait donc un pas dans la direction **opposée**, pour tous les paramètres en même temps :

poids ← poids − pas × gradient

C'est le même randonneur dans le brouillard, mais dans un paysage à des millions de dimensions. Personne ne peut l'imaginer, mais la règle ne change pas.

### La règle de la chaîne, en une phrase

Dans un réseau de neurones, les calculs sont enchaînés : la sortie d'une couche entre dans la suivante. Comment savoir l'effet d'un poids de la première couche sur l'erreur finale ?

La **règle de la chaîne** (*chain rule*) répond : quand des fonctions sont enchaînées, **les pentes se multiplient**. Si le poids fait bouger la couche 1 deux fois plus vite, et que la couche 1 fait bouger l'erreur trois fois plus vite, alors le poids fait bouger l'erreur 2 × 3 = 6 fois plus vite.

C'est l'idée de la **rétropropagation** (*backpropagation*), qui calcule le gradient de tous les poids d'un réseau en remontant de la sortie vers l'entrée. Tu la retrouveras dans le monde sur le deep learning.

### Dans l'usine Atlas

Un capteur de température lit toujours un peu trop haut : il a un **décalage** inconnu. Pour le trouver, on compare ses lectures à celles d'un thermomètre de référence, et on cherche le décalage d qui rend l'erreur moyenne au carré la plus petite possible.

On ne sait pas résoudre ça à vue d'œil ? Pas grave : on part de d = 0, on calcule la pente de l'erreur, on fait un pas dans le bon sens, et on recommence. Après quelques dizaines d'étapes, d s'est stabilisé : c'est le décalage du capteur.

Entraîner un modèle d'IA, c'est exactement ça, à plus grande échelle : définir une erreur, puis descendre le gradient jusqu'à ce qu'elle soit la plus petite possible.

### En résumé

- La **pente** dit de combien un résultat change quand l'entrée change d'une unité.
- La **dérivée** est la pente à un point précis ; on l'approche par (f(x + h) − f(x)) / h.
- Dérivées utiles : une constante donne 0, a × x + b donne a, x² donne 2x.
- Au minimum, la dérivée vaut 0 ; pour descendre, on va à l'opposé de son signe.
- **Descente de gradient** : x ← x − pas × dérivée ; le **pas d'apprentissage** ne doit être ni trop petit ni trop grand.
- Le **gradient** rassemble les dérivées partielles de tous les paramètres ; la **règle de la chaîne** multiplie les pentes des fonctions enchaînées.

Prochain chapitre : les probabilités, pour raisonner quand on n'est pas sûr.

---

<a id="ma-probas"></a>

## Chapitre 3 · Probabilités

*Événements, lois, probabilités conditionnelles.* Environ 10 min de lecture.

### Mesurer l'incertitude

Une IA n'est jamais sûre de rien. Le modèle de contrôle qualité ne dit pas « cette pièce est défectueuse » : il dit « j'estime à 97 % que cette pièce est défectueuse ». Pour concevoir un système qui prend des décisions à partir de ces chiffres, il faut parler la langue de l'incertitude : les **probabilités** (*probability*).

Une probabilité est un nombre entre **0** (impossible) et **1** (certain). On l'écrit aussi en pourcentage : 0,25 = 25 %. Intuitivement, c'est la **fréquence** à laquelle un événement se produirait si l'on répétait l'expérience un très grand nombre de fois. « Une pièce sur cent est défectueuse » se traduit par une probabilité de 0,01.

### Événements et calculs de base

Quand toutes les issues sont **également probables**, la probabilité d'un événement se calcule en comptant :

P(événement) = nombre de cas favorables ÷ nombre de cas possibles.

Avec un dé équilibré, P(obtenir 6) = 1/6, et P(obtenir un nombre pair) = 3/6 = 1/2, puisque 2, 4 et 6 sont pairs.

Trois règles font le reste du travail :

1. **le contraire** : P(non A) = 1 − P(A). Si 3 % des pièces sont défectueuses, 97 % sont bonnes ;
2. **le OU d'événements incompatibles** (qui ne peuvent pas arriver en même temps) : on additionne. P(obtenir 1 ou 2) = 1/6 + 1/6 = 1/3 ;
3. **le ET d'événements indépendants** (l'un n'influence pas l'autre) : on multiplie. Si deux machines indépendantes tombent chacune en panne avec une probabilité de 0,1, la probabilité qu'elles tombent **toutes les deux** en panne le même jour vaut 0,1 × 0,1 = 0,01.

> **Attention**
>
> La multiplication n'est valable que pour des événements **indépendants**. Si les deux machines partagent la même alimentation électrique, une coupure les arrête ensemble : les pannes ne sont plus indépendantes, et le risque réel est bien plus élevé que 0,01. Une hypothèse d'indépendance trop optimiste est un grand classique des mauvaises conceptions.

### Simuler le hasard en Python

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

### Les probabilités conditionnelles

Souvent, on dispose d'une information en plus. « Quelle est la probabilité qu'une pièce soit défectueuse, **sachant qu'**elle vient de la presse ? » C'est une **probabilité conditionnelle** (*conditional probability*), notée P(A | B), qui se lit « probabilité de A sachant B » :

P(A | B) = P(A et B) ÷ P(B)

Concrètement, on se restreint au monde où B est vrai, et on regarde la part de A dans ce monde-là. Exemple : sur 1 000 pièces, 200 viennent de la presse, et 10 de celles-ci sont défectueuses.

- P(défectueuse | presse) = 10 ÷ 200 = **5 %** ;
- alors que, sur l'ensemble de l'usine, il y a peut-être 30 défauts sur 1 000, soit 3 %.

La presse fait donc nettement plus de défauts que la moyenne : une information précieuse pour la maintenance.

### Bayes et le piège des fausses alarmes

Voici le raisonnement le plus contre-intuitif du monde, et l'un des plus utiles pour un architecte IA. Un défaut rare touche **1 %** des pièces. Le détecteur repère **95 %** des défauts, mais il sonne aussi, à tort, sur **5 %** des pièces saines. L'alarme sonne. La pièce est-elle défectueuse ?

Ton intuition dit « à 95 % ». Comptons sur 10 000 pièces :

| | Défectueuses (100) | Saines (9 900) |
|---|---|---|
| L'alarme sonne | 95 | 495 |
| L'alarme ne sonne pas | 5 | 9 405 |

L'alarme sonne 95 + 495 = 590 fois, et seulement 95 fois pour un vrai défaut. P(défaut | alarme) = 95 ÷ 590 ≈ **16 %** ! Plus de quatre alarmes sur cinq sont fausses, parce que les pièces saines sont tellement plus nombreuses que même un petit taux d'erreur sur elles produit une avalanche de fausses alertes.

C'est le **théorème de Bayes**, qui permet de « retourner » une probabilité conditionnelle :

P(défaut | alarme) = P(alarme | défaut) × P(défaut) ÷ P(alarme)

> **À retenir**
>
> Quand l'événement recherché est **rare**, même un bon détecteur produit surtout des fausses alarmes. Avant de mettre une alerte en production, compte toujours combien de vraies et de fausses alertes elle déclenchera. Un système qui crie au loup sans arrêt finit ignoré... le jour où le loup arrive.

### Les lois de probabilité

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

### L'espérance : la moyenne à long terme

L'**espérance** (*expected value*) est la valeur moyenne qu'on obtiendrait en répétant l'expérience un très grand nombre de fois. On la calcule en additionnant chaque valeur possible multipliée par sa probabilité :

E = valeur₁ × p₁ + valeur₂ × p₂ + ...

Pour un dé : (1 + 2 + 3 + 4 + 5 + 6) × 1/6 = 3,5. Aucune face ne vaut 3,5, mais c'est la moyenne à long terme.

L'espérance est l'outil des **décisions**. Une pièce douteuse coûte 2 € à inspecter. Si on ne l'inspecte pas et qu'elle est défectueuse (probabilité 0,1), elle coûtera 50 € de retour client. Coût espéré sans inspection : 0,1 × 50 = 5 €. Inspecter (2 €) est donc la meilleure décision en moyenne.

### Dans l'usine Atlas

Les probabilités guident tout le système d'alerte de l'usine :

- le modèle de vision renvoie une probabilité de défaut, et c'est un **seuil** qui décide de l'action ;
- avant de choisir ce seuil, l'architecte calcule avec Bayes la part de fausses alarmes qu'il produira ;
- il compare les **coûts espérés** : une fausse alarme coûte quelques minutes d'opérateur, un défaut manqué coûte un client mécontent ;
- et il vérifie l'hypothèse d'indépendance : deux capteurs branchés sur le même câble ne sont pas deux témoins indépendants.

### En résumé

- Une **probabilité** va de 0 à 1 ; avec des issues équiprobables : cas favorables ÷ cas possibles.
- Contraire : 1 − P(A) ; OU d'événements incompatibles : on additionne ; ET d'événements indépendants : on multiplie.
- La **simulation** estime une probabilité en répétant l'expérience (loi des grands nombres).
- **Probabilité conditionnelle** : P(A | B) = P(A et B) ÷ P(B).
- **Bayes** : quand l'événement est rare, la plupart des alarmes sont fausses ; il faut compter vraies et fausses alertes.
- Lois courantes : uniforme, binomiale, **loi normale** (courbe en cloche).
- L'**espérance** est la moyenne à long terme ; elle aide à choisir la décision la moins coûteuse.

Prochain chapitre : les statistiques, pour résumer et comprendre des milliers de mesures.

---

<a id="ma-stats"></a>

## Chapitre 4 · Statistiques descriptives

*Moyenne, médiane, écart-type, corrélation.* Environ 10 min de lecture.

### Résumer mille nombres en quelques-uns

Le capteur de la presse produit 1 440 mesures par jour. Personne ne peut lire 1 440 nombres et en tirer une conclusion. Les **statistiques descriptives** résument une série de données en quelques indicateurs bien choisis :

- où se situent les valeurs ? C'est la **tendance centrale** ;
- à quel point sont-elles étalées ? C'est la **dispersion** ;
- y a-t-il des valeurs bizarres ? Ce sont les **valeurs aberrantes** ;
- deux grandeurs varient-elles ensemble ? C'est la **corrélation**.

Python t'aide avec le module `statistics`, que tu as rencontré dans le chapitre sur les modules. Mais tu vas surtout comprendre ce que chaque indicateur raconte, et quand il ment.

### Moyenne et médiane

La **moyenne** (*mean*) est la somme des valeurs divisée par leur nombre. La **médiane** (*median*) est la valeur du milieu, une fois les valeurs triées : la moitié des valeurs est en dessous, l'autre moitié au-dessus. (Avec un nombre pair de valeurs, on prend la moyenne des deux du milieu.)

```python
import statistics

cycles = [10, 11, 10, 12, 57]   # temps de cycle en secondes ; 57 : un bourrage
print(statistics.mean(cycles))    # 20 : tirée vers le haut par le bourrage
print(statistics.median(cycles))  # 11 : le temps habituel
```

La moyenne est **sensible** aux valeurs extrêmes : un seul bourrage la fait doubler. La médiane, elle, est **robuste** : elle reste à 11, le temps de cycle normal. Pour décrire « le cas habituel » en présence de valeurs extrêmes (des salaires, des temps de réponse, des pannes), la médiane est souvent plus honnête.

> **Exemple**
>
> Dix personnes dans un café gagnent environ 2 000 € par mois. Un milliardaire entre. Le revenu **moyen** de la salle bondit à plusieurs dizaines de millions, alors que personne d'autre n'est devenu plus riche. Le revenu **médian**, lui, n'a presque pas bougé.

### La dispersion : variance et écart-type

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

### Quartiles et boîtes à moustaches

La médiane coupe les données en deux. Les **quartiles** les coupent en quatre : un quart des valeurs est sous le premier quartile Q1, trois quarts sous le troisième quartile Q3. L'**écart interquartile** Q3 − Q1 mesure l'étalement des 50 % de valeurs du milieu, sans se laisser perturber par les extrêmes.

Règle pratique pour repérer les valeurs aberrantes : une valeur est suspecte si elle tombe à plus de 1,5 fois l'écart interquartile en dessous de Q1 ou au-dessus de Q3. Un graphique, la **boîte à moustaches** (*box plot*), dessine tout ça d'un coup d'œil.

Plus généralement, le **percentile** 95 (ou p95) est la valeur sous laquelle tombent 95 % des données. Tu le retrouveras pour mesurer les temps de réponse d'un service : « 95 % des requêtes répondent en moins de 200 ms ».

### La loi normale et la règle des 68-95-99,7

Pour des données qui suivent une **loi normale**, la courbe en cloche du chapitre précédent, l'écart-type a un sens très concret :

- environ **68 %** des valeurs sont à moins d'**un** écart-type de la moyenne ;
- environ **95 %** à moins de **deux** écarts-types ;
- environ **99,7 %** à moins de **trois** écarts-types.

Si les pièces mesurent en moyenne 100 mm avec un écart-type de 2 mm, alors 95 % d'entre elles mesurent entre 96 et 104 mm.

Le **score z** (*z-score*) d'une valeur dit à combien d'écarts-types elle se trouve de la moyenne : z = (x − moyenne) ÷ écart-type. Une pièce de 106 mm a un score z de (106 − 100) ÷ 2 = 3. Au-delà de 3 en valeur absolue, une valeur est très inhabituelle (moins de 0,3 % des cas) : c'est un critère simple et efficace de **détection d'anomalie**.

### La corrélation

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

> **Attention**
>
> Une corrélation proche de 0 ne veut pas dire « aucun lien » : elle dit « aucun lien **linéaire** ». Une relation en forme de U (trop froid et trop chaud donnent tous deux des défauts) peut avoir une corrélation nulle. D'où l'importance de regarder un graphique, ce que tu feras bientôt.

### Corrélation n'est pas causalité

C'est la phrase que tout data scientist répète en dormant. Les ventes de glaces et les noyades sont fortement corrélées. Les glaces provoquent-elles des noyades ? Non : les deux augmentent **l'été**. Une troisième variable, la chaleur, cause les deux. On l'appelle une **variable cachée** (*confounding variable*).

À l'usine, l'équipe de nuit produit plus de défauts. Faut-il la former ? Peut-être pas : la nuit, l'atelier est plus froid, et c'est peut-être la température qui fait les défauts. Pour prouver une cause, il faut une **expérience contrôlée** : changer une seule chose à la fois et mesurer l'effet. Une corrélation est un **indice** qui mérite une enquête, pas une preuve.

### Dans l'usine Atlas : les cartes de contrôle

L'industrie utilise depuis les années 1920 un outil statistique simple et redoutable : la **carte de contrôle** (*control chart*). On trace les mesures au fil du temps, avec trois lignes horizontales : la moyenne habituelle, et deux **limites** à plus ou moins trois écarts-types.

Tant que les points restent entre les limites, le procédé est **sous contrôle** : les variations sont normales. Un point qui sort des limites, ou une série de points qui dérive lentement d'un côté, signale un problème à corriger avant même que les pièces ne deviennent mauvaises. Moyenne, écart-type et score z : tout ce chapitre, au service de la production.

### En résumé

- La **moyenne** est sensible aux extrêmes ; la **médiane** (la valeur du milieu) est robuste.
- La **variance** est la moyenne des carrés des écarts ; l'**écart-type** en est la racine, dans l'unité des données.
- **Quartiles** et écart interquartile résistent aux extrêmes ; le **percentile 95** est la valeur sous laquelle tombent 95 % des données.
- Loi normale : **68 %** des valeurs à un écart-type, **95 %** à deux, **99,7 %** à trois. Un **score z** au-delà de 3 signale une anomalie.
- La **corrélation** r (de −1 à 1) mesure un lien linéaire ; **corrélation n'est pas causalité**.

Prochain chapitre : NumPy, pour faire tous ces calculs à grande vitesse.

---

<a id="ma-numpy"></a>

## Chapitre 5 · NumPy

*Calculer vite sur des tableaux de nombres.* Environ 10 min de lecture.

### Pourquoi NumPy ?

Tu sais calculer une moyenne, un écart-type ou un produit scalaire avec des boucles Python. Ça marche très bien pour mille valeurs. Pour cent millions, c'est une autre histoire : une boucle Python traite chaque élément un par un, en vérifiant son type à chaque fois. C'est lent, très lent.

**NumPy** (*Numerical Python*) règle le problème. C'est la bibliothèque de calcul numérique de Python, et le socle de tout l'écosystème de la donnée et de l'IA : Pandas, scikit-learn et Matplotlib sont construits dessus, et les tenseurs de PyTorch fonctionnent sur le même modèle. Son secret :

- les nombres sont rangés de façon **compacte** en mémoire, tous du même type, les uns à côté des autres ;
- les calculs sont écrits en langage C, compilé, et s'appliquent au tableau **entier** d'un coup.

Résultat : des calculs souvent 10 à 100 fois plus rapides qu'une boucle Python, et un code plus court.

> **Attention**
>
> NumPy s'installe avec `pip install numpy`. Le Python intégré à l'académie fonctionne hors ligne, sans bibliothèque externe : les exemples marqués « python · numpy » se lisent ici et s'essaient sur ton ordinateur. Les exercices te feront écrire en Python pur ce que NumPy fait en coulisses : c'est la meilleure façon de le comprendre.

### Le tableau NumPy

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

### Calculer sans boucle : la vectorisation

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

### Indexer, découper, filtrer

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

### Agréger selon un axe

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

### Le broadcasting

Que se passe-t-il quand on combine deux tableaux de formes différentes ? NumPy applique des règles de **broadcasting** (la *diffusion*) : il « étire » virtuellement le plus petit pour qu'il corresponde au plus grand, sans copier les données.

Le cas le plus utile : une matrice de forme (n, m) combinée avec un vecteur de longueur m. Le vecteur est appliqué à **chaque ligne**. Par exemple, pour centrer chaque capteur sur sa moyenne :

```python numpy
moyennes = mesures.mean(axis=0)     # forme (2,) : une moyenne par capteur
centrees = mesures - moyennes       # (3, 2) - (2,) : la bonne moyenne retirée à chaque colonne
z = (mesures - moyennes) / mesures.std(axis=0)   # la standardisation de toutes les colonnes d'un coup
```

En une ligne, on calcule le score z de chaque mesure, chacune avec la moyenne et l'écart-type de son propre capteur. Si les formes ne sont pas compatibles, NumPy refuse avec une erreur : `operands could not be broadcast together`.

### L'algèbre linéaire

Tout le chapitre sur les vecteurs et les matrices s'écrit en une ligne avec NumPy :

```python numpy
poids = np.array([0.02, 0.5])
scores = mesures @ poids      # matrice × vecteur : un score par minute
print(np.dot(poids, poids))   # produit scalaire
print(mesures.T.shape)        # la transposée : (2, 3)
print(np.linalg.norm(poids))  # la norme
```

L'opérateur `@` fait le produit matriciel. C'est exactement le calcul que font les couches des réseaux de neurones, et PyTorch utilise la même notation.

### Dans l'usine Atlas

Les mesures d'une journée de la presse forment un tableau de forme (1 440, 3). Avec NumPy, l'analyse tient en quelques lignes :

```python numpy
z = (jour - jour.mean(axis=0)) / jour.std(axis=0)   # le score z de chaque mesure, par capteur
anomalies = np.abs(z) > 3                             # un masque booléen (1440, 3)
minutes_suspectes = np.where(anomalies.any(axis=1))[0]
print(f"{len(minutes_suspectes)} minutes suspectes sur 1440")
```

Ce qui demandait trois boucles imbriquées tourne en quelques millisecondes. Et la même écriture traitera un an de mesures sans broncher.

### En résumé

- **NumPy** calcule vite sur des tableaux homogènes, grâce à du code compilé ; c'est le socle de l'IA en Python.
- Un tableau a une forme (`shape`), un nombre de dimensions (`ndim`) et un type (`dtype`).
- **Vectorisation** : `a + b`, `a * 2`, `np.sqrt(a)` s'appliquent à chaque élément, sans boucle.
- `M[i, j]`, `M[:, 0]` pour une colonne, et les **masques booléens** `a[a > 80]` pour filtrer.
- `axis=0` donne un résultat par colonne, `axis=1` par ligne : l'axe donné disparaît.
- Le **broadcasting** applique un vecteur à chaque ligne d'une matrice ; `@` fait le produit matriciel.

Prochain chapitre : Pandas, pour manipuler des tableaux de données avec des colonnes nommées.

---

<a id="ma-pandas"></a>

## Chapitre 6 · Pandas

*Charger, filtrer, grouper et joindre des tableaux de données.* Environ 8 min de lecture.

### Le DataFrame, un tableur programmable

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

> **Attention**
>
> Comme NumPy, Pandas s'installe avec pip et ne tourne pas dans le Python intégré à l'académie : lis les exemples « python · pandas » ici, essaie-les sur ton ordinateur. Les exercices te font écrire en Python pur ce que Pandas fait en une ligne.

### Sélectionner des colonnes et des lignes

On sélectionne une **colonne** par son nom, comme une clé de dictionnaire. Avec une liste de noms, on obtient un DataFrame réduit à ces colonnes :

```python pandas
t = df["temperature"]                  # une Series
petit = df[["machine", "temperature"]] # un DataFrame de deux colonnes
print(t.mean(), t.max())
```

Pour les **lignes**, deux outils :

- `df.loc[...]` sélectionne par **étiquette** d'index (et accepte des conditions) : `df.loc[0:9, ["machine", "temperature"]]` ;
- `df.iloc[...]` sélectionne par **position**, comme une liste : `df.iloc[0]` est la première ligne, `df.iloc[-5:]` les cinq dernières.

### Filtrer avec des conditions

Comme avec NumPy, une condition sur une colonne produit un **masque** de booléens, qui sert à filtrer les lignes :

```python pandas
chaudes = df[df["temperature"] > 80]
four_chaud = df[(df["temperature"] > 80) & (df["machine"] == "four")]
presse_ou_four = df[df["machine"].isin(["presse", "four"])]
```

> **Attention**
>
> Pour combiner des conditions, Pandas utilise `&` (ET), `|` (OU) et `~` (NON), **et chaque condition doit être entre parenthèses**. Les mots-clés `and` et `or` de Python ne fonctionnent pas sur des colonnes entières : ils provoquent une erreur au message un peu mystérieux (« The truth value of a Series is ambiguous »). Tout le monde tombe dans ce piège au moins une fois.

### Créer des colonnes

Une nouvelle colonne se calcule à partir des autres, d'un seul coup, sans boucle :

```python pandas
df["alerte"] = df["temperature"] > 80
df["temperature_f"] = df["temperature"] * 9 / 5 + 32
df["heure"] = df["horodatage"].dt.hour       # l'heure, extraite d'une colonne de dates
df["machine"] = df["machine"].str.strip().str.lower()   # les méthodes de texte, appliquées à toute la colonne
```

Les accesseurs `.dt` (pour les dates) et `.str` (pour le texte) appliquent les méthodes habituelles à chaque valeur de la colonne. On évite autant que possible d'écrire des boucles sur les lignes d'un DataFrame : c'est lent, et presque toujours inutile.

### Grouper et agréger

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

### Joindre deux tables

Les mesures contiennent un identifiant de machine ; le nom de l'atelier est dans une autre table. Comme avec le `JOIN` de SQL, on les fusionne avec `pd.merge` :

```python pandas
machines = pd.read_csv("machines.csv")   # colonnes : id, nom, atelier
complet = pd.merge(df, machines, left_on="machine_id", right_on="id", how="left")
```

Le paramètre `how` choisit le type de jointure : `"inner"` ne garde que les lignes qui ont une correspondance des deux côtés, `"left"` garde toutes les lignes de la table de gauche, comme un `LEFT JOIN`. Et pour empiler deux tableaux qui ont les mêmes colonnes (les mesures de lundi et celles de mardi), on utilise `pd.concat`.

### Valeurs manquantes et types

Dans les vraies données, il manque toujours quelque chose. Pandas note les **valeurs manquantes** `NaN` (*Not a Number*). Avant toute analyse, on les compte :

```python pandas
print(df.isna().sum())          # le nombre de valeurs manquantes par colonne
sans_trous = df.dropna(subset=["temperature"])
print(df.dtypes)                # le type de chaque colonne
df["temperature"] = pd.to_numeric(df["temperature"], errors="coerce")   # le texte illisible devient NaN
```

Deux pièges classiques : une colonne de nombres lue comme du **texte** (`object`), à cause d'une seule cellule « N/A » dans le fichier, et des dates lues comme du texte, faute de `parse_dates`. `df.info()` les révèle tout de suite. Que faire des valeurs manquantes ? C'est tout le sujet du chapitre sur la préparation des données.

### Dans l'usine Atlas : le rapport quotidien en dix lignes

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

### En résumé

- Un **DataFrame** est un tableau de données à colonnes nommées ; chaque colonne est une **Series**. Réflexes : `head()`, `info()`, `describe()`.
- `df["col"]` sélectionne une colonne ; `loc` par étiquette, `iloc` par position.
- Filtrer : `df[df["t"] > 80]` ; combiner avec `&`, `|`, `~` et des **parenthèses**.
- Créer des colonnes par calcul vectorisé ; `.dt` pour les dates, `.str` pour le texte.
- **Regroupement** : `df.groupby("machine")["temperature"].mean()`, l'équivalent du `GROUP BY`.
- `pd.merge` joint deux tables comme un `JOIN` ; `df.isna().sum()` compte les valeurs manquantes.

Prochain chapitre : visualiser les données, pour voir ce que les chiffres cachent.

---

<a id="ma-visu"></a>

## Chapitre 7 · Visualiser les données

*Choisir et tracer le bon graphique.* Environ 8 min de lecture.

### Voir avant de calculer

En 1973, le statisticien Francis Anscombe a publié quatre petits jeux de données au tour de passe-passe célèbre : ils ont **exactement** la même moyenne, la même variance et la même corrélation. Sur le papier, ils sont identiques. Dessinés, ils n'ont rien à voir : le premier est un nuage de points ordinaire, le deuxième une courbe, le troisième une droite parfaite avec un intrus, le quatrième une colonne verticale avec un point isolé.

La leçon : les statistiques résument, mais elles **cachent** aussi. Un graphique révèle en une seconde une tendance, une valeur aberrante, deux groupes mélangés ou une relation en courbe que les chiffres ne montraient pas. Et c'est aussi le meilleur moyen de **communiquer** un résultat : un directeur d'usine retiendra un bon graphique, pas un tableau de cinquante chiffres.

> **À retenir**
>
> Avant de calculer quoi que ce soit sur un jeu de données, **regarde-le**. Puis, quand tu as trouvé quelque chose, **montre-le** avec le graphique le plus simple possible.

### Choisir le bon graphique

Le choix du graphique dépend de la **question** posée :

| La question | Le graphique |
|---|---|
| Comment ça évolue dans le temps ? | une **courbe** (*line chart*) |
| Quelle catégorie a le plus ou le moins ? | des **barres** (*bar chart*) |
| Comment les valeurs se répartissent-elles ? | un **histogramme** (*histogram*) ou une **boîte à moustaches** |
| Deux grandeurs sont-elles liées ? | un **nuage de points** (*scatter plot*) |
| Quelle part de chaque catégorie dans un total ? | des barres empilées (plutôt qu'un camembert) |

Le camembert a mauvaise réputation chez les spécialistes : l'œil humain compare très mal des angles, alors qu'il compare très bien des longueurs. Dès qu'il y a plus de trois parts, des barres sont plus lisibles.

Pour s'entraîner sans bibliothèque, on peut même tracer des barres en texte :

```python
rejets = {"presse": 12, "four": 30, "robot": 6}
maximum = max(rejets.values())
for machine, n in rejets.items():
    barre = "#" * round(n / maximum * 20)
    print(f"{machine:>7} | {barre} {n}")
```

Le `:>7` dans la f-string aligne le nom à droite sur 7 caractères : les barres partent toutes du même endroit, comme sur un vrai graphique.

### Tracer avec Matplotlib

La bibliothèque de graphiques de référence en Python s'appelle **Matplotlib** (Pandas et Seaborn s'appuient dessus). Quatre fonctions couvrent l'essentiel :

```python matplotlib
import matplotlib.pyplot as plt

plt.plot(heures, temperatures)              # une courbe
plt.bar(["presse", "four", "robot"], [12, 30, 6])   # des barres
plt.hist(longueurs, bins=30)                # un histogramme
plt.scatter(temperatures, defauts)          # un nuage de points

plt.title("Température du four, lundi")     # un titre qui dit ce qu'on regarde
plt.xlabel("Heure")
plt.ylabel("Température (°C)")              # toujours l'unité !
plt.savefig("four_lundi.png", dpi=150)
```

Avec Pandas, c'est encore plus court : `df.plot(x="horodatage", y="temperature")` ou `df["longueur"].hist(bins=30)`.

### Lire un histogramme

Un **histogramme** découpe l'intervalle des valeurs en **classes** de même largeur (les *bins*), et dessine une barre par classe, dont la hauteur est le nombre de valeurs qui y tombent. Il montre la **forme** de la distribution :

- une cloche **symétrique** : une loi normale, le cas confortable ;
- une forme **asymétrique**, avec une longue traîne d'un côté : typique des temps de réponse ou des durées de pannes. La moyenne y est tirée vers la traîne : préfère la médiane ;
- **deux bosses** séparées (une distribution **bimodale**) : presque toujours deux populations mélangées. Deux moules, deux réglages, deux équipes, deux fournisseurs de matière ;
- une barre isolée loin des autres : des valeurs aberrantes, ou un capteur qui renvoie une valeur par défaut.

Le nombre de classes compte : trop peu, et on ne voit plus la forme ; trop, et on voit surtout du bruit. Commence autour de 20 à 30 classes, et ajuste.

### Un graphique honnête

Un graphique peut mentir, même avec des chiffres exacts. Les pièges classiques :

- **l'axe tronqué** : des barres dont l'axe vertical commence à 95 au lieu de 0 transforment un écart de 2 % en différence spectaculaire. Pour des barres, l'axe commence à zéro ;
- **les échelles différentes** entre deux graphiques côte à côte, qui empêchent de les comparer ;
- **la 3D décorative**, qui déforme les proportions sans rien apporter ;
- **les unités absentes** : « 80 », c'est 80 quoi ?
- **les couleurs illisibles** : près d'un homme sur douze distingue mal le rouge du vert. Ne repose pas une information **uniquement** sur cette différence.

Et le meilleur conseil : un **titre qui dit le message**. Plutôt que « Taux de rejet par machine », écris « Le four produit 3 fois plus de rejets que les autres machines ».

### Le tableau de bord

Un **tableau de bord** (*dashboard*) rassemble sur un seul écran les informations nécessaires pour piloter une activité. Il réussit quand il répond aux questions de **son public**, et à elles seules :

- l'**opérateur** de ligne a besoin de l'instant présent : quelques **indicateurs clés** (*KPI*, *Key Performance Indicators*) comme la cadence, le taux de rejet du jour et les alertes en cours, mis à jour en continu ;
- le **directeur** a besoin de tendances : l'évolution sur des semaines, la comparaison des ateliers, les objectifs.

Les règles d'or : peu d'indicateurs, les plus importants en haut à gauche (là où l'œil commence sa lecture), les alertes impossibles à rater, et chaque chiffre accompagné de son unité et de sa date de mise à jour.

### Dans l'usine Atlas

Le tableau de bord qualité de l'usine combine plusieurs graphiques, chacun pour une question :

- une **carte de contrôle** (la courbe des mesures, avec la moyenne et les limites à trois écarts-types) pour chaque machine ;
- un **histogramme** des longueurs de pièces. Le jour où il a montré deux bosses, l'équipe a découvert que deux moules, réglés différemment, alimentaient la même ligne ;
- des **barres** du nombre de rejets par machine, triées de la pire à la meilleure ;
- un **nuage de points** température contre défauts, qui a révélé que les défauts explosent au-delà de 215 °C.

### En résumé

- Un graphique révèle ce que les statistiques cachent (le quartet d'Anscombe) : regarde avant de calculer.
- Évolution dans le temps : **courbe** ; comparaison de catégories : **barres** ; distribution : **histogramme** ; relation : **nuage de points**.
- Un histogramme à **deux bosses** signale deux populations mélangées.
- Un graphique honnête : barres partant de zéro, unités, échelles comparables, pas de 3D, un titre qui dit le message.
- Un **tableau de bord** sert un public précis avec quelques **indicateurs clés**.

Prochain chapitre : préparer les données, l'étape qui fait ou défait un modèle.

---

<a id="ma-preparation"></a>

## Chapitre 8 · Préparer les données

*Valeurs manquantes, aberrantes, encodage, normalisation.* Environ 10 min de lecture.

### Des données sales, un modèle bête

Les informaticiens ont une formule : « *garbage in, garbage out* ». Des déchets en entrée donnent des déchets en sortie. Un modèle d'IA n'invente rien : il apprend ce que contiennent ses données, **erreurs comprises**. Un capteur qui renvoie 0 quand il est débranché, et le modèle apprendra que la machine refroidit d'un coup avant chaque panne.

Les praticiens disent souvent qu'ils passent la majeure partie de leur temps à **préparer les données**, et une petite partie seulement à entraîner des modèles. Ce n'est pas du temps perdu : c'est là que se joue la qualité.

Une donnée de qualité est :

- **complète** : pas de trous inexpliqués ;
- **valide** : des valeurs possibles (pas de température de −999 °C) ;
- **cohérente** : la même chose s'écrit toujours de la même façon, dans la même unité ;
- **à jour** et **unique** : pas de doublons.

### Explorer d'abord

Avant de corriger quoi que ce soit, on **inspecte**, avec les outils des chapitres précédents :

1. le **type** de chaque colonne : des nombres lus comme du texte trahissent des cellules bizarres ;
2. le **nombre de valeurs manquantes** par colonne ;
3. les **distributions** : `describe()`, des histogrammes, des boîtes à moustaches ;
4. les **valeurs distinctes** des colonnes de catégories : combien de façons d'écrire « presse » ?
5. les **doublons** ;
6. et quelques **lignes au hasard**, lues à l'œil. Rien ne remplace ce regard.

Note tout ce que tu trouves. Chaque correction sera une décision, et une décision se justifie.

### Les valeurs manquantes

Une valeur manque rarement « par hasard ». Le capteur était débranché, l'opérateur n'a pas rempli le champ, la machine était à l'arrêt. **Comprendre pourquoi** guide la solution. Les options principales :

- **supprimer** les lignes incomplètes : simple, mais on perd de l'information, et on peut fausser les résultats si les trous ne sont pas dus au hasard ;
- **imputer**, c'est-à-dire remplacer par une valeur plausible : la **médiane** de la colonne (robuste), la valeur la plus fréquente pour une catégorie ;
- pour une **série chronologique**, reporter la dernière valeur connue, ou **interpoler** entre les valeurs voisines ;
- **ajouter une colonne indicatrice** « valeur imputée : oui/non », pour que le modèle sache qu'il y avait un trou. Le fait même qu'une valeur manque est parfois une information !

```python
import statistics

mesures = [72.5, None, 74.0, 73.5, None, 75.0]
presentes = [m for m in mesures if m is not None]
med = statistics.median(presentes)
imputees = [m if m is not None else med for m in mesures]
indicateur = [m is None for m in mesures]
print(imputees)     # les trous remplacés par la médiane, 73.75
print(indicateur)   # [False, True, False, False, True, False]
```

On teste l'absence de valeur avec `is None`, pas avec `== None` : c'est la convention en Python.

> **Attention**
>
> On n'impute **jamais** la valeur que le modèle doit prédire. Une pièce dont on ignore si elle était défectueuse ne peut pas servir d'exemple « défectueux » ou « sain » inventé : on la retire de l'entraînement.

### Les valeurs aberrantes

Une **valeur aberrante** (*outlier*) s'écarte fortement des autres. On la repère avec les outils du chapitre sur les statistiques : un score z au-delà de 3, ou la règle de l'écart interquartile.

Mais attention, une valeur aberrante n'est pas forcément une erreur. Deux cas très différents :

- une **erreur** de mesure : 999 °C sur une presse qui travaille à 70 °C, un poids négatif. On la corrige si on peut, sinon on la retire (ou on la traite comme une valeur manquante) ;
- un **événement réel** et rare : un vrai pic de température juste avant une panne. Le supprimer, ce serait effacer exactement ce que le modèle de prédiction de pannes doit apprendre !

Seule la connaissance du **métier** permet de trancher. Une troisième option consiste à **écrêter** (*clip*) : ramener les valeurs extrêmes à une limite raisonnable, pour qu'elles ne dominent pas les calculs.

### Doublons et incohérences

Les données réelles regorgent de petites incohérences, invisibles jusqu'au jour où elles faussent tout :

- la même machine écrite de trois façons : « Presse-01 », « presse-01 », « Presse-01 » avec un espace à la fin. Pour l'ordinateur, ce sont trois machines différentes ! On harmonise : `strip()` et `lower()` ;
- des **unités** mélangées : des températures en °C et d'autres en °F dans la même colonne ;
- des **formats de date** différents : « 07/12/2026 » (à la française) et « 12/07/2026 » (à l'américaine) désignent deux jours différents ;
- des **doublons** : la même mesure enregistrée deux fois, qui pèse alors double dans les calculs.

```python
noms = ["Presse-01", "presse-01", "Presse-01 ", "Four-02"]
propres = [n.strip().lower() for n in noms]
print(sorted(set(propres)))   # ['four-02', 'presse-01'] : deux machines, et non quatre
```

### Encoder les catégories

Les modèles ne comprennent que des nombres. Comment transformer la colonne « machine » (presse, four, robot) ? Deux méthodes, et un piège :

- l'**encodage ordinal** remplace chaque catégorie par un entier : presse = 0, four = 1, robot = 2. Il convient quand les catégories ont un **ordre** naturel (« faible » < « moyen » < « fort »). Pour des machines, c'est un piège : le modèle croirait que le robot est « deux fois plus » que le four, ou que le four est « entre » la presse et le robot ;
- l'**encodage one-hot** crée une colonne 0/1 par catégorie, sans inventer d'ordre. Chaque ligne a un seul 1, dans la colonne de sa catégorie.

```python
machines = ["four", "presse", "four", "robot"]
categories = sorted(set(machines))                 # ['four', 'presse', 'robot']
one_hot = [[1 if m == c else 0 for c in categories] for m in machines]
for m, ligne in zip(machines, one_hot):
    print(f"{m:>6} {ligne}")
```

### Mettre à l'échelle : normalisation et standardisation

La température du four tourne autour de 200, la vibration autour de 2. Pour un modèle qui calcule des distances ou qui apprend par descente de gradient, la température « pèse » cent fois plus, juste à cause de son unité ! On remet donc les colonnes à une **échelle comparable** :

- la **normalisation min-max** ramène chaque colonne entre 0 et 1 : (x − min) ÷ (max − min) ;
- la **standardisation** donne à chaque colonne une moyenne de 0 et un écart-type de 1 : (x − moyenne) ÷ écart-type. C'est le score z du chapitre sur les statistiques.

```python
def min_max(valeurs):
    lo, hi = min(valeurs), max(valeurs)
    return [round((x - lo) / (hi - lo), 3) for x in valeurs]

print(min_max([200, 210, 220]))   # [0.0, 0.5, 1.0]
print(min_max([1.5, 2.0, 3.5]))   # [0.0, 0.25, 1.0]
```

> **À retenir**
>
> Les paramètres de la mise à l'échelle (minimum, maximum, moyenne, écart-type) se calculent sur les données d'**entraînement** seulement, puis s'appliquent tels quels aux nouvelles données. Les calculer sur toutes les données, y compris celles qui servent à évaluer le modèle, c'est laisser fuiter de l'information : tu verras pourquoi c'est grave dans le monde sur le machine learning.

### Dans l'usine Atlas : préparer les données du prédicteur de pannes

Le prochain monde construira un prédicteur de pannes. Sa préparation des données est un script versionné, qui enchaîne :

1. lire les mesures brutes, sans jamais les modifier sur place (la règle du rangement de projet) ;
2. harmoniser les noms de machines et convertir les températures en °C ;
3. retirer les doublons ;
4. traiter les trous : interpolation pour les coupures courtes, indicateur pour les longues ;
5. marquer les valeurs impossibles comme manquantes, mais **garder** les vrais pics ;
6. encoder les machines en one-hot, et standardiser les mesures avec les paramètres de l'entraînement ;
7. écrire les données propres dans leur propre dossier, avec un rapport de ce qui a été corrigé.

Chaque étape est une fonction testée. Ainsi, quand de nouvelles données arrivent, elles subissent **exactement** le même traitement.

### En résumé

- Des données sales font des modèles faux : on vise des données complètes, valides, cohérentes et sans doublons.
- On **explore** d'abord : types, valeurs manquantes, distributions, valeurs distinctes, quelques lignes à l'œil.
- **Valeurs manquantes** : supprimer, imputer (médiane), interpoler, ajouter un indicateur ; jamais imputer la cible.
- Une **valeur aberrante** peut être une erreur ou un vrai événement : le métier tranche.
- Harmoniser le texte, les unités et les dates ; retirer les doublons.
- **Encodage one-hot** pour les catégories sans ordre ; ordinal seulement s'il existe un ordre.
- **Normalisation** min-max ou **standardisation**, avec des paramètres calculés sur l'entraînement seulement.

Fin du monde des mathématiques et des données ! Prochaine étape : le Boss, puis le projet du tableau de bord qualité.

---
