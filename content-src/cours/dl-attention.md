## L'idée de l'attention {#idee}
Lis cette phrase : « La pièce est sortie du four parce qu'il était trop chaud. » Qui était trop chaud ? Le four, évidemment. Pour comprendre le mot « il », ton cerveau est allé chercher, plus tôt dans la phrase, le mot auquel il renvoie. Tu as **porté ton attention** sur « four », et à peine sur les autres mots.

Change un seul mot : « La pièce est sortie du four parce qu'elle était trop chaude. » Cette fois, « elle » renvoie à la pièce. Le sens d'un mot dépend des **autres** mots, parfois éloignés.

L'**attention** (*attention*) donne cette capacité aux réseaux de neurones : pour chaque mot, le modèle calcule à quel point chacun des autres mots est **pertinent**, puis construit sa représentation du mot en mélangeant les informations des autres, selon ces degrés de pertinence. Au lieu de résumer toute la phrase dans une mémoire unique, comme un RNN, chaque mot va directement chercher ce dont il a besoin.

## Requêtes, clés et valeurs {#requetes}
Le mécanisme repose sur trois vecteurs, calculés pour chaque mot par de simples couches linéaires :

- la **requête** (*query*) : ce que le mot **cherche** (« je suis un pronom, je cherche à quel nom je renvoie ») ;
- la **clé** (*key*) : l'étiquette que chaque mot **propose** aux autres (« je suis un nom masculin, un objet de l'usine ») ;
- la **valeur** (*value*) : l'**information** que chaque mot transmet à ceux qui le choisissent.

:::exemple
C'est une bibliothèque. Tu arrives avec une question (la requête). Chaque livre porte une étiquette au dos (la clé). Tu compares ta question à toutes les étiquettes ; les livres dont l'étiquette correspond le mieux, tu les lis attentivement, les autres à peine. Ce que tu retiens est un mélange de leurs contenus (les valeurs), pondéré par leur pertinence.
:::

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

## Le produit scalaire normalisé {#echelle}
Tu as remarqué la division par la racine carrée de la dimension, dans le code ? Avec des vecteurs de grande dimension (64, 128...), les produits scalaires deviennent très grands, et la softmax devient extrême : un poids proche de 1, tous les autres proches de 0. Les gradients s'écrasent, et l'apprentissage peine. Diviser par √d ramène les scores à une échelle raisonnable.

La formule complète, célèbre dans tout le domaine, s'écrit pour tous les mots à la fois, sous forme de matrices :

Attention(Q, K, V) = softmax(Q · Kᵀ ÷ √d) · V

Q, K et V rangent les requêtes, les clés et les valeurs de tous les mots, une ligne par mot. Deux multiplications de matrices et une softmax : un calcul parfaitement adapté aux cartes graphiques.

## Plusieurs têtes d'attention {#multi-tetes}
Une phrase contient plusieurs sortes de liens à la fois : à quel nom renvoie ce pronom, quel est le sujet de ce verbe, quel adjectif qualifie quel nom. Un seul jeu de poids d'attention ne peut pas tout capturer.

On utilise donc **plusieurs têtes d'attention** (*attention heads*) en parallèle, chacune avec ses propres requêtes, clés et valeurs : 8, 16, voire beaucoup plus. Chaque tête se spécialise, pendant l'entraînement, dans un type de relation. Leurs sorties sont ensuite mises bout à bout et recombinées. On parle d'attention **multi-têtes** (*multi-head attention*).

## Où est chaque mot ? L'encodage de position {#position}
L'attention a une particularité étonnante : elle ne connaît pas l'**ordre** des mots. Le score entre deux mots ne dépend que de leurs vecteurs, pas de leur place. Pour elle, « le chien mord l'homme » et « l'homme mord le chien » seraient identiques !

On ajoute donc à chaque mot une information sur sa **position** dans la phrase : l'**encodage de position** (*positional encoding*). À l'origine, c'étaient des vecteurs fabriqués avec des fonctions sinus et cosinus ; les modèles récents utilisent des variantes qui encodent plutôt la distance entre les mots. Sans cette information, un Transformer ne saurait pas dans quel ordre sont les mots.

## Le Transformer {#transformer}
En 2017, une équipe de Google publie un article au titre devenu légendaire : *Attention Is All You Need*, « l'attention est tout ce dont vous avez besoin ». Elle y décrit le **Transformer**, une architecture sans aucune récurrence, construite autour de l'attention.

Un Transformer empile des **blocs** identiques, chacun composé de :

1. une couche d'**attention multi-têtes**, où chaque mot regarde les autres ;
2. un petit **réseau dense** (un perceptron multicouche), appliqué à chaque mot séparément ;
3. des **connexions résiduelles**, les raccourcis vus avec ResNet, et des **normalisations**, qui stabilisent l'entraînement de réseaux très profonds.

Les grands modèles de langage empilent des dizaines de ces blocs. Ceux qui génèrent du texte, comme les assistants, utilisent une attention **masquée** : chaque mot ne peut regarder que les mots **précédents**, jamais les suivants. Logique : pour prédire la suite d'une phrase, on n'a pas le droit de lire la réponse. L'article d'origine utilisait un encodeur (qui lit toute l'entrée) et un décodeur (qui écrit la sortie) pour la traduction ; les modèles comme GPT, Llama ou Gemma n'utilisent que la partie **décodeur**.

## Pourquoi le Transformer a tout changé {#paralleles}
Le Transformer a deux avantages décisifs sur les réseaux récurrents :

- il traite **tous les mots en parallèle** : pas besoin d'attendre l'étape précédente, la carte graphique calcule toute la phrase d'un coup. On a pu entraîner sur des milliers de milliards de mots ;
- il relie **directement** deux mots éloignés : le premier mot d'un long texte est à une seule étape d'attention du dernier. Plus de mémoire qui se dilue.

Et l'architecture s'est révélée remarquablement **extensible** : plus de couches, plus de données et plus de calcul donnent, de façon régulière, de meilleurs modèles. Son point faible : l'attention compare chaque mot à chaque autre mot, donc son coût grandit avec le **carré** de la longueur du texte. Doubler la longueur multiplie le calcul de l'attention par quatre. D'où les limites de **fenêtre de contexte** des modèles, que tu retrouveras plus loin.

:::archi
Avant 2017, les chercheurs empilaient des LSTM de plus en plus sophistiquées. Puis un article a dit, en substance : « et si on gardait juste l'attention ? ». Tout le monde a essayé. Tout le monde a adopté. Le titre était un peu fanfaron, mais il avait raison.
:::

## Dans l'usine Atlas {#usine}
L'assistant qui répondra bientôt aux questions des techniciens, à partir des manuels de maintenance, est un modèle de langage : un Transformer décodeur. Quand un technicien écrit « la presse vibre depuis qu'on a changé son moule, est-ce qu'il faut la recalibrer ? », l'attention relie « la » à « presse », « son » à « presse » et « recalibrer » à la presse, malgré la distance.

Et l'attention ne sert pas qu'au texte : des Transformers analysent aussi les images de l'œil de l'usine (les Vision Transformers) et les séries chronologiques des capteurs. La même idée, appliquée partout.

## En résumé {#resume}
- L'**attention** permet à chaque élément d'une séquence de regarder directement tous les autres, et de pondérer leur importance.
- Chaque mot a une **requête** (ce qu'il cherche), une **clé** (ce qu'il propose) et une **valeur** (ce qu'il transmet).
- Score = produit scalaire requête · clé, divisé par √d ; softmax ; somme pondérée des valeurs : softmax(Q · Kᵀ ÷ √d) · V.
- Plusieurs **têtes d'attention** captent plusieurs types de relations ; l'**encodage de position** donne l'ordre des mots.
- Le **Transformer** empile des blocs d'attention multi-têtes et de réseaux denses, avec connexions résiduelles. Pour générer du texte, l'attention est masquée.
- Il calcule en parallèle et relie directement les mots éloignés ; son coût grandit avec le carré de la longueur.

Prochain chapitre : les tokens et les embeddings, pour transformer le texte en vecteurs.
