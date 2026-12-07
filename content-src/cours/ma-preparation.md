## Des données sales, un modèle bête {#qualite}
Les informaticiens ont une formule : « *garbage in, garbage out* ». Des déchets en entrée donnent des déchets en sortie. Un modèle d'IA n'invente rien : il apprend ce que contiennent ses données, **erreurs comprises**. Un capteur qui renvoie 0 quand il est débranché, et le modèle apprendra que la machine refroidit d'un coup avant chaque panne.

Les praticiens disent souvent qu'ils passent la majeure partie de leur temps à **préparer les données**, et une petite partie seulement à entraîner des modèles. Ce n'est pas du temps perdu : c'est là que se joue la qualité.

Une donnée de qualité est :

- **complète** : pas de trous inexpliqués ;
- **valide** : des valeurs possibles (pas de température de −999 °C) ;
- **cohérente** : la même chose s'écrit toujours de la même façon, dans la même unité ;
- **à jour** et **unique** : pas de doublons.

## Explorer d'abord {#explorer}
Avant de corriger quoi que ce soit, on **inspecte**, avec les outils des chapitres précédents :

1. le **type** de chaque colonne : des nombres lus comme du texte trahissent des cellules bizarres ;
2. le **nombre de valeurs manquantes** par colonne ;
3. les **distributions** : `describe()`, des histogrammes, des boîtes à moustaches ;
4. les **valeurs distinctes** des colonnes de catégories : combien de façons d'écrire « presse » ?
5. les **doublons** ;
6. et quelques **lignes au hasard**, lues à l'œil. Rien ne remplace ce regard.

Note tout ce que tu trouves. Chaque correction sera une décision, et une décision se justifie.

## Les valeurs manquantes {#manquantes}
Une valeur manque rarement « par hasard ». Le capteur était débranché, l'opérateur n'a pas rempli le champ, la machine était à l'arrêt. **Comprendre pourquoi** guide la solution. Les options principales :

- **supprimer** les lignes incomplètes : simple, mais on perd de l'information, et on peut fausser les résultats si les trous ne sont pas dus au hasard ;
- **imputer**, c'est-à-dire remplacer par une valeur plausible : la **médiane** de la colonne (robuste), la valeur la plus fréquente pour une catégorie ;
- pour une **série chronologique**, reporter la dernière valeur connue, ou **interpoler** entre les valeurs voisines ;
- **ajouter une colonne indicatrice** « valeur imputée : oui/non », pour que le modèle sache qu'il y avait un trou. Le fait même qu'une valeur manque est parfois une information !

```python
import statistics

mesures = [72.5, None, 74.0, 73.5, None, 75.0]
presentes = [m for m in mesures if m is not None]
med = statistics.median(presentes)
imputees = [m if m is not None else med for m in mesures]
indicateur = [m is None for m in mesures]
print(imputees)     # les trous remplacés par la médiane, 73.75
print(indicateur)   # [False, True, False, False, True, False]
```

On teste l'absence de valeur avec `is None`, pas avec `== None` : c'est la convention en Python.

:::attention
On n'impute **jamais** la valeur que le modèle doit prédire. Une pièce dont on ignore si elle était défectueuse ne peut pas servir d'exemple « défectueux » ou « sain » inventé : on la retire de l'entraînement.
:::

## Les valeurs aberrantes {#aberrantes}
Une **valeur aberrante** (*outlier*) s'écarte fortement des autres. On la repère avec les outils du chapitre sur les statistiques : un score z au-delà de 3, ou la règle de l'écart interquartile.

Mais attention, une valeur aberrante n'est pas forcément une erreur. Deux cas très différents :

- une **erreur** de mesure : 999 °C sur une presse qui travaille à 70 °C, un poids négatif. On la corrige si on peut, sinon on la retire (ou on la traite comme une valeur manquante) ;
- un **événement réel** et rare : un vrai pic de température juste avant une panne. Le supprimer, ce serait effacer exactement ce que le modèle de prédiction de pannes doit apprendre !

Seule la connaissance du **métier** permet de trancher. Une troisième option consiste à **écrêter** (*clip*) : ramener les valeurs extrêmes à une limite raisonnable, pour qu'elles ne dominent pas les calculs.

## Doublons et incohérences {#doublons}
Les données réelles regorgent de petites incohérences, invisibles jusqu'au jour où elles faussent tout :

- la même machine écrite de trois façons : « Presse-01 », « presse-01 », « Presse-01 » avec un espace à la fin. Pour l'ordinateur, ce sont trois machines différentes ! On harmonise : `strip()` et `lower()` ;
- des **unités** mélangées : des températures en °C et d'autres en °F dans la même colonne ;
- des **formats de date** différents : « 07/12/2026 » (à la française) et « 12/07/2026 » (à l'américaine) désignent deux jours différents ;
- des **doublons** : la même mesure enregistrée deux fois, qui pèse alors double dans les calculs.

```python
noms = ["Presse-01", "presse-01", "Presse-01 ", "Four-02"]
propres = [n.strip().lower() for n in noms]
print(sorted(set(propres)))   # ['four-02', 'presse-01'] : deux machines, et non quatre
```

## Encoder les catégories {#encodage}
Les modèles ne comprennent que des nombres. Comment transformer la colonne « machine » (presse, four, robot) ? Deux méthodes, et un piège :

- l'**encodage ordinal** remplace chaque catégorie par un entier : presse = 0, four = 1, robot = 2. Il convient quand les catégories ont un **ordre** naturel (« faible » < « moyen » < « fort »). Pour des machines, c'est un piège : le modèle croirait que le robot est « deux fois plus » que le four, ou que le four est « entre » la presse et le robot ;
- l'**encodage one-hot** crée une colonne 0/1 par catégorie, sans inventer d'ordre. Chaque ligne a un seul 1, dans la colonne de sa catégorie.

```python
machines = ["four", "presse", "four", "robot"]
categories = sorted(set(machines))                 # ['four', 'presse', 'robot']
one_hot = [[1 if m == c else 0 for c in categories] for m in machines]
for m, ligne in zip(machines, one_hot):
    print(f"{m:>6} {ligne}")
```

## Mettre à l'échelle : normalisation et standardisation {#normalisation}
La température du four tourne autour de 200, la vibration autour de 2. Pour un modèle qui calcule des distances ou qui apprend par descente de gradient, la température « pèse » cent fois plus, juste à cause de son unité ! On remet donc les colonnes à une **échelle comparable** :

- la **normalisation min-max** ramène chaque colonne entre 0 et 1 : (x − min) ÷ (max − min) ;
- la **standardisation** donne à chaque colonne une moyenne de 0 et un écart-type de 1 : (x − moyenne) ÷ écart-type. C'est le score z du chapitre sur les statistiques.

```python
def min_max(valeurs):
    lo, hi = min(valeurs), max(valeurs)
    return [round((x - lo) / (hi - lo), 3) for x in valeurs]

print(min_max([200, 210, 220]))   # [0.0, 0.5, 1.0]
print(min_max([1.5, 2.0, 3.5]))   # [0.0, 0.25, 1.0]
```

:::retenir
Les paramètres de la mise à l'échelle (minimum, maximum, moyenne, écart-type) se calculent sur les données d'**entraînement** seulement, puis s'appliquent tels quels aux nouvelles données. Les calculer sur toutes les données, y compris celles qui servent à évaluer le modèle, c'est laisser fuiter de l'information : tu verras pourquoi c'est grave dans le monde sur le machine learning.
:::

## Dans l'usine Atlas : préparer les données du prédicteur de pannes {#usine}
Le prochain monde construira un prédicteur de pannes. Sa préparation des données est un script versionné, qui enchaîne :

1. lire les mesures brutes, sans jamais les modifier sur place (la règle du rangement de projet) ;
2. harmoniser les noms de machines et convertir les températures en °C ;
3. retirer les doublons ;
4. traiter les trous : interpolation pour les coupures courtes, indicateur pour les longues ;
5. marquer les valeurs impossibles comme manquantes, mais **garder** les vrais pics ;
6. encoder les machines en one-hot, et standardiser les mesures avec les paramètres de l'entraînement ;
7. écrire les données propres dans leur propre dossier, avec un rapport de ce qui a été corrigé.

Chaque étape est une fonction testée. Ainsi, quand de nouvelles données arrivent, elles subissent **exactement** le même traitement.

## En résumé {#resume}
- Des données sales font des modèles faux : on vise des données complètes, valides, cohérentes et sans doublons.
- On **explore** d'abord : types, valeurs manquantes, distributions, valeurs distinctes, quelques lignes à l'œil.
- **Valeurs manquantes** : supprimer, imputer (médiane), interpoler, ajouter un indicateur ; jamais imputer la cible.
- Une **valeur aberrante** peut être une erreur ou un vrai événement : le métier tranche.
- Harmoniser le texte, les unités et les dates ; retirer les doublons.
- **Encodage one-hot** pour les catégories sans ordre ; ordinal seulement s'il existe un ordre.
- **Normalisation** min-max ou **standardisation**, avec des paramètres calculés sur l'entraînement seulement.

Fin du monde des mathématiques et des données ! Prochaine étape : le Boss, puis le projet du tableau de bord qualité.
