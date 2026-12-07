## Le problème des images {#images}
Pour l'œil de l'usine, chaque photo de pièce fait 224 × 224 pixels en couleur : 150 528 nombres. Branchons-les sur une couche dense de 1 000 neurones, comme au chapitre sur le neurone : 150 528 × 1 000, soit plus de **150 millions de poids**, pour une seule couche ! Beaucoup trop, avec un risque énorme de surapprentissage.

Et il y a pire. Une couche dense traite chaque pixel comme une entrée sans lien avec ses voisins. Or dans une image, ce qui compte, ce sont justement les **voisinages** : un bord, une rayure, une texture. Et une rayure reste une rayure, qu'elle soit en haut à gauche ou en bas à droite de la pièce. Une couche dense devrait l'apprendre séparément à chaque endroit.

Il faut une architecture qui respecte la nature des images : le **réseau convolutif** (*convolutional neural network*, CNN).

## La convolution : une loupe qui glisse {#convolution}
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

## Ce que voient les filtres {#filtres}
Dans un CNN, personne ne choisit les filtres : leurs poids sont **appris**, par rétropropagation, comme tous les autres. Et en observant des réseaux entraînés, on découvre une hiérarchie remarquable :

1. les premières couches apprennent des filtres simples : bords horizontaux, verticaux, diagonaux, taches de couleur ;
2. les couches suivantes combinent ces bords en **textures** et en motifs : grilles, rayures, coins ;
3. plus loin, des **parties** d'objets : un trou de vis, un rebord, une soudure ;
4. les dernières couches réagissent à des **objets** entiers, ou ici à des types de défauts.

Chaque couche voit un peu plus loin et un peu plus abstrait que la précédente. C'est cette construction progressive qui donne son nom à l'apprentissage **profond**.

## Réduire : le pooling {#pooling}
Entre les convolutions, on **réduit** souvent la taille des cartes avec le **pooling**. Le plus courant, le **max pooling** 2 × 2, découpe la carte en carrés de 2 × 2 et ne garde que le **maximum** de chaque carré : une carte de 64 × 64 devient 32 × 32.

```python
def max_pooling(valeurs, taille):
    return [max(valeurs[i:i + taille]) for i in range(0, len(valeurs) - taille + 1, taille)]

print(max_pooling([1, 3, 2, 8, 5, 4], 2))   # [3, 8, 5]
```

Le pooling divise les calculs des couches suivantes, et rend le réseau un peu plus tolérant aux petits décalages : peu importe où exactement le bord se trouvait dans le carré, son maximum est gardé. Deux autres réglages complètent le tableau : le **pas** (*stride*), qui fait sauter le filtre de plusieurs pixels à la fois, et le **remplissage** (*padding*), qui ajoute une bordure de zéros pour que le filtre puisse aussi traiter les bords de l'image.

## L'architecture d'un CNN {#architecture}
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

## Le transfert d'apprentissage {#transfert}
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

## Augmenter les données d'images {#augmentation}
Pour multiplier les exemples sans photographier de nouvelles pièces, on applique l'**augmentation de données** du monde sur le machine learning : à chaque époque, chaque image subit des transformations aléatoires (petites rotations, retournements, variations de luminosité, recadrages).

Attention à rester **réaliste** : une rotation de quelques degrés imite un positionnement imparfait sur le tapis, mais si les pièces passent toujours dans le même sens, les retourner à l'envers crée des images qui n'existeront jamais. Et une transformation ne doit jamais effacer le défaut lui-même : un recadrage qui coupe la rayure fabrique une fausse étiquette « conforme ».

## Au-delà de la classification {#au-dela}
Classer une image entière n'est qu'une des tâches de la vision par ordinateur :

- la **détection d'objets** entoure chaque objet, ou chaque défaut, d'un rectangle, avec sa classe : « une rayure ici, une bosse là ». Des familles de modèles comme YOLO le font en temps réel ;
- la **segmentation** va jusqu'au pixel : elle colorie exactement la zone de la rayure, ce qui permet de mesurer sa longueur ;
- les **Vision Transformers** appliquent aux images l'architecture des modèles de langage, que tu découvriras bientôt, en découpant l'image en petits carrés traités comme des mots.

## Dans l'usine Atlas : l'œil de l'usine {#usine}
Le projet de ce monde est l'**œil de l'usine** : une caméra au-dessus du tapis photographie chaque pièce, et un CNN la classe en conforme, rayure ou bosse.

L'équipe part d'un ResNet préentraîné, remplace sa tête par trois sorties, et l'entraîne sur 500 photos étiquetées par les contrôleurs qualité, avec des augmentations réalistes (luminosité, légères rotations). Évaluation sur un jeu de test de photos prises une autre semaine : 96 % des défauts détectés. Les pièces dont la probabilité est incertaine, entre 0,3 et 0,7, sont envoyées à un contrôleur humain : le modèle trie l'évident, l'humain tranche le douteux.

## En résumé {#resume}
- Les couches denses conviennent mal aux images : trop de poids, et aucune notion de voisinage.
- Un **réseau convolutif** fait glisser des **filtres** sur l'image ; chaque position donne un produit scalaire, et l'ensemble forme une **carte de caractéristiques**.
- **Partage des poids** et invariance par translation : peu de paramètres, et un motif détecté partout.
- Les filtres appris vont des bords aux textures, aux parties, puis aux objets.
- Le **max pooling** réduit la taille des cartes ; un CNN empile convolution, ReLU et pooling, puis des couches denses.
- Le **transfert d'apprentissage** réutilise un réseau préentraîné : on remplace et on entraîne seulement la tête.
- Au-delà de la classification : détection d'objets, segmentation.

Prochain chapitre : les séquences, pour traiter des données qui arrivent dans l'ordre.
