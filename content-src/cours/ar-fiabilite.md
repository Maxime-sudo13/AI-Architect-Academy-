## Définir la fiabilité {#definir}
« Le système doit être fiable. » Tout le monde est d'accord, et cette phrase ne veut rien dire tant qu'elle n'est pas **mesurée**. La méthode des équipes d'exploitation modernes (on parle d'**ingénierie de la fiabilité**, ou SRE, *Site Reliability Engineering*) commence par trois définitions :

- un **SLI** (*Service Level Indicator*), un **indicateur** : ce qu'on mesure. Par exemple, la part des inspections de pièces traitées en moins de 200 ms ;
- un **SLO** (*Service Level Objective*), un **objectif de niveau de service** : la valeur visée pour cet indicateur, sur une période. Par exemple, 99,9 % des inspections en moins de 200 ms, sur 30 jours ;
- un **SLA** (*Service Level Agreement*), un **contrat** : un engagement pris envers un client, avec des pénalités s'il n'est pas tenu. Il est en général moins ambitieux que le SLO interne, pour garder une marge.

Remarque l'essentiel : l'objectif n'est **jamais 100 %**. Viser la perfection coûterait une fortune et empêcherait tout changement. On choisit le niveau dont les utilisateurs ont réellement besoin.

## Le budget d'erreur {#budget}
Un SLO de 99,9 % sur 30 jours accepte donc 0,1 % d'échec. Sur un mois, cela représente :

```python
minutes_par_mois = 30 * 24 * 60
for slo in [0.99, 0.999, 0.9999]:
    print(slo, round(minutes_par_mois * (1 - slo), 1), "minutes d'indisponibilité tolérées")
# 0.99 432.0 / 0.999 43.2 / 0.9999 4.3
```

Ces 43 minutes forment le **budget d'erreur** (*error budget*). C'est une idée très puissante : le budget se **dépense**. Chaque déploiement risqué, chaque expérience, chaque panne en consomme une part. Tant qu'il en reste, l'équipe peut livrer de nouvelles fonctionnalités à bon rythme. Quand il est épuisé, on gèle les nouveautés et on consacre l'énergie à la fiabilité. Le budget d'erreur transforme un débat sans fin (« aller vite » contre « être prudent ») en règle mesurable.

Note aussi le prix de chaque « 9 » supplémentaire : passer de 99,9 % à 99,99 %, c'est passer de 43 minutes à 4 minutes par mois. Pas le temps de réveiller quelqu'un : il faut des réparations automatiques, et beaucoup de redondance.

## La redondance {#redondance}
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

## Se dégrader avec élégance {#degradation}
Quand un composant tombe malgré tout, un bon système ne s'effondre pas : il continue de rendre le service, en **mode dégradé** (*graceful degradation*), moins bien mais toujours utile :

- l'assistant de maintenance perd son grand modèle ? Il répond avec un petit modèle, ou affiche simplement les passages du manuel trouvés par la recherche ;
- la recherche vectorielle est lente ? On sert la réponse depuis le cache ;
- le modèle de vision est hors service ? L'usine bascule en **inspection manuelle par échantillonnage**, avec une procédure écrite et répétée.

Souviens-toi du chapitre sur les conditions : les règles simples, écrites à la main, sont souvent le meilleur **plan de repli** d'un système d'IA. Elles sont prévisibles, rapides, et ne tombent jamais en panne de GPU.

## Le disjoncteur {#disjoncteur}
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

## Gérer un incident {#incidents}
Quand une panne survient, une procédure claire évite la panique :

1. **détecter** : une alerte, idéalement avant que les utilisateurs ne se plaignent ;
2. **évaluer la gravité** : combien d'utilisateurs, quelle part du service, quel impact sur la production ;
3. **coordonner** : une personne prend la direction de l'incident, une autre communique (aux équipes, aux utilisateurs), les autres réparent. Sans coordination, cinq personnes réparent la même chose et personne ne prévient l'usine ;
4. **atténuer d'abord** : rétablir le service au plus vite (revenir à la version précédente, basculer en mode dégradé), même sans avoir encore compris la cause ;
5. **corriger ensuite**, à froid, la vraie cause.

Les **guides d'exploitation** du monde 3 prennent ici toute leur valeur : à 3 heures du matin, on suit une procédure, on n'improvise pas.

## Apprendre : le post-mortem sans reproche {#postmortem}
Après chaque incident sérieux, l'équipe rédige un **post-mortem** (un retour d'expérience) : la chronologie, l'impact, les causes, et les actions pour que cela ne se reproduise pas. Une règle d'or : il est **sans reproche** (*blameless*). On ne cherche pas un coupable, on cherche ce qui, dans le **système**, a permis l'erreur : un test manquant, une alerte absente, une procédure ambiguë.

Pourquoi ? Parce que si une erreur entraîne une punition, les gens cachent leurs erreurs, et l'organisation cesse d'apprendre. Une technique simple pour remonter aux causes profondes : les **cinq pourquoi**. « Le modèle a planté. Pourquoi ? Il manquait de mémoire. Pourquoi ? Les images avaient doublé de taille. Pourquoi ? La nouvelle caméra... » Et l'action porte sur la cause profonde, pas sur le symptôme.

:::archi
Lors de mon premier post-mortem, j'ai cru qu'on allait me gronder. On m'a demandé : « qu'est-ce qui t'aurait aidé à éviter ça ? ». J'ai répondu : « un test sur la taille des images ». On l'a écrit le jour même. Depuis, je n'ai plus peur des post-mortems. J'ai juste peur des grandes images.
:::

## Tester la fiabilité {#chaos}
La fiabilité se vérifie avant d'en avoir besoin :

- des **exercices** réguliers (*game days*) : on simule une panne (un nœud arrêté, une base indisponible, le modèle de vision coupé) et l'on vérifie que le mode dégradé, les alertes et les procédures fonctionnent vraiment ;
- l'**ingénierie du chaos** (*chaos engineering*), pratiquée par les plus grands services en ligne, va jusqu'à provoquer volontairement de petites pannes en production, dans des conditions contrôlées, pour s'assurer que le système y résiste ;
- et, encore et toujours, la **restauration réelle des sauvegardes**.

## Dans l'usine Atlas {#usine}
L'équipe d'Atlas a défini les SLO de ses services critiques :

- **œil de l'usine** : 99,95 % des pièces inspectées en moins de 200 ms. Deux boîtiers de calcul par ligne, en parallèle. En cas de panne des deux, bascule automatique en inspection manuelle par échantillonnage, et alerte à l'astreinte ;
- **assistant de maintenance** : 99,5 % des réponses en moins de 5 secondes, avec un disjoncteur vers le grand modèle et un repli sur le petit modèle puis sur la simple recherche ;
- **prédicteur de pannes** : un traitement nocturne, dont le SLO porte sur la fraîcheur : prédictions disponibles avant 6 heures, 29 jours sur 30.

Chaque mois, un exercice coupe un composant au hasard. Chaque incident donne lieu à un post-mortem sans reproche, partagé avec toute l'équipe.

## En résumé {#resume}
- La fiabilité se mesure : **SLI** (l'indicateur), **SLO** (l'objectif), **SLA** (le contrat) ; jamais 100 %.
- Le **budget d'erreur** (1 − SLO) se dépense en changements et en pannes ; épuisé, on privilégie la fiabilité.
- Pas de **point de défaillance unique** : en série, les disponibilités se multiplient ; en parallèle, 1 − (1 − a)ⁿ, si les pannes sont indépendantes.
- Le **mode dégradé** garde un service utile ; les règles simples sont un excellent repli.
- Le **disjoncteur** cesse d'appeler un service en panne (fermé, ouvert, semi-ouvert).
- Incident : détecter, évaluer, coordonner, atténuer d'abord, corriger ensuite ; puis un **post-mortem sans reproche**.
- Exercices, ingénierie du chaos et restaurations testées vérifient la fiabilité à l'avance.

Fin du monde de l'architecture et du MLOps ! Prochaine étape : le Boss, puis le projet de la tour de contrôle.
