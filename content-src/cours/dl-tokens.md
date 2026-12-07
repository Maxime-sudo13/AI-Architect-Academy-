## Le texte doit devenir des nombres {#nombres}
Tu le sais depuis le chapitre sur le binaire : un ordinateur ne manipule que des nombres. Un réseau de neurones aussi. Avant qu'un Transformer puisse lire « la presse vibre », il faut transformer ce texte en nombres, en deux étapes :

1. **découper** le texte en petits morceaux, les **tokens** (en français, des *jetons*), et donner à chacun un numéro ;
2. remplacer chaque numéro par un **vecteur** qui représente son sens : un **embedding** (en français, un *plongement*).

Ce chapitre explique ces deux étapes. Elles ont l'air techniques, mais elles ont des conséquences très concrètes : le prix d'un appel à un modèle, la quantité de texte qu'il peut lire d'un coup, et même certaines de ses bizarreries.

## Découper : mots, caractères ou morceaux ? {#decoupage}
Trois façons de découper un texte s'offrent à nous :

- **par mots** : simple, mais le vocabulaire explose (« presse », « presses », « pressé », « emboutisseuse »...), et un mot jamais vu à l'entraînement, comme un nom de machine, devient inconnu ;
- **par caractères** : le vocabulaire est minuscule (quelques centaines de symboles), mais les textes deviennent très longs, et chaque caractère porte très peu de sens ;
- **par morceaux de mots** (*subwords*) : le bon compromis, utilisé par tous les grands modèles. Les mots fréquents restent entiers (« la », « presse »), les mots rares se découpent en morceaux connus (« embout » + « isseuse »). N'importe quel mot peut s'écrire, même inventé, avec un vocabulaire de taille raisonnable.

En anglais, un token vaut en moyenne trois à quatre caractères, soit environ trois quarts de mot. En français, il faut souvent un peu plus de tokens pour le même texte, car les tokeniseurs ont surtout appris sur de l'anglais.

:::retenir
Les modèles de langage comptent tout **en tokens** : le prix d'un appel à une API, la longueur maximale de texte qu'ils peuvent lire (leur **fenêtre de contexte**) et leur vitesse d'écriture. Compter les tokens d'un document, c'est estimer son coût.
:::

## L'algorithme BPE {#bpe}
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

## Le vocabulaire et les identifiants {#vocabulaire}
Le résultat de l'apprentissage est un **vocabulaire** (*vocabulary*) : la liste de tous les tokens connus, chacun avec son **identifiant**, un simple entier. Les grands modèles ont des vocabulaires de 30 000 à plus de 200 000 tokens. Le texte « la presse vibre » devient une liste d'identifiants, par exemple [1103, 25876, 47231].

Le vocabulaire contient aussi des **tokens spéciaux** : début de texte, fin de texte, séparation entre la question de l'utilisateur et la réponse de l'assistant. Le modèle apprend leur sens comme celui des autres.

:::archi
C'est à cause des tokens que certains modèles ont longtemps eu du mal à compter les lettres d'un mot. Ils ne voient pas « f-r-a-i-s-e », mais un ou deux morceaux, comme « fr » et « aise ». Demande-leur combien de « a » contient le mot, et ils doivent deviner ce qu'il y a dans les morceaux. Moi, je compte sur mes doigts. J'en ai six, ce qui aide.
:::

## Les embeddings : un vecteur par token {#embeddings}
Un identifiant comme 25876 ne dit rien du sens : le token 25877 n'est pas « presque » le même mot. Le modèle remplace donc chaque identifiant par un **vecteur**, lu dans une grande **table d'embeddings** : une matrice d'une ligne par token du vocabulaire, et de quelques centaines à quelques milliers de colonnes. Le vecteur du token 25876 est simplement la ligne 25876.

Ces vecteurs ne sont pas choisis à la main : ils sont **appris** pendant l'entraînement, comme tous les poids. Et l'entraînement les organise d'une façon remarquable : des tokens de **sens proche** finissent avec des vecteurs **proches**. « Presse » et « emboutisseuse » se retrouvent voisins ; « presse » et « café » s'éloignent.

## Mesurer la ressemblance : la similarité cosinus {#similarite}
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

## La géométrie du sens {#geometrie}
Dans l'espace des embeddings, les directions elles-mêmes prennent un sens. L'exemple célèbre, observé dès 2013 avec un modèle appelé word2vec : le vecteur de « roi », moins celui d'« homme », plus celui de « femme », tombe tout près du vecteur de « reine ». La différence « homme → femme » est devenue une direction de l'espace. De même pour « France → Paris » et « Italie → Rome ».

Mais attention : les embeddings apprennent **tout** ce que contiennent les textes, y compris les **préjugés** de la société. Des études ont montré des associations biaisées entre métiers et genres, par exemple. Un architecte doit le savoir, et le vérifier, avant de confier des décisions sur des personnes à un système qui s'appuie sur ces vecteurs.

## Des embeddings qui dépendent du contexte {#contexte}
Dans une table d'embeddings, chaque token a **un seul** vecteur, quel que soit le sens. Or « avocat » désigne un fruit ou un juriste, et « presse » une machine ou les journaux. Les couches d'attention du Transformer règlent ce problème : en traversant les blocs, le vecteur de chaque mot est mélangé avec ceux de ses voisins. À la sortie, le vecteur de « presse » dans « la presse hydraulique vibre » n'a plus rien à voir avec celui de « la presse a publié l'article ». On parle d'embeddings **contextuels**.

On peut aussi calculer un embedding pour une **phrase** ou un **document** entier, avec des modèles spécialement entraînés pour ça. Deux textes qui disent la même chose avec des mots différents obtiennent des vecteurs proches. C'est la base de la **recherche par le sens**, que tu utiliseras dans le monde suivant pour construire un assistant documentaire.

## Dans l'usine Atlas {#usine}
L'usine a vingt ans de rapports d'intervention écrits par les techniciens : « roulement HS côté moteur », « bruit anormal, remplacement du palier »... Avec des embeddings de phrases, chaque rapport devient un vecteur. Quand un technicien décrit une nouvelle panne, le système retrouve les rapports les plus **proches en sens**, même s'ils n'utilisent aucun mot en commun : « grincement au démarrage » retrouve « bruit anormal à la mise en route ».

Et avant d'envoyer les 2 000 pages de manuels à un modèle, l'équipe compte les tokens : environ 1,2 million. C'est bien plus que la fenêtre de contexte de la plupart des modèles, et ce serait cher de tout envoyer à chaque question. Il faudra donc chercher les bons passages d'abord : c'est exactement le principe du RAG, au monde suivant.

## En résumé {#resume}
- Le texte est découpé en **tokens** (jetons) ; les grands modèles utilisent des morceaux de mots, appris par **BPE** (fusion répétée de la paire de symboles voisins la plus fréquente).
- Le **vocabulaire** associe un identifiant à chaque token ; coût, fenêtre de contexte et vitesse se comptent en tokens.
- Chaque token est remplacé par un **embedding** (plongement), un vecteur appris ; des sens proches donnent des vecteurs proches.
- La **similarité cosinus** mesure la proximité de deux vecteurs : 1 pour la même direction, 0 sans lien.
- Les directions de l'espace portent du sens, et aussi des préjugés à surveiller.
- Les Transformers produisent des embeddings **contextuels** ; des embeddings de phrases permettent de chercher par le sens.

Prochain chapitre : comment naît un grand modèle de langage.
