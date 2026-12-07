## Qu'est-ce que tenir la charge ? {#charge}
À 6 heures, 14 heures et 22 heures, l'équipe change dans l'usine Atlas. En dix minutes, 300 techniciens ouvrent l'assistant de maintenance pour lire les consignes de leur poste. Le reste de la journée, une vingtaine d'utilisateurs à peine. Un système **scalable** (on dit aussi « qui passe à l'échelle ») tient ces pics sans s'effondrer, et sans coûter une fortune le reste du temps.

Deux mesures, que tu connais depuis le monde 1, décrivent la charge :

- le **débit** : combien de requêtes le système traite par seconde ;
- la **latence** : combien de temps chacune attend sa réponse. Sous forte charge, c'est souvent elle qui s'envole la première.

Une relation simple, la **loi de Little**, relie ces grandeurs : le nombre de requêtes **en cours** en même temps est égal au débit multiplié par la durée moyenne d'une requête.

```python
debit = 50          # requêtes par seconde
duree = 2.0         # secondes par requête (un appel au grand modèle)
print(debit * duree, "requêtes traitées en même temps")   # 100.0 : il faut pouvoir en servir 100 à la fois
```

Si chaque réponse du modèle prend 2 secondes et qu'il en arrive 50 par seconde, le système doit en servir **100 simultanément**. Diviser la durée par quatre, avec un modèle plus petit ou un cache, divise aussi par quatre la capacité nécessaire. C'est le calcul de base du **dimensionnement**.

## Grandir vers le haut ou vers la largeur {#vertical-horizontal}
Pour tenir plus de charge, deux stratégies :

- la **mise à l'échelle verticale** : une machine **plus grosse** (plus de processeurs, plus de mémoire, un GPU plus puissant). Simple, mais limitée : la plus grosse machine du catalogue a une taille finie, coûte très cher, et reste un point de panne unique ;
- la **mise à l'échelle horizontale** : **plus de machines**, identiques, derrière un répartiteur de charge. Presque sans limite, et une machine qui tombe ne fait pas tomber le service. C'est ce que fait l'autoscaler de Kubernetes.

La mise à l'échelle horizontale a une condition : que chaque exemplaire du service soit interchangeable. Ce qui nous amène à la règle suivante.

## Des services sans état {#sans-etat}
Un service est **sans état** (*stateless*) s'il ne garde rien en mémoire d'une requête à l'autre : chaque requête contient, ou va chercher, tout ce dont elle a besoin. N'importe quel exemplaire peut alors répondre à n'importe quelle requête, et l'on peut ajouter ou retirer des exemplaires librement.

L'**état** (les conversations en cours, les paniers, les sessions) est rangé **ailleurs** : dans une base de données, ou dans un cache partagé comme Redis. Un service qui garde la conversation d'un technicien dans sa propre mémoire ne peut pas être multiplié : si la requête suivante tombe sur un autre exemplaire, la conversation est perdue.

## Le cache {#cache}
Le moyen le plus efficace d'aller vite, c'est de **ne pas refaire** un calcul déjà fait. Un **cache** garde les résultats récents, pour les resservir directement :

```python
cache = {}
succes = 0
for question in ["presse", "four", "presse", "presse", "robot", "four"]:
    if question in cache:
        succes += 1                                # servie depuis le cache, instantanément
    else:
        cache[question] = f"réponse sur {question}"   # en vrai : un appel lent au modèle
print(succes, round(succes / 6, 2))   # 3 0.5 : un taux de succès de 50 %
```

La mesure clé est le **taux de succès** du cache (*hit rate*) : la part des demandes servies sans recalcul. Dans un système d'IA, on met en cache :

- les **embeddings** des documents et des questions fréquentes ;
- les **réponses** à des questions identiques (« quel est le planning de nuit ? ») ;
- la partie fixe des prompts, que certains fournisseurs savent garder en mémoire d'un appel à l'autre, pour un coût réduit (le *prompt caching*).

Un cache a une taille limitée. Quand il est plein, on retire en général l'entrée **la moins récemment utilisée** : c'est la politique **LRU** (*Least Recently Used*). En Python, un dictionnaire garde l'ordre d'insertion : retirer une clé et la remettre la place en dernier, ce qui permet d'écrire un cache LRU en quelques lignes.

La difficulté, c'est l'**invalidation** : quand le manuel change, les réponses en cache deviennent fausses. On fixe donc une **durée de vie** (*TTL*, *time to live*) à chaque entrée, et on vide le cache quand les données sources changent. Un informaticien célèbre disait qu'il n'existe que deux choses difficiles en informatique : l'invalidation des caches et le nommage des choses. Il avait raison sur les deux.

## Les files d'attente {#files}
Toutes les tâches n'ont pas besoin d'une réponse immédiate. Générer les rapports d'intervention de la journée peut attendre quelques minutes. Plutôt que de faire attendre l'utilisateur, on dépose la tâche dans une **file d'attente**, et des **ouvriers** (*workers*) la traitent à leur rythme. L'utilisateur reçoit une notification quand c'est prêt.

Les files **lissent les pics** : si 300 demandes arrivent d'un coup, elles patientent dans la file au lieu de saturer le service. On peut aussi ajouter des ouvriers quand la file s'allonge. Et quand la file elle-même déborde, il faut savoir dire **non** proprement (une réponse 429 ou 503, avec un délai suggéré) plutôt que de s'effondrer : c'est la **contre-pression** (*backpressure*).

## Trouver le goulot d'étranglement {#goulots}
Un système est aussi rapide que son étape **la plus lente**, son **goulot d'étranglement** (*bottleneck*). Ajouter des serveurs d'API ne sert à rien si toutes les requêtes attendent la même base de données, ou le même GPU.

La règle d'or : **mesurer avant d'optimiser**. Les traces montrent où passe le temps de chaque requête : 20 ms dans l'API, 80 ms dans la recherche vectorielle, 1 900 ms dans le modèle de langage. Optimiser l'API serait inutile ; réduire le temps du modèle (un plus petit modèle, des réponses plus courtes, du cache, du traitement par lots) change tout.

:::archi
J'ai passé une semaine à rendre mon code dix fois plus rapide. Il passait de 3 à 0,3 milliseconde. La requête totale durait 2 secondes, à cause du modèle. Personne n'a remarqué la différence. Mesure d'abord, optimise ensuite : j'ai retenu la leçon.
:::

## Faire grandir les données {#bdd}
La base de données est souvent le dernier goulot. Quelques techniques, du plus simple au plus lourd :

- des **index** bien choisis, comme au monde 3 ;
- des **réplicas en lecture** : des copies de la base qui servent les lectures, pendant que la base principale garde les écritures ;
- le **partitionnement** : découper une grande table, par exemple par mois, pour que chaque requête ne lise que la partie utile ;
- le **sharding** : répartir les données sur plusieurs bases, par exemple par usine. Puissant, mais complexe : à réserver aux très gros volumes.

## Les tests de charge {#tests-charge}
Comment savoir si le système tiendra le pic de 14 heures ? En le **simulant** avant. Un **test de charge** envoie au système un trafic artificiel, de plus en plus fort, en mesurant la latence et les erreurs. On découvre ainsi son point de rupture, et son goulot, avant les utilisateurs.

On teste les scénarios réalistes (300 techniciens en dix minutes), les pics extrêmes (le double), et la durée (une nuit entière, pour repérer les fuites de mémoire). Ces tests se refont à chaque changement important d'architecture.

## Dans l'usine Atlas {#usine}
Pour tenir les changements d'équipe, l'équipe d'Atlas a combiné les techniques du chapitre :

- les services de l'assistant sont **sans état** : les conversations vivent dans Redis, et l'autoscaler ajoute des exemplaires à l'approche des changements d'équipe ;
- un **cache** sert les questions fréquentes de début de poste (taux de succès de 62 %), avec une durée de vie d'une heure, vidé à chaque mise à jour des manuels ;
- les rapports d'intervention passent par une **file d'attente** ;
- les traces ont montré que le goulot était le grand modèle : les questions simples sont désormais **routées** vers un petit modèle, comme au monde précédent ;
- un test de charge à 600 utilisateurs simulés est rejoué avant chaque nouvelle version.

## En résumé {#resume}
- Être **scalable**, c'est tenir les pics de charge sans s'effondrer ni gaspiller le reste du temps.
- **Loi de Little** : requêtes en cours = débit × durée moyenne ; la base du dimensionnement.
- Mise à l'échelle **verticale** (une plus grosse machine, limitée) ou **horizontale** (plus de machines, presque illimitée).
- Des services **sans état** : l'état vit dans une base ou un cache partagé.
- Le **cache** évite de refaire les calculs ; on surveille son taux de succès et l'on gère son invalidation (durée de vie).
- Les **files d'attente** lissent les pics ; la contre-pression refuse proprement l'excès.
- On mesure pour trouver le **goulot d'étranglement** ; réplicas, partitionnement et tests de charge complètent l'arsenal.

Prochain chapitre : maîtriser les coûts d'un système d'IA.
