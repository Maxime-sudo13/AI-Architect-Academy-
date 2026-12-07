## Une recette très précise {#definition}
Un **algorithme** (*algorithm*) est une suite d'étapes précises qui mène à un résultat. Le mot vient du nom d'un savant persan du IXe siècle, al-Khwârizmî, qui décrivait des méthodes de calcul pas à pas.

Tu en utilises tous les jours sans le savoir : une recette de cuisine, l'itinéraire du GPS, la notice de montage d'un meuble. Un algorithme a toujours :

- des **entrées** : ce qu'on lui donne (les ingrédients) ;
- des **étapes** : ce qu'il faut faire, dans l'ordre ;
- une **sortie** : le résultat (le gâteau).

Pour un ordinateur, chaque étape doit être **précise** : exécutable sans réfléchir ni interpréter. Et l'algorithme doit **se terminer** : une recette qui ne finit jamais ne nourrit personne.

:::archi
Une recette dit « salez à votre goût ». Un humain s'en sort. Moi, je reste planté devant la casserole, parce que je n'ai pas de goût. Pour un ordinateur, il faut écrire « ajoute 5 grammes de sel ». Une étape comme « faire au mieux » n'existe pas dans un algorithme.
:::

## Trois briques suffisent {#briques}
Bonne nouvelle : tous les algorithmes du monde, du plus simple au plus fou, sont construits avec seulement **trois briques**.

1. **La séquence** : faire les étapes l'une après l'autre, dans l'ordre. « Ouvre le fichier, lis les mesures, calcule la moyenne. »
2. **La condition** : choisir selon une question vrai ou faux. « SI la température dépasse 80, ALORS déclenche l'alerte. » C'est la logique du chapitre précédent.
3. **La répétition** (la **boucle**) : refaire des étapes plusieurs fois. « POUR chaque pièce, mesure-la. » ou « TANT QUE le réservoir n'est pas plein, ajoute de l'eau. »

Un programme de dix lignes ou de dix millions de lignes, c'est toujours ces trois briques, emboîtées les unes dans les autres. Comme les briques de construction : peu de formes différentes, une infinité de constructions.

## Le pseudo-code : écrire avant de coder {#pseudo-code}
Avant d'écrire du vrai code, on décrit souvent l'algorithme en **pseudo-code** (*pseudocode*) : un langage simple, à mi-chemin entre le français et la programmation. Il n'a pas de règles strictes : il doit juste être clair et précis.

Voici le calcul de la température moyenne d'une journée :

```text
total ← 0
nombre ← 0
POUR chaque mesure de la journée :
    total ← total + mesure
    nombre ← nombre + 1
SI nombre > 0 :
    RENVOYER total / nombre
SINON :
    RENVOYER « aucune mesure »
```

La flèche `←` veut dire « prend la valeur » : `total ← 0` met 0 dans la boîte nommée total. On retrouve nos briques : une séquence, une répétition (POUR) et une condition (SI).

Pourquoi écrire du pseudo-code au lieu de coder directement ? Parce qu'il permet de réfléchir à la **logique** sans se soucier de la syntaxe. On y repère les oublis (ici, le cas « aucune mesure », qui ferait diviser par zéro) avant d'avoir écrit la moindre ligne de code.

## Décomposer un problème {#decomposer}
Face à un gros problème, un bon développeur ne fonce pas. Il **découpe** : un grand problème devient plusieurs petits problèmes, chacun facile à résoudre. Puis, si besoin, chaque petit problème est découpé à son tour.

Exemple : « détecter les pièces défectueuses sur la ligne de production ». Dit comme ça, c'est intimidant. Découpé, ça devient :

1. prendre une photo de la pièce ;
2. préparer l'image (la recadrer, corriger la lumière) ;
3. repérer d'éventuels défauts sur l'image ;
4. décider : pièce bonne ou à rejeter ;
5. agir : pousser la pièce vers le bon bac ;
6. vérifier : la pièce est-elle dans le bon bac ?

Chaque étape est un petit algorithme, qu'on peut écrire et tester séparément.

## Un classique : trouver le plus grand {#maximum}
Voici un algorithme que tu réutiliseras souvent : trouver le plus grand nombre d'une liste. L'idée est celle d'un tournoi : on garde un champion provisoire, et chaque nouveau candidat qui le bat prend sa place.

1. Prendre le premier nombre comme **maximum provisoire**.
2. Parcourir les nombres suivants, un par un.
3. Si un nombre est plus grand que le maximum provisoire, il **devient** le maximum.
4. À la fin, renvoyer le maximum.

Suivons-le pas à pas sur la liste 12, 45, 7, 60, 33 :

| Nombre lu | Plus grand que le maximum ? | Maximum provisoire |
|---|---|---|
| 12 | (départ) | 12 |
| 45 | oui, 45 > 12 | 45 |
| 7 | non | 45 |
| 60 | oui, 60 > 45 | 60 |
| 33 | non | 60 |

Résultat : **60**. Ce tableau qui suit l'algorithme à la main s'appelle une **trace**. C'est le meilleur moyen de vérifier un algorithme... et de comprendre un bug.

## Chercher vite : la dichotomie {#dichotomie}
Comment trouver un nom dans une liste de un million de noms ? La méthode naïve : les regarder **un par un** depuis le début. Dans le pire des cas, il faut un million d'étapes.

Mais si la liste est **triée**, par ordre alphabétique par exemple, on peut faire beaucoup mieux. Tu connais le jeu « plus ou moins » ? Je pense à un nombre entre 1 et 100. Tu dis 50 ; je réponds « plus grand ». Tu dis 75 ; je réponds « plus petit ». À chaque question, tu élimines **la moitié** des possibilités. En 7 questions au plus, tu trouves.

C'est la **recherche dichotomique** (*binary search*) :

1. regarder l'élément du milieu ;
2. si c'est lui, c'est fini ;
3. sinon, garder seulement la moitié où il peut se trouver ;
4. recommencer avec cette moitié.

Et c'est redoutablement efficace, car chaque étape divise la taille par deux :

| Taille de la liste | Étapes, une par une (au pire) | Étapes par dichotomie (environ) |
|---|---|---|
| 100 | 100 | 7 |
| 1 000 | 1 000 | 10 |
| 1 000 000 | 1 000 000 | 20 |
| 1 000 000 000 | 1 000 000 000 | 30 |

Pourquoi 20 pour un million ? Parce qu'en divisant un million par deux vingt fois de suite, il ne reste plus qu'un seul élément : 2²⁰ vaut environ un million. Ce nombre d'étapes s'appelle le logarithme en base 2, noté log₂(n).

## Comparer des algorithmes : le coût {#cout}
Deux algorithmes peuvent donner le même résultat, mais pas à la même vitesse. On les compare par leur **coût**, ou leur **complexité** (*complexity*) : la façon dont le nombre d'étapes grandit quand les données grandissent.

- La recherche une par une a un coût **proportionnel** à n : deux fois plus de données, deux fois plus d'étapes.
- La dichotomie a un coût **logarithmique**, en log₂(n) : deux fois plus de données, une seule étape de plus !

Sur cent éléments, la différence ne se voit pas. Sur un milliard, c'est 30 étapes contre un milliard. En IA, où l'on manipule des millions d'images ou de documents, choisir le bon algorithme fait passer un calcul de plusieurs jours à quelques secondes.

## Dans l'usine Atlas : un pipeline est un algorithme {#usine}
Le système d'IA de l'usine est un grand algorithme, qu'on appelle un **pipeline** : capter l'image, la préparer, détecter les défauts, décider, agir sur le robot, vérifier le résultat. Exactement le découpage vu plus haut.

L'architecte le dessine d'abord sur papier, en pseudo-code et en schémas, bien avant la première ligne de code. Chaque étape a ses entrées et ses sorties, et se teste séparément. Quand quelque chose cloche, on sait ainsi dans quelle étape chercher.

## En résumé {#resume}
- Un **algorithme** est une suite d'étapes précises, avec des entrées et une sortie, qui se termine toujours.
- Trois briques suffisent : la **séquence**, la **condition** et la **répétition**.
- Le **pseudo-code** décrit la logique avant d'écrire le vrai code, pour repérer les erreurs tôt.
- On **décompose** un gros problème en petites étapes faciles à tester.
- La **recherche dichotomique**, sur une liste triée, divise l'espace de recherche par deux à chaque étape : environ 20 étapes pour un million d'éléments.

Prochain chapitre : les réseaux, pour que les machines se parlent entre elles.
