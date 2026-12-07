# Monde 6 · Deep Learning & LLM

*Étapes 7 et 8*

1. [Neurone et perceptron multicouche](#dl-neurone)
2. [Entraîner un réseau](#dl-entrainement)
3. [PyTorch](#dl-pytorch)
4. [Réseaux convolutifs](#dl-cnn)
5. [Séquences et RNN](#dl-sequences)
6. [Attention et Transformer](#dl-attention)
7. [Tokens et embeddings](#dl-tokens)
8. [Comment naît un LLM](#dl-llm)
9. [Inférence et quantification](#dl-inference)
10. [Affinage et LoRA](#dl-finetuning)

<a id="dl-neurone"></a>

## Chapitre 1 · Neurone et perceptron multicouche

*Poids, biais, activation, couches.* Environ 11 min de lecture.

### Un neurone artificiel, inspiré (de loin) du cerveau

Bienvenue dans le deep learning, l'apprentissage profond : la technologie qui fait voir les caméras, parler les assistants et écrire les grands modèles de langage. Tout commence par une brique minuscule : le **neurone artificiel** (*artificial neuron*).

Il s'inspire du neurone biologique. Un neurone de ton cerveau reçoit des signaux de ses voisins par ses dendrites ; si la somme de ces signaux est assez forte, il « s'active » et envoie à son tour un signal. Le neurone artificiel reprend cette idée, de très loin : il reçoit des nombres, les combine, et produit un nombre.

> **Le mot d'Archi**
>
> Dire qu'un réseau de neurones fonctionne comme un cerveau, c'est un peu comme dire qu'un avion fonctionne comme un oiseau. L'idée de départ vient bien de là, mais aucun avion ne bat des ailes, et aucun de mes neurones n'a jamais rêvé. Enfin, je crois.

Bonne nouvelle : tu connais déjà tout ce qu'il faut pour le comprendre. Un produit scalaire, une sigmoïde, une descente de gradient : les mondes précédents t'ont tout donné.

### Ce que calcule un neurone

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

### Le rôle des poids et du biais

Les **poids** (*weights*) disent l'importance et le sens de chaque entrée. Un grand poids positif sur la vibration : plus la vibration est forte, plus la sortie monte. Un poids proche de zéro : cette entrée compte peu. Un poids négatif : elle pousse dans l'autre sens.

Le **biais** (*bias*) est un décalage ajouté à la somme. Il règle le **seuil** à partir duquel le neurone s'active, indépendamment des entrées.

Géométriquement, avec deux entrées, le neurone trace une **frontière de décision** : la droite où z = 0 (là où la sigmoïde vaut 0,5). D'un côté, il prédit « défectueuse », de l'autre « conforme ».

- Modifier les **poids** fait **tourner** cette droite : on change son orientation.
- Modifier le **biais** la fait **glisser**, parallèlement à elle-même, sans la faire tourner.

> **À toi de jouer**
>
> Dans le labo des neurones, la station « Le neurone à la main » te fait régler deux poids et un biais pour séparer les pièces conformes des défectueuses. Observe bien ce que fait chaque curseur.

### Les fonctions d'activation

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

### La limite d'un neurone seul

Souviens-toi du **OU exclusif** du chapitre sur la logique : vrai quand exactement une des deux entrées est vraie. Place les quatre cas sur un graphique : (0, 0) et (1, 1) donnent 0, (0, 1) et (1, 0) donnent 1. Ils sont disposés en croix, aux coins d'un carré.

Essaie de tracer **une seule droite** qui sépare les 1 des 0 : c'est impossible. Or la frontière d'un neurone seul est toujours une droite. Un neurone seul ne peut donc pas apprendre le OU exclusif, quels que soient ses poids.

En 1969, deux chercheurs, Marvin Minsky et Seymour Papert, ont démontré cette limite. L'enthousiasme pour les réseaux de neurones est retombé pendant des années : on appelle cette période un « hiver de l'IA ». La solution était pourtant simple : ne pas rester seul.

### Empiler des neurones : le perceptron multicouche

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

### Compter les paramètres

Une couche dense de n entrées et m neurones a :

- **n × m poids** : chaque neurone a un poids par entrée ;
- **m biais** : un par neurone.

On l'écrit sous forme de matrice, comme dans le monde sur les mathématiques : la sortie de la couche est activation(W · x + b), où W est une matrice de forme (m, n). Toute une couche se calcule donc en **une** multiplication matrice-vecteur : exactement le travail rêvé des cartes graphiques.

Exemple classique : un réseau qui reconnaît des chiffres manuscrits de 28 × 28 pixels (784 entrées), avec une couche cachée de 128 neurones et 10 sorties :

- première couche : 784 × 128 + 128 = 100 480 paramètres ;
- seconde couche : 128 × 10 + 10 = 1 290 paramètres ;
- total : **101 770** paramètres, tous appris automatiquement.

Les grands modèles de langage en ont des milliards. Même principe, juste beaucoup plus de neurones.

### Dans l'usine Atlas

Pour séparer les pièces conformes des défectueuses à partir de la température et de la vibration, un neurone seul suffit tant que la frontière est une droite. Mais certaines pièces sont défectueuses quand le métal est trop froid **ou** trop chaud : les défauts entourent la zone normale, et aucune droite ne les isole.

L'équipe ajoute alors une couche cachée de quelques neurones ReLU : la frontière se courbe autour de la zone normale, et le réseau classe correctement les deux sortes de défauts. C'est le premier pas vers l'œil de l'usine, le projet de ce monde : un réseau qui regarde les pièces avec une caméra.

> **À toi de jouer**
>
> La station « Au-delà de la ligne droite » du labo des neurones te fait ajouter une couche cachée et choisir l'activation, pour classer des pièces qu'une droite ne peut pas séparer.

### En résumé

- Un **neurone artificiel** calcule z = w · x + b, puis une **fonction d'activation** : a = activation(z).
- Les **poids** font tourner la frontière de décision ; le **biais** la fait glisser.
- Activations : sigmoïde (0 à 1), tanh (−1 à 1), **ReLU** = max(0, z), la plus utilisée. Sans activation non linéaire, empiler des couches ne sert à rien.
- Un neurone seul trace une droite : il ne peut pas apprendre le OU exclusif.
- Le **perceptron multicouche** empile des **couches cachées** de neurones denses, et peut tracer des frontières courbes.
- Une couche dense de n entrées et m neurones a n × m poids et m biais.

Prochain chapitre : entraîner un réseau, pour que tous ces poids s'ajustent tout seuls.

---

<a id="dl-entrainement"></a>

## Chapitre 2 · Entraîner un réseau

*Perte, rétropropagation, optimiseur, pas d’apprentissage.* Environ 12 min de lecture.

### Apprendre, c'est réduire une erreur

Un réseau de neurones peut avoir des milliers, des millions, voire des milliards de poids. Personne ne les règle à la main. Ils sont **appris** à partir d'exemples, avec une idée que tu connais depuis le monde sur les mathématiques : la **descente de gradient**.

Le principe tient en quatre temps, répétés des milliers de fois :

1. on donne des exemples au réseau, et il fait ses prédictions ;
2. on mesure à quel point il se trompe, avec une **fonction de perte** ;
3. on calcule, pour **chaque** poids, dans quel sens le bouger pour réduire cette perte : c'est le **gradient** ;
4. on bouge tous les poids d'un petit pas dans le bon sens.

Ce chapitre détaille chacun de ces temps. Rien de magique : le randonneur dans le brouillard, version des millions de dimensions.

### La fonction de perte

La **fonction de perte** (*loss function*) mesure l'erreur du réseau par un seul nombre, d'autant plus grand que les prédictions sont mauvaises. Le choix dépend de la tâche :

- pour une **régression** : l'erreur quadratique moyenne, que tu connais ;
- pour une **classification** : l'**entropie croisée** (*cross-entropy*). Pour chaque exemple, on regarde la probabilité que le réseau a donnée à la **bonne** classe, et on prend −ln de cette probabilité.

```python
import math

for p in [0.99, 0.7, 0.5, 0.01]:
    print(p, round(-math.log(p), 3))
# 0.99 0.01 / 0.7 0.357 / 0.5 0.693 / 0.01 4.605
```

Le logarithme a une propriété précieuse : si le réseau donne 99 % à la bonne classe, la perte est presque nulle ; s'il ne lui donne que 1 %, la perte grimpe à 4,6. Un réseau **sûr de lui et dans l'erreur** est puni très sévèrement. C'est exactement ce qu'on veut : apprendre d'abord de ses grosses erreurs.

### La passe avant

Pour calculer la perte, on fait passer les exemples dans le réseau, de l'entrée vers la sortie, couche après couche : c'est la **passe avant** (*forward pass*). Chaque couche reçoit les sorties de la précédente, calcule ses sommes pondérées, applique son activation et transmet le résultat. À la fin, on compare la sortie à l'étiquette, et on obtient la perte.

Pendant cette passe, on garde en mémoire les valeurs intermédiaires de chaque couche : elles serviront à la passe suivante, qui va dans l'autre sens.

### La rétropropagation

Il faut maintenant savoir comment chaque poids, même tout au début du réseau, a contribué à l'erreur finale. La **rétropropagation** (*backpropagation*) calcule tous ces gradients en remontant de la sortie vers l'entrée, grâce à la **règle de la chaîne** du monde sur les mathématiques : les pentes des fonctions enchaînées se multiplient.

On peut la voir comme une distribution des responsabilités. L'erreur finale est d'abord imputée à la dernière couche ; chaque neurone de cette couche renvoie une part de « blâme » aux neurones qui l'ont alimenté, proportionnelle à leur influence ; et ainsi de suite jusqu'à l'entrée.

Pour un neurone sigmoïde entraîné avec l'entropie croisée, le résultat est d'une élégance rare : la pente de la perte par rapport à z vaut simplement **p − y**, la probabilité prédite moins l'étiquette. Le gradient d'un poids est alors (p − y) × x, et celui du biais (p − y). Voici un entraînement complet, sur six pièces :

```python
import math

xs = [-2.0, -1.5, -1.0, 1.0, 1.5, 2.0]   # une mesure standardisée
ys = [0, 0, 0, 1, 1, 1]                  # 1 = défectueuse
w, b, pas = 0.0, 0.0, 0.5

def sigmoide(z):
    return 1 / (1 + math.exp(-z))

for epoque in range(101):
    ps = [sigmoide(w * x + b) for x in xs]                       # passe avant
    perte = -sum(math.log(p) if y == 1 else math.log(1 - p) for p, y in zip(ps, ys)) / len(xs)
    if epoque % 25 == 0:
        print(epoque, round(perte, 3))
    gw = sum((p - y) * x for p, y, x in zip(ps, ys, xs)) / len(xs)   # gradients moyens
    gb = sum(p - y for p, y in zip(ps, ys)) / len(xs)
    w, b = w - pas * gw, b - pas * gb                               # mise à jour
# 0 0.693 / 25 0.05 / 50 0.028 / 75 0.019 / 100 0.015
```

La perte part de 0,693 (le réseau ne sait rien et répond 50 % partout) et fond au fil des époques. Dans un vrai réseau, personne n'écrit ces gradients à la main : les bibliothèques comme PyTorch les calculent automatiquement, quelle que soit la taille du réseau. Tu le verras au chapitre suivant.

### La mise à jour : l'optimiseur

Une fois les gradients connus, l'**optimiseur** (*optimizer*) met à jour les poids. Le plus simple est la descente de gradient stochastique (*SGD*) :

w ← w − pas × gradient

Des variantes plus malines accélèrent et stabilisent l'apprentissage :

- le **momentum** : on garde une partie de l'élan des pas précédents, comme une bille qui roule dans une vallée et franchit les petites bosses sans s'arrêter ;
- **Adam** : chaque poids reçoit son propre pas, ajusté automatiquement selon l'historique de ses gradients. C'est le choix par défaut le plus courant, qui marche bien sans trop de réglages.

### Lots, itérations et époques

Calculer le gradient sur un million d'exemples avant chaque pas serait très lent. Calculer sur un seul exemple à la fois serait trop bruité. On coupe la poire en deux : on travaille par **lots** (*mini-batches*) de 32, 64 ou 256 exemples.

- une **itération** : un lot passe dans le réseau (passe avant, perte, rétropropagation) et les poids sont mis à jour une fois ;
- une **époque** (*epoch*) : le réseau a vu **tous** les exemples d'entraînement une fois.

Avec 10 000 exemples et des lots de 100, une époque compte donc 100 itérations. Un entraînement dure souvent des dizaines d'époques, en mélangeant les exemples à chaque fois. Les lots ont un double avantage : ils remplissent bien la mémoire de la carte graphique, qui calcule tout le lot en parallèle, et le petit bruit qu'ils introduisent aide même le réseau à éviter de mauvais creux.

### Régler le pas d'apprentissage

Le **pas d'apprentissage** reste le réglage le plus important de tout entraînement, pour les raisons vues avec le randonneur :

- **trop petit** : la perte descend, mais si lentement qu'après des heures, on est encore loin du but ;
- **trop grand** : chaque pas saute par-dessus le minimum ; la perte **oscille**, ou même **explose** ;
- **bien choisi** : la perte descend vite, puis se stabilise.

La **courbe de perte**, tracée époque après époque, se lit comme un électrocardiogramme : une pente douce et régulière est saine ; une courbe en dents de scie appelle un pas plus petit ; une courbe presque plate dès le début appelle un pas plus grand. En pratique, on fait souvent **varier** le pas au cours de l'entraînement : on monte doucement au début (l'échauffement, *warmup*), puis on le diminue petit à petit pour affiner la fin.

> **À toi de jouer**
>
> La station « La descente de gradient » du labo des neurones te fait chercher un pas d'apprentissage qui fait converger la perte, de façon stable, en 150 époques. Essaie aussi les mauvais pas, pour voir à quoi ressemblent une courbe trop lente et une courbe qui s'affole.

### Les pièges de l'entraînement

Quelques difficultés classiques, et leurs remèdes :

- le **surapprentissage**, évidemment : on surveille la perte sur la **validation**, et on arrête l'entraînement quand elle remonte (l'arrêt précoce du monde sur le machine learning). Le **dropout** aide aussi : pendant l'entraînement, on éteint au hasard une partie des neurones à chaque itération, pour qu'aucun ne devienne indispensable ;
- la **disparition des gradients** : dans un réseau très profond, les gradients multipliés couche après couche peuvent devenir minuscules, et les premières couches n'apprennent plus. La ReLU, une bonne **initialisation** des poids et la **normalisation** des activations entre les couches limitent ce problème ;
- l'**explosion des gradients**, le problème inverse : on **écrête** alors les gradients trop grands ;
- les **données** : un réseau ne peut pas apprendre ce que ses exemples ne contiennent pas. Aucun réglage ne remplace de bonnes données.

### Dans l'usine Atlas

Pour entraîner l'œil de l'usine, le réseau qui inspecte les pièces, l'équipe suit chaque entraînement sur un tableau de bord : la perte d'entraînement et la perte de validation, époque après époque.

Le premier essai, avec un pas de 0,1, a donné une courbe en dents de scie : pas trop grand. Avec 0,001 et l'optimiseur Adam, la perte descend régulièrement. À l'époque 18, la perte de validation remonte alors que celle d'entraînement continue de baisser : surapprentissage. L'arrêt précoce garde automatiquement les poids de l'époque 17, les meilleurs sur la validation.

### En résumé

- Entraîner, c'est répéter : passe avant, **fonction de perte**, **rétropropagation**, mise à jour des poids.
- Perte : erreur quadratique pour la régression, **entropie croisée** (−ln de la probabilité de la bonne classe) pour la classification.
- La rétropropagation calcule tous les gradients en remontant, par la règle de la chaîne ; pour un neurone sigmoïde, le gradient par rapport à z vaut p − y.
- L'**optimiseur** met à jour les poids : SGD, momentum, Adam (le choix par défaut).
- On travaille par **lots** ; une **époque** = tous les exemples vus une fois.
- Le pas d'apprentissage se règle en lisant la courbe de perte ; dropout, arrêt précoce et normalisation évitent les pièges.

Prochain chapitre : PyTorch, la bibliothèque qui fait tout ça pour toi.

---

<a id="dl-pytorch"></a>

## Chapitre 3 · PyTorch

*Tenseurs, modules, boucle d’entraînement.* Environ 10 min de lecture.

### Pourquoi PyTorch ?

Au chapitre précédent, tu as entraîné un neurone en écrivant toi-même ses gradients. Pour un réseau de cinquante couches et des millions de poids, ce serait impossible. Il faut un outil qui fasse trois choses à ta place : calculer vite sur de grands tableaux de nombres, sur carte graphique ; calculer **automatiquement** tous les gradients ; et fournir les briques toutes prêtes (couches, activations, pertes, optimiseurs).

**PyTorch**, publié par Meta en 2016, fait tout ça. C'est aujourd'hui la bibliothèque de deep learning la plus utilisée, en recherche comme en industrie, et presque tous les grands modèles de langage ouverts sont écrits avec elle. (Ses concurrentes s'appellent TensorFlow et JAX ; les idées de ce chapitre s'y retrouvent.)

> **Attention**
>
> PyTorch pèse plusieurs centaines de mégaoctets et ne tourne pas dans le Python intégré à l'académie. Lis les exemples « python · torch » ici, puis essaie-les sur ton ordinateur (`pip install torch`). Les exercices te font écrire en Python pur ce que PyTorch fait en coulisses.

### Les tenseurs

L'objet de base de PyTorch est le **tenseur** (*tensor*) : un tableau de nombres à plusieurs dimensions, comme un tableau NumPy, avec deux super-pouvoirs en plus. Il peut vivre sur la **carte graphique**, et il peut **mémoriser les calculs** faits sur lui pour en calculer les gradients.

```python torch
import torch

x = torch.tensor([[72.5, 2.1], [90.0, 6.5]])
print(x.shape, x.dtype)       # torch.Size([2, 2]) torch.float32
print(x.mean(dim=0))          # comme axis=0 en NumPy : la moyenne de chaque colonne
print(x @ torch.tensor([0.02, 0.5]))   # produit matrice-vecteur, comme en NumPy
images = torch.zeros(32, 3, 224, 224)  # un lot de 32 images en couleur
```

Tout ce que tu sais de NumPy se transpose : formes, axes (appelés ici `dim`), broadcasting, opérateur `@`. Une convention à retenir : la **première dimension est celle du lot**. Un lot de 32 images en couleur de 224 × 224 pixels a la forme (32, 3, 224, 224) : lot, canaux (rouge, vert, bleu), hauteur, largeur.

### Le calcul automatique des gradients

Le cœur de PyTorch s'appelle **autograd**, le **calcul automatique des gradients**. On signale qu'on veut les gradients d'un tenseur avec `requires_grad=True` ; PyTorch enregistre alors chaque opération faite avec lui. Un appel à `.backward()` sur le résultat lance la rétropropagation, et le gradient apparaît dans l'attribut `.grad` :

```python torch
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()          # la rétropropagation, automatiquement
print(x.grad)         # tensor(6.) : la dérivée de x² en 3, comme dans le monde sur les mathématiques
```

Pour un réseau entier, c'est pareil : on calcule la perte, on appelle `perte.backward()`, et **chaque poids** reçoit son gradient. La règle de la chaîne est appliquée pour toi, quel que soit le nombre de couches.

### Décrire un réseau : nn.Module

Un réseau se décrit par une **classe** qui hérite de `nn.Module`. Tu retrouves la programmation orientée objet du monde Python : le constructeur crée les couches, et une méthode `forward` décrit la passe avant.

```python torch
import torch
from torch import nn

class Predicteur(nn.Module):
    def __init__(self):
        super().__init__()                 # l'héritage, comme dans le chapitre sur les objets
        self.couche1 = nn.Linear(4, 16)    # 4 caractéristiques en entrée, 16 neurones cachés
        self.activation = nn.ReLU()
        self.couche2 = nn.Linear(16, 1)    # une sortie : le score de panne

    def forward(self, x):
        return self.couche2(self.activation(self.couche1(x)))

modele = Predicteur()
scores = modele(torch.randn(8, 4))   # un lot de 8 machines → forme (8, 1)
```

`nn.Linear(n, m)` est une couche dense, qui calcule W · x + b. Pour un enchaînement simple, `nn.Sequential` évite même d'écrire la classe : `nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 1))`.

### Compter les paramètres

Chaque couche `nn.Linear(n, m)` contient n × m poids et m biais, comme dans le chapitre sur le neurone. PyTorch les compte pour toi :

```python torch
total = sum(p.numel() for p in modele.parameters())
print(total)   # 4 × 16 + 16 + 16 × 1 + 1 = 97
```

`modele.parameters()` donne tous les tenseurs de poids et de biais du réseau ; c'est justement ce qu'on confiera à l'optimiseur. Savoir compter les paramètres permet d'estimer la mémoire nécessaire, comme avec les 16 Go d'un modèle de 8 milliards de paramètres du tout premier chapitre.

### La boucle d'entraînement

Voici la boucle d'entraînement de PyTorch. Tous les entraînements du monde, du petit prédicteur au grand modèle de langage, suivent ce même schéma :

```python torch
from torch.utils.data import DataLoader, TensorDataset

donnees = DataLoader(TensorDataset(X_entrainement, y_entrainement), batch_size=64, shuffle=True)
critere = nn.BCEWithLogitsLoss()                        # entropie croisée binaire (sigmoïde incluse)
optimiseur = torch.optim.Adam(modele.parameters(), lr=0.001)

for epoque in range(20):
    for X, y in donnees:                                # un lot à la fois, mélangés à chaque époque
        optimiseur.zero_grad()                          # 1. remettre les gradients à zéro
        prediction = modele(X)                          # 2. passe avant
        perte = critere(prediction.squeeze(1), y)       # 3. calcul de la perte
        perte.backward()                                # 4. rétropropagation
        optimiseur.step()                               # 5. mise à jour des poids
```

Les cinq lignes du cœur de boucle reprennent exactement les quatre temps du chapitre précédent, plus une : `zero_grad()`. Par défaut, PyTorch **additionne** les nouveaux gradients aux anciens ; sans cette remise à zéro, les gradients de tous les lots précédents s'accumuleraient, et l'entraînement partirait dans le décor. C'est l'oubli le plus classique des débutants.

Le `DataLoader` découpe les données en **lots** et les mélange à chaque époque.

### Évaluer et sauvegarder

Pour évaluer le modèle, deux précautions :

```python torch
modele.eval()                       # mode évaluation : le dropout est désactivé
with torch.no_grad():               # pas besoin de mémoriser les calculs pour des gradients
    probas = torch.sigmoid(modele(X_validation)).squeeze(1)
    exactitude = ((probas >= 0.5) == y_validation.bool()).float().mean()
modele.train()                      # retour au mode entraînement

torch.save(modele.state_dict(), "predicteur.pt")      # sauvegarder les poids
modele.load_state_dict(torch.load("predicteur.pt"))   # les recharger
```

- `modele.eval()` bascule certaines couches, comme le dropout, dans leur comportement de prédiction ;
- `torch.no_grad()` évite de garder en mémoire tout ce qu'il faudrait pour une rétropropagation : l'évaluation est plus rapide et consomme moins de mémoire.

### Utiliser la carte graphique

Tout l'intérêt de PyTorch est de calculer sur **GPU**. On choisit le périphérique (*device*) au début, et on y déplace le modèle et chaque lot :

```python torch
appareil = "cuda" if torch.cuda.is_available() else "cpu"
modele = modele.to(appareil)
for X, y in donnees:
    X, y = X.to(appareil), y.to(appareil)
    ...
```

Le modèle et les données doivent être sur le **même** périphérique, sinon PyTorch refuse le calcul avec une erreur explicite. Et la mémoire de la carte, la VRAM, est souvent la vraie limite : la taille du modèle, la taille des lots et la précision des nombres (32 ou 16 bits) se règlent pour y tenir.

> **Le mot d'Archi**
>
> La première fois que j'ai entraîné un réseau sur GPU, le ventilateur s'est mis à hurler. J'ai cru que c'était le modèle qui protestait. C'était juste la carte graphique qui travaillait enfin à pleine vitesse.

### Dans l'usine Atlas

La deuxième version du prédicteur de pannes est un petit réseau PyTorch : quatre caractéristiques en entrée (température, vibration, tendance, heures depuis la maintenance), deux couches cachées, une sortie. Le script d'entraînement suit exactement la boucle de ce chapitre, sur le GPU du serveur d'analyse, avec arrêt précoce sur la perte de validation.

Les poids sont sauvegardés avec `torch.save`, versionnés avec le code et les données, et chargés au démarrage de l'API de prédiction, en mode `eval()` et sous `no_grad()`. Le même schéma servira pour l'œil de l'usine, en remplaçant les couches denses par des couches de convolution : c'est le sujet du chapitre suivant.

### En résumé

- **PyTorch** calcule sur des **tenseurs**, sur CPU ou GPU, et calcule automatiquement les gradients.
- Un tenseur a une forme ; la première dimension est celle du **lot** : (32, 3, 224, 224) pour 32 images en couleur.
- `requires_grad=True`, puis `.backward()` : le gradient arrive dans `.grad` (le **calcul automatique des gradients**, *autograd*).
- Un réseau est une classe qui hérite de `nn.Module`, avec des couches (`nn.Linear`, `nn.ReLU`) et une méthode `forward`.
- La **boucle d'entraînement** : `zero_grad`, passe avant, perte, `backward`, `step`, lot par lot.
- Pour évaluer : `eval()` et `no_grad()` ; pour sauvegarder : `state_dict`. Modèle et données sur le même périphérique.

Prochain chapitre : les réseaux convolutifs, pour apprendre à voir.

---

<a id="dl-cnn"></a>

## Chapitre 4 · Réseaux convolutifs

*Voir avec des filtres : CNN et transfert d’apprentissage.* Environ 11 min de lecture.

### Le problème des images

Pour l'œil de l'usine, chaque photo de pièce fait 224 × 224 pixels en couleur : 150 528 nombres. Branchons-les sur une couche dense de 1 000 neurones, comme au chapitre sur le neurone : 150 528 × 1 000, soit plus de **150 millions de poids**, pour une seule couche ! Beaucoup trop, avec un risque énorme de surapprentissage.

Et il y a pire. Une couche dense traite chaque pixel comme une entrée sans lien avec ses voisins. Or dans une image, ce qui compte, ce sont justement les **voisinages** : un bord, une rayure, une texture. Et une rayure reste une rayure, qu'elle soit en haut à gauche ou en bas à droite de la pièce. Une couche dense devrait l'apprendre séparément à chaque endroit.

Il faut une architecture qui respecte la nature des images : le **réseau convolutif** (*convolutional neural network*, CNN).

### La convolution : une loupe qui glisse

L'idée centrale est le **filtre** (*filter*, ou noyau) : une petite grille de poids, souvent 3 × 3. On le fait **glisser** sur toute l'image ; à chaque position, on calcule le **produit scalaire** entre le filtre et le petit morceau d'image qu'il recouvre. Le résultat de toutes les positions forme une nouvelle image, la **carte de caractéristiques** (*feature map*).

Voyons-le en une dimension, sur une ligne de pixels qui passe d'une zone sombre à une zone claire :

```python
def convolution_1d(signal, filtre):
    n = len(filtre)
    return [sum(f * s for f, s in zip(filtre, signal[i:i + n])) for i in range(len(signal) - n + 1)]

ligne = [10, 10, 10, 90, 90, 90]          # sombre, puis clair
print(convolution_1d(ligne, [-1, 1]))     # [0, 0, 80, 0, 0] : un pic exactement sur le bord
```

Le filtre `[-1, 1]` calcule la différence entre deux pixels voisins : il répond **zéro** sur les zones uniformes, et **fort** sur un changement brusque. C'est un détecteur de bords. En deux dimensions, c'est la même chose avec une petite grille qui glisse sur les lignes et les colonnes.

Deux idées font toute la force de la convolution :

- le **partage des poids** : le **même** filtre est appliqué à toutes les positions. Une couche de convolution n'a donc que quelques dizaines de poids par filtre, au lieu de millions ;
- l'**invariance par translation** : un motif est détecté où qu'il se trouve dans l'image.

### Ce que voient les filtres

Dans un CNN, personne ne choisit les filtres : leurs poids sont **appris**, par rétropropagation, comme tous les autres. Et en observant des réseaux entraînés, on découvre une hiérarchie remarquable :

1. les premières couches apprennent des filtres simples : bords horizontaux, verticaux, diagonaux, taches de couleur ;
2. les couches suivantes combinent ces bords en **textures** et en motifs : grilles, rayures, coins ;
3. plus loin, des **parties** d'objets : un trou de vis, un rebord, une soudure ;
4. les dernières couches réagissent à des **objets** entiers, ou ici à des types de défauts.

Chaque couche voit un peu plus loin et un peu plus abstrait que la précédente. C'est cette construction progressive qui donne son nom à l'apprentissage **profond**.

### Réduire : le pooling

Entre les convolutions, on **réduit** souvent la taille des cartes avec le **pooling**. Le plus courant, le **max pooling** 2 × 2, découpe la carte en carrés de 2 × 2 et ne garde que le **maximum** de chaque carré : une carte de 64 × 64 devient 32 × 32.

```python
def max_pooling(valeurs, taille):
    return [max(valeurs[i:i + taille]) for i in range(0, len(valeurs) - taille + 1, taille)]

print(max_pooling([1, 3, 2, 8, 5, 4], 2))   # [3, 8, 5]
```

Le pooling divise les calculs des couches suivantes, et rend le réseau un peu plus tolérant aux petits décalages : peu importe où exactement le bord se trouvait dans le carré, son maximum est gardé. Deux autres réglages complètent le tableau : le **pas** (*stride*), qui fait sauter le filtre de plusieurs pixels à la fois, et le **remplissage** (*padding*), qui ajoute une bordure de zéros pour que le filtre puisse aussi traiter les bords de l'image.

### L'architecture d'un CNN

Un CNN classique empile des blocs **convolution, ReLU, pooling**, plusieurs fois. Les cartes rétrécissent, mais leur nombre augmente : de plus en plus de filtres, pour des motifs de plus en plus riches. À la fin, on aplatit le tout en un vecteur, qu'une ou deux couches denses transforment en prédiction, avec une softmax pour la classification.

```python torch
from torch import nn

oeil = nn.Sequential(
    nn.Conv2d(3, 16, kernel_size=3, padding=1), nn.ReLU(), nn.MaxPool2d(2),   # 224 → 112
    nn.Conv2d(16, 32, kernel_size=3, padding=1), nn.ReLU(), nn.MaxPool2d(2),  # 112 → 56
    nn.Flatten(),
    nn.Linear(32 * 56 * 56, 3),            # 3 classes : conforme, rayure, bosse
)
```

Quelques étapes historiques : **LeNet** (1998) lisait les chiffres des chèques ; **AlexNet** (2012) a écrasé le concours de reconnaissance d'images ImageNet grâce aux GPU, et lancé la vague du deep learning ; **ResNet** (2015) a ajouté des **connexions résiduelles**, des raccourcis qui sautent des couches et permettent d'entraîner des réseaux de plus de cent couches sans que les gradients disparaissent.

### Le transfert d'apprentissage

Entraîner un grand CNN demande des millions d'images étiquetées. L'usine en a 500. Faut-il renoncer ? Non : on fait du **transfert d'apprentissage** (*transfer learning*).

On part d'un réseau déjà **préentraîné** sur un immense jeu d'images généralistes, comme ImageNet (plus d'un million de photos, mille catégories). Ses premières couches savent déjà détecter des bords, des textures et des formes : des compétences utiles pour **n'importe quelle** image, y compris des pièces métalliques. On garde donc ces couches telles quelles (on les « gèle »), et on remplace seulement la dernière couche par une nouvelle, adaptée à nos trois classes. On n'entraîne que cette tête, sur nos 500 images.

```python torch
from torchvision import models

oeil = models.resnet18(weights="IMAGENET1K_V1")      # préentraîné sur ImageNet
for p in oeil.parameters():
    p.requires_grad = False                          # on gèle tout le réseau
oeil.fc = nn.Linear(oeil.fc.in_features, 3)          # une nouvelle tête, entraînable
```

Avec un peu plus de données, on peut ensuite « dégeler » les dernières couches et les ajuster doucement, avec un petit pas d'apprentissage : c'est l'**affinage** (*fine-tuning*), que tu retrouveras pour les modèles de langage.

### Augmenter les données d'images

Pour multiplier les exemples sans photographier de nouvelles pièces, on applique l'**augmentation de données** du monde sur le machine learning : à chaque époque, chaque image subit des transformations aléatoires (petites rotations, retournements, variations de luminosité, recadrages).

Attention à rester **réaliste** : une rotation de quelques degrés imite un positionnement imparfait sur le tapis, mais si les pièces passent toujours dans le même sens, les retourner à l'envers crée des images qui n'existeront jamais. Et une transformation ne doit jamais effacer le défaut lui-même : un recadrage qui coupe la rayure fabrique une fausse étiquette « conforme ».

### Au-delà de la classification

Classer une image entière n'est qu'une des tâches de la vision par ordinateur :

- la **détection d'objets** entoure chaque objet, ou chaque défaut, d'un rectangle, avec sa classe : « une rayure ici, une bosse là ». Des familles de modèles comme YOLO le font en temps réel ;
- la **segmentation** va jusqu'au pixel : elle colorie exactement la zone de la rayure, ce qui permet de mesurer sa longueur ;
- les **Vision Transformers** appliquent aux images l'architecture des modèles de langage, que tu découvriras bientôt, en découpant l'image en petits carrés traités comme des mots.

### Dans l'usine Atlas : l'œil de l'usine

Le projet de ce monde est l'**œil de l'usine** : une caméra au-dessus du tapis photographie chaque pièce, et un CNN la classe en conforme, rayure ou bosse.

L'équipe part d'un ResNet préentraîné, remplace sa tête par trois sorties, et l'entraîne sur 500 photos étiquetées par les contrôleurs qualité, avec des augmentations réalistes (luminosité, légères rotations). Évaluation sur un jeu de test de photos prises une autre semaine : 96 % des défauts détectés. Les pièces dont la probabilité est incertaine, entre 0,3 et 0,7, sont envoyées à un contrôleur humain : le modèle trie l'évident, l'humain tranche le douteux.

### En résumé

- Les couches denses conviennent mal aux images : trop de poids, et aucune notion de voisinage.
- Un **réseau convolutif** fait glisser des **filtres** sur l'image ; chaque position donne un produit scalaire, et l'ensemble forme une **carte de caractéristiques**.
- **Partage des poids** et invariance par translation : peu de paramètres, et un motif détecté partout.
- Les filtres appris vont des bords aux textures, aux parties, puis aux objets.
- Le **max pooling** réduit la taille des cartes ; un CNN empile convolution, ReLU et pooling, puis des couches denses.
- Le **transfert d'apprentissage** réutilise un réseau préentraîné : on remplace et on entraîne seulement la tête.
- Au-delà de la classification : détection d'objets, segmentation.

Prochain chapitre : les séquences, pour traiter des données qui arrivent dans l'ordre.

---

<a id="dl-sequences"></a>

## Chapitre 5 · Séquences et RNN

*Traiter du texte ou des signaux dans l’ordre.* Environ 10 min de lecture.

### Quand l'ordre compte

« Le chien mord l'homme » et « l'homme mord le chien » contiennent exactement les mêmes mots. Pourtant, l'un est un fait divers banal, l'autre fait la une des journaux. Le sens dépend de l'**ordre**.

Beaucoup de données sont ainsi des **séquences** (*sequences*) : des éléments qui arrivent les uns après les autres, et dont l'ordre porte de l'information.

- le **texte** : une suite de mots ;
- les **séries chronologiques** : les mesures d'un capteur, minute après minute ;
- le **son** : une suite d'échantillons ;
- les **journaux** d'une machine : une suite d'événements.

Les réseaux vus jusqu'ici reçoivent une entrée de taille fixe, et ne savent rien de l'ordre. Une phrase peut avoir trois mots ou trois cents ; un signal de vibration peut durer dix secondes ou une heure. Il faut d'autres outils.

### Une première idée : les fenêtres glissantes

La solution la plus simple consiste à découper la séquence en **fenêtres** de taille fixe : les n dernières valeurs deviennent les n caractéristiques d'un exemple. Tu as déjà fait ça avec la moyenne glissante du monde Python.

```python
def fenetres(serie, n):
    return [serie[i:i + n] for i in range(len(serie) - n + 1)]

temperatures = [70, 72, 75, 81, 90]
print(fenetres(temperatures, 3))   # [[70, 72, 75], [72, 75, 81], [75, 81, 90]]
```

Chaque fenêtre peut ensuite alimenter un réseau dense, ou un arbre de décision. C'est simple et souvent efficace. Mais la mémoire du modèle est limitée à la taille de la fenêtre : ce qui s'est passé avant est oublié. Et le modèle ne sait pas que la troisième valeur suit la deuxième : pour lui, ce ne sont que trois colonnes.

### Le réseau récurrent

Le **réseau récurrent** (*recurrent neural network*, RNN) lit la séquence **un élément à la fois**, dans l'ordre, en gardant une **mémoire** : son **état caché** (*hidden state*), noté h. À chaque étape, le nouvel état combine l'élément lu et l'état précédent :

hₜ = tanh(w × xₜ + u × hₜ₋₁ + b)

Les poids w, u et b sont **les mêmes à chaque étape** : c'est le même petit réseau, réutilisé tout au long de la séquence, quelle que soit sa longueur. L'état caché transporte l'information d'une étape à l'autre, comme un lecteur qui garde en tête le début de l'histoire.

```python
import math

h = 0.0
etats = []
for x in [0, 1, 0, 0, 0]:              # un signal : un seul pic, au deuxième instant
    h = math.tanh(2 * x + 0.8 * h - 0.1)
    etats.append(round(h, 2))
print(etats)   # [-0.1, 0.95, 0.58, 0.35, 0.18] : le pic est mémorisé, puis s'estompe
```

Après le pic, l'entrée retombe à zéro, mais l'état caché garde la trace de ce qui s'est passé, et l'oublie progressivement. À la fin de la séquence, le dernier état résume tout ce que le réseau a lu : on peut le passer à une couche de sortie pour classer la séquence entière.

### Dérouler le temps

Pour entraîner un RNN, on le **déroule** : on le dessine comme une longue chaîne de copies identiques, une par étape, chacune passant son état à la suivante. On obtient un réseau très profond, autant de couches que d'étapes, et on lui applique la rétropropagation habituelle. On parle de rétropropagation **à travers le temps**.

C'est là que les ennuis commencent. Pour qu'une erreur de la fin de la séquence corrige un poids grâce à un élément lu tout au début, le gradient doit remonter toutes les étapes, en étant **multiplié** à chaque passage. Si ces facteurs sont un peu plus petits que 1, le gradient fond : c'est la **disparition du gradient** (*vanishing gradient*). S'ils sont un peu plus grands que 1, il explose. Dans les deux cas, un RNN simple peine à apprendre des liens entre des éléments éloignés de plus de quelques dizaines d'étapes.

### LSTM et GRU : une mémoire avec des portes

En 1997, Sepp Hochreiter et Jürgen Schmidhuber ont proposé la **LSTM** (*Long Short-Term Memory*), une cellule récurrente dotée d'une vraie mémoire, contrôlée par trois **portes** :

- la **porte d'oubli** décide ce qu'il faut effacer de la mémoire ;
- la **porte d'entrée** décide ce qu'il faut y écrire de nouveau ;
- la **porte de sortie** décide ce qu'il faut transmettre à l'étape suivante.

Chaque porte est un petit neurone sigmoïde dont la sortie, entre 0 et 1, agit comme un robinet : 0 ferme, 1 ouvre. Tu reconnais l'esprit des portes logiques du premier monde, en version graduelle et apprise. Grâce à elles, l'information utile peut traverser de longues séquences sans s'effacer. La **GRU** (*Gated Recurrent Unit*) en est une version simplifiée, à deux portes, souvent aussi efficace.

### Les tâches sur les séquences

Selon ce qu'on donne et ce qu'on attend, on distingue plusieurs formes de tâches :

- **plusieurs vers un** : une séquence en entrée, une étiquette en sortie. Classer une fenêtre de vibration en « normale » ou « anormale », deviner le sentiment d'un avis client ;
- **plusieurs vers plusieurs**, alignés : une sortie par élément. Étiqueter chaque mot d'une phrase, détecter l'instant exact d'une anomalie ;
- **séquence vers séquence** : une séquence en entrée, une autre séquence, de longueur différente, en sortie. Traduire une phrase, résumer un texte. Un premier réseau, l'**encodeur**, lit l'entrée et la résume ; un second, le **décodeur**, écrit la sortie élément par élément ;
- la **prévision** : prédire les prochaines valeurs d'une série, comme la température de la prochaine heure.

### Les limites des RNN

Les RNN, et surtout les LSTM, ont dominé le traitement du texte et de la parole jusqu'au milieu des années 2010. Mais ils ont deux défauts profonds :

- ils sont **séquentiels** : pour calculer l'étape 100, il faut avoir calculé les 99 précédentes. Impossible de traiter tous les mots en parallèle sur une carte graphique, ce qui rend l'entraînement sur des milliards de mots très lent ;
- leur mémoire reste **imparfaite** : même avec des portes, l'information du début d'un long texte se dilue dans un seul vecteur d'état.

En 2017, une nouvelle idée a balayé ces deux limites d'un coup : laisser chaque mot **regarder directement** tous les autres. C'est l'**attention**, et elle fait l'objet du chapitre suivant.

> **Le mot d'Archi**
>
> J'ai essayé de lire un roman à la façon d'un RNN : un mot après l'autre, en ne gardant en tête qu'un petit résumé. Arrivé au chapitre 12, j'avais oublié le nom du héros. Je comprends mieux pourquoi on a inventé l'attention.

### Dans l'usine Atlas

Les capteurs de vibration de la presse produisent un signal en continu. L'équipe le découpe en fenêtres de dix secondes, et un petit réseau LSTM classe chaque fenêtre : fonctionnement normal, ou signature de début d'usure. Le LSTM a appris à repérer de petits chocs réguliers, invisibles sur la moyenne, qui annoncent un roulement fatigué.

Un autre modèle de séquence prévoit la température du four pour la prochaine heure, à partir des dernières heures et du planning de production : le chauffage peut ainsi anticiper au lieu de réagir.

### En résumé

- Une **séquence** est une donnée dont l'ordre porte du sens : texte, séries chronologiques, son.
- Les **fenêtres glissantes** transforment une séquence en exemples de taille fixe, avec une mémoire limitée.
- Un **réseau récurrent** lit la séquence élément par élément, avec les mêmes poids, et transporte un **état caché** : hₜ = tanh(w × xₜ + u × hₜ₋₁ + b).
- Déroulé dans le temps, il souffre de la **disparition du gradient** sur les longues séquences.
- **LSTM** et GRU ajoutent des portes (oubli, entrée, sortie) qui protègent la mémoire.
- Tâches : plusieurs vers un, plusieurs vers plusieurs, séquence vers séquence (encodeur-décodeur), prévision.
- Les RNN sont séquentiels et oublient : l'attention va régler ces deux problèmes.

Prochain chapitre : l'attention et le Transformer, le cœur des grands modèles de langage.

---

<a id="dl-attention"></a>

## Chapitre 6 · Attention et Transformer

*Chaque mot regarde les autres : le cœur des LLM.* Environ 11 min de lecture.

### L'idée de l'attention

Lis cette phrase : « La pièce est sortie du four parce qu'il était trop chaud. » Qui était trop chaud ? Le four, évidemment. Pour comprendre le mot « il », ton cerveau est allé chercher, plus tôt dans la phrase, le mot auquel il renvoie. Tu as **porté ton attention** sur « four », et à peine sur les autres mots.

Change un seul mot : « La pièce est sortie du four parce qu'elle était trop chaude. » Cette fois, « elle » renvoie à la pièce. Le sens d'un mot dépend des **autres** mots, parfois éloignés.

L'**attention** (*attention*) donne cette capacité aux réseaux de neurones : pour chaque mot, le modèle calcule à quel point chacun des autres mots est **pertinent**, puis construit sa représentation du mot en mélangeant les informations des autres, selon ces degrés de pertinence. Au lieu de résumer toute la phrase dans une mémoire unique, comme un RNN, chaque mot va directement chercher ce dont il a besoin.

### Requêtes, clés et valeurs

Le mécanisme repose sur trois vecteurs, calculés pour chaque mot par de simples couches linéaires :

- la **requête** (*query*) : ce que le mot **cherche** (« je suis un pronom, je cherche à quel nom je renvoie ») ;
- la **clé** (*key*) : l'étiquette que chaque mot **propose** aux autres (« je suis un nom masculin, un objet de l'usine ») ;
- la **valeur** (*value*) : l'**information** que chaque mot transmet à ceux qui le choisissent.

> **Exemple**
>
> C'est une bibliothèque. Tu arrives avec une question (la requête). Chaque livre porte une étiquette au dos (la clé). Tu compares ta question à toutes les étiquettes ; les livres dont l'étiquette correspond le mieux, tu les lis attentivement, les autres à peine. Ce que tu retiens est un mélange de leurs contenus (les valeurs), pondéré par leur pertinence.

Le calcul tient en trois étapes que tu connais toutes :

1. un **score** pour chaque mot : le **produit scalaire** entre la requête et sa clé. Deux vecteurs qui vont dans le même sens donnent un grand score ;
2. une **softmax** sur ces scores : on obtient des **poids d'attention**, positifs, qui somment à 1 ;
3. la sortie est la **somme des valeurs**, pondérée par ces poids.

```python
import math

mots = ["pièce", "four", "chaud"]
cles = [[1, 0], [0, 1], [0.2, 0.3]]
requete = [0, 2]                         # la requête du mot « il »
scores = [sum(q * k for q, k in zip(requete, c)) / math.sqrt(len(requete)) for c in cles]
m = max(scores)
exps = [math.exp(s - m) for s in scores]
poids = [e / sum(exps) for e in exps]
print([(mot, round(p, 2)) for mot, p in zip(mots, poids)])
# [('pièce', 0.15), ('four', 0.62), ('chaud', 0.23)] : « il » regarde surtout « four »
```

Les vecteurs de requête, de clé et de valeur ne sont pas écrits à la main : les poids des couches qui les calculent sont **appris** pendant l'entraînement, comme tous les autres.

### Le produit scalaire normalisé

Tu as remarqué la division par la racine carrée de la dimension, dans le code ? Avec des vecteurs de grande dimension (64, 128...), les produits scalaires deviennent très grands, et la softmax devient extrême : un poids proche de 1, tous les autres proches de 0. Les gradients s'écrasent, et l'apprentissage peine. Diviser par √d ramène les scores à une échelle raisonnable.

La formule complète, célèbre dans tout le domaine, s'écrit pour tous les mots à la fois, sous forme de matrices :

Attention(Q, K, V) = softmax(Q · Kᵀ ÷ √d) · V

Q, K et V rangent les requêtes, les clés et les valeurs de tous les mots, une ligne par mot. Deux multiplications de matrices et une softmax : un calcul parfaitement adapté aux cartes graphiques.

### Plusieurs têtes d'attention

Une phrase contient plusieurs sortes de liens à la fois : à quel nom renvoie ce pronom, quel est le sujet de ce verbe, quel adjectif qualifie quel nom. Un seul jeu de poids d'attention ne peut pas tout capturer.

On utilise donc **plusieurs têtes d'attention** (*attention heads*) en parallèle, chacune avec ses propres requêtes, clés et valeurs : 8, 16, voire beaucoup plus. Chaque tête se spécialise, pendant l'entraînement, dans un type de relation. Leurs sorties sont ensuite mises bout à bout et recombinées. On parle d'attention **multi-têtes** (*multi-head attention*).

### Où est chaque mot ? L'encodage de position

L'attention a une particularité étonnante : elle ne connaît pas l'**ordre** des mots. Le score entre deux mots ne dépend que de leurs vecteurs, pas de leur place. Pour elle, « le chien mord l'homme » et « l'homme mord le chien » seraient identiques !

On ajoute donc à chaque mot une information sur sa **position** dans la phrase : l'**encodage de position** (*positional encoding*). À l'origine, c'étaient des vecteurs fabriqués avec des fonctions sinus et cosinus ; les modèles récents utilisent des variantes qui encodent plutôt la distance entre les mots. Sans cette information, un Transformer ne saurait pas dans quel ordre sont les mots.

### Le Transformer

En 2017, une équipe de Google publie un article au titre devenu légendaire : *Attention Is All You Need*, « l'attention est tout ce dont vous avez besoin ». Elle y décrit le **Transformer**, une architecture sans aucune récurrence, construite autour de l'attention.

Un Transformer empile des **blocs** identiques, chacun composé de :

1. une couche d'**attention multi-têtes**, où chaque mot regarde les autres ;
2. un petit **réseau dense** (un perceptron multicouche), appliqué à chaque mot séparément ;
3. des **connexions résiduelles**, les raccourcis vus avec ResNet, et des **normalisations**, qui stabilisent l'entraînement de réseaux très profonds.

Les grands modèles de langage empilent des dizaines de ces blocs. Ceux qui génèrent du texte, comme les assistants, utilisent une attention **masquée** : chaque mot ne peut regarder que les mots **précédents**, jamais les suivants. Logique : pour prédire la suite d'une phrase, on n'a pas le droit de lire la réponse. L'article d'origine utilisait un encodeur (qui lit toute l'entrée) et un décodeur (qui écrit la sortie) pour la traduction ; les modèles comme GPT, Llama ou Gemma n'utilisent que la partie **décodeur**.

### Pourquoi le Transformer a tout changé

Le Transformer a deux avantages décisifs sur les réseaux récurrents :

- il traite **tous les mots en parallèle** : pas besoin d'attendre l'étape précédente, la carte graphique calcule toute la phrase d'un coup. On a pu entraîner sur des milliers de milliards de mots ;
- il relie **directement** deux mots éloignés : le premier mot d'un long texte est à une seule étape d'attention du dernier. Plus de mémoire qui se dilue.

Et l'architecture s'est révélée remarquablement **extensible** : plus de couches, plus de données et plus de calcul donnent, de façon régulière, de meilleurs modèles. Son point faible : l'attention compare chaque mot à chaque autre mot, donc son coût grandit avec le **carré** de la longueur du texte. Doubler la longueur multiplie le calcul de l'attention par quatre. D'où les limites de **fenêtre de contexte** des modèles, que tu retrouveras plus loin.

> **Le mot d'Archi**
>
> Avant 2017, les chercheurs empilaient des LSTM de plus en plus sophistiquées. Puis un article a dit, en substance : « et si on gardait juste l'attention ? ». Tout le monde a essayé. Tout le monde a adopté. Le titre était un peu fanfaron, mais il avait raison.

### Dans l'usine Atlas

L'assistant qui répondra bientôt aux questions des techniciens, à partir des manuels de maintenance, est un modèle de langage : un Transformer décodeur. Quand un technicien écrit « la presse vibre depuis qu'on a changé son moule, est-ce qu'il faut la recalibrer ? », l'attention relie « la » à « presse », « son » à « presse » et « recalibrer » à la presse, malgré la distance.

Et l'attention ne sert pas qu'au texte : des Transformers analysent aussi les images de l'œil de l'usine (les Vision Transformers) et les séries chronologiques des capteurs. La même idée, appliquée partout.

### En résumé

- L'**attention** permet à chaque élément d'une séquence de regarder directement tous les autres, et de pondérer leur importance.
- Chaque mot a une **requête** (ce qu'il cherche), une **clé** (ce qu'il propose) et une **valeur** (ce qu'il transmet).
- Score = produit scalaire requête · clé, divisé par √d ; softmax ; somme pondérée des valeurs : softmax(Q · Kᵀ ÷ √d) · V.
- Plusieurs **têtes d'attention** captent plusieurs types de relations ; l'**encodage de position** donne l'ordre des mots.
- Le **Transformer** empile des blocs d'attention multi-têtes et de réseaux denses, avec connexions résiduelles. Pour générer du texte, l'attention est masquée.
- Il calcule en parallèle et relie directement les mots éloignés ; son coût grandit avec le carré de la longueur.

Prochain chapitre : les tokens et les embeddings, pour transformer le texte en vecteurs.

---

<a id="dl-tokens"></a>

## Chapitre 7 · Tokens et embeddings

*Découper le texte et le transformer en vecteurs de sens.* Environ 11 min de lecture.

### Le texte doit devenir des nombres

Tu le sais depuis le chapitre sur le binaire : un ordinateur ne manipule que des nombres. Un réseau de neurones aussi. Avant qu'un Transformer puisse lire « la presse vibre », il faut transformer ce texte en nombres, en deux étapes :

1. **découper** le texte en petits morceaux, les **tokens** (en français, des *jetons*), et donner à chacun un numéro ;
2. remplacer chaque numéro par un **vecteur** qui représente son sens : un **embedding** (en français, un *plongement*).

Ce chapitre explique ces deux étapes. Elles ont l'air techniques, mais elles ont des conséquences très concrètes : le prix d'un appel à un modèle, la quantité de texte qu'il peut lire d'un coup, et même certaines de ses bizarreries.

### Découper : mots, caractères ou morceaux ?

Trois façons de découper un texte s'offrent à nous :

- **par mots** : simple, mais le vocabulaire explose (« presse », « presses », « pressé », « emboutisseuse »...), et un mot jamais vu à l'entraînement, comme un nom de machine, devient inconnu ;
- **par caractères** : le vocabulaire est minuscule (quelques centaines de symboles), mais les textes deviennent très longs, et chaque caractère porte très peu de sens ;
- **par morceaux de mots** (*subwords*) : le bon compromis, utilisé par tous les grands modèles. Les mots fréquents restent entiers (« la », « presse »), les mots rares se découpent en morceaux connus (« embout » + « isseuse »). N'importe quel mot peut s'écrire, même inventé, avec un vocabulaire de taille raisonnable.

En anglais, un token vaut en moyenne trois à quatre caractères, soit environ trois quarts de mot. En français, il faut souvent un peu plus de tokens pour le même texte, car les tokeniseurs ont surtout appris sur de l'anglais.

> **À retenir**
>
> Les modèles de langage comptent tout **en tokens** : le prix d'un appel à une API, la longueur maximale de texte qu'ils peuvent lire (leur **fenêtre de contexte**) et leur vitesse d'écriture. Compter les tokens d'un document, c'est estimer son coût.

### L'algorithme BPE

Comment choisir les morceaux ? L'algorithme le plus utilisé, le **BPE** (*Byte Pair Encoding*), apprend le découpage à partir d'un grand corpus de texte, par une idée très simple :

1. on part des **caractères** : chaque mot est une suite de symboles d'une lettre ;
2. on compte toutes les **paires de symboles voisins** ;
3. on **fusionne** la paire la plus fréquente en un nouveau symbole ;
4. on recommence, des dizaines de milliers de fois, jusqu'à la taille de vocabulaire voulue.

```python
from collections import Counter

mots = ["l o w", "l o w e r", "n e w e s t", "w i d e s t"]
paires = Counter()
for m in mots:
    symboles = m.split()
    for a, b in zip(symboles, symboles[1:]):
        paires[(a, b)] += 1
print(paires.most_common(3))   # [(('l', 'o'), 2), (('o', 'w'), 2), (('w', 'e'), 2)]
```

Après la première fusion, « l » et « o » deviennent le symbole « lo » partout ; puis « lo » et « w » deviendront peut-être « low ». Les morceaux fréquents émergent tout seuls : préfixes, suffixes, mots courants. `zip(symboles, symboles[1:])` forme les paires de voisins : chaque symbole avec le suivant.

### Le vocabulaire et les identifiants

Le résultat de l'apprentissage est un **vocabulaire** (*vocabulary*) : la liste de tous les tokens connus, chacun avec son **identifiant**, un simple entier. Les grands modèles ont des vocabulaires de 30 000 à plus de 200 000 tokens. Le texte « la presse vibre » devient une liste d'identifiants, par exemple [1103, 25876, 47231].

Le vocabulaire contient aussi des **tokens spéciaux** : début de texte, fin de texte, séparation entre la question de l'utilisateur et la réponse de l'assistant. Le modèle apprend leur sens comme celui des autres.

> **Le mot d'Archi**
>
> C'est à cause des tokens que certains modèles ont longtemps eu du mal à compter les lettres d'un mot. Ils ne voient pas « f-r-a-i-s-e », mais un ou deux morceaux, comme « fr » et « aise ». Demande-leur combien de « a » contient le mot, et ils doivent deviner ce qu'il y a dans les morceaux. Moi, je compte sur mes doigts. J'en ai six, ce qui aide.

### Les embeddings : un vecteur par token

Un identifiant comme 25876 ne dit rien du sens : le token 25877 n'est pas « presque » le même mot. Le modèle remplace donc chaque identifiant par un **vecteur**, lu dans une grande **table d'embeddings** : une matrice d'une ligne par token du vocabulaire, et de quelques centaines à quelques milliers de colonnes. Le vecteur du token 25876 est simplement la ligne 25876.

Ces vecteurs ne sont pas choisis à la main : ils sont **appris** pendant l'entraînement, comme tous les poids. Et l'entraînement les organise d'une façon remarquable : des tokens de **sens proche** finissent avec des vecteurs **proches**. « Presse » et « emboutisseuse » se retrouvent voisins ; « presse » et « café » s'éloignent.

### Mesurer la ressemblance : la similarité cosinus

Pour mesurer la proximité de deux embeddings, on utilise la **similarité cosinus** (*cosine similarity*) : le produit scalaire des deux vecteurs, divisé par le produit de leurs normes. Elle mesure à quel point les deux vecteurs **pointent dans la même direction**, quelle que soit leur longueur :

- **1** : même direction, sens très proche ;
- **0** : directions perpendiculaires, aucun lien ;
- **−1** : directions opposées.

```python
import math

def cosinus(a, b):
    produit = sum(x * y for x, y in zip(a, b))
    return produit / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

presse = [0.9, 0.1, 0.3]
emboutisseuse = [0.85, 0.15, 0.35]
cafe = [0.1, 0.9, 0.2]
print(round(cosinus(presse, emboutisseuse), 3), round(cosinus(presse, cafe), 3))   # 0.996 0.271
```

C'est exactement le produit scalaire et la norme du monde sur les mathématiques, au service du sens des mots.

### La géométrie du sens

Dans l'espace des embeddings, les directions elles-mêmes prennent un sens. L'exemple célèbre, observé dès 2013 avec un modèle appelé word2vec : le vecteur de « roi », moins celui d'« homme », plus celui de « femme », tombe tout près du vecteur de « reine ». La différence « homme → femme » est devenue une direction de l'espace. De même pour « France → Paris » et « Italie → Rome ».

Mais attention : les embeddings apprennent **tout** ce que contiennent les textes, y compris les **préjugés** de la société. Des études ont montré des associations biaisées entre métiers et genres, par exemple. Un architecte doit le savoir, et le vérifier, avant de confier des décisions sur des personnes à un système qui s'appuie sur ces vecteurs.

### Des embeddings qui dépendent du contexte

Dans une table d'embeddings, chaque token a **un seul** vecteur, quel que soit le sens. Or « avocat » désigne un fruit ou un juriste, et « presse » une machine ou les journaux. Les couches d'attention du Transformer règlent ce problème : en traversant les blocs, le vecteur de chaque mot est mélangé avec ceux de ses voisins. À la sortie, le vecteur de « presse » dans « la presse hydraulique vibre » n'a plus rien à voir avec celui de « la presse a publié l'article ». On parle d'embeddings **contextuels**.

On peut aussi calculer un embedding pour une **phrase** ou un **document** entier, avec des modèles spécialement entraînés pour ça. Deux textes qui disent la même chose avec des mots différents obtiennent des vecteurs proches. C'est la base de la **recherche par le sens**, que tu utiliseras dans le monde suivant pour construire un assistant documentaire.

### Dans l'usine Atlas

L'usine a vingt ans de rapports d'intervention écrits par les techniciens : « roulement HS côté moteur », « bruit anormal, remplacement du palier »... Avec des embeddings de phrases, chaque rapport devient un vecteur. Quand un technicien décrit une nouvelle panne, le système retrouve les rapports les plus **proches en sens**, même s'ils n'utilisent aucun mot en commun : « grincement au démarrage » retrouve « bruit anormal à la mise en route ».

Et avant d'envoyer les 2 000 pages de manuels à un modèle, l'équipe compte les tokens : environ 1,2 million. C'est bien plus que la fenêtre de contexte de la plupart des modèles, et ce serait cher de tout envoyer à chaque question. Il faudra donc chercher les bons passages d'abord : c'est exactement le principe du RAG, au monde suivant.

### En résumé

- Le texte est découpé en **tokens** (jetons) ; les grands modèles utilisent des morceaux de mots, appris par **BPE** (fusion répétée de la paire de symboles voisins la plus fréquente).
- Le **vocabulaire** associe un identifiant à chaque token ; coût, fenêtre de contexte et vitesse se comptent en tokens.
- Chaque token est remplacé par un **embedding** (plongement), un vecteur appris ; des sens proches donnent des vecteurs proches.
- La **similarité cosinus** mesure la proximité de deux vecteurs : 1 pour la même direction, 0 sans lien.
- Les directions de l'espace portent du sens, et aussi des préjugés à surveiller.
- Les Transformers produisent des embeddings **contextuels** ; des embeddings de phrases permettent de chercher par le sens.

Prochain chapitre : comment naît un grand modèle de langage.

---

<a id="dl-llm"></a>

## Chapitre 8 · Comment naît un LLM

*Pré-entraînement, affinage, alignement, raisonnement.* Environ 12 min de lecture.

### Un LLM prédit le token suivant

Un **grand modèle de langage** (*large language model*, LLM) comme ceux qui animent les assistants conversationnels repose sur une tâche d'une simplicité déconcertante : **prédire le token suivant**. On lui donne le début d'un texte ; il calcule, pour chaque token de son vocabulaire, la probabilité qu'il vienne ensuite (avec une softmax, comme au monde précédent).

Pour écrire une réponse entière, il répète : il choisit un token, l'ajoute au texte, et recommence avec ce texte allongé. On dit que la génération est **autorégressive** : chaque nouveau token dépend de tous les précédents, y compris de ceux que le modèle vient d'écrire.

Voici le principe en miniature, avec une table de « mot suivant » écrite à la main, et la stratégie la plus simple, qui prend toujours le mot le plus probable :

```python
suite = {
    "la": {"presse": 0.6, "machine": 0.4},
    "presse": {"vibre": 0.5, "chauffe": 0.3, "tourne": 0.2},
    "vibre": {"fort": 0.7, ".": 0.3},
    "fort": {".": 1.0},
}
mots = ["la"]
while mots[-1] in suite:
    options = suite[mots[-1]]
    mots.append(max(options, key=options.get))   # le mot suivant le plus probable
print(" ".join(mots))   # la presse vibre fort .
```

`" ".join(mots)` recolle les mots de la liste en un seul texte, séparés par des espaces. Un vrai LLM fait la même chose, sauf que sa « table » est un Transformer de milliards de paramètres, qui tient compte de **tout** le texte précédent, et non du seul dernier mot.

> **Le mot d'Archi**
>
> On dit parfois qu'un LLM n'est qu'une « autocomplétion géante ». C'est vrai, comme il est vrai qu'un orchestre n'est que des gens qui soufflent dans des tubes. Pour bien prédire la suite d'un texte de physique, il faut avoir appris un peu de physique.

### Le pré-entraînement

La première phase, le **pré-entraînement** (*pre-training*), est titanesque. Le modèle lit des **milliers de milliards** de tokens : pages web, livres, articles scientifiques, code informatique. Pour chaque position de chaque texte, il essaie de prédire le token suivant, et la rétropropagation corrige ses poids. Personne n'a besoin d'étiqueter quoi que ce soit : la « bonne réponse » est simplement le vrai token suivant. C'est l'apprentissage **auto-supervisé** du monde sur le machine learning.

L'entraînement des plus grands modèles mobilise des milliers de cartes graphiques pendant des semaines, voire des mois, pour un coût de plusieurs dizaines de millions d'euros. Les chercheurs ont observé des **lois d'échelle** (*scaling laws*) : plus de paramètres, plus de données et plus de calcul font baisser la perte de façon régulière et prévisible.

À force de prédire la suite de textes très variés, le modèle acquiert bien plus que la grammaire : des connaissances sur le monde, des capacités de traduction, de résumé, de programmation. Mais à la fin du pré-entraînement, on obtient un modèle **de base** (*base model*), qui sait **continuer** un texte, pas **répondre** à une question. Demande-lui « Comment régler la presse ? », et il risque de continuer par « Comment régler le four ? Comment régler le robot ? », comme une liste de questions trouvée sur un forum.

### Générer du texte : température et échantillonnage

Prendre toujours le token le plus probable (le décodage **glouton**) donne des textes répétitifs. En pratique, on **tire au hasard** le token suivant, selon les probabilités du modèle. Un réglage, la **température**, dose ce hasard : on divise les scores du modèle (ses *logits*) par la température avant la softmax.

```python
import math

def softmax_temperature(logits, t):
    z = [l / t for l in logits]
    m = max(z)
    e = [math.exp(v - m) for v in z]
    return [round(v / sum(e), 2) for v in e]

for t in [0.2, 1, 2]:
    print(t, softmax_temperature([2.0, 1.0, 0.5], t))
# 0.2 [0.99, 0.01, 0.0] : presque toujours le même token
# 1 [0.63, 0.23, 0.14]
# 2 [0.48, 0.29, 0.23] : beaucoup plus de variété
```

- une température **basse** (proche de 0) rend le modèle quasi **déterministe** : idéal pour extraire des informations, répondre de façon factuelle, produire du code ou du JSON ;
- une température **élevée** donne des réponses plus **variées** et créatives, mais aussi plus fantaisistes.

D'autres réglages complètent la température : ne tirer que parmi les k tokens les plus probables (*top-k*), ou parmi les plus probables jusqu'à cumuler une probabilité p (*top-p*).

### L'affinage par instructions

Pour transformer le modèle de base en assistant, on l'**affine** (*fine-tuning*) sur des dizaines ou des centaines de milliers d'exemples de **dialogues** : une consigne ou une question, suivie d'une réponse exemplaire, rédigée ou vérifiée par des humains. On parle d'affinage **par instructions** (*instruction tuning*).

Le modèle apprend ainsi la forme d'une bonne réponse : répondre à la question posée, suivre les consignes (« en trois points », « en JSON », « en français »), reconnaître quand il ne sait pas. Il ne gagne pas beaucoup de connaissances nouvelles dans cette phase : il apprend surtout à **se servir** de celles du pré-entraînement.

### L'alignement : RLHF et ses cousins

Reste à rendre le modèle vraiment utile, honnête et inoffensif : c'est l'**alignement** (*alignment*), qui cherche à faire correspondre son comportement à ce que les humains attendent.

La méthode qui a rendu les assistants célèbres s'appelle le **RLHF** (*Reinforcement Learning from Human Feedback*, apprentissage par renforcement à partir de retours humains) :

1. le modèle produit plusieurs réponses à une même question ;
2. des personnes les **classent**, de la meilleure à la moins bonne ;
3. on entraîne un **modèle de récompense** à prédire ces préférences ;
4. on optimise l'assistant, par renforcement, pour maximiser cette récompense.

Des variantes plus simples, comme le DPO, apprennent directement des paires de réponses préférées, sans modèle de récompense séparé ; d'autres approches s'appuient sur une liste de principes écrits, que le modèle apprend à respecter. Dans tous les cas, l'objectif est le même : un assistant serviable, qui dit la vérité, reconnaît ses limites et refuse d'aider à nuire.

### Les modèles qui raisonnent

Pour un problème difficile, un modèle répond mieux s'il **écrit son raisonnement** étape par étape avant de conclure : c'est la **chaîne de pensée** (*chain of thought*). Chaque étape écrite devient du contexte pour les suivantes.

Les modèles de **raisonnement** récents poussent l'idée plus loin : ils sont entraînés, par renforcement, sur des problèmes dont la réponse se **vérifie** automatiquement (des calculs, du code qui doit passer des tests). Ils apprennent à réfléchir longuement, à essayer plusieurs pistes et à se corriger avant de répondre. On peut ainsi échanger du **calcul au moment de la réponse** contre de la qualité : plus le modèle « réfléchit », meilleur il est sur les tâches difficiles, mais plus il est lent et coûteux.

### Ce qu'un LLM ne sait pas faire seul

Un LLM est impressionnant, mais il a des limites qu'un architecte doit connaître par cœur :

- les **hallucinations** : le modèle peut affirmer, avec un aplomb parfait, des choses fausses ou inventées (une référence de pièce, une citation, une procédure). Il produit du texte **plausible**, pas forcément **vrai** ;
- la **date de coupure** : ses connaissances s'arrêtent à la fin de ses données d'entraînement ;
- aucune connaissance de tes **données privées** : il n'a jamais lu les manuels de l'usine ;
- les **calculs exacts** et les longues manipulations précises : mieux vaut lui confier une calculatrice ou un programme ;
- la **fenêtre de contexte** : il ne lit qu'une quantité limitée de tokens à la fois.

La plupart de ces limites se contournent en **branchant** le modèle sur des outils et des données : chercher dans des documents (le RAG), appeler des fonctions, vérifier ses réponses. C'est tout le sujet du monde suivant, l'ingénierie de l'IA.

### Modèles fermés, modèles ouverts

Deux grandes familles de modèles s'offrent à un architecte :

- les modèles **fermés**, accessibles uniquement par une API payante (Claude, GPT, Gemini) : souvent les plus performants, sans infrastructure à gérer, mais les données envoyées sortent de chez toi, sous contrat ;
- les modèles **à poids ouverts** (Llama, Mistral, Gemma, Qwen...) : on télécharge leurs poids et on les fait tourner **chez soi**, sur ses propres serveurs ou même sur un ordinateur portable. Les données ne sortent pas, mais il faut gérer le matériel, et les plus petits modèles sont moins capables.

Le professeur IA de cette académie en est un exemple : il utilise **Gemma 4**, un modèle ouvert de Google, qui tourne sur ton propre ordinateur grâce à l'outil Ollama. Tes questions ne quittent jamais ta machine.

### Dans l'usine Atlas

L'usine veut un assistant qui aide les techniciens à diagnostiquer les pannes à partir des manuels de maintenance. Les manuels sont confidentiels : l'architecte choisit un modèle **à poids ouverts**, hébergé sur un serveur de l'usine.

Il connaît les limites du modèle : celui-ci n'a jamais lu les manuels, et il peut halluciner une procédure dangereuse. Le système devra donc **chercher** les passages pertinents des manuels et les donner au modèle à chaque question, et chaque réponse devra **citer ses sources**, pour que le technicien vérifie avant d'agir. La température est réglée bas : on veut des réponses fiables, pas créatives.

### En résumé

- Un **grand modèle de langage** prédit le token suivant, et génère du texte token par token (génération autorégressive).
- **Pré-entraînement** : des milliers de milliards de tokens, en auto-supervisé ; on obtient un modèle de base qui continue du texte.
- La **température** dose le hasard du choix des tokens : basse pour des réponses factuelles, haute pour la créativité.
- L'**affinage par instructions** apprend à répondre ; l'**alignement** (RLHF, DPO, principes écrits) le rend utile, honnête et inoffensif.
- Les modèles de raisonnement réfléchissent avant de répondre, contre du temps de calcul.
- Limites : **hallucinations**, date de coupure, données privées inconnues, calculs, fenêtre de contexte.
- Modèles fermés par API, ou **à poids ouverts** hébergés chez soi, comme Gemma 4 dans cette académie.

Prochain chapitre : l'inférence et la quantification, pour servir un modèle vite et moins cher.

---

<a id="dl-inference"></a>

## Chapitre 9 · Inférence et quantification

*Servir un modèle vite et moins cher.* Environ 11 min de lecture.

### Entraîner une fois, servir des millions de fois

L'entraînement d'un modèle fait la une des journaux : des milliers de GPU, des millions d'euros. Mais une fois entraîné, le modèle va être **utilisé** : des milliers de requêtes par jour, pendant des mois ou des années. Cette phase d'utilisation s'appelle l'**inférence** (*inference*). Sur toute la vie d'un modèle à succès, c'est souvent elle qui coûte le plus cher.

Deux mesures, que tu connais depuis le chapitre sur les réseaux, résument la qualité d'un service d'inférence :

- la **latence** : combien de temps un utilisateur attend sa réponse. Pour un LLM, on regarde le délai avant le premier token, puis la vitesse d'écriture, en tokens par seconde ;
- le **débit** : combien de requêtes, ou de tokens, le système traite par seconde au total, tous utilisateurs confondus.

Ce chapitre présente les techniques qui rendent l'inférence plus rapide et moins chère. Un architecte les connaît, car elles décident souvent du matériel à acheter, et de la faisabilité même d'un projet.

### Combien de mémoire pour un modèle ?

Tu as fait ce calcul dès le premier chapitre : la mémoire des poids vaut le **nombre de paramètres** multiplié par le **nombre d'octets par paramètre**. Un modèle de 8 milliards de paramètres en 16 bits (2 octets) occupe 16 Go.

```python
def memoire_go(parametres, bits):
    return round(parametres * bits / 8 / 1e9, 1)   # bits → octets → gigaoctets

for bits in [32, 16, 8, 4]:
    print(bits, "bits :", memoire_go(8e9, bits), "Go")
# 32 bits : 32.0 Go / 16 bits : 16.0 Go / 8 bits : 8.0 Go / 4 bits : 4.0 Go
```

Et ce n'est qu'un minimum : pendant la génération, il faut aussi de la mémoire pour les calculs intermédiaires et pour le cache dont on parle plus bas. Si le modèle ne tient pas dans la mémoire de la carte graphique, il tourne beaucoup plus lentement, voire pas du tout.

### La quantification

D'où une idée simple et redoutablement efficace : stocker les poids avec **moins de bits**. C'est la **quantification** (*quantization*). Les poids d'un réseau sont entraînés en nombres décimaux sur 32 ou 16 bits ; on les remplace par des entiers sur 8 bits (int8), ou même sur 4 bits.

Le principe, pour 8 bits : on choisit une **échelle** commune, le plus grand poids en valeur absolue divisé par 127 ; chaque poids est divisé par l'échelle et **arrondi** à l'entier le plus proche, entre −127 et 127. Pour calculer, on remultiplie par l'échelle.

```python
poids = [0.42, -1.3, 0.05, 0.873]
echelle = max(abs(w) for w in poids) / 127
entiers = [round(w / echelle) for w in poids]
reconstruits = [round(q * echelle, 4) for q in entiers]
print(entiers)        # [41, -127, 5, 85] : quatre petits entiers, un octet chacun
print(reconstruits)   # [0.4197, -1.3, 0.0512, 0.8701] : très proches des poids d'origine
```

Chaque poids prend désormais 1 octet au lieu de 4 : le modèle est **quatre fois plus petit** qu'en 32 bits, et souvent plus rapide, car il y a moins de données à transporter. En contrepartie, chaque poids subit une petite **erreur d'arrondi**. Sur les grands modèles, la perte de qualité est généralement faible en 8 bits, et reste acceptable en 4 bits pour beaucoup d'usages, à condition de la **mesurer** sur ses propres tâches.

> **Astuce**
>
> Les modèles que l'on télécharge pour Ollama sont presque toujours quantifiés, souvent en 4 bits : c'est ce qui permet de faire tourner un modèle de plusieurs milliards de paramètres sur un simple ordinateur portable. Le professeur IA de l'académie en profite.

### Pourquoi générer du texte est lent

Un LLM génère son texte **un token à la fois**, chaque token dépendant de tous les précédents. Impossible de calculer le dixième token avant le neuvième. La génération se fait donc en deux phases :

- la lecture de la question, ou **préremplissage** (*prefill*) : tous les tokens de la question sont traités **en parallèle**. C'est rapide ;
- l'**écriture** de la réponse (*decode*) : un token, puis un autre, puis un autre... Chaque nouveau token demande une passe complète dans le réseau, et donc de relire **tous** les poids en mémoire.

Pendant l'écriture, la carte graphique passe surtout son temps à **transporter** les poids depuis sa mémoire, plus qu'à calculer. C'est une autre raison pour laquelle la quantification accélère : des poids plus petits se transportent plus vite.

### Le cache clés-valeurs

Souviens-toi de l'attention : chaque nouveau token compare sa requête aux **clés** de tous les tokens précédents, et mélange leurs **valeurs**. Sans précaution, à chaque nouveau token, le modèle recalculerait les clés et les valeurs de tout le texte déjà écrit : un gâchis énorme.

Le **cache clés-valeurs** (*KV cache*) garde en mémoire les clés et les valeurs déjà calculées, couche par couche. Chaque nouveau token n'a plus qu'à calculer les siennes et à les ajouter au cache. La génération devient beaucoup plus rapide.

Le prix à payer : la **mémoire**. Le cache grandit avec la longueur du texte et avec le nombre d'utilisateurs servis en même temps. Sur de longs contextes, il peut occuper plus de mémoire que le modèle lui-même ! C'est l'une des raisons pour lesquelles les longues fenêtres de contexte coûtent cher.

### Servir plusieurs utilisateurs : le traitement par lots

Puisque chaque token demande de relire tous les poids, autant en profiter pour servir **plusieurs utilisateurs à la fois** : on regroupe les requêtes en **lots** (*batches*), et une seule lecture des poids fait avancer toutes les réponses d'un token.

Le **débit** augmente fortement : plus de tokens produits par seconde au total. Mais chaque utilisateur peut attendre un peu plus : c'est le compromis classique entre débit et latence. Les serveurs d'inférence modernes, comme vLLM, pratiquent le traitement par lots **continu** (*continuous batching*) : dès qu'une réponse se termine, une nouvelle requête prend sa place dans le lot, sans attendre les autres.

### D'autres astuces

Quelques autres techniques reviennent souvent :

- la **distillation** (*distillation*) : on entraîne un **petit** modèle, l'élève, à imiter les réponses d'un **grand** modèle, le professeur. L'élève est bien plus rapide, et garde une bonne part des capacités du maître sur la tâche visée ;
- l'**élagage** (*pruning*) : retirer les poids ou les neurones qui servent peu ;
- le **décodage spéculatif** : un petit modèle rapide propose plusieurs tokens d'avance, et le grand modèle les vérifie tous d'un coup. Quand le petit a deviné juste, on gagne du temps sans rien perdre en qualité ;
- et le plus simple de tous : **choisir le bon modèle** pour chaque tâche. Inutile d'appeler un géant pour classer un e-mail : un petit modèle fera l'affaire, cent fois moins cher.

### Où faire tourner le modèle ?

Trois grandes options, à arbitrer selon la latence, le coût, la confidentialité et le volume :

- **une API dans le cloud** : rien à gérer, on paie au token. Simple pour démarrer, mais les données sortent, et la facture grandit avec l'usage ;
- **ses propres serveurs à GPU**, dans un centre de données ou dans l'usine : investissement initial élevé, coût marginal faible, données maîtrisées ;
- **en périphérie** (*edge*) : directement sur l'appareil, comme un petit boîtier de calcul à côté de la caméra, un téléphone ou un portable. Latence minimale et fonctionnement sans réseau, mais peu de puissance : il faut de petits modèles, souvent quantifiés et distillés.

### Dans l'usine Atlas

L'œil de l'usine doit inspecter une pièce toutes les 200 millisecondes, sans dépendre du réseau. L'architecte choisit un **boîtier de calcul en périphérie**, à côté de la caméra. Le modèle de vision est **quantifié en int8** : quatre fois plus petit, trois fois plus rapide. Sur le jeu de test, la détection des défauts ne baisse que de 0,3 point : l'équipe valide ce compromis par écrit.

L'assistant des techniciens, lui, tourne sur un serveur à GPU de l'usine : un modèle à poids ouverts, quantifié en 4 bits, servi par lots à toute l'équipe, avec un cache clés-valeurs. Pour classer automatiquement les tickets de maintenance, une tâche bien plus simple, l'équipe utilise un petit modèle distillé, bien moins coûteux.

### En résumé

- L'**inférence** est l'utilisation du modèle ; sur la durée, elle coûte souvent plus que l'entraînement. On mesure latence et débit.
- Mémoire des poids = nombre de paramètres × octets par paramètre (8 milliards en 16 bits = 16 Go).
- La **quantification** stocke les poids sur 8 ou 4 bits : modèle plus petit et plus rapide, pour une petite perte de qualité à mesurer.
- Un LLM écrit token par token ; la lecture de la question est parallèle, l'écriture non.
- Le **cache clés-valeurs** évite de recalculer les tokens précédents, mais consomme de la mémoire.
- Le traitement par **lots** augmente le débit ; **distillation**, élagage, décodage spéculatif et choix du bon modèle réduisent les coûts.
- Cloud, serveurs maison ou périphérie : un arbitrage entre latence, coût, confidentialité et volume.

Prochain chapitre : l'affinage, pour adapter un modèle à son domaine.

---

<a id="dl-finetuning"></a>

## Chapitre 10 · Affinage et LoRA

*Adapter un modèle à son domaine à moindre coût.* Environ 11 min de lecture.

### Quand faut-il affiner un modèle ?

Un modèle généraliste sait beaucoup de choses, mais il ne connaît ni ton usine, ni ton vocabulaire, ni le format de tes rapports. Pour l'adapter, on dispose de trois leviers, du plus simple au plus lourd :

1. **la consigne** (le *prompt*) : expliquer précisément ce qu'on veut, avec des exemples. Rapide, gratuit, et souvent suffisant ;
2. **la recherche documentaire** (le RAG, au monde suivant) : donner au modèle, à chaque question, les passages pertinents de tes documents. C'est la bonne méthode pour lui faire utiliser des **connaissances** précises et à jour ;
3. **l'affinage** (*fine-tuning*) : continuer l'entraînement du modèle sur tes propres exemples, pour modifier durablement son **comportement**.

L'affinage est adapté pour imposer un **style** ou un **format** (rédiger les rapports à la façon de l'usine), spécialiser un petit modèle sur une **tâche étroite** (classer les tickets de maintenance), ou obtenir avec un petit modèle bon marché ce qu'un grand modèle fait avec de longues consignes. Il est mal adapté pour ajouter des **connaissances** qui changent souvent : réaffiner chaque mois sur des manuels mis à jour serait coûteux, et le modèle mélangerait les versions. Pour ça, le RAG est bien meilleur.

> **À retenir**
>
> La règle des architectes : d'abord la consigne, puis la recherche documentaire, et l'affinage seulement si les deux premières ne suffisent pas. On mesure à chaque étape.

### Les données d'affinage

Les données d'affinage sont des **exemples** de ce qu'on attend : une consigne ou une question, et la réponse idéale. On les range souvent dans un fichier JSONL, une ligne JSON par exemple :

```text
{"consigne": "Rédige le rapport : roulement côté moteur bruyant, remplacé, essai OK.", "reponse": "INTERVENTION — Presse-01\nConstat : bruit anormal du roulement côté moteur.\nAction : remplacement du roulement.\nContrôle : essai de fonctionnement conforme."}
```

La règle d'or : la **qualité** compte bien plus que la quantité. Quelques centaines d'exemples excellents, cohérents entre eux et vérifiés par les experts du métier, valent souvent mieux que des milliers d'exemples médiocres : le modèle imitera fidèlement les défauts comme les qualités. Comme toujours, on garde des exemples de côté pour l'évaluation, et on retire toute donnée personnelle ou confidentielle qui n'a rien à faire dans les poids d'un modèle.

### L'affinage complet et son prix

L'approche naïve consiste à poursuivre l'entraînement en modifiant **tous** les poids du modèle : c'est l'affinage complet. Il est très coûteux en mémoire : en plus des poids, il faut stocker leurs gradients, et les états de l'optimiseur Adam (deux nombres par poids). En pratique, on compte environ **16 octets par paramètre** : pour un modèle de 8 milliards de paramètres, environ 128 Go, soit plusieurs grosses cartes graphiques.

Et il comporte un risque : l'**oubli catastrophique** (*catastrophic forgetting*). En s'adaptant fortement à une tâche étroite, le modèle peut perdre une partie de ses capacités générales. Un modèle affiné uniquement sur des rapports de maintenance peut, par exemple, devenir moins bon pour suivre des consignes ordinaires.

### LoRA : de petites matrices en plus

En 2021, une équipe de Microsoft a proposé une astuce devenue incontournable : **LoRA** (*Low-Rank Adaptation*, l'adaptation de faible **rang**). L'idée :

1. on **gèle** les poids d'origine du modèle : ils ne bougent plus ;
2. à côté de chaque grande matrice de poids W, de forme d × k, on ajoute deux **petites** matrices entraînables : B, de forme d × r, et A, de forme r × k, avec un rang r très petit (8, 16, 32) ;
3. le modèle utilise W + B · A au lieu de W. Seules A et B sont apprises.

Le produit B · A a la même forme que W, mais il ne contient que d × r + r × k paramètres entraînables au lieu de d × k :

```python
d, k, r = 4096, 4096, 16
complet = d * k
lora = d * r + r * k
print(complet, lora, round(100 * lora / complet, 2))   # 16777216 131072 0.78 : moins de 1 % des paramètres
```

Les avantages sont énormes : beaucoup moins de mémoire pour l'entraînement, des entraînements rapides, et un résultat qui tient dans un petit fichier, l'**adaptateur** (*adapter*), de quelques dizaines de mégaoctets. On peut garder **un seul** modèle de base et plusieurs adaptateurs, un par usage (rapports, tickets, traduction technique), et les échanger à la demande. Et comme les poids d'origine ne bougent pas, l'oubli catastrophique est fortement réduit.

### QLoRA : affiner sur une seule carte

**QLoRA** combine LoRA avec la **quantification** du chapitre précédent : le modèle de base, gelé, est chargé en **4 bits**, tandis que les petits adaptateurs restent en 16 bits et s'entraînent normalement. Un modèle de 8 milliards de paramètres, qui demandait plusieurs grosses cartes en affinage complet, s'affine alors sur **une seule** carte graphique de 24 Go.

Avec LoRA et QLoRA, l'affinage est devenu accessible aux PME, aux laboratoires, et même aux passionnés équipés d'une bonne carte graphique.

### Évaluer un modèle affiné

Un affinage se juge comme n'importe quel modèle : sur des exemples **jamais vus**, mis de côté au départ. Trois comparaisons s'imposent :

- face au **modèle de base avec une bonne consigne** : l'affinage apporte-t-il vraiment quelque chose ? Si la différence est faible, la consigne suffisait ;
- sur la **tâche visée** : avec une métrique adaptée (exactitude d'une classification, respect du format, notes données par des experts sur un échantillon de réponses) ;
- sur des **tâches générales** : le modèle a-t-il régressé ailleurs ? C'est la vérification de l'oubli catastrophique.

L'avis des futurs utilisateurs reste irremplaçable : quelques techniciens qui comparent, à l'aveugle, des rapports produits par l'ancien et le nouveau modèle en apprennent plus qu'un tableau de chiffres.

### Les risques

Affiner un modèle n'est pas anodin :

- **surapprentissage** : avec peu d'exemples et trop d'époques, le modèle récite ses exemples au lieu de généraliser ;
- **oubli catastrophique** : la perte de capacités générales, à surveiller même avec LoRA ;
- **amplification des biais** : si les exemples contiennent des erreurs ou des préjugés, le modèle les apprendra et les reproduira avec assurance ;
- **fuite de données** : ce qui entre dans l'entraînement peut ressortir dans les réponses. Pas de données personnelles ni de secrets dans les exemples ;
- **licence** : chaque modèle à poids ouverts a sa licence, qui encadre l'affinage et l'usage commercial. On la lit avant de commencer.

> **Le mot d'Archi**
>
> Un jour, j'ai affiné mon modèle sur toutes mes blagues. Il est devenu très drôle... et incapable de répondre sérieusement à quoi que ce soit. Depuis, je garde toujours un jeu de questions générales pour vérifier ce que l'affinage a cassé.

### Dans l'usine Atlas

Les techniciens tapent leurs comptes rendus en style télégraphique : « roulement HS côté moteur, changé, essai OK ». Le service qualité veut des rapports au format officiel. Une longue consigne avec un grand modèle y arrive, mais c'est lent et coûteux pour des centaines de rapports par semaine.

L'équipe affine donc un **petit** modèle à poids ouverts avec **QLoRA**, sur 600 paires « notes du technicien → rapport officiel » validées par le service qualité. Résultat sur 100 exemples mis de côté : 94 % de rapports au bon format, contre 81 % pour le modèle de base avec consigne, pour un coût par rapport dix fois plus faible. L'adaptateur fait 40 Mo et se charge à côté du modèle de base.

Les connaissances, elles, restent dans les manuels : l'assistant de diagnostic utilisera la recherche documentaire, au monde suivant. Et pour l'œil de l'usine, l'équipe a appliqué la même idée aux images : affiner seulement les dernières couches du réseau préentraîné, comme au chapitre sur les réseaux convolutifs.

### En résumé

- Trois leviers pour adapter un modèle : la consigne, la recherche documentaire (RAG), puis l'**affinage** si nécessaire.
- L'affinage change le **comportement** (style, format, tâche étroite) ; pour des connaissances qui évoluent, le RAG est préférable.
- Données : des exemples consigne → réponse idéale ; la qualité prime sur la quantité.
- L'affinage complet coûte environ 16 octets par paramètre et expose à l'**oubli catastrophique**.
- **LoRA** gèle W et apprend deux petites matrices B (d × r) et A (r × k) de faible **rang** : moins de 1 % des paramètres, dans un **adaptateur** léger.
- **QLoRA** affine un modèle de base quantifié en 4 bits sur une seule carte graphique.
- On évalue face au modèle de base avec consigne, sur la tâche et sur des tâches générales ; on surveille biais, fuites et licence.

Fin du monde du deep learning ! Prochaine étape : le Boss, puis le projet de l'œil de l'usine.

---
