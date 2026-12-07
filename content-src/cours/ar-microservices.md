## Le monolithe {#monolithe}
La première version du système de l'usine tenait dans une seule application : le registre, les alertes, le tableau de bord, la prédiction des pannes, tout ensemble, déployé d'un bloc. C'est un **monolithe**.

Et c'est très bien pour commencer ! Un monolithe est simple à développer, à tester et à déployer. Mais quand le système et les équipes grandissent, les difficultés arrivent :

- une petite modification du tableau de bord oblige à **redéployer tout le système**, avec le risque de casser les alertes ;
- toutes les équipes travaillent dans le même code et se marchent sur les pieds ;
- on ne peut pas **dimensionner** une partie seule : si la prédiction a besoin de GPU, c'est toute l'application qu'il faut déplacer sur des machines à GPU ;
- une fuite de mémoire dans un coin du code fait tomber l'ensemble.

## Les microservices {#microservices}
L'architecture en **microservices** découpe le système en **petits services indépendants**, chacun responsable d'une capacité précise du métier : un service pour les mesures des capteurs, un pour le contrôle qualité, un pour la maintenance, un pour le tableau de bord.

Chaque microservice :

- a **une seule responsabilité** métier, comme les modules bien conçus du monde sur le génie logiciel ;
- possède **ses propres données** : aucun autre service ne lit directement sa base ; il faut passer par son API ;
- se **déploie indépendamment** des autres, souvent dans son propre conteneur ;
- peut être écrit, dimensionné et mis à jour par **une équipe** à part.

## Où couper ? {#decoupage}
La question la plus difficile est celle du **découpage**. La bonne règle : couper selon les **domaines du métier**, et non selon les couches techniques. Un service « maintenance » qui gère tout ce qui concerne la maintenance (ses tickets, ses interventions, son historique) est cohérent. Un service « base de données » et un service « interface » ne le sont pas : chaque nouvelle fonctionnalité obligerait à les modifier tous les deux.

On retrouve les deux critères du chapitre sur l'architecture : une **forte cohésion** à l'intérieur de chaque service, un **faible couplage** entre eux. Attention aussi à ne pas découper trop fin : cinquante « nano-services » de vingt lignes chacun cumulent tous les inconvénients des systèmes distribués, sans aucun avantage.

## La communication synchrone {#synchrone}
Les services doivent se parler. La façon la plus directe est l'**appel synchrone** : le service A appelle l'API du service B (en HTTP, comme au monde 3, ou avec un protocole plus rapide comme gRPC) et **attend** sa réponse.

C'est simple, mais cela crée un **couplage dans le temps** : si B est lent ou en panne, A l'est aussi. Et les chaînes d'appels amplifient le problème : si A appelle B, qui appelle C, qui appelle D, la panne de D se propage en **cascade** jusqu'à l'utilisateur. D'où les délais maximaux, les réessais et les solutions de repli vus dans les mondes précédents, indispensables sur chaque appel.

## La communication par événements {#evenements}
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

## Cohérence et idempotence {#coherence}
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

## Le prix des microservices {#cout}
Les microservices ne sont pas gratuits. Ils transforment un programme en **système distribué**, avec son lot de difficultés : appels réseau qui échouent, données réparties à garder cohérentes, dizaines de déploiements à orchestrer, et pannes qu'il faut suivre à travers plusieurs services (les traces deviennent indispensables).

D'où le conseil de nombreux architectes : commencer par un **monolithe bien structuré**, en modules aux frontières nettes, et n'en extraire des services que lorsqu'un besoin réel apparaît (une équipe séparée, un besoin de dimensionnement différent, un rythme de déploiement différent). Découper trop tôt, c'est payer la complexité avant d'en avoir les bénéfices.

:::archi
Une équipe m'a montré fièrement son architecture : 43 microservices pour une application de prise de rendez-vous. Il fallait 12 appels réseau pour réserver un créneau. Le plus rapide des services s'appelait « service-de-l-heure ». Il donnait l'heure.
:::

## Dans l'usine Atlas {#usine}
Le système d'Atlas a évolué vers quelques services, découpés par domaine, autour d'un **bus d'événements** :

- le service **capteurs** publie les mesures et les alertes ;
- le service **vision** publie un événement à chaque pièce contrôlée ;
- le service **qualité** s'abonne aux contrôles et tient les statistiques ;
- le service **maintenance** s'abonne aux alertes et aux rejets, et lance l'agent superviseur ;
- le **tableau de bord** s'abonne à tout, pour afficher l'état de l'usine.

Quand l'équipe a voulu ajouter un service de suivi énergétique, elle l'a simplement abonné aux mesures existantes : aucun autre service n'a été modifié. Et chaque consommateur est idempotent, car le courtier livre parfois un événement deux fois.

## En résumé {#resume}
- Un **monolithe** est simple au départ, mais se déploie, s'organise et se dimensionne d'un bloc.
- Les **microservices** découpent le système en services indépendants, chacun avec une responsabilité métier, ses données et son déploiement.
- On découpe selon les domaines du métier, avec une forte cohésion et un faible couplage, sans découper trop fin.
- Les appels **synchrones** couplent les services dans le temps ; les pannes se propagent en cascade.
- Les **événements** (publier-s'abonner, via un courtier de messages) découplent les services et absorbent les pics.
- Cohérence à terme, et consommateurs **idempotents** face aux doublons.
- Les microservices ont un coût : on commence souvent par un monolithe bien structuré.

Prochain chapitre : Kubernetes, pour orchestrer tous ces conteneurs.
