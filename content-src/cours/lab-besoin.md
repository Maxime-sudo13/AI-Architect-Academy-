## Le vrai problème derrière la demande {#probleme}
Bienvenue dans le dernier monde : le laboratoire de l'architecte. Tu as maintenant toutes les briques ; il est temps d'apprendre à construire des systèmes entiers, en partant de là où tout commence vraiment : une **demande**.

Un lundi matin, le directeur de l'usine t'arrête dans le couloir : « Il nous faut un chatbot avec de l'IA. Tout le monde en a un. » La pire réponse serait de foncer construire un chatbot. La bonne réponse est une question : « **Quel problème veux-tu résoudre ?** »

Une demande arrive presque toujours sous la forme d'une **solution** (« un chatbot », « un modèle de deep learning », « un tableau de bord »). Le travail de l'architecte est de remonter au **problème** : les nouveaux techniciens perdent une heure par jour à chercher des procédures ? Les pannes de nuit sont mal diagnostiquées ? Le chatbot est peut-être la bonne réponse... ou peut-être qu'un manuel mieux rangé suffirait.

:::archi
On prête à Henry Ford une phrase célèbre : « Si j'avais demandé à mes clients ce qu'ils voulaient, ils m'auraient répondu : un cheval plus rapide. » Qu'il l'ait dite ou non, elle résume le métier : écouter la demande, et comprendre le besoin.
:::

La technique des **cinq pourquoi**, vue avec les post-mortems, marche aussi ici. « Nous voulons un chatbot. Pourquoi ? Pour aider les techniciens. Pourquoi en ont-ils besoin ? Ils ne trouvent pas les procédures. Pourquoi ? Elles sont dans 40 classeurs et 3 logiciels... » Le vrai problème apparaît, et avec lui, la mesure du succès.

## Les parties prenantes {#parties}
Un système touche beaucoup plus de monde que celui qui le demande. Les **parties prenantes** (*stakeholders*) sont toutes les personnes concernées :

- ceux qui l'**utiliseront** : les techniciens, les opérateurs, les chefs d'équipe ;
- ceux qui le **financent** et décideront s'il a réussi : la direction ;
- ceux qui l'**exploiteront** : l'informatique, l'équipe de maintenance du système ;
- ceux qui sont **affectés** par ses décisions, même sans l'utiliser : les salariés, leurs représentants, les clients ;
- ceux qui veillent aux **règles** : la sécurité, les juristes, le délégué à la protection des données.

L'architecte les rencontre, en entretien ou en atelier. Et il va **voir sur le terrain** : une heure passée à côté d'un technicien en intervention en apprend plus que dix réunions. On découvre que les tablettes sont inutilisables avec des gants, que le réseau Wi-Fi ne passe pas au fond de l'atelier, ou que la procédure officielle n'est jamais appliquée telle quelle.

## Les questions de cadrage {#questions}
Pour cadrer un besoin, une liste de questions évite les oublis :

1. **L'objectif** : quel problème, et quel résultat attendu ?
2. **Les utilisateurs** : qui, combien, dans quelles conditions (bureau, atelier, mobilité) ?
3. **Le fonctionnement actuel** : comment fait-on aujourd'hui, et combien ça coûte (en temps, en argent, en erreurs) ?
4. **Les données** : lesquelles existent, où, en quelle quantité, de quelle qualité, avec quels droits ?
5. **Les volumes et les délais** : combien de demandes, à quelle vitesse faut-il répondre ?
6. **Le coût des erreurs** : que se passe-t-il quand le système se trompe, dans un sens et dans l'autre ?
7. **Les contraintes** : budget, délais, réglementation, sécurité, systèmes existants à intégrer.
8. **Le succès** : à quoi verra-t-on, dans six mois, que le projet a réussi ?

Chacune de ces questions renvoie à un monde de ta formation : les données au monde 4, le coût des erreurs aux métriques du monde 5, les volumes à la scalabilité, les contraintes à la sécurité et à la gouvernance.

## Exigences fonctionnelles et non fonctionnelles {#exigences}
Les réponses se traduisent en **exigences**, de deux natures :

- les **exigences fonctionnelles** disent **ce que fait** le système : « l'assistant répond aux questions sur les procédures de maintenance, en citant ses sources » ;
- les **exigences non fonctionnelles** disent **comment il doit le faire** : rapidité, disponibilité, sécurité, coût, explicabilité, facilité d'utilisation.

Une bonne exigence est **mesurable**. « L'assistant doit être rapide » ne se vérifie pas ; « 95 % des réponses en moins de 5 secondes » se vérifie. « Il doit être fiable » devient « disponible 99,5 % du temps pendant les heures de production ». Tu reconnais les SLO du monde précédent.

Toutes les exigences n'ont pas la même importance. La méthode **MoSCoW** les classe en quatre catégories :

- **Must** (doit) : indispensable, sans quoi le système ne sert à rien ;
- **Should** (devrait) : important, mais on peut livrer sans ;
- **Could** (pourrait) : appréciable si le temps le permet ;
- **Won't** (pas cette fois) : explicitement **hors périmètre**, pour l'instant. Écrire ce qu'on ne fera pas évite bien des malentendus.

## Les métriques de succès {#metriques}
Le succès se mesure à deux niveaux :

- les métriques **métier**, celles qui intéressent la direction : le temps moyen de diagnostic d'une panne, le nombre de pièces défectueuses envoyées aux clients, les heures d'arrêt de ligne ;
- les métriques **techniques**, qui servent à piloter le système : le rappel du modèle, la latence, la fidélité des réponses.

Les premières sont le but ; les secondes, les moyens. Un modèle à 95 % de rappel qui ne change rien au nombre d'arrêts de ligne n'a pas réussi.

Pour chaque métrique, il faut trois choses : la **situation de départ** mesurée aujourd'hui (la référence), la **cible** visée, et la **méthode de mesure**. Sans mesure de départ, impossible de prouver un progrès : mesurer avant de commencer est une des premières tâches d'un projet.

## Faisabilité : données, risques, valeur {#faisabilite}
Avant de s'engager, on vérifie que le projet tient debout :

- **les données** : existent-elles vraiment, en quantité et en qualité suffisantes, avec les étiquettes nécessaires ? Peut-on y accéder légalement ?
- **l'approche** : faut-il vraiment de l'IA, ou une règle, un meilleur rangement, un formulaire suffiraient-ils ?
- **les risques** : quel niveau de risque au sens de l'AI Act ? Des données personnelles ? Des conséquences graves en cas d'erreur ?
- **la valeur** : le gain attendu justifie-t-il le coût, estimé en coût unitaire comme au monde précédent ?

Quand l'incertitude est forte, on la réduit par une **preuve de concept** (*proof of concept*) : un petit prototype, en quelques semaines, sur des données réelles, pour vérifier que l'idée marche avant d'investir vraiment.

## Le document de cadrage {#cadrage}
Tout ce travail se résume dans un **document de cadrage**, court (une à trois pages), relu et validé par les parties prenantes :

```text
Cadrage — Assistant de maintenance (v2, 7 décembre)
Problème    : les techniciens perdent ~50 min/jour à chercher les procédures (mesuré sur 2 semaines)
Utilisateurs: 120 techniciens, en atelier, sur tablette, souvent avec des gants
Périmètre   : procédures et rapports d'intervention (Must) ; commande de pièces (Won't)
Exigences   : réponses citant leurs sources ; p95 < 5 s ; données dans l'usine
Succès      : temps de recherche < 15 min/jour dans 6 mois ; 80 % de réponses jugées utiles
Contraintes : budget 60 k€ ; manuels confidentiels ; réseau faible au fond de l'atelier
Risques     : réponses fausses sur la sécurité → citations obligatoires, validation des procédures
Étape suivante : preuve de concept sur 200 procédures, avec 10 techniciens, en 6 semaines
```

Ce document est la boussole du projet. Quand, trois mois plus tard, quelqu'un demande d'ajouter la commande de pièces, on y revient : c'était explicitement hors périmètre, et on peut en discuter en connaissance de cause.

## Dans l'usine Atlas {#usine}
La direction d'Atlas annonce un grand projet : « l'usine autonome ». C'est le projet final de ta formation. Avant tout schéma, l'équipe a cadré la demande :

- **le problème** : trop d'arrêts imprévus (en moyenne 31 heures par mois), trop de défauts découverts par les clients, et des techniciens expérimentés qui partent à la retraite avec leur savoir ;
- **les parties prenantes** : direction, chefs d'équipe, techniciens, représentants du personnel, service qualité, informatique, sécurité, juristes ;
- **le succès** : arrêts imprévus divisés par deux, défauts chez les clients divisés par trois, nouveaux techniciens autonomes en trois mois au lieu de huit ;
- **hors périmètre** : aucune décision automatique concernant les personnes, et aucune suppression de la validation humaine sur les arrêts de ligne.

« Autonome » ne voulait donc pas dire « sans humains » : cela voulait dire « qui anticipe, détecte et aide à décider ». Le cadrage a évité de construire le mauvais projet.

## En résumé {#resume}
- Une demande arrive sous forme de solution : l'architecte remonte au **problème** (les cinq pourquoi).
- On identifie toutes les **parties prenantes**, et l'on va voir sur le terrain.
- Les **questions de cadrage** couvrent l'objectif, les utilisateurs, l'existant, les données, les volumes, le coût des erreurs, les contraintes et le succès.
- **Exigences** fonctionnelles (ce que fait le système) et non fonctionnelles (comment), toujours mesurables ; priorisées avec **MoSCoW**.
- Des **métriques de succès** métier et techniques, avec une situation de départ, une cible et une méthode de mesure.
- On vérifie la faisabilité (données, approche, risques, valeur), au besoin par une **preuve de concept**.
- Le **document de cadrage** résume tout, et sert de boussole.

Prochain chapitre : la méthode de l'architecte, du besoin au système.
