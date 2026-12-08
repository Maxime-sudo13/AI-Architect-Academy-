## Le cas : 2 000 paiements par seconde {#contexte}
Troisième étude de cas, cette fois hors de l'atelier, pour montrer que les mêmes principes valent partout. Atlas vend ses pièces détachées en ligne à des milliers d'ateliers de réparation. Aux heures de pointe, sa plateforme reçoit jusqu'à **2 000 paiements par seconde**. Environ 1 sur 1 000 est **frauduleux** : une carte volée, un compte piraté.

Pour chaque paiement, il faut décider en **moins de 100 millisecondes**, sinon le prestataire de paiement abandonne la transaction. Trois décisions possibles :

- **accepter** : le paiement passe ;
- **vérifier** : on demande une authentification supplémentaire (un code reçu sur le téléphone). Efficace contre la fraude, mais c'est une friction : certains clients abandonnent ;
- **refuser**.

Chaque erreur a un prix : une fraude acceptée coûte le montant de la commande ; un bon client refusé, c'est une vente perdue, et souvent un client qui ne revient pas. C'est le problème des classes déséquilibrées et des seuils, poussé à l'extrême du temps réel.

## Le budget de latence {#budget}
Cent millisecondes, c'est très peu. L'architecte découpe ce temps en un **budget**, étape par étape, comme pour la vision :

```python
etapes = {"réseau aller-retour": 20, "lecture des caractéristiques": 25, "règles": 5, "modèle": 10, "réponse": 5}
total = sum(etapes.values())
print(total, "ms utilisés,", 100 - total, "ms de marge")   # 65 ms utilisés, 35 ms de marge
```

Ce budget dicte des choix forts :

- un **modèle léger** et rapide : un gradient boosting de quelques centaines d'arbres répond en quelques millisecondes. Un grand modèle de langage, qui met des secondes à répondre, n'a **rien à faire** sur ce chemin critique ;
- des caractéristiques **précalculées**, lues dans une base en mémoire, plutôt que recalculées à chaque paiement ;
- tout ce qui peut attendre (journaux détaillés, statistiques) est fait **après** la réponse, de façon asynchrone ;
- et l'on mesure au **p99** : 1 % de paiements trop lents, c'est 20 paiements perdus par seconde aux heures de pointe.

## Des caractéristiques calculées en temps réel {#caracteristiques}
Les signaux de fraude les plus utiles décrivent le **comportement récent** :

- combien de commandes avec cette carte dans les 10 dernières minutes ?
- le montant est-il inhabituel pour ce client ?
- l'adresse de livraison est-elle nouvelle ? Le pays de la carte correspond-il à celui de la connexion ?

```python
def commandes_recentes(horodatages, maintenant, fenetre=600):
    return sum(1 for t in horodatages if maintenant - fenetre < t <= maintenant)

print(commandes_recentes([100, 400, 650, 700, 705], maintenant=1000))   # 3 commandes dans les 10 dernières minutes
```

Calculer ça sur des millions de cartes, en continu, demande une architecture dédiée : chaque paiement est publié comme **événement** (le bus du monde 8), un traitement de flux met à jour les agrégats par fenêtre glissante, et les range dans un stockage ultra-rapide en mémoire. Ce dispositif s'appelle souvent un **magasin de caractéristiques** (*feature store*).

Piège classique : les caractéristiques calculées pour l'**entraînement** (en lot, sur l'historique) doivent être **exactement** les mêmes que celles calculées **en production** (en temps réel). La moindre différence de définition (une fenêtre de 10 minutes d'un côté, de 15 de l'autre) et le modèle reçoit en production des données qu'il n'a jamais vues. On partage donc le même code de calcul entre les deux.

## Règles, modèle et seuils {#decision}
La décision combine plusieurs couches, de la plus simple à la plus fine :

1. des **règles** dures, instantanées et explicables : carte déclarée volée, montant impossible, pays sous embargo. Elles tranchent les cas évidents ;
2. le **modèle**, qui donne une probabilité de fraude ;
3. des **seuils** choisis avec le métier, à partir des coûts : sous le seuil bas, on accepte ; entre les deux, on vérifie ; au-dessus du seuil haut, on refuse.

Les seuils peuvent même dépendre du **montant** : pour une commande de 20 €, on préfère accepter un léger risque plutôt que d'imposer une vérification ; pour 5 000 €, on vérifie au moindre doute. C'est le calcul d'espérance du monde 4, appliqué paiement par paiement.

## Tenir 2 000 décisions par seconde {#echelle}
La loi de Little du monde 8 donne la charge : 2 000 paiements par seconde, traités en 50 ms environ, cela fait 2 000 × 0,05 = **100 décisions en cours** en même temps. Le service de décision est donc :

- **sans état**, en plusieurs exemplaires derrière un répartiteur de charge, avec un autoscaler qui suit les heures de pointe ;
- avec le modèle **chargé en mémoire** au démarrage, jamais relu sur disque à chaque requête ;
- testé en **charge** au-delà du pic attendu (les soldes, le lundi matin), comme au monde 8.

## Quand quelque chose ralentit {#degradation}
Que se passe-t-il si la base des caractéristiques ralentit, ou si le modèle ne répond pas à temps ? Ne pas décider n'est pas une option : la transaction serait perdue. Le système prévoit donc un **mode dégradé**, défini **à l'avance avec le métier** :

- un **délai maximal** strict sur chaque étape ;
- si les caractéristiques n'arrivent pas, des valeurs par défaut prudentes ;
- si le modèle ne répond pas, une décision par **règles seules** : accepter les petits montants des clients connus, vérifier les autres ;
- un **disjoncteur** qui bascule directement en mode dégradé tant que le composant malade ne s'est pas rétabli.

Ce choix est une décision d'architecture importante, qui mérite son ADR : en cas de panne, préfère-t-on perdre un peu de chiffre d'affaires, ou accepter un peu plus de risque ?

## Des étiquettes qui arrivent des semaines plus tard {#retours}
Comment savoir si un paiement accepté était une fraude ? Souvent, on ne l'apprend que **des semaines plus tard**, quand le vrai titulaire de la carte conteste l'opération. Ce sont les **étiquettes tardives** du monde 8, poussées à l'extrême.

Conséquences pour le pipeline :

- on entraîne sur des données **mûres**, assez anciennes pour que les contestations soient arrivées ;
- en attendant la vérité, on surveille des **indicateurs indirects** : le taux de refus, le taux de vérification, la distribution des scores ;
- les cas examinés par les **enquêteurs** de l'équipe fraude fournissent des étiquettes plus rapides, et un modèle de langage peut les aider, **hors du chemin critique**, à résumer un dossier ou à repérer des liens entre comptes.

## Un adversaire qui s'adapte {#adversaires}
La fraude a une particularité redoutable : l'adversaire **s'adapte**. Dès qu'un schéma est bloqué, les fraudeurs en essaient un autre. La dérive de concept n'est pas un accident : c'est la règle du jeu.

- on réentraîne **souvent**, avec un pipeline d'entraînement continu et des déploiements fantômes ;
- on garde la possibilité d'ajouter des **règles** en quelques minutes face à une attaque nouvelle, en attendant le prochain modèle ;
- on ne révèle pas aux fraudeurs les raisons précises d'un refus, mais on doit pouvoir les **expliquer** à un client légitime qui conteste, avec un recours humain, comme l'exige le RGPD pour les décisions automatisées qui affectent significativement une personne ;
- et l'on vérifie que le modèle ne **discrimine** pas indûment certains groupes de clients, en mesurant ses erreurs par groupe, comme au chapitre sur la gouvernance.

## Ce que l'usine en retient {#usine}
Pourquoi cette étude de cas dans une formation centrée sur une usine ? Parce que ses leçons se transposent directement aux alarmes temps réel de l'atelier, où des milliers de capteurs envoient leurs mesures chaque seconde :

- un **budget de latence** découpé et mesuré au p99 ;
- des **caractéristiques** calculées en flux, avec le même code à l'entraînement et en production ;
- des **règles** pour l'évident, un modèle pour le subtil, des seuils fixés par les coûts ;
- un **mode dégradé** décidé à l'avance, et des **étiquettes tardives** qu'il faut organiser.

Un architecte ne collectionne pas des solutions : il collectionne des **motifs** qui se réutilisent d'un domaine à l'autre.

## En résumé {#resume}
- Décider en temps réel à grande échelle impose un **budget de latence** découpé par étape et mesuré au p99.
- Pas de modèle lent sur le chemin critique : un modèle léger, des caractéristiques précalculées, le reste en asynchrone.
- Les caractéristiques de comportement récent sont calculées en flux dans un **magasin de caractéristiques**, avec le même code à l'entraînement et en production.
- La décision empile **règles**, modèle et **seuils** fixés par les coûts, éventuellement selon le montant.
- Loi de Little, services sans état et tests de charge pour tenir le débit.
- Un **mode dégradé** par règles, décidé avec le métier, protège contre les ralentissements.
- Étiquettes tardives et adversaires qui s'adaptent : réentraînement fréquent, règles rapides, explications et recours pour les clients.

Prochain chapitre : la robotique industrielle, où l'IA agit dans le monde physique.
