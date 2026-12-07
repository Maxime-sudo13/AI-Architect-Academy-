## Voir avant de calculer {#pourquoi}
En 1973, le statisticien Francis Anscombe a publié quatre petits jeux de données au tour de passe-passe célèbre : ils ont **exactement** la même moyenne, la même variance et la même corrélation. Sur le papier, ils sont identiques. Dessinés, ils n'ont rien à voir : le premier est un nuage de points ordinaire, le deuxième une courbe, le troisième une droite parfaite avec un intrus, le quatrième une colonne verticale avec un point isolé.

La leçon : les statistiques résument, mais elles **cachent** aussi. Un graphique révèle en une seconde une tendance, une valeur aberrante, deux groupes mélangés ou une relation en courbe que les chiffres ne montraient pas. Et c'est aussi le meilleur moyen de **communiquer** un résultat : un directeur d'usine retiendra un bon graphique, pas un tableau de cinquante chiffres.

:::retenir
Avant de calculer quoi que ce soit sur un jeu de données, **regarde-le**. Puis, quand tu as trouvé quelque chose, **montre-le** avec le graphique le plus simple possible.
:::

## Choisir le bon graphique {#choisir}
Le choix du graphique dépend de la **question** posée :

| La question | Le graphique |
|---|---|
| Comment ça évolue dans le temps ? | une **courbe** (*line chart*) |
| Quelle catégorie a le plus ou le moins ? | des **barres** (*bar chart*) |
| Comment les valeurs se répartissent-elles ? | un **histogramme** (*histogram*) ou une **boîte à moustaches** |
| Deux grandeurs sont-elles liées ? | un **nuage de points** (*scatter plot*) |
| Quelle part de chaque catégorie dans un total ? | des barres empilées (plutôt qu'un camembert) |

Le camembert a mauvaise réputation chez les spécialistes : l'œil humain compare très mal des angles, alors qu'il compare très bien des longueurs. Dès qu'il y a plus de trois parts, des barres sont plus lisibles.

Pour s'entraîner sans bibliothèque, on peut même tracer des barres en texte :

```python
rejets = {"presse": 12, "four": 30, "robot": 6}
maximum = max(rejets.values())
for machine, n in rejets.items():
    barre = "#" * round(n / maximum * 20)
    print(f"{machine:>7} | {barre} {n}")
```

Le `:>7` dans la f-string aligne le nom à droite sur 7 caractères : les barres partent toutes du même endroit, comme sur un vrai graphique.

## Tracer avec Matplotlib {#matplotlib}
La bibliothèque de graphiques de référence en Python s'appelle **Matplotlib** (Pandas et Seaborn s'appuient dessus). Quatre fonctions couvrent l'essentiel :

```python matplotlib
import matplotlib.pyplot as plt

plt.plot(heures, temperatures)              # une courbe
plt.bar(["presse", "four", "robot"], [12, 30, 6])   # des barres
plt.hist(longueurs, bins=30)                # un histogramme
plt.scatter(temperatures, defauts)          # un nuage de points

plt.title("Température du four, lundi")     # un titre qui dit ce qu'on regarde
plt.xlabel("Heure")
plt.ylabel("Température (°C)")              # toujours l'unité !
plt.savefig("four_lundi.png", dpi=150)
```

Avec Pandas, c'est encore plus court : `df.plot(x="horodatage", y="temperature")` ou `df["longueur"].hist(bins=30)`.

## Lire un histogramme {#histogramme}
Un **histogramme** découpe l'intervalle des valeurs en **classes** de même largeur (les *bins*), et dessine une barre par classe, dont la hauteur est le nombre de valeurs qui y tombent. Il montre la **forme** de la distribution :

- une cloche **symétrique** : une loi normale, le cas confortable ;
- une forme **asymétrique**, avec une longue traîne d'un côté : typique des temps de réponse ou des durées de pannes. La moyenne y est tirée vers la traîne : préfère la médiane ;
- **deux bosses** séparées (une distribution **bimodale**) : presque toujours deux populations mélangées. Deux moules, deux réglages, deux équipes, deux fournisseurs de matière ;
- une barre isolée loin des autres : des valeurs aberrantes, ou un capteur qui renvoie une valeur par défaut.

Le nombre de classes compte : trop peu, et on ne voit plus la forme ; trop, et on voit surtout du bruit. Commence autour de 20 à 30 classes, et ajuste.

## Un graphique honnête {#honnete}
Un graphique peut mentir, même avec des chiffres exacts. Les pièges classiques :

- **l'axe tronqué** : des barres dont l'axe vertical commence à 95 au lieu de 0 transforment un écart de 2 % en différence spectaculaire. Pour des barres, l'axe commence à zéro ;
- **les échelles différentes** entre deux graphiques côte à côte, qui empêchent de les comparer ;
- **la 3D décorative**, qui déforme les proportions sans rien apporter ;
- **les unités absentes** : « 80 », c'est 80 quoi ?
- **les couleurs illisibles** : près d'un homme sur douze distingue mal le rouge du vert. Ne repose pas une information **uniquement** sur cette différence.

Et le meilleur conseil : un **titre qui dit le message**. Plutôt que « Taux de rejet par machine », écris « Le four produit 3 fois plus de rejets que les autres machines ».

## Le tableau de bord {#tableau-de-bord}
Un **tableau de bord** (*dashboard*) rassemble sur un seul écran les informations nécessaires pour piloter une activité. Il réussit quand il répond aux questions de **son public**, et à elles seules :

- l'**opérateur** de ligne a besoin de l'instant présent : quelques **indicateurs clés** (*KPI*, *Key Performance Indicators*) comme la cadence, le taux de rejet du jour et les alertes en cours, mis à jour en continu ;
- le **directeur** a besoin de tendances : l'évolution sur des semaines, la comparaison des ateliers, les objectifs.

Les règles d'or : peu d'indicateurs, les plus importants en haut à gauche (là où l'œil commence sa lecture), les alertes impossibles à rater, et chaque chiffre accompagné de son unité et de sa date de mise à jour.

## Dans l'usine Atlas {#usine}
Le tableau de bord qualité de l'usine combine plusieurs graphiques, chacun pour une question :

- une **carte de contrôle** (la courbe des mesures, avec la moyenne et les limites à trois écarts-types) pour chaque machine ;
- un **histogramme** des longueurs de pièces. Le jour où il a montré deux bosses, l'équipe a découvert que deux moules, réglés différemment, alimentaient la même ligne ;
- des **barres** du nombre de rejets par machine, triées de la pire à la meilleure ;
- un **nuage de points** température contre défauts, qui a révélé que les défauts explosent au-delà de 215 °C.

## En résumé {#resume}
- Un graphique révèle ce que les statistiques cachent (le quartet d'Anscombe) : regarde avant de calculer.
- Évolution dans le temps : **courbe** ; comparaison de catégories : **barres** ; distribution : **histogramme** ; relation : **nuage de points**.
- Un histogramme à **deux bosses** signale deux populations mélangées.
- Un graphique honnête : barres partant de zéro, unités, échelles comparables, pas de 3D, un titre qui dit le message.
- Un **tableau de bord** sert un public précis avec quelques **indicateurs clés**.

Prochain chapitre : préparer les données, l'étape qui fait ou défait un modèle.
