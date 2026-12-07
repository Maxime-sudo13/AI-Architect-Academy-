## Apprendre par cœur {#par-coeur}
Le chapitre sur la validation l'a montré : un modèle peut briller sur ses données d'entraînement et décevoir sur des données nouvelles. Ce phénomène porte un nom, le **surapprentissage** (*overfitting*) : le modèle a appris **par cœur** ses exemples, y compris leurs détails sans importance et leur **bruit** (les petites erreurs de mesure, les coïncidences), au lieu d'en extraire les règles générales.

Le défaut inverse existe aussi : le **sous-apprentissage** (*underfitting*). Le modèle est trop simple pour capturer la vraie relation. Il se trompe partout, même sur ses données d'entraînement.

:::exemple
Pour apprendre à reconnaître les chiens, un enfant qui sous-apprend retient « quatre pattes » : il prend aussi les chats et les tables pour des chiens. Un enfant qui surapprend retient « Rex, le labrador beige du voisin, avec une tache sur l'oreille » : il ne reconnaît aucun autre chien. Celui qui apprend bien retient « quatre pattes, des oreilles, une truffe, il aboie » : il reconnaît les chiens qu'il n'a jamais vus.
:::

## Reconnaître le surapprentissage {#symptomes}
Le diagnostic se fait en comparant deux scores : celui obtenu sur l'**entraînement**, et celui obtenu sur la **validation**.

| Entraînement | Validation | Diagnostic |
|---|---|---|
| 99 % | 70 % | **surapprentissage** : un grand écart entre les deux |
| 62 % | 60 % | **sous-apprentissage** : les deux sont mauvais |
| 93 % | 91 % | un bon équilibre |

Un grand écart entre l'entraînement et la validation est le signe typique du surapprentissage. Deux scores faibles et proches signalent le sous-apprentissage.

## Biais et variance {#biais-variance}
Les statisticiens décrivent ces deux défauts avec deux mots :

- le **biais** (*bias*) est l'erreur **systématique** d'un modèle trop simple : il rate la vraie relation, quelles que soient les données qu'on lui donne. Biais élevé = sous-apprentissage ;
- la **variance** (*variance*) est la **sensibilité** du modèle aux données d'entraînement précises qu'il a reçues : entraîné sur un autre échantillon, il aurait donné un résultat très différent. Variance élevée = surapprentissage.

:::exemple
Imagine des fléchettes. Un joueur à fort biais groupe ses fléchettes, mais toutes à côté du centre : il vise mal, toujours de la même façon. Un joueur à forte variance les éparpille partout autour du centre : en moyenne il vise juste, mais chaque lancer est imprévisible. On veut un joueur précis et régulier : faible biais et faible variance.
:::

Le problème, c'est que les deux s'opposent. Rendre un modèle plus souple réduit son biais, mais augmente sa variance. C'est le **compromis biais-variance** : on cherche le juste milieu.

## La complexité du modèle {#complexite}
Ce juste milieu dépend de la **complexité** du modèle : le nombre de paramètres, la profondeur d'un arbre, le degré d'une courbe.

Imagine qu'on veuille relier dix mesures par une courbe :

- une **droite** est trop rigide si la vraie relation est courbe : sous-apprentissage ;
- une courbe **douce** suit la tendance : bon équilibre ;
- une courbe **très tordue** passe exactement par les dix points, en zigzaguant entre eux : erreur nulle sur l'entraînement, mais prédictions absurdes entre les points. C'est le surapprentissage parfait.

Si l'on trace l'erreur en fonction de la complexité, l'erreur d'entraînement **baisse toujours** (plus le modèle est souple, mieux il colle à ses exemples), tandis que l'erreur de validation **baisse puis remonte**, en forme de U. Le meilleur modèle est au fond du U.

## La régularisation {#regularisation}
La **régularisation** (*regularization*) est une famille de techniques qui freinent le modèle pour l'empêcher de trop coller à ses données :

- **pénaliser les grands poids** : on ajoute à l'erreur une pénalité qui grandit avec la taille des poids. La régularisation **L2** (ou *ridge*) ajoute λ × la somme des carrés des poids ; la **L1** (ou *lasso*) ajoute λ × la somme de leurs valeurs absolues, et pousse même certains poids à zéro. L'hyperparamètre λ règle la force du frein ;
- **l'arrêt précoce** (*early stopping*) : pendant l'entraînement, on surveille l'erreur de validation, et on s'arrête quand elle recommence à monter ;
- **limiter la structure** : une profondeur maximale pour un arbre, moins de caractéristiques ;
- pour les réseaux de neurones, le *dropout*, que tu verras plus tard.

```python
def perte_regularisee(mse, poids, lam):
    return mse + lam * sum(w ** 2 for w in poids)

print(perte_regularisee(2.0, [1, 2], 0.1))     # 2.0 + 0.1 × (1 + 4) = 2.5
print(perte_regularisee(2.0, [10, 20], 0.1))   # 52.0 : les grands poids coûtent cher
```

Le modèle doit maintenant trouver un compromis : bien coller aux données, **sans** utiliser de poids énormes. Il garde les tendances fortes et ignore les détails fragiles.

## Plus de données, meilleures données {#donnees}
Le remède le plus efficace contre le surapprentissage reste souvent le plus simple : **plus de données**. Avec dix exemples, une courbe tordue peut tous les apprendre par cœur ; avec dix mille, elle est obligée de capturer la vraie tendance. Plus de données réduit la variance.

Quand on ne peut pas collecter plus, d'autres pistes existent :

- l'**augmentation de données** (*data augmentation*) : fabriquer de nouveaux exemples réalistes à partir des existants, par exemple en tournant ou en éclairant différemment les photos de pièces ;
- **retirer les caractéristiques inutiles**, qui n'apportent que du bruit ;
- **nettoyer les étiquettes** : un modèle qui apprend des erreurs d'étiquetage apprend des absurdités.

## Les courbes d'apprentissage {#courbes}
Pour choisir le bon remède, on trace les **courbes d'apprentissage** (*learning curves*) : le score d'entraînement et le score de validation, en fonction de la quantité de données d'entraînement.

- **Les deux courbes se rejoignent à un niveau trop bas** : le modèle sous-apprend. Ajouter des données ne servira à rien ; il faut un modèle plus riche ou de meilleures caractéristiques.
- **Un écart persiste entre les deux** : le modèle surapprend. Plus de données, de la régularisation ou un modèle plus simple aideront.
- **Les courbes se rejoignent à un bon niveau** : bravo, le modèle est bien réglé.

Ce diagnostic évite des semaines de travail dans la mauvaise direction : collecter des données pendant trois mois pour un modèle qui sous-apprend, c'est fatigant et parfaitement inutile.

## Dans l'usine Atlas {#usine}
La première version du prédicteur de pannes utilisait un arbre de décision très profond. En entraînement : 98 % de rappel. En validation : 61 %. Surapprentissage flagrant. En examinant l'arbre, l'équipe a découvert qu'il avait appris à reconnaître des machines précises, par de petits détails propres à chacune, plutôt que les signes généraux d'une panne.

Le plan de correction : limiter la profondeur des arbres, valider par groupes de machines (pour détecter ce genre de triche), ajouter un an d'historique, et retirer les caractéristiques qui identifiaient trop directement une machine. Les courbes d'apprentissage ont ensuite confirmé que les deux scores se rejoignaient, autour de 90 %.

## En résumé {#resume}
- **Surapprentissage** : le modèle apprend par cœur, bruit compris ; il réussit l'entraînement mais échoue en validation.
- **Sous-apprentissage** : le modèle est trop simple et se trompe partout.
- **Biais** élevé = trop simple ; **variance** élevée = trop sensible aux données. Le compromis biais-variance cherche le juste milieu.
- L'erreur de validation trace un U en fonction de la complexité.
- **Régularisation** : pénalités L2 et L1 sur les poids, arrêt précoce, modèles plus contraints.
- Plus de données réduit la variance ; les **courbes d'apprentissage** disent quel remède choisir.

Prochain chapitre : les arbres de décision et leurs forêts, des modèles redoutables sur les données en tableau.
