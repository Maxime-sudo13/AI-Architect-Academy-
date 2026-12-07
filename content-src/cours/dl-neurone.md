## Un neurone artificiel, inspiré (de loin) du cerveau {#inspiration}
Bienvenue dans le deep learning, l'apprentissage profond : la technologie qui fait voir les caméras, parler les assistants et écrire les grands modèles de langage. Tout commence par une brique minuscule : le **neurone artificiel** (*artificial neuron*).

Il s'inspire du neurone biologique. Un neurone de ton cerveau reçoit des signaux de ses voisins par ses dendrites ; si la somme de ces signaux est assez forte, il « s'active » et envoie à son tour un signal. Le neurone artificiel reprend cette idée, de très loin : il reçoit des nombres, les combine, et produit un nombre.

:::archi
Dire qu'un réseau de neurones fonctionne comme un cerveau, c'est un peu comme dire qu'un avion fonctionne comme un oiseau. L'idée de départ vient bien de là, mais aucun avion ne bat des ailes, et aucun de mes neurones n'a jamais rêvé. Enfin, je crois.
:::

Bonne nouvelle : tu connais déjà tout ce qu'il faut pour le comprendre. Un produit scalaire, une sigmoïde, une descente de gradient : les mondes précédents t'ont tout donné.

## Ce que calcule un neurone {#calcul}
Un neurone fait deux choses, toujours les mêmes :

1. il calcule la **somme pondérée** de ses entrées, plus un **biais** : z = w₁ × x₁ + w₂ × x₂ + ... + b. Tu reconnais le produit scalaire : z = w · x + b ;
2. il fait passer z dans une **fonction d'activation** (*activation function*), qui donne sa sortie : a = activation(z).

```python
import math

def neurone(x, w, b):
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    return 1 / (1 + math.exp(-z))      # activation sigmoïde

# entrées : température et vibration, standardisées
print(round(neurone([1.2, 2.0], [0.8, 1.5], -2.0), 3))   # 0.877 : probablement défectueuse
print(round(neurone([-0.5, -1.0], [0.8, 1.5], -2.0), 3)) # 0.02 : probablement conforme
```

Avec une sigmoïde comme activation, ce neurone est... exactement la **régression logistique** du monde sur le machine learning ! Un neurone seul, ce n'est donc rien de nouveau. La puissance viendra du nombre : des milliers, des millions de neurones assemblés.

## Le rôle des poids et du biais {#poids-biais}
Les **poids** (*weights*) disent l'importance et le sens de chaque entrée. Un grand poids positif sur la vibration : plus la vibration est forte, plus la sortie monte. Un poids proche de zéro : cette entrée compte peu. Un poids négatif : elle pousse dans l'autre sens.

Le **biais** (*bias*) est un décalage ajouté à la somme. Il règle le **seuil** à partir duquel le neurone s'active, indépendamment des entrées.

Géométriquement, avec deux entrées, le neurone trace une **frontière de décision** : la droite où z = 0 (là où la sigmoïde vaut 0,5). D'un côté, il prédit « défectueuse », de l'autre « conforme ».

- Modifier les **poids** fait **tourner** cette droite : on change son orientation.
- Modifier le **biais** la fait **glisser**, parallèlement à elle-même, sans la faire tourner.

:::essaie
Dans le labo des neurones, la station « Le neurone à la main » te fait régler deux poids et un biais pour séparer les pièces conformes des défectueuses. Observe bien ce que fait chaque curseur.
:::

## Les fonctions d'activation {#activation}
La fonction d'activation transforme la somme z. Trois fonctions dominent :

| Fonction | Formule | Sortie | Usage |
|---|---|---|---|
| sigmoïde | 1 ÷ (1 + e⁻ᶻ) | entre 0 et 1 | une probabilité en sortie |
| tanh | tangente hyperbolique | entre −1 et 1 | couches cachées, réseaux récurrents |
| **ReLU** | max(0, z) | 0 ou z | le choix par défaut des couches cachées |

```python
import math

def relu(z):
    return max(0, z)

for z in [-2, 0, 3]:
    print(z, relu(z), round(math.tanh(z), 3))
# -2 0 -0.964 / 0 0 0.0 / 3 3 0.995
```

La **ReLU** (*Rectified Linear Unit*) est d'une simplicité désarmante : elle laisse passer les valeurs positives et met les négatives à zéro. Elle est rapide à calculer et facilite l'entraînement des réseaux profonds.

Mais pourquoi une activation ? Parce que sans elle, un réseau ne serait qu'un empilement de produits scalaires... et une transformation linéaire suivie d'une transformation linéaire reste **une seule** transformation linéaire. Dix couches sans activation valent une seule couche. C'est la **non-linéarité** de l'activation qui permet aux réseaux de dessiner des frontières courbes.

## La limite d'un neurone seul {#limite}
Souviens-toi du **OU exclusif** du chapitre sur la logique : vrai quand exactement une des deux entrées est vraie. Place les quatre cas sur un graphique : (0, 0) et (1, 1) donnent 0, (0, 1) et (1, 0) donnent 1. Ils sont disposés en croix, aux coins d'un carré.

Essaie de tracer **une seule droite** qui sépare les 1 des 0 : c'est impossible. Or la frontière d'un neurone seul est toujours une droite. Un neurone seul ne peut donc pas apprendre le OU exclusif, quels que soient ses poids.

En 1969, deux chercheurs, Marvin Minsky et Seymour Papert, ont démontré cette limite. L'enthousiasme pour les réseaux de neurones est retombé pendant des années : on appelle cette période un « hiver de l'IA ». La solution était pourtant simple : ne pas rester seul.

## Empiler des neurones : le perceptron multicouche {#couches}
On organise les neurones en **couches** (*layers*) :

- la **couche d'entrée** reçoit les caractéristiques ;
- une ou plusieurs **couches cachées** (*hidden layers*) transforment ces informations. On les dit « cachées » parce qu'on ne voit pas directement leurs valeurs ;
- la **couche de sortie** donne la prédiction.

Chaque neurone d'une couche reçoit toutes les sorties de la couche précédente : on parle de couche **dense**. Ce réseau s'appelle un **perceptron multicouche** (*multilayer perceptron*, MLP). Et dès qu'il y a plusieurs couches cachées, on parle d'apprentissage **profond**.

Pourquoi ça marche ? Chaque neurone caché trace sa propre droite, et la couche suivante **combine** ces droites : la frontière finale peut se courber, s'entourer, se replier. Regarde comment deux neurones ReLU fabriquent une forme en « toit », impossible avec un seul neurone :

```python
def relu(z):
    return max(0, z)

def toit(x):
    h1 = relu(x - 2)          # s'allume après 2
    h2 = relu(x - 4)          # s'allume après 4
    return h1 - 2 * h2        # monte de 2 à 4, puis redescend

print([toit(x) for x in [0, 2, 3, 4, 5, 6, 7]])   # [0, 0, 1, 2, 1, 0, -1]
```

Avec assez de neurones cachés, un réseau peut approcher n'importe quelle forme de frontière. C'est sa force... et la raison pour laquelle il peut aussi surapprendre.

## Compter les paramètres {#forme}
Une couche dense de n entrées et m neurones a :

- **n × m poids** : chaque neurone a un poids par entrée ;
- **m biais** : un par neurone.

On l'écrit sous forme de matrice, comme dans le monde sur les mathématiques : la sortie de la couche est activation(W · x + b), où W est une matrice de forme (m, n). Toute une couche se calcule donc en **une** multiplication matrice-vecteur : exactement le travail rêvé des cartes graphiques.

Exemple classique : un réseau qui reconnaît des chiffres manuscrits de 28 × 28 pixels (784 entrées), avec une couche cachée de 128 neurones et 10 sorties :

- première couche : 784 × 128 + 128 = 100 480 paramètres ;
- seconde couche : 128 × 10 + 10 = 1 290 paramètres ;
- total : **101 770** paramètres, tous appris automatiquement.

Les grands modèles de langage en ont des milliards. Même principe, juste beaucoup plus de neurones.

## Dans l'usine Atlas {#usine}
Pour séparer les pièces conformes des défectueuses à partir de la température et de la vibration, un neurone seul suffit tant que la frontière est une droite. Mais certaines pièces sont défectueuses quand le métal est trop froid **ou** trop chaud : les défauts entourent la zone normale, et aucune droite ne les isole.

L'équipe ajoute alors une couche cachée de quelques neurones ReLU : la frontière se courbe autour de la zone normale, et le réseau classe correctement les deux sortes de défauts. C'est le premier pas vers l'œil de l'usine, le projet de ce monde : un réseau qui regarde les pièces avec une caméra.

:::essaie
La station « Au-delà de la ligne droite » du labo des neurones te fait ajouter une couche cachée et choisir l'activation, pour classer des pièces qu'une droite ne peut pas séparer.
:::

## En résumé {#resume}
- Un **neurone artificiel** calcule z = w · x + b, puis une **fonction d'activation** : a = activation(z).
- Les **poids** font tourner la frontière de décision ; le **biais** la fait glisser.
- Activations : sigmoïde (0 à 1), tanh (−1 à 1), **ReLU** = max(0, z), la plus utilisée. Sans activation non linéaire, empiler des couches ne sert à rien.
- Un neurone seul trace une droite : il ne peut pas apprendre le OU exclusif.
- Le **perceptron multicouche** empile des **couches cachées** de neurones denses, et peut tracer des frontières courbes.
- Une couche dense de n entrées et m neurones a n × m poids et m biais.

Prochain chapitre : entraîner un réseau, pour que tous ces poids s'ajustent tout seuls.
