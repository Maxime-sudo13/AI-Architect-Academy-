## Écrire les règles, ou les apprendre ? {#regles-ou-exemples}
Depuis le début de ta formation, tu écris des **règles** : « si la température dépasse 80 °C, alors alerte ». Tu donnes à l'ordinateur des règles et des données, il te rend des réponses. C'est la **programmation classique**.

Mais certaines règles sont impossibles à écrire. Essaie de décrire, avec des `if`, à quoi ressemble une rayure sur une pièce métallique photographiée : sa forme, sa couleur, sa taille, sous tous les éclairages, sur toutes les pièces... Tu y passerais ta vie.

Le **machine learning** (*apprentissage automatique*) inverse le problème. On donne à l'ordinateur des **données** et les **réponses attendues** (des milliers de photos, chacune marquée « rayure » ou « pas de rayure »), et c'est lui qui **apprend la règle**. Le résultat de cet apprentissage s'appelle un **modèle**.

```text
Programmation classique :  règles + données   →  réponses
Machine learning        :  données + réponses →  règles (le modèle)
```

:::archi
Quand j'étais petit robot, on m'a appris à reconnaître les chats en m'écrivant 4 000 règles. Je confondais encore les chats avec les coussins. Puis on m'a montré 10 000 photos de chats. Aujourd'hui, je reconnais les chats. Les coussins, je les évite.
:::

## Le vocabulaire de base {#vocabulaire}
Quelques mots reviennent dans tous les projets de machine learning :

- un **exemple** (*sample*) : une observation, comme une journée d'une machine ;
- les **caractéristiques** (*features*), notées X : les informations d'entrée de chaque exemple, comme la température moyenne, la vibration, les heures depuis la dernière maintenance ;
- l'**étiquette** (*label*), ou la **cible** (*target*), notée y : la réponse attendue, comme « panne dans les 7 jours : oui ou non » ;
- le **modèle** : la fonction qui calcule y à partir de X, avec ses **paramètres** (par exemple les poids d'un score pondéré) ;
- l'**entraînement** (*training*) : la phase où l'on ajuste les paramètres sur des exemples dont on connaît la réponse ;
- l'**inférence**, ou **prédiction** : l'utilisation du modèle entraîné sur de nouvelles données, dont on ne connaît pas encore la réponse.

Tu reconnais la matrice du monde précédent : un jeu de données, c'est une matrice X (une ligne par exemple, une colonne par caractéristique) et un vecteur y (une étiquette par exemple).

## L'apprentissage supervisé {#supervise}
Quand les exemples d'entraînement ont leur étiquette, on parle d'**apprentissage supervisé** (*supervised learning*) : un professeur a fourni les bonnes réponses. C'est la famille la plus utilisée en industrie. Elle se divise en deux :

- la **régression** prédit un **nombre** : la consommation d'énergie de demain, le nombre d'heures avant la panne d'un roulement ;
- la **classification** prédit une **catégorie** : conforme ou défectueuse, le type de défaut (rayure, bosse, fissure).

Le plus simple des modèles supervisés tient en une phrase : pour un nouvel exemple, cherche l'exemple d'entraînement **le plus proche**, et donne sa réponse. C'est la méthode des **plus proches voisins** (*nearest neighbors*) :

```python
exemples = [(60, "ok"), (75, "ok"), (95, "panne"), (110, "panne")]   # (température, étiquette)

def predire(x):
    temperature, etiquette = min(exemples, key=lambda e: abs(e[0] - x))
    return etiquette

print(predire(70), predire(100), predire(86))   # ok panne panne
```

Ici, `min(..., key=...)` cherche l'exemple qui minimise la distance à x. Le `lambda e: abs(e[0] - x)` est une petite fonction écrite en une ligne, sans nom : elle reçoit un exemple et renvoie sa distance à x.

## L'apprentissage non supervisé {#non-supervise}
Parfois, on n'a **pas** d'étiquettes : personne n'a annoté les données. L'**apprentissage non supervisé** (*unsupervised learning*) cherche alors une **structure** cachée dans les données :

- le **clustering** regroupe les exemples qui se ressemblent : trois façons de fonctionner pour une même machine, des familles de clients ;
- la **détection d'anomalies** repère ce qui ne ressemble à rien de connu : une vibration jamais vue ;
- la **réduction de dimension** résume beaucoup de caractéristiques en quelques-unes, par exemple pour dessiner les données en deux dimensions.

Il n'y a pas de « bonne réponse » à laquelle se comparer : c'est l'expert du métier qui juge si les groupes trouvés ont un sens.

## Et les autres familles {#autres}
Deux autres familles complètent le tableau :

- l'**apprentissage par renforcement** (*reinforcement learning*) : un agent agit dans un environnement, reçoit des **récompenses** ou des pénalités, et apprend par essais et erreurs la stratégie qui maximise ses récompenses. C'est ainsi qu'on entraîne des programmes à jouer, ou des robots à saisir des objets en simulation ;
- l'**apprentissage auto-supervisé** (*self-supervised learning*) : les étiquettes sont fabriquées à partir des données elles-mêmes. Un grand modèle de langage apprend en devinant le mot suivant de milliards de phrases : la « bonne réponse » est simplement le vrai mot suivant. Tu le verras en détail dans le monde sur le deep learning.

## Le vrai but : généraliser {#generaliser}
Un modèle qui récite parfaitement ses exemples d'entraînement n'a rien prouvé. Ce qui compte, c'est sa performance sur des données qu'il n'a **jamais vues** : sa capacité à **généraliser**. C'est la **généralisation** (*generalization*).

:::exemple
Un élève apprend par cœur les corrigés des exercices de l'année. Le jour de l'examen, les questions sont nouvelles : il est perdu. Un autre élève a compris la méthode : il réussit des exercices qu'il n'a jamais vus. Le premier a mémorisé, le second a généralisé. On veut des modèles du second genre.
:::

C'est pourquoi on évalue toujours un modèle sur des données mises de côté, qu'il n'a pas vues pendant l'entraînement. Tout un chapitre y sera consacré : la validation.

## Quand utiliser le machine learning ? {#quand}
Le machine learning est puissant, mais ce n'est pas la réponse à tout. Il est pertinent quand :

- la règle est trop complexe pour être écrite à la main (reconnaître un défaut sur une image) ;
- il existe des **données** en quantité et en qualité suffisantes, avec les étiquettes si l'on veut du supervisé ;
- une part d'erreur est **acceptable**, et on sait la mesurer et la gérer.

Il vaut mieux s'en passer quand une règle simple suffit et qu'on la connaît (« arrêt si une personne est détectée » : un `if` est plus sûr, plus rapide et plus facile à vérifier), quand il n'y a pas de données, ou quand la loi exige une décision parfaitement explicable.

:::retenir
Un bon architecte commence toujours par se demander : « une règle simple ferait-elle l'affaire ? ». Le meilleur modèle d'IA est parfois un `if` bien placé.
:::

## scikit-learn : fit et predict {#scikit}
En Python, la bibliothèque de référence du machine learning « classique » s'appelle **scikit-learn**. Tous ses modèles partagent la même interface, en deux méthodes :

```python sklearn
from sklearn.neighbors import KNeighborsClassifier

X = [[60, 2.0], [75, 2.4], [95, 6.1], [110, 7.0]]   # température, vibration
y = ["ok", "ok", "panne", "panne"]

modele = KNeighborsClassifier(n_neighbors=1)
modele.fit(X, y)                       # l'entraînement
print(modele.predict([[90, 5.5]]))     # l'inférence : ['panne']
```

`fit(X, y)` entraîne, `predict(X)` prédit. Remplacer ce modèle par un autre (une régression logistique, une forêt aléatoire) ne change que la ligne de création : tout le reste du code reste identique. C'est la même idée d'interface commune que dans le chapitre sur l'architecture logicielle.

## Dans l'usine Atlas : le prédicteur de pannes {#usine}
Le projet de ce monde est un **prédicteur de pannes**. Avant d'écrire une ligne de code, on cadre le problème avec le vocabulaire de ce chapitre :

- **la question** : cette machine tombera-t-elle en panne dans les 7 prochains jours ?
- **la famille** : apprentissage supervisé, car l'usine a un historique de pannes ; et **classification** (oui ou non). On aurait aussi pu prédire le nombre de jours avant la panne : une régression ;
- **un exemple** : une machine, un jour donné ;
- **les caractéristiques** : la température et la vibration moyennes des derniers jours, leurs tendances, les heures depuis la dernière maintenance, l'âge de la machine ;
- **l'étiquette** : y a-t-il eu une panne dans les 7 jours qui ont suivi ?
- **le critère de succès** : sur des données nouvelles, attraper au moins 9 pannes sur 10, sans noyer la maintenance sous les fausses alertes.

Les chapitres suivants te donneront chaque outil pour le construire.

## En résumé {#resume}
- Le **machine learning** apprend une règle (un modèle) à partir de données et de réponses, au lieu de l'écrire à la main.
- Vocabulaire : exemples, **caractéristiques** X, **étiquette** y, modèle et paramètres, entraînement, inférence.
- **Apprentissage supervisé** : avec étiquettes ; **régression** pour un nombre, **classification** pour une catégorie.
- **Non supervisé** : sans étiquettes ; clustering, détection d'anomalies, réduction de dimension. Il existe aussi le renforcement et l'auto-supervisé.
- Le vrai but est de **généraliser** à des données jamais vues.
- Avec scikit-learn : `fit(X, y)` pour entraîner, `predict(X)` pour prédire. Et parfois, une règle simple vaut mieux qu'un modèle.

Prochain chapitre : la régression, pour prédire une quantité.
