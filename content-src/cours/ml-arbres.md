## Un arbre de décision, une suite de questions {#arbre}
Tu connais le jeu des questions : « Est-ce un animal ? Oui. Vit-il dans l'eau ? Non. A-t-il des plumes ? Oui... » Chaque réponse oriente la question suivante, jusqu'à la réponse finale. Un **arbre de décision** (*decision tree*) fonctionne exactement ainsi :

```text
La vibration dépasse-t-elle 4,5 mm/s ?
├── oui → La température dépasse-t-elle 90 °C ?
│         ├── oui → PANNE probable
│         └── non → à surveiller
└── non → OK
```

Chaque question est un **nœud** ; chaque réponse finale est une **feuille**. Pour classer une machine, on part du haut (la **racine**) et on suit les réponses jusqu'à une feuille.

L'énorme avantage : un arbre se **lit**. Les techniciens comprennent ses règles, peuvent les discuter, et les reconnaissent souvent : « oui, une vibration forte avec une température élevée, c'est le roulement qui lâche ». De plus, un arbre n'a pas besoin que les caractéristiques soient à la même échelle, et il capture naturellement les relations non linéaires.

## Comment l'arbre choisit ses questions {#apprendre}
Personne n'écrit les questions à la main : l'arbre les **apprend** à partir des exemples. À chaque nœud, l'algorithme essaie toutes les questions possibles, c'est-à-dire chaque caractéristique avec chaque seuil (« vibration > 3 ? », « vibration > 4,5 ? », « température > 90 ? »...), et garde celle qui **sépare le mieux** les classes : celle après laquelle chaque côté est le plus « pur » possible, avec presque uniquement des pannes d'un côté et presque uniquement des machines saines de l'autre.

Puis il recommence sur chaque côté, jusqu'à des feuilles pures, ou jusqu'à une limite fixée à l'avance. On dit que l'algorithme est **glouton** (*greedy*) : à chaque étape, il prend la meilleure question du moment, sans revenir en arrière.

## L'impureté de Gini {#gini}
Pour mesurer la « pureté » d'un groupe d'exemples, on utilise souvent l'**impureté de Gini** (*Gini impurity*) :

Gini = 1 − (somme des carrés des proportions de chaque classe)

- un groupe **pur**, avec une seule classe (100 % de pannes) : Gini = 1 − 1² = **0** ;
- un groupe **mélangé à 50/50** : Gini = 1 − (0,5² + 0,5²) = **0,5**, le maximum pour deux classes.

```python
def gini(etiquettes):
    n = len(etiquettes)
    return 1 - sum((etiquettes.count(c) / n) ** 2 for c in set(etiquettes))

print(gini(["panne", "panne", "panne"]))      # 0.0 : pur
print(gini(["panne", "ok"]))                  # 0.5 : le grand mélange
print(round(gini(["panne", "ok", "ok"]), 3))  # 0.444
```

Pour juger une question, on calcule le Gini de chaque côté, **pondéré** par le nombre d'exemples de chaque côté. La meilleure question est celle qui donne le Gini pondéré le plus bas.

## Profondeur et surapprentissage {#profondeur}
Laissé libre, un arbre continue de poser des questions jusqu'à isoler chaque exemple dans sa propre feuille : il apprend tout par cœur. C'est le surapprentissage du chapitre précédent, à l'état pur.

On le freine avec des **hyperparamètres** :

- `max_depth` : la profondeur maximale, c'est-à-dire le nombre maximal de questions à la suite ;
- `min_samples_leaf` : le nombre minimal d'exemples dans une feuille. Une règle tirée de deux exemples seulement n'est pas fiable.

On choisit ces valeurs sur le jeu de validation. Un arbre seul reste un modèle à forte variance : un petit changement dans les données peut changer complètement ses premières questions. D'où l'idée de génie de la section suivante.

## La forêt aléatoire {#foret}
Si un arbre seul est instable, pourquoi ne pas en faire **pousser des centaines** et les faire **voter** ? C'est la **forêt aléatoire** (*random forest*). Pour que les arbres ne soient pas tous identiques, on introduit du hasard :

- chaque arbre s'entraîne sur un **échantillon tiré au hasard** des données (avec remise) ;
- à chaque nœud, il ne peut choisir sa question que parmi un **sous-ensemble aléatoire** des caractéristiques.

Chaque arbre est imparfait, mais leurs erreurs sont différentes et se compensent. La prédiction finale est le **vote majoritaire** des arbres (ou la moyenne de leurs prédictions, en régression). C'est la sagesse des foules : la moyenne de nombreux avis indépendants est souvent meilleure que le meilleur avis isolé. La variance chute, et la forêt est l'un des modèles les plus robustes qui existent.

```python
votes = ["panne", "ok", "panne", "panne", "ok"]   # les prédictions de 5 arbres
print(max(set(votes), key=votes.count))           # panne : le vote majoritaire
```

## Le gradient boosting {#boosting}
Le **gradient boosting** combine aussi de nombreux arbres, mais d'une tout autre façon : **en série**. Chaque nouvel arbre, petit et simple, est entraîné pour **corriger les erreurs** de tous les arbres précédents. Le premier fait une prédiction grossière ; le deuxième apprend ce que le premier a raté ; le troisième corrige ce qu'il reste ; et ainsi de suite, pendant des centaines d'arbres.

:::exemple
La forêt aléatoire, c'est un comité de cent experts qui votent chacun de leur côté. Le boosting, c'est une chaîne de correcteurs : le premier écrit un brouillon, le deuxième corrige ses fautes, le troisième corrige ce qui reste, et le texte s'améliore à chaque passage.
:::

Les bibliothèques **XGBoost**, **LightGBM** et **CatBoost** en sont des versions très optimisées. Sur les données en **tableau** (des lignes et des colonnes, comme les mesures de capteurs), le gradient boosting est souvent le modèle le plus performant, et il gagne régulièrement les compétitions de data science. Il demande en revanche plus de réglages qu'une forêt : le nombre d'arbres, leur profondeur, et un pas d'apprentissage qui dose la correction apportée par chaque arbre.

## Quelles caractéristiques comptent ? {#importance}
Les modèles à base d'arbres indiquent l'**importance** de chaque caractéristique : à quel point elle a servi à faire de bonnes séparations. C'est précieux pour comprendre le modèle, et pour en discuter avec le métier.

Deux précautions cependant. Deux caractéristiques très corrélées (la vibration du jour et sa moyenne sur trois jours) se partagent l'importance, et chacune paraît moins utile qu'elle ne l'est. Et une caractéristique importante n'est pas forcément une **cause** : souviens-toi, corrélation n'est pas causalité. Des méthodes comme SHAP permettent d'aller plus loin et d'expliquer chaque prédiction individuelle : « cette machine est signalée surtout à cause de sa vibration en hausse ».

## Dans l'usine Atlas {#usine}
Pour le prédicteur de pannes, l'équipe a comparé trois modèles sur le même protocole de validation :

| Modèle | Rappel | Précision |
|---|---|---|
| régression logistique | 85 % | 24 % |
| forêt aléatoire | 89 % | 29 % |
| gradient boosting | 92 % | 31 % |

Le gradient boosting l'emporte, et c'est lui qui part en production. Mais un petit arbre de profondeur 3, moins performant, a été gardé pour **expliquer** les grandes règles aux techniciens, qui s'en servent même pour former les nouveaux arrivants. Et l'importance des caractéristiques a confirmé l'intuition de l'atelier : la tendance de la vibration passe avant tout le reste.

## En résumé {#resume}
- Un **arbre de décision** enchaîne des questions (nœuds) jusqu'à une réponse (feuille) ; il se lit facilement.
- Il choisit à chaque nœud la question qui sépare le mieux les classes, mesurée par l'**impureté de Gini** : 0 pour un groupe pur, 0,5 pour un mélange 50/50.
- Un arbre trop profond surapprend : on limite `max_depth` et `min_samples_leaf`.
- La **forêt aléatoire** fait voter des centaines d'arbres entraînés sur des données et des caractéristiques tirées au hasard.
- Le **gradient boosting** enchaîne des arbres qui corrigent chacun les erreurs des précédents ; souvent le meilleur sur les données en tableau.
- L'importance des caractéristiques aide à comprendre le modèle, sans prouver de causalité.

Prochain chapitre : le clustering, pour trouver des groupes sans aucune étiquette.
