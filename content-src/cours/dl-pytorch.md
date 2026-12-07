## Pourquoi PyTorch ? {#pourquoi}
Au chapitre précédent, tu as entraîné un neurone en écrivant toi-même ses gradients. Pour un réseau de cinquante couches et des millions de poids, ce serait impossible. Il faut un outil qui fasse trois choses à ta place : calculer vite sur de grands tableaux de nombres, sur carte graphique ; calculer **automatiquement** tous les gradients ; et fournir les briques toutes prêtes (couches, activations, pertes, optimiseurs).

**PyTorch**, publié par Meta en 2016, fait tout ça. C'est aujourd'hui la bibliothèque de deep learning la plus utilisée, en recherche comme en industrie, et presque tous les grands modèles de langage ouverts sont écrits avec elle. (Ses concurrentes s'appellent TensorFlow et JAX ; les idées de ce chapitre s'y retrouvent.)

:::attention
PyTorch pèse plusieurs centaines de mégaoctets et ne tourne pas dans le Python intégré à l'académie. Lis les exemples « python · torch » ici, puis essaie-les sur ton ordinateur (`pip install torch`). Les exercices te font écrire en Python pur ce que PyTorch fait en coulisses.
:::

## Les tenseurs {#tenseurs}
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

## Le calcul automatique des gradients {#autograd}
Le cœur de PyTorch s'appelle **autograd**, le **calcul automatique des gradients**. On signale qu'on veut les gradients d'un tenseur avec `requires_grad=True` ; PyTorch enregistre alors chaque opération faite avec lui. Un appel à `.backward()` sur le résultat lance la rétropropagation, et le gradient apparaît dans l'attribut `.grad` :

```python torch
x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
y.backward()          # la rétropropagation, automatiquement
print(x.grad)         # tensor(6.) : la dérivée de x² en 3, comme dans le monde sur les mathématiques
```

Pour un réseau entier, c'est pareil : on calcule la perte, on appelle `perte.backward()`, et **chaque poids** reçoit son gradient. La règle de la chaîne est appliquée pour toi, quel que soit le nombre de couches.

## Décrire un réseau : nn.Module {#modules}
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

## Compter les paramètres {#parametres}
Chaque couche `nn.Linear(n, m)` contient n × m poids et m biais, comme dans le chapitre sur le neurone. PyTorch les compte pour toi :

```python torch
total = sum(p.numel() for p in modele.parameters())
print(total)   # 4 × 16 + 16 + 16 × 1 + 1 = 97
```

`modele.parameters()` donne tous les tenseurs de poids et de biais du réseau ; c'est justement ce qu'on confiera à l'optimiseur. Savoir compter les paramètres permet d'estimer la mémoire nécessaire, comme avec les 16 Go d'un modèle de 8 milliards de paramètres du tout premier chapitre.

## La boucle d'entraînement {#boucle}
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

## Évaluer et sauvegarder {#evaluation}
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

## Utiliser la carte graphique {#gpu}
Tout l'intérêt de PyTorch est de calculer sur **GPU**. On choisit le périphérique (*device*) au début, et on y déplace le modèle et chaque lot :

```python torch
appareil = "cuda" if torch.cuda.is_available() else "cpu"
modele = modele.to(appareil)
for X, y in donnees:
    X, y = X.to(appareil), y.to(appareil)
    ...
```

Le modèle et les données doivent être sur le **même** périphérique, sinon PyTorch refuse le calcul avec une erreur explicite. Et la mémoire de la carte, la VRAM, est souvent la vraie limite : la taille du modèle, la taille des lots et la précision des nombres (32 ou 16 bits) se règlent pour y tenir.

:::archi
La première fois que j'ai entraîné un réseau sur GPU, le ventilateur s'est mis à hurler. J'ai cru que c'était le modèle qui protestait. C'était juste la carte graphique qui travaillait enfin à pleine vitesse.
:::

## Dans l'usine Atlas {#usine}
La deuxième version du prédicteur de pannes est un petit réseau PyTorch : quatre caractéristiques en entrée (température, vibration, tendance, heures depuis la maintenance), deux couches cachées, une sortie. Le script d'entraînement suit exactement la boucle de ce chapitre, sur le GPU du serveur d'analyse, avec arrêt précoce sur la perte de validation.

Les poids sont sauvegardés avec `torch.save`, versionnés avec le code et les données, et chargés au démarrage de l'API de prédiction, en mode `eval()` et sous `no_grad()`. Le même schéma servira pour l'œil de l'usine, en remplaçant les couches denses par des couches de convolution : c'est le sujet du chapitre suivant.

## En résumé {#resume}
- **PyTorch** calcule sur des **tenseurs**, sur CPU ou GPU, et calcule automatiquement les gradients.
- Un tenseur a une forme ; la première dimension est celle du **lot** : (32, 3, 224, 224) pour 32 images en couleur.
- `requires_grad=True`, puis `.backward()` : le gradient arrive dans `.grad` (le **calcul automatique des gradients**, *autograd*).
- Un réseau est une classe qui hérite de `nn.Module`, avec des couches (`nn.Linear`, `nn.ReLU`) et une méthode `forward`.
- La **boucle d'entraînement** : `zero_grad`, passe avant, perte, `backward`, `step`, lot par lot.
- Pour évaluer : `eval()` et `no_grad()` ; pour sauvegarder : `state_dict`. Modèle et données sur le même périphérique.

Prochain chapitre : les réseaux convolutifs, pour apprendre à voir.
