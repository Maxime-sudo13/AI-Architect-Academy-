## Trouver des groupes sans réponses {#sans-etiquettes}
Jusqu'ici, chaque exemple avait sa bonne réponse : panne ou pas, conforme ou pas. Mais souvent, personne n'a étiqueté les données. L'usine a des millions de mesures de vibration, et aucune ne porte d'étiquette. Peut-on quand même en tirer quelque chose ?

Oui : on peut chercher des **groupes** d'exemples qui se ressemblent. C'est le **partitionnement**, plus connu sous son nom anglais, le **clustering**. Il fait partie de l'apprentissage **non supervisé** : pas de professeur, pas de bonnes réponses, seulement des données dans lesquelles on cherche une structure.

Quelques usages typiques :

- découvrir les **modes de fonctionnement** d'une machine (à vide, en charge normale, en surcharge) ;
- regrouper des clients aux comportements proches ;
- regrouper des documents qui parlent du même sujet ;
- repérer ce qui n'appartient à **aucun** groupe : une anomalie.

## L'algorithme des k-moyennes {#kmeans}
L'algorithme de clustering le plus célèbre s'appelle les **k-moyennes** (*k-means*). Chaque groupe est représenté par son centre, qu'on appelle un **centroïde** (*centroid*). L'algorithme alterne deux étapes très simples :

1. **choisir** le nombre de groupes k, et placer k centres de départ (souvent sur des points tirés au hasard) ;
2. **affecter** chaque point au centre le plus proche ;
3. **recalculer** chaque centre comme la **moyenne** des points de son groupe ;
4. **recommencer** les étapes 2 et 3 jusqu'à ce que plus rien ne bouge.

Voyons-le tourner sur des vibrations, en une dimension pour commencer :

```python
points = [1.0, 1.4, 1.2, 5.1, 4.8, 5.3, 9.0, 8.7]   # vibrations en mm/s
centres = [1.0, 5.0, 9.0]
for _ in range(5):
    groupes = [[] for _ in centres]
    for p in points:
        i = min(range(len(centres)), key=lambda c: abs(p - centres[c]))   # le centre le plus proche
        groupes[i].append(p)
    centres = [sum(g) / len(g) for g in groupes]
print([round(c, 2) for c in centres])   # [1.2, 5.07, 8.85] : trois modes de fonctionnement
```

En deux ou trois dimensions, c'est exactement la même chose, avec la distance entre vecteurs du monde précédent à la place de la simple différence.

## Combien de groupes ? {#choisir-k}
L'algorithme demande k, le nombre de groupes, mais comment le choisir quand on ne connaît pas la réponse ? Deux outils aident :

- la **méthode du coude** (*elbow method*) : on lance k-means pour k = 1, 2, 3... et on trace l'**inertie**, la somme des distances au carré entre chaque point et son centre. Elle baisse toujours quand k augmente (avec autant de groupes que de points, elle vaut zéro !), mais à partir d'un certain k, elle ne baisse presque plus : la courbe fait un **coude**. C'est souvent un bon choix ;
- le **score de silhouette** : pour chaque point, il compare la distance aux points de son groupe et celle aux points du groupe voisin. Plus il est proche de 1, mieux les groupes sont séparés.

Et surtout, le **sens métier** : si l'expert reconnaît dans trois groupes « à vide, en charge, en surcharge », c'est un argument plus fort que n'importe quel score.

## Les limites de k-means {#limites}
K-means est simple et rapide, mais il a ses caprices :

- il est **sensible à l'échelle** : il calcule des distances, donc une caractéristique exprimée en grands nombres (une température autour de 200) écrase les autres (une vibration autour de 2). On **standardise** toujours les caractéristiques avant, comme vu dans le chapitre sur la préparation des données ;
- il suppose des groupes plutôt **ronds** et de tailles comparables. Des groupes allongés ou imbriqués le trompent ; d'autres algorithmes, comme DBSCAN, s'en sortent mieux ;
- les **valeurs aberrantes** tirent les centres vers elles, puisqu'un centre est une moyenne ;
- le résultat dépend des **centres de départ** : on relance l'algorithme plusieurs fois, avec des départs différents, et on garde le meilleur résultat. Et on fixe la graine du hasard pour pouvoir le reproduire.

## Détecter des anomalies {#anomalies}
La **détection d'anomalies** (*anomaly detection*) cherche ce qui ne ressemble à rien de connu. C'est précieux justement quand les pannes sont trop rares, ou trop variées, pour en avoir des exemples étiquetés.

Une méthode simple s'appuie sur le clustering : on apprend les groupes du fonctionnement **normal**, puis on mesure, pour chaque nouvelle mesure, la distance à son centre le plus proche. Si elle est très éloignée de **tous** les centres, elle ne correspond à aucun mode connu : c'est une anomalie à examiner.

D'autres méthodes existent : le score z du chapitre sur les statistiques (pour une seule mesure), ou les forêts d'isolement (*isolation forest*), qui repèrent les points faciles à isoler du reste. Dans tous les cas, une anomalie n'est pas forcément une panne : c'est un **signal** qui mérite le regard d'un expert.

## Réduire les dimensions pour voir {#reduction}
Avec vingt capteurs, chaque mesure est un point en vingt dimensions : impossible à dessiner. Les méthodes de **réduction de dimension** résument les données en deux ou trois dimensions, en perdant le moins d'information possible.

La plus connue, l'**analyse en composantes principales** (ACP, ou *PCA*), cherche les directions dans lesquelles les données varient le plus, et projette les points sur les deux premières. Sur ce dessin en deux dimensions, on voit souvent apparaître les groupes et les points isolés d'un coup d'œil. C'est aussi un moyen de compresser des données avant de les donner à un autre modèle.

## Dans l'usine Atlas {#usine}
Sur six mois de mesures de vibration et de température de la presse, standardisées, le clustering en k-moyennes a trouvé trois groupes. L'équipe les a présentés aux régleurs, qui les ont reconnus aussitôt : la presse **à vide**, en **charge normale**, et en **gros emboutissage**.

Depuis, chaque nouvelle mesure est comparée aux trois centres. Si elle est trop loin de tous, une alerte « comportement inhabituel » part vers la maintenance. Cette alerte a déjà signalé deux débuts d'usure de roulement, des semaines avant la panne, sans que personne n'ait jamais étiqueté une seule mesure. Et les distances au centre le plus proche sont même devenues une nouvelle caractéristique du prédicteur de pannes.

## En résumé {#resume}
- Le **partitionnement** (clustering) regroupe des données sans étiquettes : c'est de l'apprentissage non supervisé.
- Les **k-moyennes** alternent deux étapes : affecter chaque point au **centroïde** le plus proche, puis recalculer chaque centroïde comme la moyenne de son groupe.
- On choisit k avec la méthode du coude, le score de silhouette, et surtout le sens métier.
- K-means exige des caractéristiques **standardisées**, préfère les groupes ronds et dépend des centres de départ.
- **Détection d'anomalies** : un point loin de tous les groupes connus mérite un examen.
- L'**ACP** réduit les dimensions pour visualiser ou compresser.

Prochain chapitre : le pipeline, pour assembler toutes les étapes sans fuite.
