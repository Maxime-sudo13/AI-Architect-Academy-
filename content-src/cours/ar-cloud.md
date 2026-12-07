## Louer plutôt qu'acheter {#definition}
Bienvenue dans le monde de l'architecte : celui où l'on assemble modèles, services, données et infrastructures en un système qui tient debout, longtemps. Et la première question d'infrastructure est simple : où vont tourner tous ces programmes ?

Pendant longtemps, la réponse était : sur des serveurs **achetés**, installés dans une salle de l'entreprise. Il fallait les commander des semaines à l'avance, les dimensionner pour le pic de charge (et payer toute l'année pour ce pic), les entretenir, les remplacer.

Le **cloud** (l'informatique en nuage) propose de **louer** ces ressources à la demande, par Internet, à des fournisseurs qui gèrent d'immenses centres de données : Amazon Web Services, Microsoft Azure, Google Cloud, ou des acteurs européens comme OVHcloud et Scaleway. On démarre un serveur en une minute, on l'éteint quand on n'en a plus besoin, et on paie à l'usage, souvent à la seconde.

Cette **élasticité** change tout : on peut louer cent cartes graphiques pour un entraînement de deux jours, puis les rendre. Personne n'achèterait cent cartes graphiques pour deux jours.

## IaaS, PaaS, SaaS {#modeles}
Le cloud se décline en trois grands niveaux de service, selon ce que le fournisseur gère pour toi :

| Niveau | Le fournisseur gère | Tu gères | Exemple |
|---|---|---|---|
| **IaaS** (infrastructure) | les machines, le réseau, le stockage | le système, les logiciels, les données | une machine virtuelle avec GPU |
| **PaaS** (plateforme) | en plus : le système et l'environnement d'exécution | ton code et tes données | une base PostgreSQL gérée, un service qui exécute tes conteneurs |
| **SaaS** (logiciel) | tout | tes données et ton usage | une messagerie en ligne, une API de modèle de langage |

:::exemple
C'est comme une pizza. Faite maison (sur site) : tu achètes tout, tu fais tout. IaaS : on te livre la pâte et le four, tu garnis et tu cuis. PaaS : la pizza arrive cuite, tu mets la table. SaaS : tu manges au restaurant, et tu n'as même pas la vaisselle à faire.
:::

## Le calcul : machines virtuelles, conteneurs, fonctions {#calcul}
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

## Le stockage {#stockage}
Le cloud propose aussi plusieurs sortes de stockage, chacune pour un usage :

- le **stockage objet** (comme S3, le service d'Amazon, imité par tous) : on y dépose des fichiers, appelés objets, dans des « seaux » (*buckets*). Virtuellement illimité, très durable, bon marché : c'est là qu'on range les jeux de données, les images de la caméra, les modèles entraînés, les sauvegardes ;
- le **stockage bloc** : des disques virtuels attachés à une machine, comme un SSD ;
- les **bases de données gérées** : PostgreSQL, bases vectorielles, entrepôts de données, que le fournisseur installe, sauvegarde et met à jour.

Le stockage objet propose des **classes** : chaud (accès immédiat, plus cher) et froid ou archive (beaucoup moins cher, mais lent à relire). Les images de l'année en cours restent au chaud ; celles d'il y a cinq ans partent en archive.

## Le réseau et les régions {#reseau}
Les centres de données d'un fournisseur sont répartis dans le monde, en **régions** (Paris, Francfort, Virginie...), elles-mêmes découpées en **zones de disponibilité** : des centres indépendants, avec leur propre alimentation et leur propre réseau, à quelques kilomètres les uns des autres. Répartir un service sur plusieurs zones le protège de la panne d'un centre entier.

Le choix de la région compte pour trois raisons :

- la **latence** : plus la région est proche des utilisateurs, plus les réponses sont rapides ;
- la **localisation des données** : le RGPD et certains contrats exigent que les données personnelles ou sensibles restent dans l'Union européenne ;
- le **prix**, qui varie d'une région à l'autre.

Dans une région, chaque client dispose d'un **réseau privé virtuel** (VPC), isolé des autres, où il place ses serveurs, avec des règles de pare-feu, et un **répartiteur de charge** qui distribue les requêtes entre plusieurs serveurs.

## Les services managés {#manages}
Au-delà des briques de base, les fournisseurs proposent des centaines de **services managés** : bases de données, Kubernetes, files de messages, et pour l'IA, des API de modèles de langage, des plateformes d'entraînement sur GPU, des bases vectorielles, des services de reconnaissance d'images.

Leur avantage : moins d'exploitation. Plus besoin d'installer, de mettre à jour, de sauvegarder. Leur inconvénient : la **dépendance** (*vendor lock-in*). Plus on utilise de services propres à un fournisseur, plus il est difficile d'en changer. L'architecte arbitre : services managés pour aller vite sur ce qui n'est pas différenciant, technologies standard (conteneurs, PostgreSQL, Kubernetes) là où l'on veut garder sa liberté.

## La responsabilité partagée {#responsabilite}
Le cloud ne rend pas automatiquement un système sûr. La sécurité suit un modèle de **responsabilité partagée** :

- le fournisseur est responsable de la sécurité **du** cloud : les bâtiments, les machines, le réseau physique, l'hyperviseur ;
- le client est responsable de la sécurité **dans** le cloud : ses configurations, ses accès, ses données, ses applications.

La plupart des fuites de données dans le cloud ne viennent pas d'une attaque sophistiquée contre le fournisseur, mais d'une **erreur de configuration** du client : un seau de stockage laissé public, un mot de passe par défaut, un port ouvert à tout Internet.

:::archi
Un seau de stockage public, c'est comme laisser ses archives sur le trottoir avec un panneau « servez-vous ». Des robots parcourent Internet jour et nuit à la recherche de ces trottoirs. Ils sont très doués pour les trouver.
:::

## Cloud, sur site ou hybride ? {#choix}
Tout mettre dans le cloud n'est pas toujours la bonne réponse. Les critères de choix :

- la **latence** et l'**autonomie** : ce qui doit réagir en quelques millisecondes, ou continuer de tourner sans Internet, reste près des machines (le calcul en périphérie du monde 1) ;
- la **sensibilité des données** et la réglementation ;
- le **coût à grande échelle** : pour une charge constante et élevée, posséder ses serveurs peut revenir moins cher que louer ;
- les **compétences** disponibles dans l'équipe.

Beaucoup d'industriels adoptent donc une architecture **hybride** : une partie sur site, une partie dans le cloud, reliées de façon sécurisée.

## Dans l'usine Atlas {#usine}
L'architecture d'Atlas est hybride :

- **dans l'usine** : les boîtiers de calcul en périphérie pour l'œil de l'usine et le robot, qui doivent réagir vite et fonctionner même sans Internet, et un petit serveur local pour l'assistant de maintenance ;
- **dans le cloud**, en région européenne : l'historique des mesures dans le stockage objet, la base du registre en PostgreSQL géré, le tableau de bord, et des GPU loués quelques jours par mois pour réentraîner les modèles ;
- entre les deux, une connexion chiffrée, et des règles strictes sur ce qui sort de l'usine.

## En résumé {#resume}
- Le **cloud** loue à la demande calcul, stockage et réseau ; l'élasticité permet de payer seulement ce qu'on utilise.
- IaaS (l'infrastructure), PaaS (la plateforme), SaaS (le logiciel) : de plus en plus de choses gérées par le fournisseur.
- Calcul : machines virtuelles, conteneurs gérés, fonctions sans serveur (attention au démarrage à froid).
- Stockage objet pour les fichiers, les données et les modèles ; classes chaudes et froides.
- **Régions** et **zones de disponibilité** : latence, localisation des données, résilience.
- Les **services managés** font gagner du temps, au prix d'une dépendance au fournisseur.
- **Responsabilité partagée** : la plupart des incidents viennent de configurations du client.
- Cloud, sur site ou **hybride**, selon la latence, les données, le coût et les compétences.

Prochain chapitre : découper un système en microservices qui communiquent par événements.
