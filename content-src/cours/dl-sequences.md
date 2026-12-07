## Quand l'ordre compte {#ordre}
« Le chien mord l'homme » et « l'homme mord le chien » contiennent exactement les mêmes mots. Pourtant, l'un est un fait divers banal, l'autre fait la une des journaux. Le sens dépend de l'**ordre**.

Beaucoup de données sont ainsi des **séquences** (*sequences*) : des éléments qui arrivent les uns après les autres, et dont l'ordre porte de l'information.

- le **texte** : une suite de mots ;
- les **séries chronologiques** : les mesures d'un capteur, minute après minute ;
- le **son** : une suite d'échantillons ;
- les **journaux** d'une machine : une suite d'événements.

Les réseaux vus jusqu'ici reçoivent une entrée de taille fixe, et ne savent rien de l'ordre. Une phrase peut avoir trois mots ou trois cents ; un signal de vibration peut durer dix secondes ou une heure. Il faut d'autres outils.

## Une première idée : les fenêtres glissantes {#fenetres}
La solution la plus simple consiste à découper la séquence en **fenêtres** de taille fixe : les n dernières valeurs deviennent les n caractéristiques d'un exemple. Tu as déjà fait ça avec la moyenne glissante du monde Python.

```python
def fenetres(serie, n):
    return [serie[i:i + n] for i in range(len(serie) - n + 1)]

temperatures = [70, 72, 75, 81, 90]
print(fenetres(temperatures, 3))   # [[70, 72, 75], [72, 75, 81], [75, 81, 90]]
```

Chaque fenêtre peut ensuite alimenter un réseau dense, ou un arbre de décision. C'est simple et souvent efficace. Mais la mémoire du modèle est limitée à la taille de la fenêtre : ce qui s'est passé avant est oublié. Et le modèle ne sait pas que la troisième valeur suit la deuxième : pour lui, ce ne sont que trois colonnes.

## Le réseau récurrent {#rnn}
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

## Dérouler le temps {#deroule}
Pour entraîner un RNN, on le **déroule** : on le dessine comme une longue chaîne de copies identiques, une par étape, chacune passant son état à la suivante. On obtient un réseau très profond, autant de couches que d'étapes, et on lui applique la rétropropagation habituelle. On parle de rétropropagation **à travers le temps**.

C'est là que les ennuis commencent. Pour qu'une erreur de la fin de la séquence corrige un poids grâce à un élément lu tout au début, le gradient doit remonter toutes les étapes, en étant **multiplié** à chaque passage. Si ces facteurs sont un peu plus petits que 1, le gradient fond : c'est la **disparition du gradient** (*vanishing gradient*). S'ils sont un peu plus grands que 1, il explose. Dans les deux cas, un RNN simple peine à apprendre des liens entre des éléments éloignés de plus de quelques dizaines d'étapes.

## LSTM et GRU : une mémoire avec des portes {#lstm}
En 1997, Sepp Hochreiter et Jürgen Schmidhuber ont proposé la **LSTM** (*Long Short-Term Memory*), une cellule récurrente dotée d'une vraie mémoire, contrôlée par trois **portes** :

- la **porte d'oubli** décide ce qu'il faut effacer de la mémoire ;
- la **porte d'entrée** décide ce qu'il faut y écrire de nouveau ;
- la **porte de sortie** décide ce qu'il faut transmettre à l'étape suivante.

Chaque porte est un petit neurone sigmoïde dont la sortie, entre 0 et 1, agit comme un robinet : 0 ferme, 1 ouvre. Tu reconnais l'esprit des portes logiques du premier monde, en version graduelle et apprise. Grâce à elles, l'information utile peut traverser de longues séquences sans s'effacer. La **GRU** (*Gated Recurrent Unit*) en est une version simplifiée, à deux portes, souvent aussi efficace.

## Les tâches sur les séquences {#taches}
Selon ce qu'on donne et ce qu'on attend, on distingue plusieurs formes de tâches :

- **plusieurs vers un** : une séquence en entrée, une étiquette en sortie. Classer une fenêtre de vibration en « normale » ou « anormale », deviner le sentiment d'un avis client ;
- **plusieurs vers plusieurs**, alignés : une sortie par élément. Étiqueter chaque mot d'une phrase, détecter l'instant exact d'une anomalie ;
- **séquence vers séquence** : une séquence en entrée, une autre séquence, de longueur différente, en sortie. Traduire une phrase, résumer un texte. Un premier réseau, l'**encodeur**, lit l'entrée et la résume ; un second, le **décodeur**, écrit la sortie élément par élément ;
- la **prévision** : prédire les prochaines valeurs d'une série, comme la température de la prochaine heure.

## Les limites des RNN {#limites}
Les RNN, et surtout les LSTM, ont dominé le traitement du texte et de la parole jusqu'au milieu des années 2010. Mais ils ont deux défauts profonds :

- ils sont **séquentiels** : pour calculer l'étape 100, il faut avoir calculé les 99 précédentes. Impossible de traiter tous les mots en parallèle sur une carte graphique, ce qui rend l'entraînement sur des milliards de mots très lent ;
- leur mémoire reste **imparfaite** : même avec des portes, l'information du début d'un long texte se dilue dans un seul vecteur d'état.

En 2017, une nouvelle idée a balayé ces deux limites d'un coup : laisser chaque mot **regarder directement** tous les autres. C'est l'**attention**, et elle fait l'objet du chapitre suivant.

:::archi
J'ai essayé de lire un roman à la façon d'un RNN : un mot après l'autre, en ne gardant en tête qu'un petit résumé. Arrivé au chapitre 12, j'avais oublié le nom du héros. Je comprends mieux pourquoi on a inventé l'attention.
:::

## Dans l'usine Atlas {#usine}
Les capteurs de vibration de la presse produisent un signal en continu. L'équipe le découpe en fenêtres de dix secondes, et un petit réseau LSTM classe chaque fenêtre : fonctionnement normal, ou signature de début d'usure. Le LSTM a appris à repérer de petits chocs réguliers, invisibles sur la moyenne, qui annoncent un roulement fatigué.

Un autre modèle de séquence prévoit la température du four pour la prochaine heure, à partir des dernières heures et du planning de production : le chauffage peut ainsi anticiper au lieu de réagir.

## En résumé {#resume}
- Une **séquence** est une donnée dont l'ordre porte du sens : texte, séries chronologiques, son.
- Les **fenêtres glissantes** transforment une séquence en exemples de taille fixe, avec une mémoire limitée.
- Un **réseau récurrent** lit la séquence élément par élément, avec les mêmes poids, et transporte un **état caché** : hₜ = tanh(w × xₜ + u × hₜ₋₁ + b).
- Déroulé dans le temps, il souffre de la **disparition du gradient** sur les longues séquences.
- **LSTM** et GRU ajoutent des portes (oubli, entrée, sortie) qui protègent la mémoire.
- Tâches : plusieurs vers un, plusieurs vers plusieurs, séquence vers séquence (encodeur-décodeur), prévision.
- Les RNN sont séquentiels et oublient : l'attention va régler ces deux problèmes.

Prochain chapitre : l'attention et le Transformer, le cœur des grands modèles de langage.
