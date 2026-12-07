## Des centaines de conteneurs à piloter {#pourquoi}
Avec Docker, tu sais emballer une application dans un conteneur et la lancer sur une machine. Mais le système d'Atlas compte maintenant une dizaine de services, chacun en plusieurs exemplaires, sur plusieurs machines, dont certaines ont des cartes graphiques. Qui décide sur quelle machine placer chaque conteneur ? Qui le relance quand il plante ? Qui ajoute des exemplaires quand la charge monte ? Qui remplace les anciennes versions par les nouvelles sans coupure ?

Faire tout ça à la main serait un cauchemar. Il faut un **orchestrateur** de conteneurs. Le standard du domaine s'appelle **Kubernetes** (souvent abrégé K8s : un K, huit lettres, un s), conçu par Google à partir de son expérience interne et publié en logiciel libre en 2014. Tous les grands fournisseurs de cloud le proposent en service managé.

## Le cluster : nœuds et plan de contrôle {#cluster}
Kubernetes pilote un **cluster** : un ensemble de machines, appelées **nœuds** (*nodes*), qui mettent en commun leurs processeurs, leur mémoire et leurs cartes graphiques.

- les **nœuds de travail** font tourner les conteneurs ;
- le **plan de contrôle** (*control plane*) est le cerveau du cluster. Il reçoit les demandes par son API, garde l'état souhaité, et décide, grâce à son **ordonnanceur** (*scheduler*), sur quel nœud placer chaque conteneur.

On parle au cluster avec l'outil en ligne de commande `kubectl` (le terminal du premier monde, encore et toujours) : `kubectl get pods` liste ce qui tourne, `kubectl apply -f deploiement.yaml` envoie une description.

## Pods, déploiements, services {#objets}
Kubernetes manipule des **objets**, dont quatre essentiels :

- le **pod** : la plus petite unité, un ou quelques conteneurs qui tournent ensemble, sur le même nœud. Un pod est **jetable** : il peut disparaître à tout moment, et un autre le remplacera ;
- le **déploiement** (*Deployment*) : il dit « je veux 3 exemplaires de tel pod, avec telle image », et Kubernetes s'en occupe. C'est aussi lui qui fait les **mises à jour progressives** du monde 3 : il remplace les pods un par un par la nouvelle version ;
- le **service** (*Service*) : une adresse **stable** devant un groupe de pods. Les pods vont et viennent, l'adresse reste, et le service répartit les requêtes entre les pods vivants ;
- l'**ingress** : la porte d'entrée HTTP du cluster, qui dirige les requêtes venues de l'extérieur vers les bons services.

## Le mode déclaratif {#declaratif}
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

:::exemple
C'est un thermostat. Tu ne dis pas au chauffage « allume-toi dix minutes, puis éteins-toi ». Tu règles 20 °C, et le thermostat compare sans cesse la température réelle à ta consigne, et agit pour corriger l'écart. Kubernetes est un thermostat à conteneurs.
:::

## Santé et ressources {#sante}
Pour savoir si un pod va bien, Kubernetes l'interroge régulièrement grâce à des **sondes** (*probes*), souvent le point de santé `/sante` du monde 3 :

- la sonde de **vie** (*liveness*) : le conteneur est-il bloqué ? Si oui, Kubernetes le redémarre ;
- la sonde de **disponibilité** (*readiness*) : le conteneur est-il prêt à recevoir des requêtes ? Tant qu'il ne l'est pas (au démarrage, pendant le chargement d'un gros modèle), le service ne lui envoie rien.

Chaque conteneur déclare aussi ses **ressources** : ce qu'il **demande** (*requests*), qui sert à le placer sur un nœud qui a la place, et ses **limites** (*limits*). Un conteneur qui dépasse sa limite de mémoire est tué net (le fameux *OOMKilled*, pour *Out Of Memory*), puis redémarré. Bien déclarer ses ressources évite à la fois le gaspillage et les mauvaises surprises.

## La mise à l'échelle automatique {#echelle}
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

## Les GPU dans Kubernetes {#gpu}
Pour l'IA, Kubernetes gère aussi les **cartes graphiques** : un conteneur peut demander `nvidia.com/gpu: 1`, et l'ordonnanceur le placera sur un nœud qui a un GPU libre. On regroupe souvent les machines à GPU dans un **groupe de nœuds** (*node pool*) à part, qu'on agrandit seulement quand il le faut, car un GPU inutilisé coûte très cher.

Les serveurs d'inférence (comme vLLM pour les modèles de langage) tournent ainsi dans des pods, derrière un service, avec un autoscaler qui ajoute des exemplaires aux heures de pointe. Les entraînements, eux, tournent sous forme de **tâches** (*Jobs*) qui démarrent, s'exécutent et libèrent leurs GPU à la fin.

## Configuration et secrets {#config}
Fidèle aux principes du monde 3, Kubernetes sépare la configuration du code :

- les **ConfigMaps** contiennent la configuration (seuils, adresses), injectée dans les conteneurs comme variables d'environnement ou fichiers ;
- les **Secrets** contiennent les mots de passe et les clés, avec un accès plus restreint (et, en production, souvent reliés à un vrai gestionnaire de secrets) ;
- les **espaces de noms** (*namespaces*) séparent les environnements ou les équipes dans un même cluster ;
- le **contrôle d'accès par rôles** (RBAC) dit qui a le droit de faire quoi dans le cluster.

## Dans l'usine Atlas {#usine}
Le cluster Kubernetes d'Atlas, en région européenne, héberge :

- l'API du registre, en 3 exemplaires, avec un autoscaler entre 3 et 10 pods ;
- l'assistant de maintenance et ses services de recherche, avec des sondes de disponibilité qui attendent le chargement de l'index ;
- un groupe de nœuds à GPU pour l'inférence du grand modèle, qui passe de 1 à 3 machines pendant les changements d'équipe, quand 300 techniciens se connectent en même temps ;
- les tâches de réentraînement mensuelles, qui louent des GPU pour quelques heures.

Tout est décrit en fichiers YAML versionnés dans Git : l'état du cluster se relit, se compare et se reconstruit à l'identique.

## En résumé {#resume}
- **Kubernetes** orchestre des conteneurs sur un **cluster** de **nœuds**, piloté par un plan de contrôle.
- Le **pod** est l'unité jetable ; le **déploiement** maintient le nombre voulu d'exemplaires et fait les mises à jour progressives ; le **service** donne une adresse stable.
- Mode **déclaratif** : on décrit l'état souhaité en YAML, la boucle de réconciliation corrige l'écart.
- Sondes de vie et de disponibilité ; ressources demandées et limites.
- L'autoscaler horizontal calcule les pods nécessaires : arrondi supérieur de (actuels × mesure ÷ cible).
- Les GPU se demandent comme une ressource, souvent dans un groupe de nœuds dédié.
- ConfigMaps, Secrets, espaces de noms et RBAC séparent la configuration et les droits.

Prochain chapitre : la CI/CD et l'entraînement continu, pour tout automatiser.
