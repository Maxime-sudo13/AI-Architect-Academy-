## La pente : comment une chose varie {#pente}
Au chapitre précédent, on a calculé un score de risque avec des poids choisis à la main. Mais comment trouver les **bons** poids ? En les ajustant petit à petit, dans le sens qui diminue l'erreur. Encore faut-il savoir **dans quel sens** tourner chaque bouton. C'est exactement ce que dit une dérivée.

Commençons par une idée que tu connais : la **pente**. Si la température du four passe de 70 °C à 76 °C en 3 minutes, elle monte en moyenne de (76 − 70) ÷ 3 = **2 °C par minute**.

La pente, c'est « de combien change le résultat quand on change l'entrée d'une unité » :

- une pente **positive** : le résultat augmente quand l'entrée augmente ;
- une pente **négative** : le résultat diminue ;
- une pente **nulle** : le résultat ne bouge pas, c'est plat.

## La dérivée, une pente à un instant précis {#derivee}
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

## Quelques dérivées utiles {#regles}
Les mathématiciens ont établi des règles pour obtenir les dérivées exactes. Quelques-unes suffisent pour comprendre l'essentiel :

| Fonction | Dérivée | En clair |
|---|---|---|
| une constante, comme 7 | 0 | ce qui ne bouge pas a une pente nulle |
| a × x + b | a | une droite a la même pente partout |
| x² | 2x | la pente grandit avec x |
| (x − 3)² | 2(x − 3) | même chose, décalée de 3 |

Et la dérivée d'une somme est la somme des dérivées. Bonne nouvelle : tu n'auras jamais à dériver à la main un réseau de neurones. Les bibliothèques comme PyTorch calculent toutes les dérivées automatiquement. Ce qui compte, c'est de comprendre ce qu'elles signifient.

## Trouver le bas de la vallée {#minimum}
Imagine l'**erreur** d'un modèle comme un paysage de collines et de vallées : l'altitude est l'erreur, la position est la valeur du paramètre. On cherche le fond de la vallée : l'erreur la plus basse.

Au fond d'une vallée, le sol est plat : la **dérivée vaut 0**. Et ailleurs, le signe de la dérivée indique la direction à prendre :

- dérivée **positive** : le terrain monte vers la droite, donc on descend en allant vers la **gauche** (on diminue x) ;
- dérivée **négative** : le terrain descend vers la droite, donc on va vers la **droite** (on augmente x).

Dans les deux cas, la règle est la même : on se déplace **à l'opposé** du signe de la dérivée.

:::exemple
Tu es en randonnée dans un brouillard épais, et tu veux rejoindre le fond de la vallée. Tu ne vois rien, mais tu sens la pente sous tes pieds. Alors tu fais un pas dans le sens où ça descend. Puis tu recommences. Pas après pas, tu arrives en bas. C'est exactement l'algorithme de la section suivante.
:::

## La descente de gradient {#descente}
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

## Plusieurs paramètres : le gradient {#gradient}
Un vrai modèle a beaucoup de paramètres : des milliers, des millions, voire des milliards de poids. L'erreur dépend de tous à la fois. Pour chacun, on calcule une **dérivée partielle** : la pente de l'erreur quand on bouge **ce** paramètre-là, en gardant les autres fixes.

Toutes ces dérivées partielles, rangées dans un vecteur, forment le **gradient** (*gradient*). Il pointe dans la direction où l'erreur **monte** le plus vite. La descente de gradient fait donc un pas dans la direction **opposée**, pour tous les paramètres en même temps :

poids ← poids − pas × gradient

C'est le même randonneur dans le brouillard, mais dans un paysage à des millions de dimensions. Personne ne peut l'imaginer, mais la règle ne change pas.

## La règle de la chaîne, en une phrase {#chaine}
Dans un réseau de neurones, les calculs sont enchaînés : la sortie d'une couche entre dans la suivante. Comment savoir l'effet d'un poids de la première couche sur l'erreur finale ?

La **règle de la chaîne** (*chain rule*) répond : quand des fonctions sont enchaînées, **les pentes se multiplient**. Si le poids fait bouger la couche 1 deux fois plus vite, et que la couche 1 fait bouger l'erreur trois fois plus vite, alors le poids fait bouger l'erreur 2 × 3 = 6 fois plus vite.

C'est l'idée de la **rétropropagation** (*backpropagation*), qui calcule le gradient de tous les poids d'un réseau en remontant de la sortie vers l'entrée. Tu la retrouveras dans le monde sur le deep learning.

## Dans l'usine Atlas {#usine}
Un capteur de température lit toujours un peu trop haut : il a un **décalage** inconnu. Pour le trouver, on compare ses lectures à celles d'un thermomètre de référence, et on cherche le décalage d qui rend l'erreur moyenne au carré la plus petite possible.

On ne sait pas résoudre ça à vue d'œil ? Pas grave : on part de d = 0, on calcule la pente de l'erreur, on fait un pas dans le bon sens, et on recommence. Après quelques dizaines d'étapes, d s'est stabilisé : c'est le décalage du capteur.

Entraîner un modèle d'IA, c'est exactement ça, à plus grande échelle : définir une erreur, puis descendre le gradient jusqu'à ce qu'elle soit la plus petite possible.

## En résumé {#resume}
- La **pente** dit de combien un résultat change quand l'entrée change d'une unité.
- La **dérivée** est la pente à un point précis ; on l'approche par (f(x + h) − f(x)) / h.
- Dérivées utiles : une constante donne 0, a × x + b donne a, x² donne 2x.
- Au minimum, la dérivée vaut 0 ; pour descendre, on va à l'opposé de son signe.
- **Descente de gradient** : x ← x − pas × dérivée ; le **pas d'apprentissage** ne doit être ni trop petit ni trop grand.
- Le **gradient** rassemble les dérivées partielles de tous les paramètres ; la **règle de la chaîne** multiplie les pentes des fonctions enchaînées.

Prochain chapitre : les probabilités, pour raisonner quand on n'est pas sûr.
