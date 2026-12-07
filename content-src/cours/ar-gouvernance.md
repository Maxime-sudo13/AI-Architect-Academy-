## Pourquoi gouverner l'IA ? {#pourquoi}
Un système d'IA prend des décisions, ou en prépare, qui touchent des personnes, des produits et parfois la sécurité. Quand il se trompe, les conséquences peuvent être lourdes : un défaut non détecté qui part chez un client, un robot mal arrêté, une évaluation injuste d'un salarié. La **gouvernance** de l'IA est l'ensemble des règles, des rôles et des pratiques qui garantissent qu'un système d'IA est utilisé de façon **sûre**, **légale** et **responsable**, pendant toute sa vie.

Ce n'est pas de la paperasse pour la paperasse. Une bonne gouvernance protège les personnes, protège l'entreprise (juridiquement et dans sa réputation), et entretient la **confiance** sans laquelle personne n'utilisera le système. Un architecte en est un acteur central : c'est lui qui conçoit les mécanismes (journaux, supervision humaine, documentation) qui rendent cette gouvernance possible.

:::attention
Ce chapitre présente les grands principes du droit européen pour t'aider à concevoir des systèmes conformes. Il ne remplace pas l'avis d'un juriste : les textes sont longs, précis, et leur calendrier d'application peut être ajusté. Pour un vrai projet, on vérifie toujours le texte en vigueur avec les spécialistes.
:::

## L'AI Act européen {#ai-act}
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

## Les obligations des systèmes à haut risque {#haut-risque}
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

## Le RGPD et les données personnelles {#rgpd}
Dès qu'un système d'IA traite des **données personnelles** (des noms, des identifiants, des images de personnes, des données de performance de salariés), le **RGPD**, le règlement européen sur la protection des données, s'applique aussi. Ses principes clés :

- une **base légale** pour chaque traitement, et une **finalité** précise : on n'utilise pas les données pour autre chose que ce qui a été annoncé ;
- la **minimisation** : seulement les données nécessaires, conservées le temps nécessaire ;
- les **droits** des personnes : accès, rectification, effacement, opposition ;
- une **analyse d'impact** (AIPD) pour les traitements à risque élevé ;
- et un droit important face aux algorithmes : une personne a le droit de ne pas faire l'objet d'une décision **entièrement automatisée** qui produit des effets juridiques ou l'affecte de manière significative, sauf exceptions encadrées, avec notamment le droit d'obtenir une intervention humaine.

## Documenter : fiches de modèle et de données {#documentation}
La documentation est la mémoire et la preuve de la gouvernance. Deux formats se sont imposés :

- la **fiche du modèle** (*model card*), vue au monde 5 : à quoi sert le modèle, sur quelles données il a appris, ses performances (globales et par sous-groupe), ses limites connues, les usages à éviter ;
- la **fiche des données** (*datasheet*) : d'où viennent les données, comment elles ont été collectées et étiquetées, ce qu'elles représentent et ce qu'elles ne représentent pas.

S'y ajoutent les dossiers de décision, que tu verras au monde suivant, qui expliquent **pourquoi** chaque choix important a été fait. Une documentation tenue à jour dans le dépôt, avec le code, vaut mieux qu'un épais rapport écrit une fois et jamais relu.

## Équité et biais {#equite}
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

## Expliquer les décisions {#explicabilite}
Pour faire confiance à un système, et pour le superviser, il faut pouvoir comprendre ses décisions. On distingue :

- les explications **globales** : comment le modèle fonctionne en général, quelles caractéristiques comptent le plus (l'importance des caractéristiques du chapitre sur les arbres) ;
- les explications **locales** : pourquoi **cette** décision précise. Des méthodes comme SHAP indiquent la contribution de chaque caractéristique à une prédiction donnée : « cette machine est signalée surtout à cause de la hausse de sa vibration ».

Pour un système de langage, les **sources citées** jouent ce rôle d'explication. Et quand une décision touche des personnes de façon importante, l'explication doit être compréhensible par **elles**, pas seulement par les data scientists.

## Organiser la gouvernance {#organisation}
Concrètement, une organisation responsable met en place :

- un **inventaire** de tous ses systèmes d'IA, avec pour chacun son usage, son niveau de risque, son responsable et sa documentation ;
- des **rôles** clairs : un responsable pour chaque système, qui répond de son bon usage ;
- des **revues** à des étapes clés : avant le lancement d'un projet (cet usage est-il acceptable ? quel niveau de risque ?), avant la mise en production, puis régulièrement ;
- la **surveillance** continue et la gestion des incidents, vues dans les chapitres précédents.

:::archi
Une entreprise m'a dit : « nous n'utilisons pas d'IA ». Après une semaine d'inventaire, on en a trouvé 23, dont un tableur qui notait les fournisseurs avec un modèle que personne ne savait expliquer. L'inventaire, c'est toujours une aventure.
:::

## Dans l'usine Atlas {#usine}
L'équipe a dressé l'inventaire des systèmes d'IA de l'usine, avec une première analyse des risques, à faire confirmer par les juristes :

- l'**œil de l'usine**, qui contrôle la qualité des pièces : a priori **risque minimal**, avec les bonnes pratiques de documentation et de surveillance ;
- l'**arrêt d'urgence** du robot, quand il utilise de la détection de personnes : c'est un **composant de sécurité** d'une machine, donc probablement **haut risque**. L'équipe applique toutes les exigences : gestion des risques, journalisation, robustesse, et une règle simple indépendante qui arrête le robot même si le modèle se trompe ;
- l'**assistant de maintenance** : **risque limité**, avec une obligation de transparence (les techniciens savent qu'ils parlent à une IA) et des sources citées ;
- un projet qui voulait mesurer la **performance individuelle** des opérateurs avec l'IA a été examiné de près : la gestion des salariés relève du haut risque, et le projet a été recadré pour analyser les postes, pas les personnes.

Chaque système a sa fiche, son responsable, et sa place dans la tour de contrôle.

## En résumé {#resume}
- La **gouvernance** garantit un usage sûr, légal et responsable de l'IA, et entretient la confiance.
- L'**AI Act** classe les usages par risque : **inacceptable** (interdit), **haut risque** (obligations strictes), **risque limité** (transparence), **risque minimal**.
- Haut risque : gestion des risques, gouvernance des données, documentation, journalisation, transparence, **supervision humaine**, exactitude, robustesse, cybersécurité, surveillance après mise sur le marché.
- Le **RGPD** s'ajoute dès qu'il y a des données personnelles : base légale, finalité, minimisation, droits, analyse d'impact, encadrement des décisions entièrement automatisées.
- Fiches de modèle et de données ; mesure des performances **par groupe** pour détecter les biais.
- Explications globales et locales ; inventaire, responsables et revues organisent le tout.

Prochain chapitre : la fiabilité, pour que le système tienne ses promesses, même quand quelque chose casse.
