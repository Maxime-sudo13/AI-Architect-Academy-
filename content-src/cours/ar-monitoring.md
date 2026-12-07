## Un modèle se dégrade en silence {#pourquoi}
Quand un logiciel classique tombe en panne, ça se voit : une erreur s'affiche, une page ne répond plus. Un modèle d'IA, lui, tombe en panne **en silence**. Il continue de répondre, avec la même assurance, mais ses réponses deviennent peu à peu moins bonnes. Aucune erreur, aucune alarme : juste des pannes que le prédicteur ne voit plus venir, des défauts que l'œil de l'usine laisse passer.

Pourquoi ? Parce que le monde change, et que le modèle a appris sur le monde d'**hier**. Un nouveau fournisseur de matière, un capteur remplacé, un nouveau modèle de presse, l'été qui succède à l'hiver : les données d'aujourd'hui ne ressemblent plus tout à fait à celles de l'entraînement.

La **surveillance** (*monitoring*) d'un système d'IA doit donc regarder deux choses : la santé **technique** du service, comme pour n'importe quel logiciel, et la santé **statistique** du modèle : ses données d'entrée et ses performances réelles.

## Les signaux techniques {#signaux}
Pour la santé technique, quatre signaux résument l'essentiel. Les ingénieurs de Google les ont appelés les **signaux en or** (*golden signals*) :

- la **latence** : combien de temps prennent les requêtes ;
- le **trafic** : combien de requêtes arrivent par seconde ;
- les **erreurs** : quelle part de requêtes échoue ;
- la **saturation** : à quel point les ressources sont pleines (processeur, mémoire, GPU, file d'attente).

Pour la latence, la **moyenne** est trompeuse : quelques requêtes très lentes se noient dans la masse. On regarde plutôt les **percentiles** du monde sur les statistiques : la médiane (p50), le p95 et le p99. « Le p95 vaut 900 ms » veut dire : 95 % des requêtes répondent en moins de 900 ms, et 5 % des utilisateurs attendent plus.

```python
import math

def percentile(valeurs, p):
    tries = sorted(valeurs)
    rang = math.ceil(p / 100 * len(tries))      # la méthode du rang le plus proche
    return tries[rang - 1]

latences = [120, 130, 110, 140, 900, 125, 135, 128, 132, 118,
            121, 119, 127, 133, 126, 124, 122, 129, 131, 2500]   # en millisecondes
print(round(sum(latences) / len(latences), 1), percentile(latences, 50), percentile(latences, 95))
# 283.5 127 900 : la moyenne ne décrit personne ; le p95 révèle les lenteurs
```

## La dérive des données {#derive-donnees}
La **dérive des données** (*data drift*) se produit quand la **distribution des entrées** change : les températures montent avec l'été, un nouveau capteur mesure avec un léger décalage, un nouveau type de pièce apparaît. Le modèle reçoit des données qu'il connaît mal.

Bonne nouvelle : on peut la détecter **sans attendre** de connaître les bonnes réponses, simplement en comparant les entrées récentes à celles de l'entraînement :

- comparer les moyennes et les écarts-types de chaque caractéristique ;
- comparer les **distributions** entières. Un indicateur très utilisé en industrie s'appelle le **PSI** (*Population Stability Index*) : on découpe les valeurs en classes, comme pour un histogramme, et on compare la part des données dans chaque classe, hier et aujourd'hui.

```python
import math

def psi(attendu, observe):
    """attendu et observe : la part des données dans chaque classe (chacune somme à 1)."""
    return sum((o - a) * math.log(o / a) for a, o in zip(attendu, observe))

entrainement = [0.25, 0.50, 0.25]          # basse, moyenne, haute température
print(round(psi(entrainement, [0.25, 0.50, 0.25]), 3))   # 0.0 : rien n'a bougé
print(round(psi(entrainement, [0.10, 0.40, 0.50]), 3))   # 0.333 : forte dérive
```

Une règle courante : un PSI sous 0,1 indique une population stable, entre 0,1 et 0,25 un changement à surveiller, au-delà de 0,25 une dérive importante, qui justifie d'enquêter, et souvent de réentraîner.

## La dérive de concept {#derive-concept}
Plus sournoise, la **dérive de concept** (*concept drift*) : les entrées n'ont pas changé, mais la **relation** entre les entrées et la bonne réponse, si. Une nouvelle sorte de panne apparaît, qui ne s'annonce pas par des vibrations mais par une hausse de consommation électrique. Les mesures ont l'air normales, et pourtant le modèle ne prévoit plus les pannes.

On ne peut la détecter qu'en comparant les prédictions à la **réalité**... qui arrive souvent **en retard**. On ne sait si le prédicteur avait raison que sept jours après sa prédiction ; un contrôle qualité par un humain n'est fait que sur un échantillon. C'est le problème des **étiquettes tardives**.

## Mesurer la performance réelle {#performance}
Pour suivre la performance réelle d'un modèle, on organise la collecte de la vérité :

- on **rapproche** chaque prédiction de ce qui s'est passé ensuite (la panne a-t-elle eu lieu ?), et l'on calcule les métriques du monde sur le machine learning sur une **fenêtre glissante** : le rappel et la précision des trente derniers jours ;
- on fait **contrôler un échantillon** de décisions par des experts ;
- on recueille les **retours des utilisateurs** : un technicien qui corrige une classification, un opérateur qui signale une fausse alerte ;
- en attendant la vérité, on suit des **indicateurs indirects** : la distribution des scores du modèle, la part de cas incertains, le taux d'alertes.

## Les alertes {#alertes}
Surveiller ne sert à rien si personne ne regarde. On définit des **alertes** : quand le p95 dépasse 500 ms pendant cinq minutes, quand le taux d'erreurs dépasse 1 %, quand le PSI d'une caractéristique dépasse 0,25, quand le rappel glissant passe sous 85 %.

Mais attention à la **fatigue des alertes**. Souviens-toi du théorème de Bayes : quand les vrais problèmes sont rares, une alerte trop sensible produit surtout des fausses alarmes. L'équipe finit par les ignorer... y compris le jour de la vraie panne. Une bonne alerte est :

- **rare** et **fiable** : elle signale un vrai problème ;
- **actionnable** : elle dit quoi faire, avec un lien vers le guide d'exploitation ;
- **dirigée** vers la bonne personne.

## Journaux, métriques, traces {#observabilite}
L'**observabilité** est la capacité à comprendre ce qui se passe dans un système à partir de ce qu'il émet. Elle repose sur trois piliers :

- les **journaux** (*logs*) : des messages horodatés, comme ceux du module `logging` du monde 3 ;
- les **métriques** : des nombres mesurés dans le temps (latence, trafic, PSI, rappel), affichés en courbes et surveillés par des alertes ;
- les **traces** : le parcours d'une requête à travers tous les services, comme au monde précédent.

Un **identifiant de corrélation**, attaché à chaque requête et transmis d'un service à l'autre, permet de relier les journaux, les métriques et les traces d'une même requête. Des standards comme OpenTelemetry harmonisent la collecte, quel que soit l'outil d'affichage.

## Dans l'usine Atlas : la tour de contrôle {#usine}
Le projet de ce monde est la **tour de contrôle** : un tableau de bord qui surveille **tous** les modèles et services de l'usine.

- pour chaque service : latence p50, p95 et p99, trafic, taux d'erreurs, saturation des GPU ;
- pour chaque modèle : le PSI quotidien de chaque caractéristique d'entrée, la distribution des scores, et les métriques réelles sur fenêtre glissante, dès que la vérité est connue ;
- des alertes rares et actionnables, chacune reliée à une page du guide d'exploitation ;
- et un lien direct vers le pipeline d'entraînement continu : une dérive confirmée déclenche un réentraînement.

Le jour où un fournisseur a changé l'alliage de ses tôles, le PSI de la température de recuit a bondi à 0,4 en deux jours. L'équipe a réentraîné le modèle de vision avant que les défauts manqués ne se multiplient.

## En résumé {#resume}
- Un modèle se dégrade **en silence** quand le monde change : on surveille le service **et** le modèle.
- Les signaux en or : latence, trafic, erreurs, saturation ; la latence se lit en **percentiles** (p50, p95, p99), pas en moyenne.
- **Dérive des données** : la distribution des entrées change ; on la détecte sans étiquettes, par exemple avec le **PSI**.
- **Dérive de concept** : la relation entre entrées et réponses change ; il faut la vérité, souvent tardive.
- Performance réelle : rapprocher les prédictions de la réalité, contrôler des échantillons, écouter les utilisateurs.
- Des alertes rares, fiables et actionnables, contre la fatigue des alertes.
- **Observabilité** : journaux, métriques et traces, reliés par un identifiant de corrélation.

Prochain chapitre : la scalabilité, pour tenir la charge quand tout le monde se connecte en même temps.
