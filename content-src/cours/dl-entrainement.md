## Apprendre, c'est réduire une erreur {#principe}
Un réseau de neurones peut avoir des milliers, des millions, voire des milliards de poids. Personne ne les règle à la main. Ils sont **appris** à partir d'exemples, avec une idée que tu connais depuis le monde sur les mathématiques : la **descente de gradient**.

Le principe tient en quatre temps, répétés des milliers de fois :

1. on donne des exemples au réseau, et il fait ses prédictions ;
2. on mesure à quel point il se trompe, avec une **fonction de perte** ;
3. on calcule, pour **chaque** poids, dans quel sens le bouger pour réduire cette perte : c'est le **gradient** ;
4. on bouge tous les poids d'un petit pas dans le bon sens.

Ce chapitre détaille chacun de ces temps. Rien de magique : le randonneur dans le brouillard, version des millions de dimensions.

## La fonction de perte {#perte}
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

## La passe avant {#passe-avant}
Pour calculer la perte, on fait passer les exemples dans le réseau, de l'entrée vers la sortie, couche après couche : c'est la **passe avant** (*forward pass*). Chaque couche reçoit les sorties de la précédente, calcule ses sommes pondérées, applique son activation et transmet le résultat. À la fin, on compare la sortie à l'étiquette, et on obtient la perte.

Pendant cette passe, on garde en mémoire les valeurs intermédiaires de chaque couche : elles serviront à la passe suivante, qui va dans l'autre sens.

## La rétropropagation {#retropropagation}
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

## La mise à jour : l'optimiseur {#optimiseur}
Une fois les gradients connus, l'**optimiseur** (*optimizer*) met à jour les poids. Le plus simple est la descente de gradient stochastique (*SGD*) :

w ← w − pas × gradient

Des variantes plus malines accélèrent et stabilisent l'apprentissage :

- le **momentum** : on garde une partie de l'élan des pas précédents, comme une bille qui roule dans une vallée et franchit les petites bosses sans s'arrêter ;
- **Adam** : chaque poids reçoit son propre pas, ajusté automatiquement selon l'historique de ses gradients. C'est le choix par défaut le plus courant, qui marche bien sans trop de réglages.

## Lots, itérations et époques {#lots-epoques}
Calculer le gradient sur un million d'exemples avant chaque pas serait très lent. Calculer sur un seul exemple à la fois serait trop bruité. On coupe la poire en deux : on travaille par **lots** (*mini-batches*) de 32, 64 ou 256 exemples.

- une **itération** : un lot passe dans le réseau (passe avant, perte, rétropropagation) et les poids sont mis à jour une fois ;
- une **époque** (*epoch*) : le réseau a vu **tous** les exemples d'entraînement une fois.

Avec 10 000 exemples et des lots de 100, une époque compte donc 100 itérations. Un entraînement dure souvent des dizaines d'époques, en mélangeant les exemples à chaque fois. Les lots ont un double avantage : ils remplissent bien la mémoire de la carte graphique, qui calcule tout le lot en parallèle, et le petit bruit qu'ils introduisent aide même le réseau à éviter de mauvais creux.

## Régler le pas d'apprentissage {#pas}
Le **pas d'apprentissage** reste le réglage le plus important de tout entraînement, pour les raisons vues avec le randonneur :

- **trop petit** : la perte descend, mais si lentement qu'après des heures, on est encore loin du but ;
- **trop grand** : chaque pas saute par-dessus le minimum ; la perte **oscille**, ou même **explose** ;
- **bien choisi** : la perte descend vite, puis se stabilise.

La **courbe de perte**, tracée époque après époque, se lit comme un électrocardiogramme : une pente douce et régulière est saine ; une courbe en dents de scie appelle un pas plus petit ; une courbe presque plate dès le début appelle un pas plus grand. En pratique, on fait souvent **varier** le pas au cours de l'entraînement : on monte doucement au début (l'échauffement, *warmup*), puis on le diminue petit à petit pour affiner la fin.

:::essaie
La station « La descente de gradient » du labo des neurones te fait chercher un pas d'apprentissage qui fait converger la perte, de façon stable, en 150 époques. Essaie aussi les mauvais pas, pour voir à quoi ressemblent une courbe trop lente et une courbe qui s'affole.
:::

## Les pièges de l'entraînement {#pieges}
Quelques difficultés classiques, et leurs remèdes :

- le **surapprentissage**, évidemment : on surveille la perte sur la **validation**, et on arrête l'entraînement quand elle remonte (l'arrêt précoce du monde sur le machine learning). Le **dropout** aide aussi : pendant l'entraînement, on éteint au hasard une partie des neurones à chaque itération, pour qu'aucun ne devienne indispensable ;
- la **disparition des gradients** : dans un réseau très profond, les gradients multipliés couche après couche peuvent devenir minuscules, et les premières couches n'apprennent plus. La ReLU, une bonne **initialisation** des poids et la **normalisation** des activations entre les couches limitent ce problème ;
- l'**explosion des gradients**, le problème inverse : on **écrête** alors les gradients trop grands ;
- les **données** : un réseau ne peut pas apprendre ce que ses exemples ne contiennent pas. Aucun réglage ne remplace de bonnes données.

## Dans l'usine Atlas {#usine}
Pour entraîner l'œil de l'usine, le réseau qui inspecte les pièces, l'équipe suit chaque entraînement sur un tableau de bord : la perte d'entraînement et la perte de validation, époque après époque.

Le premier essai, avec un pas de 0,1, a donné une courbe en dents de scie : pas trop grand. Avec 0,001 et l'optimiseur Adam, la perte descend régulièrement. À l'époque 18, la perte de validation remonte alors que celle d'entraînement continue de baisser : surapprentissage. L'arrêt précoce garde automatiquement les poids de l'époque 17, les meilleurs sur la validation.

## En résumé {#resume}
- Entraîner, c'est répéter : passe avant, **fonction de perte**, **rétropropagation**, mise à jour des poids.
- Perte : erreur quadratique pour la régression, **entropie croisée** (−ln de la probabilité de la bonne classe) pour la classification.
- La rétropropagation calcule tous les gradients en remontant, par la règle de la chaîne ; pour un neurone sigmoïde, le gradient par rapport à z vaut p − y.
- L'**optimiseur** met à jour les poids : SGD, momentum, Adam (le choix par défaut).
- On travaille par **lots** ; une **époque** = tous les exemples vus une fois.
- Le pas d'apprentissage se règle en lisant la courbe de perte ; dropout, arrêt précoce et normalisation évitent les pièges.

Prochain chapitre : PyTorch, la bibliothèque qui fait tout ça pour toi.
