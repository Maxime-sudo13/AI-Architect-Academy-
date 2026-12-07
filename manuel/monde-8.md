# Monde 8 · AI Architecture & MLOps

*Étapes 10 et 11*

1. [Le cloud](#ar-cloud)
2. [Microservices et événements](#ar-microservices)
3. [Kubernetes](#ar-kubernetes)
4. [CI/CD et entraînement continu](#ar-cicd)
5. [Monitoring et dérive](#ar-monitoring)
6. [Scalabilité et performance](#ar-scalabilite)
7. [Maîtriser les coûts](#ar-couts)
8. [Sécurité des systèmes IA](#ar-securite)
9. [Gouvernance et AI Act](#ar-gouvernance)
10. [Fiabilité](#ar-fiabilite)

<a id="ar-cloud"></a>

## Chapitre 1 · Le cloud

*Calcul, stockage, réseau, régions, services managés.* Environ 11 min de lecture.

### Louer plutôt qu'acheter

Bienvenue dans le monde de l'architecte : celui où l'on assemble modèles, services, données et infrastructures en un système qui tient debout, longtemps. Et la première question d'infrastructure est simple : où vont tourner tous ces programmes ?

Pendant longtemps, la réponse était : sur des serveurs **achetés**, installés dans une salle de l'entreprise. Il fallait les commander des semaines à l'avance, les dimensionner pour le pic de charge (et payer toute l'année pour ce pic), les entretenir, les remplacer.

Le **cloud** (l'informatique en nuage) propose de **louer** ces ressources à la demande, par Internet, à des fournisseurs qui gèrent d'immenses centres de données : Amazon Web Services, Microsoft Azure, Google Cloud, ou des acteurs européens comme OVHcloud et Scaleway. On démarre un serveur en une minute, on l'éteint quand on n'en a plus besoin, et on paie à l'usage, souvent à la seconde.

Cette **élasticité** change tout : on peut louer cent cartes graphiques pour un entraînement de deux jours, puis les rendre. Personne n'achèterait cent cartes graphiques pour deux jours.

### IaaS, PaaS, SaaS

Le cloud se décline en trois grands niveaux de service, selon ce que le fournisseur gère pour toi :

| Niveau | Le fournisseur gère | Tu gères | Exemple |
|---|---|---|---|
| **IaaS** (infrastructure) | les machines, le réseau, le stockage | le système, les logiciels, les données | une machine virtuelle avec GPU |
| **PaaS** (plateforme) | en plus : le système et l'environnement d'exécution | ton code et tes données | une base PostgreSQL gérée, un service qui exécute tes conteneurs |
| **SaaS** (logiciel) | tout | tes données et ton usage | une messagerie en ligne, une API de modèle de langage |

> **Exemple**
>
> C'est comme une pizza. Faite maison (sur site) : tu achètes tout, tu fais tout. IaaS : on te livre la pâte et le four, tu garnis et tu cuis. PaaS : la pizza arrive cuite, tu mets la table. SaaS : tu manges au restaurant, et tu n'as même pas la vaisselle à faire.

### Le calcul : machines virtuelles, conteneurs, fonctions

Pour faire tourner du code, trois grandes options :

- les **machines virtuelles** (VM) : des serveurs loués à l'heure, choisis dans un catalogue de **types d'instance** (nombre de processeurs, mémoire, cartes graphiques). Le plus flexible, mais tu gères le système ;
- les **conteneurs** gérés : tu fournis une image Docker, le fournisseur la fait tourner et la multiplie si besoin ;
- les **fonctions** sans serveur (*serverless*) : tu fournis une simple fonction, déclenchée par un événement (une requête, un fichier déposé). Tu ne paies que pendant son exécution. En contrepartie, le premier appel après une période d'inactivité est plus lent : le **démarrage à froid** (*cold start*).

```python
catalogue = [
    {"nom": "petite", "vcpu": 2, "ram_go": 8, "gpu": 0, "prix_h": 0.10},
    {"nom": "moyenne", "vcpu": 8, "ram_go": 32, "gpu": 0, "prix_h": 0.40},
    {"nom": "gpu-l4", "vcpu": 8, "ram_go": 32, "gpu": 1, "prix_h": 0.90},
]
besoin = [i for i in catalogue if i["ram_go"] >= 16 and i["gpu"] >= 1]
choix = min(besoin, key=lambda i: i["prix_h"])
print(choix["nom"], round(choix["prix_h"] * 24 * 30, 2), "€ par mois si elle tourne en continu")
# gpu-l4 648.0 € par mois si elle tourne en continu
```

### Le stockage

Le cloud propose aussi plusieurs sortes de stockage, chacune pour un usage :

- le **stockage objet** (comme S3, le service d'Amazon, imité par tous) : on y dépose des fichiers, appelés objets, dans des « seaux » (*buckets*). Virtuellement illimité, très durable, bon marché : c'est là qu'on range les jeux de données, les images de la caméra, les modèles entraînés, les sauvegardes ;
- le **stockage bloc** : des disques virtuels attachés à une machine, comme un SSD ;
- les **bases de données gérées** : PostgreSQL, bases vectorielles, entrepôts de données, que le fournisseur installe, sauvegarde et met à jour.

Le stockage objet propose des **classes** : chaud (accès immédiat, plus cher) et froid ou archive (beaucoup moins cher, mais lent à relire). Les images de l'année en cours restent au chaud ; celles d'il y a cinq ans partent en archive.

### Le réseau et les régions

Les centres de données d'un fournisseur sont répartis dans le monde, en **régions** (Paris, Francfort, Virginie...), elles-mêmes découpées en **zones de disponibilité** : des centres indépendants, avec leur propre alimentation et leur propre réseau, à quelques kilomètres les uns des autres. Répartir un service sur plusieurs zones le protège de la panne d'un centre entier.

Le choix de la région compte pour trois raisons :

- la **latence** : plus la région est proche des utilisateurs, plus les réponses sont rapides ;
- la **localisation des données** : le RGPD et certains contrats exigent que les données personnelles ou sensibles restent dans l'Union européenne ;
- le **prix**, qui varie d'une région à l'autre.

Dans une région, chaque client dispose d'un **réseau privé virtuel** (VPC), isolé des autres, où il place ses serveurs, avec des règles de pare-feu, et un **répartiteur de charge** qui distribue les requêtes entre plusieurs serveurs.

### Les services managés

Au-delà des briques de base, les fournisseurs proposent des centaines de **services managés** : bases de données, Kubernetes, files de messages, et pour l'IA, des API de modèles de langage, des plateformes d'entraînement sur GPU, des bases vectorielles, des services de reconnaissance d'images.

Leur avantage : moins d'exploitation. Plus besoin d'installer, de mettre à jour, de sauvegarder. Leur inconvénient : la **dépendance** (*vendor lock-in*). Plus on utilise de services propres à un fournisseur, plus il est difficile d'en changer. L'architecte arbitre : services managés pour aller vite sur ce qui n'est pas différenciant, technologies standard (conteneurs, PostgreSQL, Kubernetes) là où l'on veut garder sa liberté.

### La responsabilité partagée

Le cloud ne rend pas automatiquement un système sûr. La sécurité suit un modèle de **responsabilité partagée** :

- le fournisseur est responsable de la sécurité **du** cloud : les bâtiments, les machines, le réseau physique, l'hyperviseur ;
- le client est responsable de la sécurité **dans** le cloud : ses configurations, ses accès, ses données, ses applications.

La plupart des fuites de données dans le cloud ne viennent pas d'une attaque sophistiquée contre le fournisseur, mais d'une **erreur de configuration** du client : un seau de stockage laissé public, un mot de passe par défaut, un port ouvert à tout Internet.

> **Le mot d'Archi**
>
> Un seau de stockage public, c'est comme laisser ses archives sur le trottoir avec un panneau « servez-vous ». Des robots parcourent Internet jour et nuit à la recherche de ces trottoirs. Ils sont très doués pour les trouver.

### Cloud, sur site ou hybride ?

Tout mettre dans le cloud n'est pas toujours la bonne réponse. Les critères de choix :

- la **latence** et l'**autonomie** : ce qui doit réagir en quelques millisecondes, ou continuer de tourner sans Internet, reste près des machines (le calcul en périphérie du monde 1) ;
- la **sensibilité des données** et la réglementation ;
- le **coût à grande échelle** : pour une charge constante et élevée, posséder ses serveurs peut revenir moins cher que louer ;
- les **compétences** disponibles dans l'équipe.

Beaucoup d'industriels adoptent donc une architecture **hybride** : une partie sur site, une partie dans le cloud, reliées de façon sécurisée.

### Dans l'usine Atlas

L'architecture d'Atlas est hybride :

- **dans l'usine** : les boîtiers de calcul en périphérie pour l'œil de l'usine et le robot, qui doivent réagir vite et fonctionner même sans Internet, et un petit serveur local pour l'assistant de maintenance ;
- **dans le cloud**, en région européenne : l'historique des mesures dans le stockage objet, la base du registre en PostgreSQL géré, le tableau de bord, et des GPU loués quelques jours par mois pour réentraîner les modèles ;
- entre les deux, une connexion chiffrée, et des règles strictes sur ce qui sort de l'usine.

### En résumé

- Le **cloud** loue à la demande calcul, stockage et réseau ; l'élasticité permet de payer seulement ce qu'on utilise.
- IaaS (l'infrastructure), PaaS (la plateforme), SaaS (le logiciel) : de plus en plus de choses gérées par le fournisseur.
- Calcul : machines virtuelles, conteneurs gérés, fonctions sans serveur (attention au démarrage à froid).
- Stockage objet pour les fichiers, les données et les modèles ; classes chaudes et froides.
- **Régions** et **zones de disponibilité** : latence, localisation des données, résilience.
- Les **services managés** font gagner du temps, au prix d'une dépendance au fournisseur.
- **Responsabilité partagée** : la plupart des incidents viennent de configurations du client.
- Cloud, sur site ou **hybride**, selon la latence, les données, le coût et les compétences.

Prochain chapitre : découper un système en microservices qui communiquent par événements.

---

<a id="ar-microservices"></a>

## Chapitre 2 · Microservices et événements

*Découper un système, files de messages, API internes.* Environ 10 min de lecture.

### Le monolithe

La première version du système de l'usine tenait dans une seule application : le registre, les alertes, le tableau de bord, la prédiction des pannes, tout ensemble, déployé d'un bloc. C'est un **monolithe**.

Et c'est très bien pour commencer ! Un monolithe est simple à développer, à tester et à déployer. Mais quand le système et les équipes grandissent, les difficultés arrivent :

- une petite modification du tableau de bord oblige à **redéployer tout le système**, avec le risque de casser les alertes ;
- toutes les équipes travaillent dans le même code et se marchent sur les pieds ;
- on ne peut pas **dimensionner** une partie seule : si la prédiction a besoin de GPU, c'est toute l'application qu'il faut déplacer sur des machines à GPU ;
- une fuite de mémoire dans un coin du code fait tomber l'ensemble.

### Les microservices

L'architecture en **microservices** découpe le système en **petits services indépendants**, chacun responsable d'une capacité précise du métier : un service pour les mesures des capteurs, un pour le contrôle qualité, un pour la maintenance, un pour le tableau de bord.

Chaque microservice :

- a **une seule responsabilité** métier, comme les modules bien conçus du monde sur le génie logiciel ;
- possède **ses propres données** : aucun autre service ne lit directement sa base ; il faut passer par son API ;
- se **déploie indépendamment** des autres, souvent dans son propre conteneur ;
- peut être écrit, dimensionné et mis à jour par **une équipe** à part.

### Où couper ?

La question la plus difficile est celle du **découpage**. La bonne règle : couper selon les **domaines du métier**, et non selon les couches techniques. Un service « maintenance » qui gère tout ce qui concerne la maintenance (ses tickets, ses interventions, son historique) est cohérent. Un service « base de données » et un service « interface » ne le sont pas : chaque nouvelle fonctionnalité obligerait à les modifier tous les deux.

On retrouve les deux critères du chapitre sur l'architecture : une **forte cohésion** à l'intérieur de chaque service, un **faible couplage** entre eux. Attention aussi à ne pas découper trop fin : cinquante « nano-services » de vingt lignes chacun cumulent tous les inconvénients des systèmes distribués, sans aucun avantage.

### La communication synchrone

Les services doivent se parler. La façon la plus directe est l'**appel synchrone** : le service A appelle l'API du service B (en HTTP, comme au monde 3, ou avec un protocole plus rapide comme gRPC) et **attend** sa réponse.

C'est simple, mais cela crée un **couplage dans le temps** : si B est lent ou en panne, A l'est aussi. Et les chaînes d'appels amplifient le problème : si A appelle B, qui appelle C, qui appelle D, la panne de D se propage en **cascade** jusqu'à l'utilisateur. D'où les délais maximaux, les réessais et les solutions de repli vus dans les mondes précédents, indispensables sur chaque appel.

### La communication par événements

L'autre grande façon de communiquer est **asynchrone**, par **événements**. Quand il se passe quelque chose d'important, un service **publie** un événement (« la pièce 4127 a été contrôlée : rejetée ») sur un **courtier de messages** (*message broker*), comme Kafka ou RabbitMQ. Les services intéressés s'y sont **abonnés**, et le reçoivent.

```python
abonnes = {}   # nom de l'événement → liste des fonctions abonnées

def abonner(evenement, fonction):
    abonnes.setdefault(evenement, []).append(fonction)

def publier(evenement, donnees):
    for fonction in abonnes.get(evenement, []):
        fonction(donnees)

abonner("piece_controlee", lambda d: print("Tableau de bord : mise à jour", d["piece"]))
abonner("piece_controlee", lambda d: print("Maintenance : rejet noté") if d["verdict"] == "rejet" else None)
publier("piece_controlee", {"piece": 4127, "verdict": "rejet"})
```

La méthode `setdefault(cle, valeur)` renvoie la valeur de la clé, en la créant d'abord avec la valeur donnée si elle n'existe pas.

Ce modèle, **publier-s'abonner** (*publish-subscribe*), a de grandes qualités :

- l'émetteur ne connaît **pas** ses destinataires : on peut ajouter un nouveau service abonné sans toucher à l'émetteur ;
- si un destinataire est en panne, les événements l'**attendent** dans le courtier, et il les traitera à son retour ;
- le courtier **absorbe les pics** : si mille pièces arrivent en une minute, elles s'accumulent dans la file, et les services les traitent à leur rythme.

### Cohérence et idempotence

Les événements ont leurs subtilités. D'abord, la **cohérence à terme** (*eventual consistency*) : pendant quelques instants, le tableau de bord ne connaît pas encore la pièce que le registre vient d'enregistrer. Le système devient cohérent **un peu plus tard**. Pour beaucoup d'usages, c'est acceptable ; pour d'autres (un paiement, une commande de pièce), il faut un soin particulier.

Ensuite, les **doublons**. Pour ne jamais perdre un message, la plupart des courtiers garantissent qu'il sera livré **au moins une fois**... ce qui veut dire, parfois, deux fois. Chaque consommateur doit donc être **idempotent** : traiter deux fois le même événement doit avoir le même effet que le traiter une fois. La technique classique : chaque événement porte un identifiant unique, et le consommateur mémorise ceux qu'il a déjà traités.

```python
deja_traites = set()
tickets = []

def recevoir(evenement):
    if evenement["id"] in deja_traites:
        return                                   # doublon : on l'ignore
    deja_traites.add(evenement["id"])
    tickets.append(f"Ticket pour la pièce {evenement['piece']}")

for e in [{"id": "e1", "piece": 4127}, {"id": "e1", "piece": 4127}, {"id": "e2", "piece": 4128}]:
    recevoir(e)
print(tickets)   # deux tickets, pas trois
```

### Le prix des microservices

Les microservices ne sont pas gratuits. Ils transforment un programme en **système distribué**, avec son lot de difficultés : appels réseau qui échouent, données réparties à garder cohérentes, dizaines de déploiements à orchestrer, et pannes qu'il faut suivre à travers plusieurs services (les traces deviennent indispensables).

D'où le conseil de nombreux architectes : commencer par un **monolithe bien structuré**, en modules aux frontières nettes, et n'en extraire des services que lorsqu'un besoin réel apparaît (une équipe séparée, un besoin de dimensionnement différent, un rythme de déploiement différent). Découper trop tôt, c'est payer la complexité avant d'en avoir les bénéfices.

> **Le mot d'Archi**
>
> Une équipe m'a montré fièrement son architecture : 43 microservices pour une application de prise de rendez-vous. Il fallait 12 appels réseau pour réserver un créneau. Le plus rapide des services s'appelait « service-de-l-heure ». Il donnait l'heure.

### Dans l'usine Atlas

Le système d'Atlas a évolué vers quelques services, découpés par domaine, autour d'un **bus d'événements** :

- le service **capteurs** publie les mesures et les alertes ;
- le service **vision** publie un événement à chaque pièce contrôlée ;
- le service **qualité** s'abonne aux contrôles et tient les statistiques ;
- le service **maintenance** s'abonne aux alertes et aux rejets, et lance l'agent superviseur ;
- le **tableau de bord** s'abonne à tout, pour afficher l'état de l'usine.

Quand l'équipe a voulu ajouter un service de suivi énergétique, elle l'a simplement abonné aux mesures existantes : aucun autre service n'a été modifié. Et chaque consommateur est idempotent, car le courtier livre parfois un événement deux fois.

### En résumé

- Un **monolithe** est simple au départ, mais se déploie, s'organise et se dimensionne d'un bloc.
- Les **microservices** découpent le système en services indépendants, chacun avec une responsabilité métier, ses données et son déploiement.
- On découpe selon les domaines du métier, avec une forte cohésion et un faible couplage, sans découper trop fin.
- Les appels **synchrones** couplent les services dans le temps ; les pannes se propagent en cascade.
- Les **événements** (publier-s'abonner, via un courtier de messages) découplent les services et absorbent les pics.
- Cohérence à terme, et consommateurs **idempotents** face aux doublons.
- Les microservices ont un coût : on commence souvent par un monolithe bien structuré.

Prochain chapitre : Kubernetes, pour orchestrer tous ces conteneurs.

---

<a id="ar-kubernetes"></a>

## Chapitre 3 · Kubernetes

*Orchestrer des conteneurs, mise à l’échelle, GPU.* Environ 10 min de lecture.

### Des centaines de conteneurs à piloter

Avec Docker, tu sais emballer une application dans un conteneur et la lancer sur une machine. Mais le système d'Atlas compte maintenant une dizaine de services, chacun en plusieurs exemplaires, sur plusieurs machines, dont certaines ont des cartes graphiques. Qui décide sur quelle machine placer chaque conteneur ? Qui le relance quand il plante ? Qui ajoute des exemplaires quand la charge monte ? Qui remplace les anciennes versions par les nouvelles sans coupure ?

Faire tout ça à la main serait un cauchemar. Il faut un **orchestrateur** de conteneurs. Le standard du domaine s'appelle **Kubernetes** (souvent abrégé K8s : un K, huit lettres, un s), conçu par Google à partir de son expérience interne et publié en logiciel libre en 2014. Tous les grands fournisseurs de cloud le proposent en service managé.

### Le cluster : nœuds et plan de contrôle

Kubernetes pilote un **cluster** : un ensemble de machines, appelées **nœuds** (*nodes*), qui mettent en commun leurs processeurs, leur mémoire et leurs cartes graphiques.

- les **nœuds de travail** font tourner les conteneurs ;
- le **plan de contrôle** (*control plane*) est le cerveau du cluster. Il reçoit les demandes par son API, garde l'état souhaité, et décide, grâce à son **ordonnanceur** (*scheduler*), sur quel nœud placer chaque conteneur.

On parle au cluster avec l'outil en ligne de commande `kubectl` (le terminal du premier monde, encore et toujours) : `kubectl get pods` liste ce qui tourne, `kubectl apply -f deploiement.yaml` envoie une description.

### Pods, déploiements, services

Kubernetes manipule des **objets**, dont quatre essentiels :

- le **pod** : la plus petite unité, un ou quelques conteneurs qui tournent ensemble, sur le même nœud. Un pod est **jetable** : il peut disparaître à tout moment, et un autre le remplacera ;
- le **déploiement** (*Deployment*) : il dit « je veux 3 exemplaires de tel pod, avec telle image », et Kubernetes s'en occupe. C'est aussi lui qui fait les **mises à jour progressives** du monde 3 : il remplace les pods un par un par la nouvelle version ;
- le **service** (*Service*) : une adresse **stable** devant un groupe de pods. Les pods vont et viennent, l'adresse reste, et le service répartit les requêtes entre les pods vivants ;
- l'**ingress** : la porte d'entrée HTTP du cluster, qui dirige les requêtes venues de l'extérieur vers les bons services.

### Le mode déclaratif

Kubernetes fonctionne de façon **déclarative** : on ne lui dit pas « lance ce conteneur, puis celui-là », on lui **décrit l'état souhaité**, dans un fichier YAML :

```text
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-registre
spec:
  replicas: 3
  selector:
    matchLabels: {app: api-registre}
  template:
    metadata:
      labels: {app: api-registre}
    spec:
      containers:
        - name: api
          image: registre.atlas/api-registre:1.4.0
          ports: [{containerPort: 8000}]
```

Ensuite, Kubernetes travaille **en boucle** : il compare en permanence l'état réel à l'état souhaité, et agit pour réduire l'écart. C'est la **boucle de réconciliation**. Un pod a planté ? Il n'y en a plus que 2 sur 3 : Kubernetes en relance un. Un nœud tombe ? Ses pods sont recréés ailleurs.

```python
def reconcilier(souhaite, reel):
    actions = []
    for app, nombre in souhaite.items():
        ecart = nombre - reel.get(app, 0)
        if ecart > 0:
            actions.append(f"démarrer {ecart} pod(s) {app}")
        elif ecart < 0:
            actions.append(f"arrêter {-ecart} pod(s) {app}")
    return actions

print(reconcilier({"api": 3, "vision": 2}, {"api": 2, "vision": 3}))
# ['démarrer 1 pod(s) api', 'arrêter 1 pod(s) vision']
```

> **Exemple**
>
> C'est un thermostat. Tu ne dis pas au chauffage « allume-toi dix minutes, puis éteins-toi ». Tu règles 20 °C, et le thermostat compare sans cesse la température réelle à ta consigne, et agit pour corriger l'écart. Kubernetes est un thermostat à conteneurs.

### Santé et ressources

Pour savoir si un pod va bien, Kubernetes l'interroge régulièrement grâce à des **sondes** (*probes*), souvent le point de santé `/sante` du monde 3 :

- la sonde de **vie** (*liveness*) : le conteneur est-il bloqué ? Si oui, Kubernetes le redémarre ;
- la sonde de **disponibilité** (*readiness*) : le conteneur est-il prêt à recevoir des requêtes ? Tant qu'il ne l'est pas (au démarrage, pendant le chargement d'un gros modèle), le service ne lui envoie rien.

Chaque conteneur déclare aussi ses **ressources** : ce qu'il **demande** (*requests*), qui sert à le placer sur un nœud qui a la place, et ses **limites** (*limits*). Un conteneur qui dépasse sa limite de mémoire est tué net (le fameux *OOMKilled*, pour *Out Of Memory*), puis redémarré. Bien déclarer ses ressources évite à la fois le gaspillage et les mauvaises surprises.

### La mise à l'échelle automatique

Kubernetes sait ajuster le nombre d'exemplaires d'un service à la charge. L'**autoscaler horizontal** (*Horizontal Pod Autoscaler*) surveille une mesure, comme l'utilisation du processeur ou le nombre de requêtes, et calcule le nombre de pods nécessaires pour revenir à une cible :

pods souhaités = arrondi supérieur de (pods actuels × valeur mesurée ÷ valeur cible)

```python
import math

def pods_souhaites(actuels, mesure, cible, mini=1, maxi=20):
    n = math.ceil(actuels * mesure / cible)
    return max(mini, min(maxi, n))

print(pods_souhaites(4, 90, 60))   # 6 : 90 % de CPU pour une cible de 60 %, il faut 2 pods de plus
print(pods_souhaites(6, 20, 60))   # 2 : la charge est retombée
```

`math.ceil` arrondit à l'entier **supérieur** : mieux vaut un pod de trop qu'un de moins. Les bornes mini et maxi évitent de tomber à zéro ou d'exploser la facture. Et quand les nœuds eux-mêmes sont pleins, l'**autoscaler de cluster** ajoute des machines au cluster (et les retire quand elles ne servent plus).

### Les GPU dans Kubernetes

Pour l'IA, Kubernetes gère aussi les **cartes graphiques** : un conteneur peut demander `nvidia.com/gpu: 1`, et l'ordonnanceur le placera sur un nœud qui a un GPU libre. On regroupe souvent les machines à GPU dans un **groupe de nœuds** (*node pool*) à part, qu'on agrandit seulement quand il le faut, car un GPU inutilisé coûte très cher.

Les serveurs d'inférence (comme vLLM pour les modèles de langage) tournent ainsi dans des pods, derrière un service, avec un autoscaler qui ajoute des exemplaires aux heures de pointe. Les entraînements, eux, tournent sous forme de **tâches** (*Jobs*) qui démarrent, s'exécutent et libèrent leurs GPU à la fin.

### Configuration et secrets

Fidèle aux principes du monde 3, Kubernetes sépare la configuration du code :

- les **ConfigMaps** contiennent la configuration (seuils, adresses), injectée dans les conteneurs comme variables d'environnement ou fichiers ;
- les **Secrets** contiennent les mots de passe et les clés, avec un accès plus restreint (et, en production, souvent reliés à un vrai gestionnaire de secrets) ;
- les **espaces de noms** (*namespaces*) séparent les environnements ou les équipes dans un même cluster ;
- le **contrôle d'accès par rôles** (RBAC) dit qui a le droit de faire quoi dans le cluster.

### Dans l'usine Atlas

Le cluster Kubernetes d'Atlas, en région européenne, héberge :

- l'API du registre, en 3 exemplaires, avec un autoscaler entre 3 et 10 pods ;
- l'assistant de maintenance et ses services de recherche, avec des sondes de disponibilité qui attendent le chargement de l'index ;
- un groupe de nœuds à GPU pour l'inférence du grand modèle, qui passe de 1 à 3 machines pendant les changements d'équipe, quand 300 techniciens se connectent en même temps ;
- les tâches de réentraînement mensuelles, qui louent des GPU pour quelques heures.

Tout est décrit en fichiers YAML versionnés dans Git : l'état du cluster se relit, se compare et se reconstruit à l'identique.

### En résumé

- **Kubernetes** orchestre des conteneurs sur un **cluster** de **nœuds**, piloté par un plan de contrôle.
- Le **pod** est l'unité jetable ; le **déploiement** maintient le nombre voulu d'exemplaires et fait les mises à jour progressives ; le **service** donne une adresse stable.
- Mode **déclaratif** : on décrit l'état souhaité en YAML, la boucle de réconciliation corrige l'écart.
- Sondes de vie et de disponibilité ; ressources demandées et limites.
- L'autoscaler horizontal calcule les pods nécessaires : arrondi supérieur de (actuels × mesure ÷ cible).
- Les GPU se demandent comme une ressource, souvent dans un groupe de nœuds dédié.
- ConfigMaps, Secrets, espaces de noms et RBAC séparent la configuration et les droits.

Prochain chapitre : la CI/CD et l'entraînement continu, pour tout automatiser.

---

<a id="ar-cicd"></a>

## Chapitre 4 · CI/CD et entraînement continu

*Automatiser tests, déploiements et réentraînements.* Environ 9 min de lecture.

### L'intégration continue

Tu as découvert l'**intégration continue** (*continuous integration*, CI) avec GitHub : à chaque modification poussée, un robot vérifie automatiquement le projet. Pour un système d'IA en production, elle devient la colonne vertébrale de toute l'équipe. À chaque pull request, la CI :

1. récupère le code et installe les dépendances, aux versions figées ;
2. vérifie le style et les erreurs évidentes (un **linter**) ;
3. lance les **tests** unitaires et d'intégration ;
4. lance le **jeu d'évaluation** des prompts et des modèles, comme au monde précédent ;
5. construit l'image Docker.

Le principe clé : un retour **rapide**. Le développeur sait en quelques minutes si sa modification casse quelque chose, quand il a encore tout en tête. Une erreur trouvée en dix minutes coûte dix fois moins cher qu'une erreur trouvée en production.

### La livraison et le déploiement continus

La suite logique est le **CD**, qui recouvre deux idées proches :

- la **livraison continue** (*continuous delivery*) : chaque version qui passe la CI est **prête à être déployée**, en un clic. Un humain décide du moment ;
- le **déploiement continu** (*continuous deployment*) : chaque version qui passe toutes les vérifications part **automatiquement** en production, sans intervention humaine.

Dans les deux cas, l'artefact est construit **une seule fois** (l'image `registre:1.4.0`), puis **promu** d'un environnement à l'autre : test, préproduction, production. C'est le principe du monde 3, automatisé. Des équipes qui pratiquent le déploiement continu livrent plusieurs fois par jour, par petites modifications, ce qui rend chaque livraison moins risquée.

### Un pipeline type

Un **pipeline** de CI/CD enchaîne des étapes, décrites dans un fichier versionné avec le code. Voici l'esprit d'un pipeline GitHub Actions :

```text
name: livraison
on: [push]
jobs:
  verifier:
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: pytest
      - run: python evals/lancer.py --seuil 0.90
  livrer:
    needs: verifier
    steps:
      - run: docker build -t registre:${{ github.sha }} .
      - run: docker push registre:${{ github.sha }}
      - run: deployer preproduction registre:${{ github.sha }}
      - run: tests-de-bout-en-bout preproduction
      - run: deployer production --canari 10% registre:${{ github.sha }}
```

Chaque étape doit réussir pour passer à la suivante : une erreur arrête tout, et l'équipe est prévenue. C'est l'un des rares cas où l'on attrape **toutes** les erreurs (`except Exception`) : l'exécuteur du pipeline ne sait pas réparer une étape, mais il sait exactement quoi faire de n'importe quel échec, s'arrêter proprement et le signaler. L'image est étiquetée avec l'identifiant du commit, pour savoir exactement quel code tourne où.

### Le MLOps : le modèle aussi est un artefact

Avec un système d'IA, le code ne suffit plus. Le comportement du système dépend de **trois** ingrédients : le **code**, les **données** et le **modèle** entraîné. Le **MLOps** applique les principes du DevOps (automatisation, versions, tests, surveillance) à ces trois ingrédients à la fois.

- les **expériences** sont suivies : pour chaque entraînement, on enregistre le commit du code, la version des données, les hyperparamètres et les scores. Des outils comme MLflow s'en chargent ;
- les modèles entraînés sont rangés dans un **registre de modèles** (*model registry*), avec leur version, leurs scores, leur fiche, et leur **statut** : candidat, en préproduction, en production, archivé ;
- tout est **reproductible** : à partir du registre, on doit pouvoir dire exactement comment chaque modèle a été produit, et le reproduire.

### L'entraînement continu

Un modèle vieillit : le monde change, les machines s'usent, de nouveaux fournisseurs de matière arrivent. L'**entraînement continu** (*continuous training*) automatise le réentraînement. Il se déclenche :

- selon un **calendrier** (tous les mois) ;
- quand assez de **nouvelles données** étiquetées sont arrivées ;
- quand la surveillance détecte une **dérive** (le sujet du chapitre suivant).

Le pipeline d'entraînement enchaîne alors : **valider les données** (schéma, valeurs manquantes, distributions), **entraîner**, **évaluer** sur un jeu de test récent, **comparer** au modèle en production, **enregistrer** le nouveau modèle, et le **déployer**, souvent après une validation humaine.

### Valider avant de promouvoir

Un nouveau modèle, le **challenger**, ne remplace le modèle en place, le **champion**, qu'après avoir prouvé qu'il fait mieux. Plusieurs filets successifs :

- des **portes de qualité** automatiques : ses métriques (rappel, précision...) sont au moins aussi bonnes que celles du champion sur le même jeu de test, sa latence respecte l'objectif, et ses performances par sous-groupe (par machine, par atelier) ne se dégradent pas ;
- le **déploiement fantôme** (*shadow deployment*) : le challenger tourne en parallèle du champion, sur les vraies données, mais **ses décisions ne sont pas utilisées**. On compare simplement ce qu'il aurait décidé. Aucun risque pour la production ;
- le déploiement **canari** ou un **test A/B** : une petite part des cas réels passe par le challenger, et l'on mesure.

```python
def promouvoir(champion, challenger, marge=0.0):
    """Le challenger doit égaler ou battre le champion sur chaque métrique."""
    return all(challenger[m] >= champion[m] + marge for m in champion)

champion = {"rappel": 0.92, "precision": 0.31}
print(promouvoir(champion, {"rappel": 0.94, "precision": 0.33}))   # True
print(promouvoir(champion, {"rappel": 0.97, "precision": 0.25}))   # False : la précision chute
```

### Revenir en arrière

Malgré toutes les précautions, un nouveau modèle peut décevoir en production. Il faut pouvoir **revenir en arrière** en quelques minutes :

- le registre garde l'**ancien champion**, prêt à être redéployé ;
- des **interrupteurs de fonctionnalité** (*feature flags*) permettent de basculer d'un modèle à l'autre sans redéployer ;
- le **retour arrière automatique** : si une métrique surveillée se dégrade après un déploiement, le pipeline revient de lui-même à la version précédente.

> **Le mot d'Archi**
>
> Le meilleur moment pour tester ton retour arrière, c'est un mardi matin tranquille. Le pire, c'est la nuit où tu en as besoin. Je l'ai appris la nuit.

### Dans l'usine Atlas

Le prédicteur de pannes a son pipeline d'entraînement continu :

- chaque mois, et dès qu'une dérive est détectée, le pipeline valide les nouvelles données, réentraîne le modèle et l'évalue sur les trois derniers mois ;
- le challenger doit égaler ou battre le champion en rappel **et** en précision, sur chaque atelier ;
- il passe ensuite une semaine en **déploiement fantôme** : ses alertes sont enregistrées, mais seules celles du champion partent vers la maintenance ;
- le responsable de la maintenance valide la promotion, et le registre garde l'ancien modèle prêt à reprendre du service.

En un an, ce pipeline a produit douze challengers : sept ont été promus, cinq écartés, dont un qui aurait raté les pannes d'un nouveau modèle de presse.

### En résumé

- L'**intégration continue** vérifie chaque modification : style, tests, évaluations, construction de l'image.
- **Livraison continue** : chaque version est prête à partir ; **déploiement continu** : elle part automatiquement.
- Un **pipeline** enchaîne des étapes versionnées ; l'artefact est construit une fois, puis promu.
- Le **MLOps** versionne code, données et modèles ; un **registre de modèles** garde versions, scores et statuts.
- L'**entraînement continu** réentraîne selon un calendrier, de nouvelles données ou une dérive.
- Le challenger ne remplace le champion qu'après les portes de qualité, un **déploiement fantôme** ou un canari.
- On prévoit toujours un retour arrière rapide, voire automatique.

Prochain chapitre : le monitoring, pour savoir quand un modèle se dégrade.

---

<a id="ar-monitoring"></a>

## Chapitre 5 · Monitoring et dérive

*Surveiller latence, erreurs, données et performance réelle.* Environ 10 min de lecture.

### Un modèle se dégrade en silence

Quand un logiciel classique tombe en panne, ça se voit : une erreur s'affiche, une page ne répond plus. Un modèle d'IA, lui, tombe en panne **en silence**. Il continue de répondre, avec la même assurance, mais ses réponses deviennent peu à peu moins bonnes. Aucune erreur, aucune alarme : juste des pannes que le prédicteur ne voit plus venir, des défauts que l'œil de l'usine laisse passer.

Pourquoi ? Parce que le monde change, et que le modèle a appris sur le monde d'**hier**. Un nouveau fournisseur de matière, un capteur remplacé, un nouveau modèle de presse, l'été qui succède à l'hiver : les données d'aujourd'hui ne ressemblent plus tout à fait à celles de l'entraînement.

La **surveillance** (*monitoring*) d'un système d'IA doit donc regarder deux choses : la santé **technique** du service, comme pour n'importe quel logiciel, et la santé **statistique** du modèle : ses données d'entrée et ses performances réelles.

### Les signaux techniques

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

### La dérive des données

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

### La dérive de concept

Plus sournoise, la **dérive de concept** (*concept drift*) : les entrées n'ont pas changé, mais la **relation** entre les entrées et la bonne réponse, si. Une nouvelle sorte de panne apparaît, qui ne s'annonce pas par des vibrations mais par une hausse de consommation électrique. Les mesures ont l'air normales, et pourtant le modèle ne prévoit plus les pannes.

On ne peut la détecter qu'en comparant les prédictions à la **réalité**... qui arrive souvent **en retard**. On ne sait si le prédicteur avait raison que sept jours après sa prédiction ; un contrôle qualité par un humain n'est fait que sur un échantillon. C'est le problème des **étiquettes tardives**.

### Mesurer la performance réelle

Pour suivre la performance réelle d'un modèle, on organise la collecte de la vérité :

- on **rapproche** chaque prédiction de ce qui s'est passé ensuite (la panne a-t-elle eu lieu ?), et l'on calcule les métriques du monde sur le machine learning sur une **fenêtre glissante** : le rappel et la précision des trente derniers jours ;
- on fait **contrôler un échantillon** de décisions par des experts ;
- on recueille les **retours des utilisateurs** : un technicien qui corrige une classification, un opérateur qui signale une fausse alerte ;
- en attendant la vérité, on suit des **indicateurs indirects** : la distribution des scores du modèle, la part de cas incertains, le taux d'alertes.

### Les alertes

Surveiller ne sert à rien si personne ne regarde. On définit des **alertes** : quand le p95 dépasse 500 ms pendant cinq minutes, quand le taux d'erreurs dépasse 1 %, quand le PSI d'une caractéristique dépasse 0,25, quand le rappel glissant passe sous 85 %.

Mais attention à la **fatigue des alertes**. Souviens-toi du théorème de Bayes : quand les vrais problèmes sont rares, une alerte trop sensible produit surtout des fausses alarmes. L'équipe finit par les ignorer... y compris le jour de la vraie panne. Une bonne alerte est :

- **rare** et **fiable** : elle signale un vrai problème ;
- **actionnable** : elle dit quoi faire, avec un lien vers le guide d'exploitation ;
- **dirigée** vers la bonne personne.

### Journaux, métriques, traces

L'**observabilité** est la capacité à comprendre ce qui se passe dans un système à partir de ce qu'il émet. Elle repose sur trois piliers :

- les **journaux** (*logs*) : des messages horodatés, comme ceux du module `logging` du monde 3 ;
- les **métriques** : des nombres mesurés dans le temps (latence, trafic, PSI, rappel), affichés en courbes et surveillés par des alertes ;
- les **traces** : le parcours d'une requête à travers tous les services, comme au monde précédent.

Un **identifiant de corrélation**, attaché à chaque requête et transmis d'un service à l'autre, permet de relier les journaux, les métriques et les traces d'une même requête. Des standards comme OpenTelemetry harmonisent la collecte, quel que soit l'outil d'affichage.

### Dans l'usine Atlas : la tour de contrôle

Le projet de ce monde est la **tour de contrôle** : un tableau de bord qui surveille **tous** les modèles et services de l'usine.

- pour chaque service : latence p50, p95 et p99, trafic, taux d'erreurs, saturation des GPU ;
- pour chaque modèle : le PSI quotidien de chaque caractéristique d'entrée, la distribution des scores, et les métriques réelles sur fenêtre glissante, dès que la vérité est connue ;
- des alertes rares et actionnables, chacune reliée à une page du guide d'exploitation ;
- et un lien direct vers le pipeline d'entraînement continu : une dérive confirmée déclenche un réentraînement.

Le jour où un fournisseur a changé l'alliage de ses tôles, le PSI de la température de recuit a bondi à 0,4 en deux jours. L'équipe a réentraîné le modèle de vision avant que les défauts manqués ne se multiplient.

### En résumé

- Un modèle se dégrade **en silence** quand le monde change : on surveille le service **et** le modèle.
- Les signaux en or : latence, trafic, erreurs, saturation ; la latence se lit en **percentiles** (p50, p95, p99), pas en moyenne.
- **Dérive des données** : la distribution des entrées change ; on la détecte sans étiquettes, par exemple avec le **PSI**.
- **Dérive de concept** : la relation entre entrées et réponses change ; il faut la vérité, souvent tardive.
- Performance réelle : rapprocher les prédictions de la réalité, contrôler des échantillons, écouter les utilisateurs.
- Des alertes rares, fiables et actionnables, contre la fatigue des alertes.
- **Observabilité** : journaux, métriques et traces, reliés par un identifiant de corrélation.

Prochain chapitre : la scalabilité, pour tenir la charge quand tout le monde se connecte en même temps.

---

<a id="ar-scalabilite"></a>

## Chapitre 6 · Scalabilité et performance

*Tenir la charge : cache, files, mise à l’échelle.* Environ 11 min de lecture.

### Qu'est-ce que tenir la charge ?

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

### Grandir vers le haut ou vers la largeur

Pour tenir plus de charge, deux stratégies :

- la **mise à l'échelle verticale** : une machine **plus grosse** (plus de processeurs, plus de mémoire, un GPU plus puissant). Simple, mais limitée : la plus grosse machine du catalogue a une taille finie, coûte très cher, et reste un point de panne unique ;
- la **mise à l'échelle horizontale** : **plus de machines**, identiques, derrière un répartiteur de charge. Presque sans limite, et une machine qui tombe ne fait pas tomber le service. C'est ce que fait l'autoscaler de Kubernetes.

La mise à l'échelle horizontale a une condition : que chaque exemplaire du service soit interchangeable. Ce qui nous amène à la règle suivante.

### Des services sans état

Un service est **sans état** (*stateless*) s'il ne garde rien en mémoire d'une requête à l'autre : chaque requête contient, ou va chercher, tout ce dont elle a besoin. N'importe quel exemplaire peut alors répondre à n'importe quelle requête, et l'on peut ajouter ou retirer des exemplaires librement.

L'**état** (les conversations en cours, les paniers, les sessions) est rangé **ailleurs** : dans une base de données, ou dans un cache partagé comme Redis. Un service qui garde la conversation d'un technicien dans sa propre mémoire ne peut pas être multiplié : si la requête suivante tombe sur un autre exemplaire, la conversation est perdue.

### Le cache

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

### Les files d'attente

Toutes les tâches n'ont pas besoin d'une réponse immédiate. Générer les rapports d'intervention de la journée peut attendre quelques minutes. Plutôt que de faire attendre l'utilisateur, on dépose la tâche dans une **file d'attente**, et des **ouvriers** (*workers*) la traitent à leur rythme. L'utilisateur reçoit une notification quand c'est prêt.

Les files **lissent les pics** : si 300 demandes arrivent d'un coup, elles patientent dans la file au lieu de saturer le service. On peut aussi ajouter des ouvriers quand la file s'allonge. Et quand la file elle-même déborde, il faut savoir dire **non** proprement (une réponse 429 ou 503, avec un délai suggéré) plutôt que de s'effondrer : c'est la **contre-pression** (*backpressure*).

### Trouver le goulot d'étranglement

Un système est aussi rapide que son étape **la plus lente**, son **goulot d'étranglement** (*bottleneck*). Ajouter des serveurs d'API ne sert à rien si toutes les requêtes attendent la même base de données, ou le même GPU.

La règle d'or : **mesurer avant d'optimiser**. Les traces montrent où passe le temps de chaque requête : 20 ms dans l'API, 80 ms dans la recherche vectorielle, 1 900 ms dans le modèle de langage. Optimiser l'API serait inutile ; réduire le temps du modèle (un plus petit modèle, des réponses plus courtes, du cache, du traitement par lots) change tout.

> **Le mot d'Archi**
>
> J'ai passé une semaine à rendre mon code dix fois plus rapide. Il passait de 3 à 0,3 milliseconde. La requête totale durait 2 secondes, à cause du modèle. Personne n'a remarqué la différence. Mesure d'abord, optimise ensuite : j'ai retenu la leçon.

### Faire grandir les données

La base de données est souvent le dernier goulot. Quelques techniques, du plus simple au plus lourd :

- des **index** bien choisis, comme au monde 3 ;
- des **réplicas en lecture** : des copies de la base qui servent les lectures, pendant que la base principale garde les écritures ;
- le **partitionnement** : découper une grande table, par exemple par mois, pour que chaque requête ne lise que la partie utile ;
- le **sharding** : répartir les données sur plusieurs bases, par exemple par usine. Puissant, mais complexe : à réserver aux très gros volumes.

### Les tests de charge

Comment savoir si le système tiendra le pic de 14 heures ? En le **simulant** avant. Un **test de charge** envoie au système un trafic artificiel, de plus en plus fort, en mesurant la latence et les erreurs. On découvre ainsi son point de rupture, et son goulot, avant les utilisateurs.

On teste les scénarios réalistes (300 techniciens en dix minutes), les pics extrêmes (le double), et la durée (une nuit entière, pour repérer les fuites de mémoire). Ces tests se refont à chaque changement important d'architecture.

### Dans l'usine Atlas

Pour tenir les changements d'équipe, l'équipe d'Atlas a combiné les techniques du chapitre :

- les services de l'assistant sont **sans état** : les conversations vivent dans Redis, et l'autoscaler ajoute des exemplaires à l'approche des changements d'équipe ;
- un **cache** sert les questions fréquentes de début de poste (taux de succès de 62 %), avec une durée de vie d'une heure, vidé à chaque mise à jour des manuels ;
- les rapports d'intervention passent par une **file d'attente** ;
- les traces ont montré que le goulot était le grand modèle : les questions simples sont désormais **routées** vers un petit modèle, comme au monde précédent ;
- un test de charge à 600 utilisateurs simulés est rejoué avant chaque nouvelle version.

### En résumé

- Être **scalable**, c'est tenir les pics de charge sans s'effondrer ni gaspiller le reste du temps.
- **Loi de Little** : requêtes en cours = débit × durée moyenne ; la base du dimensionnement.
- Mise à l'échelle **verticale** (une plus grosse machine, limitée) ou **horizontale** (plus de machines, presque illimitée).
- Des services **sans état** : l'état vit dans une base ou un cache partagé.
- Le **cache** évite de refaire les calculs ; on surveille son taux de succès et l'on gère son invalidation (durée de vie).
- Les **files d'attente** lissent les pics ; la contre-pression refuse proprement l'excès.
- On mesure pour trouver le **goulot d'étranglement** ; réplicas, partitionnement et tests de charge complètent l'arsenal.

Prochain chapitre : maîtriser les coûts d'un système d'IA.

---

<a id="ar-couts"></a>

## Chapitre 7 · Maîtriser les coûts

*Estimer, mesurer et réduire le coût d’un système IA.* Environ 10 min de lecture.

### Où part l'argent ?

Un système d'IA peut être brillant techniquement et désastreux financièrement. Le jour où la facture du cloud dépasse le gain apporté, le projet s'arrête, si bon soit-il. Un architecte conçoit donc avec un œil sur le coût, dès le premier schéma.

Les grands postes de dépense d'un système d'IA :

- le **calcul**, surtout les **GPU** : pour entraîner, et plus encore pour servir les modèles, des heures durant ;
- les **tokens** des API de modèles, facturés à l'usage ;
- le **stockage** : jeux de données, images, journaux, modèles, sauvegardes ;
- le **réseau** : en particulier les données qui **sortent** du cloud (l'*egress*), souvent facturées ;
- et les **personnes** : le temps de l'équipe pour construire, exploiter et améliorer le système, souvent le premier poste de tous.

L'ensemble, sur toute la durée de vie du système, s'appelle le **coût total de possession** (*TCO*, *total cost of ownership*).

### Estimer avant de construire

Le bon réflexe : raisonner en **coût unitaire**. Combien coûte **une** inspection de pièce ? **Une** réponse de l'assistant ? **Un** utilisateur par mois ? Ce chiffre se compare directement à la valeur créée.

```python
boitier = 3000 / 36          # un boîtier de calcul de 3 000 €, amorti sur 36 mois
electricite = 15             # € par mois
inspections = 200_000        # pièces inspectées par mois
cout_unitaire = (boitier + electricite) / inspections
print(round(cout_unitaire * 100, 3), "centime par inspection")   # 0.049 centime par inspection
```

Moins d'un vingtième de centime par pièce, face à une pièce défectueuse qui coûte 50 € si elle part chez le client : le calcul est vite fait. À l'inverse, un assistant qui coûterait 2 € par question, pour des questions dont la réponse se trouve en trente secondes dans un classeur, ne se justifierait pas.

### Mesurer : étiqueter et attribuer

Une estimation ne remplace pas une mesure. En production, on suit les coûts **réels**, et on les **attribue** :

- chaque ressource du cloud porte des **étiquettes** (*tags*) : le projet, l'équipe, l'environnement. On sait ainsi que le prédicteur de pannes coûte 340 € par mois, et l'assistant 1 200 € ;
- les consommations de tokens sont enregistrées par service et par fonctionnalité ;
- un **tableau de bord des coûts** affiche les tendances, et des **alertes budgétaires** préviennent avant le dépassement.

Cette discipline porte un nom : le **FinOps**, la rencontre de la finance et des opérations. L'idée centrale : chaque équipe voit ce que coûtent ses choix, et devient responsable de ses dépenses.

### Le prix des GPU

Les GPU sont la ressource la plus chère, et la plus souvent gaspillée. Le cloud propose plusieurs façons de les payer :

- **à la demande** : à l'heure, sans engagement. Le plus souple, le plus cher ;
- **réservés** : on s'engage pour un ou trois ans, contre une forte réduction. Idéal pour une charge permanente ;
- **préemptibles** (*spot*) : des GPU inutilisés, vendus à prix cassé, mais que le fournisseur peut **reprendre** à tout moment avec un court préavis. Parfaits pour les entraînements qui savent reprendre là où ils en étaient grâce à des sauvegardes régulières ; à proscrire pour un service qui doit toujours répondre.

```python
heures = 40                                  # heures d'entraînement par mois
for formule, prix in [("à la demande", 2.0), ("réservé", 1.2), ("préemptible", 0.6)]:
    print(formule, heures * prix, "€")
# à la demande 80.0 € / réservé 48.0 € / préemptible 24.0 €
```

Et le gaspillage le plus courant reste le plus bête : un **GPU allumé qui ne fait rien**. Une machine de développement oubliée un week-end, un serveur d'inférence dimensionné pour le pic et qui tourne à 5 % la nuit. L'autoscaling, l'arrêt automatique des machines inactives et le suivi du taux d'utilisation des GPU font souvent économiser plus que n'importe quelle optimisation savante.

### Réduire la facture de tokens

Pour les systèmes qui appellent des modèles de langage, les leviers sont connus :

- **le bon modèle pour chaque tâche** : router les questions simples vers un petit modèle, comme au monde précédent, coûte souvent dix fois moins cher ;
- le **cache** des réponses et des embeddings, et la mise en cache de la partie fixe des prompts proposée par certains fournisseurs ;
- des **prompts plus courts** : moins d'exemples inutiles, moins d'historique renvoyé, des passages de RAG bien choisis ;
- des **sorties limitées** : un nombre maximal de tokens adapté, et des formats concis ;
- les **traitements par lots** différés, que certains fournisseurs facturent moitié prix quand la réponse peut attendre quelques heures.

### Construire ou acheter ?

Faut-il payer une API de modèle, ou héberger soi-même un modèle ouvert sur ses propres GPU ? Le raisonnement est un **seuil de rentabilité** : l'API coûte un peu à chaque requête ; l'hébergement coûte cher en fixe (les GPU, l'exploitation), mais peu par requête.

```python
cout_api = 0.0135        # € par requête, via l'API
fixe_maison = 2500       # € par mois : serveur GPU et temps d'exploitation
variable_maison = 0.001  # € par requête : électricité, usure
seuil = fixe_maison / (cout_api - variable_maison)
print(round(seuil), "requêtes par mois")   # 200000 : au-delà, héberger soi-même revient moins cher
```

Le calcul ne dit pas tout : la qualité du modèle, la confidentialité des données, les compétences de l'équipe et la vitesse de mise sur le marché comptent aussi. Mais il évite les décisions prises à l'intuition, dans un sens comme dans l'autre.

### Coût, qualité, latence : choisir

Tout système d'IA arbitre entre trois exigences qui tirent en sens contraires : la **qualité** des réponses, la **latence**, et le **coût**. Le plus gros modèle est souvent le meilleur, mais aussi le plus lent et le plus cher.

L'architecte cherche le **suffisant** : la qualité dont le métier a réellement besoin, mesurée par le jeu d'évaluation, au coût le plus bas. Un modèle qui obtient 97 % au lieu de 98 %, pour cinq fois moins cher, est souvent le bon choix, si le métier le confirme. Et il compare toujours le coût au **retour sur investissement** : les pannes évitées, les heures gagnées, les défauts qui ne partent plus chez les clients.

> **Le mot d'Archi**
>
> Un jour, on m'a demandé d'utiliser le plus gros modèle du marché pour classer des e-mails en « urgent » ou « pas urgent ». J'ai fait le calcul : 40 000 € par an. Un petit modèle faisait aussi bien pour 400 €. Le plus gros modèle, je l'ai gardé pour les questions difficiles. Et pour me vanter, un peu.

### Dans l'usine Atlas

L'équipe d'Atlas tient un budget mensuel de son système d'IA, suivi dans la tour de contrôle :

- chaque ressource est étiquetée par projet, et chaque projet connaît son coût unitaire : 0,05 centime par inspection, 1,4 centime par réponse de l'assistant ;
- les réentraînements utilisent des **GPU préemptibles**, avec des sauvegardes toutes les quinze minutes ;
- le **routage** des questions simples vers un petit modèle a réduit de 60 % la facture de l'assistant ;
- les GPU d'inférence s'éteignent la nuit, quand l'usine tourne au ralenti ;
- au-delà de 200 000 questions par mois, l'équipe a prévu de passer d'une API à un modèle hébergé sur site : le calcul est fait, et le seuil surveillé.

### En résumé

- Postes de coût : calcul et **GPU**, tokens, stockage, réseau sortant, et personnes ; ensemble, le coût total de possession.
- On raisonne en **coût unitaire** (par inspection, par réponse), comparé à la valeur créée.
- On mesure et on attribue avec des étiquettes : c'est le **FinOps**.
- GPU à la demande, réservés ou **préemptibles** ; le premier gaspillage est le GPU allumé qui ne fait rien.
- Facture de tokens : bon modèle par tâche, cache, prompts courts, sorties limitées, lots différés.
- Construire ou acheter : un **seuil de rentabilité** = coût fixe ÷ (coût unitaire de l'API − coût unitaire maison).
- On arbitre qualité, latence et coût, en visant le suffisant mesuré.

Prochain chapitre : la sécurité des systèmes d'IA.

---

<a id="ar-securite"></a>

## Chapitre 8 · Sécurité des systèmes IA

*Menaces, secrets, accès, attaques spécifiques aux modèles.* Environ 10 min de lecture.

### Penser comme un attaquant

La sécurité d'un système d'IA ne se rajoute pas à la fin, comme une serrure posée sur une porte déjà montée. Elle se conçoit dès le premier schéma. La méthode des architectes s'appelle la **modélisation des menaces** (*threat modeling*) : avant de construire, on se pose quatre questions.

1. **Que protège-t-on ?** Les données de production, les secrets industriels, les modèles entraînés, la disponibilité des lignes, la sécurité des personnes.
2. **Qu'est-ce qui peut mal tourner ?** Une aide-mémoire classique, **STRIDE**, liste six familles de menaces : l'usurpation d'identité, la falsification de données, la contestation d'une action (« ce n'est pas moi »), la divulgation d'informations, le déni de service, et l'élévation de privilèges.
3. **Que fait-on contre ?** Une défense pour chaque menace importante.
4. **L'a-t-on bien fait ?** On vérifie, on teste, on recommence à chaque évolution.

La **surface d'attaque** est l'ensemble des points d'entrée d'un système : chaque API, chaque port ouvert, chaque fichier importé, chaque utilisateur. Moins il y en a, mieux on dort.

### Identités et accès

La plupart des attaques réussies commencent par un **compte volé**. Deux notions à ne pas confondre :

- l'**authentification** répond à « qui es-tu ? ». Un mot de passe seul ne suffit plus : on ajoute un second facteur (un code sur le téléphone, une clé physique), c'est l'**authentification multifacteur** (MFA) ;
- l'**autorisation** répond à « qu'as-tu le droit de faire ? ». Le **contrôle d'accès par rôles** (RBAC) attribue des droits à des rôles (technicien, chef d'équipe, administrateur), puis des rôles aux personnes.

Les programmes aussi ont des identités : les **comptes de service**, avec leurs propres droits, toujours minimaux. Et l'approche moderne, dite **zéro confiance** (*zero trust*), ne fait confiance à rien par défaut, même à l'intérieur du réseau de l'entreprise : chaque requête est authentifiée et autorisée.

```python
ROLES = {
    "technicien": {"lire_mesures", "creer_brouillon_ticket"},
    "chef_equipe": {"lire_mesures", "creer_brouillon_ticket", "valider_ticket", "arreter_ligne"},
}

def autorise(role, action):
    return action in ROLES.get(role, set())

print(autorise("technicien", "arreter_ligne"), autorise("chef_equipe", "arreter_ligne"))   # False True
```

### Les secrets

Tu connais les règles depuis le monde 3 : mots de passe et clés dans un **gestionnaire de secrets** (un coffre-fort numérique), jamais dans le code, les images, les prompts ou les journaux. Deux pratiques complètent le tableau :

- la **rotation** : les secrets sont changés régulièrement, et immédiatement en cas de doute. Un secret volé qui expire vite fait moins de dégâts ;
- la **détection** : des outils analysent automatiquement chaque commit à la recherche de clés oubliées, et bloquent la fusion.

### Le réseau et le chiffrement

Les données se protègent dans leurs deux états :

- **en transit** : tout échange passe par du **TLS** (le cadenas du HTTPS), y compris entre services internes ;
- **au repos** : les disques, bases et stockages objet sont **chiffrés**, avec des clés gérées à part.

Le réseau, lui, est **segmenté**. Dans l'industrie, on sépare strictement le réseau des machines de production (l'OT, *operational technology*) de celui des bureaux (l'IT) : un poste de bureau infecté ne doit jamais pouvoir atteindre un robot. Entre les zones, des pare-feux n'ouvrent que les flux nécessaires, dans le sens nécessaire. C'est le principe du moindre privilège, appliqué aux câbles.

### La chaîne d'approvisionnement

Un système d'IA moderne est construit avec des centaines de bibliothèques, des images de base et des modèles téléchargés sur Internet. Chacun est une porte d'entrée possible : c'est la sécurité de la **chaîne d'approvisionnement** (*supply chain*).

- les versions des dépendances sont **figées** (le `requirements.txt` du monde 2) et **analysées** contre les bases de vulnérabilités connues ;
- les images de conteneurs sont construites à partir de bases officielles, analysées et **signées** ;
- les **modèles** téléchargés méritent la même méfiance que du code. L'ancien format de sauvegarde de Python, **pickle**, peut **exécuter du code** au moment du chargement : charger un modèle pickle d'origine inconnue revient à exécuter un programme inconnu. On préfère le format **safetensors**, qui ne contient que des nombres.

### Les attaques propres aux modèles

Les modèles d'IA ont aussi leurs vulnérabilités spécifiques :

- les **exemples adverses** (*adversarial examples*) : de petites perturbations, souvent invisibles pour un humain, qui trompent le modèle. Un autocollant bien choisi sur une pièce peut faire classer un défaut comme « conforme » ;
- l'**empoisonnement des données** (*data poisoning*) : des exemples piégés glissés dans les données d'entraînement, pour que le modèle apprenne un comportement voulu par l'attaquant ;
- le **vol de modèle** : en interrogeant massivement une API, un attaquant peut reconstituer un modèle qui l'imite ;
- l'**inférence d'appartenance** : deviner si une donnée précise faisait partie de l'entraînement, ce qui peut trahir des informations personnelles ;
- et l'**injection de prompt**, vue au monde précédent, pour les systèmes de langage.

Les défenses combinent des techniques du métier : surveiller l'origine et la qualité des données d'entraînement, limiter le débit des API, tester la robustesse du modèle face à des perturbations, et toujours garder une vérification humaine ou des règles indépendantes pour les décisions critiques.

### Protéger les données

Les données méritent une protection proportionnée à leur sensibilité. Quelques principes :

- les **classer** : publiques, internes, confidentielles, personnelles ;
- les **minimiser** : ne collecter et ne garder que ce qui sert vraiment, aussi longtemps que nécessaire ;
- les **pseudonymiser** : remplacer les identifiants des personnes par des codes stables, pour analyser sans savoir qui est qui. Une **fonction de hachage** comme SHA-256 transforme un texte en une empreinte qu'on ne peut pas inverser ; avec un **sel** secret, on obtient des pseudonymes stables ;
- les **anonymiser** quand c'est possible : supprimer pour de bon tout lien avec une personne. C'est plus difficile qu'il n'y paraît, car le croisement de plusieurs informations anodines suffit souvent à réidentifier quelqu'un.

```python
import hashlib

def pseudonyme(nom, sel="atlas-2026"):
    return "op-" + hashlib.sha256((sel + nom).encode("utf-8")).hexdigest()[:8]

print(pseudonyme("Jeanne Martin"), pseudonyme("Jeanne Martin"), pseudonyme("Karim Benali"))
# op-1b7e2c20 op-1b7e2c20 op-29e27930 : stable pour la même personne, sans révéler le nom
```

`encode("utf-8")` transforme le texte en octets (souviens-toi du chapitre sur le binaire), et `hexdigest()` donne l'empreinte en hexadécimal. Le sel doit rester secret, sinon un attaquant pourrait calculer les empreintes de tous les noms possibles.

### Préparer les incidents

Malgré tout, un incident finira par arriver. La différence se fait dans la préparation :

- des **journaux** complets et protégés, pour savoir ce qui s'est passé ;
- une **détection** : des alertes sur les comportements anormaux (connexions inhabituelles, volumes de téléchargement suspects) ;
- un **plan de réponse** écrit : qui prévenir, comment isoler, comment révoquer des accès, comment communiquer ;
- des **sauvegardes** régulières, isolées, et dont on a **testé** la restauration ;
- des **exercices** : une simulation d'attaque par an vaut mieux qu'un plan jamais lu.

> **Le mot d'Archi**
>
> Une sauvegarde dont on n'a jamais testé la restauration, c'est un parachute qu'on n'a jamais déplié. On le découvre le jour où l'on saute. Je teste mes parachutes un vendredi par mois. Sans sauter, rassure-toi.

### Dans l'usine Atlas

La modélisation des menaces du système d'IA d'Atlas a conduit à plusieurs décisions :

- réseau des machines séparé de celui des bureaux ; les boîtiers de vision ne parlent qu'au service de contrôle, dans un seul sens ;
- MFA pour tous, rôles stricts : seuls les chefs d'équipe peuvent valider un arrêt de ligne ;
- modèles stockés en safetensors, images signées, dépendances analysées à chaque build ;
- contre les exemples adverses, une vérification indépendante : un échantillon de pièces passe toujours au contrôle humain, et une chute soudaine du taux de rejet déclenche une alerte ;
- identités des opérateurs pseudonymisées dans les données d'analyse ;
- un exercice de réponse à incident chaque année, avec restauration réelle des sauvegardes.

### En résumé

- La sécurité se conçoit dès le départ : **modélisation des menaces** (quoi protéger, quelles menaces avec STRIDE, quelles défenses, vérification).
- **Authentification multifacteur** et autorisation par rôles (RBAC) ; comptes de service minimaux ; zéro confiance.
- Secrets dans un coffre, avec rotation et détection automatique.
- Chiffrement **en transit** (TLS) et **au repos** ; segmentation du réseau, OT séparée de l'IT.
- Chaîne d'approvisionnement : versions figées et analysées, images signées, modèles en safetensors plutôt qu'en pickle.
- Attaques propres aux modèles : **exemples adverses**, **empoisonnement des données**, vol de modèle, inférence d'appartenance, injection de prompt.
- Données classées, minimisées, pseudonymisées ; incidents préparés, sauvegardes testées.

Prochain chapitre : la gouvernance de l'IA et l'AI Act européen.

---

<a id="ar-gouvernance"></a>

## Chapitre 9 · Gouvernance et AI Act

*Risques, documentation, conformité, IA responsable.* Environ 13 min de lecture.

### Pourquoi gouverner l'IA ?

Un système d'IA prend des décisions, ou en prépare, qui touchent des personnes, des produits et parfois la sécurité. Quand il se trompe, les conséquences peuvent être lourdes : un défaut non détecté qui part chez un client, un robot mal arrêté, une évaluation injuste d'un salarié. La **gouvernance** de l'IA est l'ensemble des règles, des rôles et des pratiques qui garantissent qu'un système d'IA est utilisé de façon **sûre**, **légale** et **responsable**, pendant toute sa vie.

Ce n'est pas de la paperasse pour la paperasse. Une bonne gouvernance protège les personnes, protège l'entreprise (juridiquement et dans sa réputation), et entretient la **confiance** sans laquelle personne n'utilisera le système. Un architecte en est un acteur central : c'est lui qui conçoit les mécanismes (journaux, supervision humaine, documentation) qui rendent cette gouvernance possible.

> **Attention**
>
> Ce chapitre présente les grands principes du droit européen pour t'aider à concevoir des systèmes conformes. Il ne remplace pas l'avis d'un juriste : les textes sont longs, précis, et leur calendrier d'application peut être ajusté. Pour un vrai projet, on vérifie toujours le texte en vigueur avec les spécialistes.

### L'AI Act européen

L'Union européenne a adopté en 2024 le premier grand texte de loi dédié à l'intelligence artificielle : le **règlement européen sur l'IA**, souvent appelé **AI Act** (règlement 2024/1689). Il s'applique à tous ceux qui mettent sur le marché ou utilisent des systèmes d'IA dans l'Union, y compris les entreprises étrangères. Ses obligations entrent en application **progressivement**, entre 2025 et 2027.

Son principe central : une **approche par les risques**. Plus un usage est risqué pour la santé, la sécurité ou les droits fondamentaux des personnes, plus les obligations sont fortes. Quatre niveaux :

| Niveau | Exemples | Ce que dit le texte |
|---|---|---|
| **inacceptable** | notation sociale des citoyens, manipulation exploitant les vulnérabilités, reconnaissance des émotions au travail (sauf exceptions) | **interdit** |
| **haut risque** | composant de sécurité d'une machine, recrutement et gestion des salariés, accès au crédit, infrastructures critiques | obligations strictes avant et après la mise sur le marché |
| **risque limité** | un assistant conversationnel, des contenus générés (images, voix) | obligations de **transparence** : dire qu'on parle à une IA, signaler les contenus générés |
| **risque minimal** | un filtre anti-spam, la plupart des optimisations industrielles | pas d'obligation spécifique, bonnes pratiques encouragées |

Le texte prévoit aussi des obligations pour les fournisseurs de **modèles d'IA à usage général** (les grands modèles de langage) : documentation, respect du droit d'auteur, et, pour les plus puissants, évaluation et atténuation des risques. Et depuis 2025, toute organisation qui utilise de l'IA doit veiller à la **maîtrise de l'IA** (*AI literacy*) de son personnel : former les gens à comprendre ce qu'ils utilisent. Une académie comme celle-ci en fait partie.

Les sanctions peuvent atteindre plusieurs pour cent du chiffre d'affaires mondial, jusqu'à 7 % pour les pratiques interdites.

### Les obligations des systèmes à haut risque

Un système à **haut risque** doit respecter une série d'exigences, qui ressemblent beaucoup... à ce que tu as appris dans les mondes précédents :

- un **système de gestion des risques** tout au long de la vie du système ;
- une **gouvernance des données** : données d'entraînement, de validation et de test pertinentes, représentatives, aussi exemptes d'erreurs que possible, et examinées pour leurs biais ;
- une **documentation technique** complète ;
- la **journalisation** automatique des événements, pour retracer le fonctionnement ;
- de la **transparence** : des instructions claires pour ceux qui utilisent le système ;
- une **supervision humaine** effective : des personnes compétentes capables de comprendre, surveiller, et au besoin arrêter ou contredire le système ;
- un niveau approprié d'**exactitude**, de **robustesse** et de **cybersécurité** ;
- une évaluation de conformité, un marquage CE, un enregistrement dans une base européenne, et une **surveillance après la mise sur le marché**, avec signalement des incidents graves.

Tu reconnais la validation, l'évaluation, les traces, la sécurité, le monitoring, la validation humaine : la conformité n'est pas un monde à part, c'est le bon travail d'ingénierie, **documenté**.

### Le RGPD et les données personnelles

Dès qu'un système d'IA traite des **données personnelles** (des noms, des identifiants, des images de personnes, des données de performance de salariés), le **RGPD**, le règlement européen sur la protection des données, s'applique aussi. Ses principes clés :

- une **base légale** pour chaque traitement, et une **finalité** précise : on n'utilise pas les données pour autre chose que ce qui a été annoncé ;
- la **minimisation** : seulement les données nécessaires, conservées le temps nécessaire ;
- les **droits** des personnes : accès, rectification, effacement, opposition ;
- une **analyse d'impact** (AIPD) pour les traitements à risque élevé ;
- et un droit important face aux algorithmes : une personne a le droit de ne pas faire l'objet d'une décision **entièrement automatisée** qui produit des effets juridiques ou l'affecte de manière significative, sauf exceptions encadrées, avec notamment le droit d'obtenir une intervention humaine.

### Documenter : fiches de modèle et de données

La documentation est la mémoire et la preuve de la gouvernance. Deux formats se sont imposés :

- la **fiche du modèle** (*model card*), vue au monde 5 : à quoi sert le modèle, sur quelles données il a appris, ses performances (globales et par sous-groupe), ses limites connues, les usages à éviter ;
- la **fiche des données** (*datasheet*) : d'où viennent les données, comment elles ont été collectées et étiquetées, ce qu'elles représentent et ce qu'elles ne représentent pas.

S'y ajoutent les dossiers de décision, que tu verras au monde suivant, qui expliquent **pourquoi** chaque choix important a été fait. Une documentation tenue à jour dans le dépôt, avec le code, vaut mieux qu'un épais rapport écrit une fois et jamais relu.

### Équité et biais

Un modèle peut fonctionner très bien **en moyenne**, et mal pour un **sous-groupe** : une machine plus ancienne, un atelier, une équipe de nuit, ou, quand il s'agit de personnes, un genre, un âge, une origine. Ces **biais** viennent souvent des données : un groupe peu représenté, des étiquettes elles-mêmes biaisées, une variable qui en cache une autre.

La pratique de base : mesurer les performances **par groupe**, et comparer.

```python
erreurs = {                       # 1 = le modèle s'est trompé
    "atelier A": [1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    "atelier B": [1, 1, 0, 1, 0, 0, 1, 0, 0, 0],
}
for groupe, e in erreurs.items():
    print(groupe, sum(e) / len(e))
# atelier A 0.2 / atelier B 0.4 : deux fois plus d'erreurs dans l'atelier B
```

Un tel écart appelle une enquête : l'atelier B a-t-il des machines différentes, des données plus rares, des étiquettes moins fiables ? Quand le système touche des personnes, ces écarts deviennent des questions d'**équité**, avec de vraies conséquences humaines et juridiques.

### Expliquer les décisions

Pour faire confiance à un système, et pour le superviser, il faut pouvoir comprendre ses décisions. On distingue :

- les explications **globales** : comment le modèle fonctionne en général, quelles caractéristiques comptent le plus (l'importance des caractéristiques du chapitre sur les arbres) ;
- les explications **locales** : pourquoi **cette** décision précise. Des méthodes comme SHAP indiquent la contribution de chaque caractéristique à une prédiction donnée : « cette machine est signalée surtout à cause de la hausse de sa vibration ».

Pour un système de langage, les **sources citées** jouent ce rôle d'explication. Et quand une décision touche des personnes de façon importante, l'explication doit être compréhensible par **elles**, pas seulement par les data scientists.

### Organiser la gouvernance

Concrètement, une organisation responsable met en place :

- un **inventaire** de tous ses systèmes d'IA, avec pour chacun son usage, son niveau de risque, son responsable et sa documentation ;
- des **rôles** clairs : un responsable pour chaque système, qui répond de son bon usage ;
- des **revues** à des étapes clés : avant le lancement d'un projet (cet usage est-il acceptable ? quel niveau de risque ?), avant la mise en production, puis régulièrement ;
- la **surveillance** continue et la gestion des incidents, vues dans les chapitres précédents.

> **Le mot d'Archi**
>
> Une entreprise m'a dit : « nous n'utilisons pas d'IA ». Après une semaine d'inventaire, on en a trouvé 23, dont un tableur qui notait les fournisseurs avec un modèle que personne ne savait expliquer. L'inventaire, c'est toujours une aventure.

### Dans l'usine Atlas

L'équipe a dressé l'inventaire des systèmes d'IA de l'usine, avec une première analyse des risques, à faire confirmer par les juristes :

- l'**œil de l'usine**, qui contrôle la qualité des pièces : a priori **risque minimal**, avec les bonnes pratiques de documentation et de surveillance ;
- l'**arrêt d'urgence** du robot, quand il utilise de la détection de personnes : c'est un **composant de sécurité** d'une machine, donc probablement **haut risque**. L'équipe applique toutes les exigences : gestion des risques, journalisation, robustesse, et une règle simple indépendante qui arrête le robot même si le modèle se trompe ;
- l'**assistant de maintenance** : **risque limité**, avec une obligation de transparence (les techniciens savent qu'ils parlent à une IA) et des sources citées ;
- un projet qui voulait mesurer la **performance individuelle** des opérateurs avec l'IA a été examiné de près : la gestion des salariés relève du haut risque, et le projet a été recadré pour analyser les postes, pas les personnes.

Chaque système a sa fiche, son responsable, et sa place dans la tour de contrôle.

### En résumé

- La **gouvernance** garantit un usage sûr, légal et responsable de l'IA, et entretient la confiance.
- L'**AI Act** classe les usages par risque : **inacceptable** (interdit), **haut risque** (obligations strictes), **risque limité** (transparence), **risque minimal**.
- Haut risque : gestion des risques, gouvernance des données, documentation, journalisation, transparence, **supervision humaine**, exactitude, robustesse, cybersécurité, surveillance après mise sur le marché.
- Le **RGPD** s'ajoute dès qu'il y a des données personnelles : base légale, finalité, minimisation, droits, analyse d'impact, encadrement des décisions entièrement automatisées.
- Fiches de modèle et de données ; mesure des performances **par groupe** pour détecter les biais.
- Explications globales et locales ; inventaire, responsables et revues organisent le tout.

Prochain chapitre : la fiabilité, pour que le système tienne ses promesses, même quand quelque chose casse.

---

<a id="ar-fiabilite"></a>

## Chapitre 10 · Fiabilité

*SLO, redondance, plans de repli, gestion d’incidents.* Environ 12 min de lecture.

### Définir la fiabilité

« Le système doit être fiable. » Tout le monde est d'accord, et cette phrase ne veut rien dire tant qu'elle n'est pas **mesurée**. La méthode des équipes d'exploitation modernes (on parle d'**ingénierie de la fiabilité**, ou SRE, *Site Reliability Engineering*) commence par trois définitions :

- un **SLI** (*Service Level Indicator*), un **indicateur** : ce qu'on mesure. Par exemple, la part des inspections de pièces traitées en moins de 200 ms ;
- un **SLO** (*Service Level Objective*), un **objectif de niveau de service** : la valeur visée pour cet indicateur, sur une période. Par exemple, 99,9 % des inspections en moins de 200 ms, sur 30 jours ;
- un **SLA** (*Service Level Agreement*), un **contrat** : un engagement pris envers un client, avec des pénalités s'il n'est pas tenu. Il est en général moins ambitieux que le SLO interne, pour garder une marge.

Remarque l'essentiel : l'objectif n'est **jamais 100 %**. Viser la perfection coûterait une fortune et empêcherait tout changement. On choisit le niveau dont les utilisateurs ont réellement besoin.

### Le budget d'erreur

Un SLO de 99,9 % sur 30 jours accepte donc 0,1 % d'échec. Sur un mois, cela représente :

```python
minutes_par_mois = 30 * 24 * 60
for slo in [0.99, 0.999, 0.9999]:
    print(slo, round(minutes_par_mois * (1 - slo), 1), "minutes d'indisponibilité tolérées")
# 0.99 432.0 / 0.999 43.2 / 0.9999 4.3
```

Ces 43 minutes forment le **budget d'erreur** (*error budget*). C'est une idée très puissante : le budget se **dépense**. Chaque déploiement risqué, chaque expérience, chaque panne en consomme une part. Tant qu'il en reste, l'équipe peut livrer de nouvelles fonctionnalités à bon rythme. Quand il est épuisé, on gèle les nouveautés et on consacre l'énergie à la fiabilité. Le budget d'erreur transforme un débat sans fin (« aller vite » contre « être prudent ») en règle mesurable.

Note aussi le prix de chaque « 9 » supplémentaire : passer de 99,9 % à 99,99 %, c'est passer de 43 minutes à 4 minutes par mois. Pas le temps de réveiller quelqu'un : il faut des réparations automatiques, et beaucoup de redondance.

### La redondance

Le principe de base de la fiabilité : **aucun point de défaillance unique** (*single point of failure*). Chaque composant dont la panne arrête tout doit être doublé.

Les mathématiques des probabilités du monde 4 disent pourquoi :

- deux composants **en série** (il faut les deux pour que ça marche) : leurs disponibilités se **multiplient**, et l'ensemble est **moins** fiable que chacun ;
- deux composants **en parallèle** (un seul suffit) : le système ne tombe que si **les deux** tombent en même temps, ce qui est beaucoup plus rare, s'ils sont indépendants.

```python
api, base = 0.999, 0.995
print(round(api * base, 4))            # 0.994 : en série, moins fiable que chacun
serveur = 0.99
print(round(1 - (1 - serveur) ** 2, 4))   # 0.9999 : deux serveurs en parallèle
```

Deux serveurs à 99 % en parallèle donnent 99,99 %... à condition qu'ils tombent **indépendamment**. Deux serveurs dans la même armoire, sur la même alimentation, tombent ensemble : la redondance n'est réelle que si les pannes sont séparées, d'où les zones de disponibilité du chapitre sur le cloud.

### Se dégrader avec élégance

Quand un composant tombe malgré tout, un bon système ne s'effondre pas : il continue de rendre le service, en **mode dégradé** (*graceful degradation*), moins bien mais toujours utile :

- l'assistant de maintenance perd son grand modèle ? Il répond avec un petit modèle, ou affiche simplement les passages du manuel trouvés par la recherche ;
- la recherche vectorielle est lente ? On sert la réponse depuis le cache ;
- le modèle de vision est hors service ? L'usine bascule en **inspection manuelle par échantillonnage**, avec une procédure écrite et répétée.

Souviens-toi du chapitre sur les conditions : les règles simples, écrites à la main, sont souvent le meilleur **plan de repli** d'un système d'IA. Elles sont prévisibles, rapides, et ne tombent jamais en panne de GPU.

### Le disjoncteur

Quand un service dont on dépend est en panne, insister aggrave les choses : les requêtes s'accumulent, attendent leur délai maximal, saturent l'appelant, et la panne se propage. Le motif du **disjoncteur** (*circuit breaker*) l'empêche, comme le disjoncteur électrique de ta maison :

- **fermé** (tout va bien) : les appels passent normalement ;
- **ouvert** : après plusieurs échecs consécutifs, le disjoncteur « saute ». Pendant un moment, les appels **ne sont même plus tentés** : on passe directement au plan de repli. Le service malade a le temps de récupérer ;
- **semi-ouvert** : après ce délai, on laisse passer un appel d'essai. S'il réussit, le disjoncteur se referme ; sinon, il se rouvre.

```python
class Disjoncteur:
    def __init__(self, seuil=3):
        self.seuil, self.echecs, self.etat = seuil, 0, "fermé"

    def enregistrer(self, succes):
        if succes:
            self.echecs, self.etat = 0, "fermé"
        else:
            self.echecs += 1
            if self.echecs >= self.seuil:
                self.etat = "ouvert"

d = Disjoncteur()
for resultat in [True, False, False, False]:
    d.enregistrer(resultat)
print(d.etat)   # ouvert : trois échecs d'affilée, on cesse d'appeler et on passe au repli
```

### Gérer un incident

Quand une panne survient, une procédure claire évite la panique :

1. **détecter** : une alerte, idéalement avant que les utilisateurs ne se plaignent ;
2. **évaluer la gravité** : combien d'utilisateurs, quelle part du service, quel impact sur la production ;
3. **coordonner** : une personne prend la direction de l'incident, une autre communique (aux équipes, aux utilisateurs), les autres réparent. Sans coordination, cinq personnes réparent la même chose et personne ne prévient l'usine ;
4. **atténuer d'abord** : rétablir le service au plus vite (revenir à la version précédente, basculer en mode dégradé), même sans avoir encore compris la cause ;
5. **corriger ensuite**, à froid, la vraie cause.

Les **guides d'exploitation** du monde 3 prennent ici toute leur valeur : à 3 heures du matin, on suit une procédure, on n'improvise pas.

### Apprendre : le post-mortem sans reproche

Après chaque incident sérieux, l'équipe rédige un **post-mortem** (un retour d'expérience) : la chronologie, l'impact, les causes, et les actions pour que cela ne se reproduise pas. Une règle d'or : il est **sans reproche** (*blameless*). On ne cherche pas un coupable, on cherche ce qui, dans le **système**, a permis l'erreur : un test manquant, une alerte absente, une procédure ambiguë.

Pourquoi ? Parce que si une erreur entraîne une punition, les gens cachent leurs erreurs, et l'organisation cesse d'apprendre. Une technique simple pour remonter aux causes profondes : les **cinq pourquoi**. « Le modèle a planté. Pourquoi ? Il manquait de mémoire. Pourquoi ? Les images avaient doublé de taille. Pourquoi ? La nouvelle caméra... » Et l'action porte sur la cause profonde, pas sur le symptôme.

> **Le mot d'Archi**
>
> Lors de mon premier post-mortem, j'ai cru qu'on allait me gronder. On m'a demandé : « qu'est-ce qui t'aurait aidé à éviter ça ? ». J'ai répondu : « un test sur la taille des images ». On l'a écrit le jour même. Depuis, je n'ai plus peur des post-mortems. J'ai juste peur des grandes images.

### Tester la fiabilité

La fiabilité se vérifie avant d'en avoir besoin :

- des **exercices** réguliers (*game days*) : on simule une panne (un nœud arrêté, une base indisponible, le modèle de vision coupé) et l'on vérifie que le mode dégradé, les alertes et les procédures fonctionnent vraiment ;
- l'**ingénierie du chaos** (*chaos engineering*), pratiquée par les plus grands services en ligne, va jusqu'à provoquer volontairement de petites pannes en production, dans des conditions contrôlées, pour s'assurer que le système y résiste ;
- et, encore et toujours, la **restauration réelle des sauvegardes**.

### Dans l'usine Atlas

L'équipe d'Atlas a défini les SLO de ses services critiques :

- **œil de l'usine** : 99,95 % des pièces inspectées en moins de 200 ms. Deux boîtiers de calcul par ligne, en parallèle. En cas de panne des deux, bascule automatique en inspection manuelle par échantillonnage, et alerte à l'astreinte ;
- **assistant de maintenance** : 99,5 % des réponses en moins de 5 secondes, avec un disjoncteur vers le grand modèle et un repli sur le petit modèle puis sur la simple recherche ;
- **prédicteur de pannes** : un traitement nocturne, dont le SLO porte sur la fraîcheur : prédictions disponibles avant 6 heures, 29 jours sur 30.

Chaque mois, un exercice coupe un composant au hasard. Chaque incident donne lieu à un post-mortem sans reproche, partagé avec toute l'équipe.

### En résumé

- La fiabilité se mesure : **SLI** (l'indicateur), **SLO** (l'objectif), **SLA** (le contrat) ; jamais 100 %.
- Le **budget d'erreur** (1 − SLO) se dépense en changements et en pannes ; épuisé, on privilégie la fiabilité.
- Pas de **point de défaillance unique** : en série, les disponibilités se multiplient ; en parallèle, 1 − (1 − a)ⁿ, si les pannes sont indépendantes.
- Le **mode dégradé** garde un service utile ; les règles simples sont un excellent repli.
- Le **disjoncteur** cesse d'appeler un service en panne (fermé, ouvert, semi-ouvert).
- Incident : détecter, évaluer, coordonner, atténuer d'abord, corriger ensuite ; puis un **post-mortem sans reproche**.
- Exercices, ingénierie du chaos et restaurations testées vérifient la fiabilité à l'avance.

Fin du monde de l'architecture et du MLOps ! Prochaine étape : le Boss, puis le projet de la tour de contrôle.

---
