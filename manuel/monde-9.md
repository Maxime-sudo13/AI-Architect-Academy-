# Monde 9 · Architect’s Lab

*Étape 12*

1. [Analyser un besoin](#lab-besoin)
2. [La méthode de l’architecte](#lab-methode)
3. [Décider et documenter](#lab-adr)
4. [Étude de cas : assistant documentaire](#lab-cas-rag)
5. [Étude de cas : contrôle qualité](#lab-cas-vision)
6. [Étude de cas : temps réel](#lab-cas-fraude)
7. [Robotique industrielle](#lab-robotique)
8. [Projet final : l’usine autonome](#lab-projet)
9. [Soutenance](#lab-soutenance)

<a id="lab-besoin"></a>

## Chapitre 1 · Analyser un besoin

*Questions de cadrage, exigences, métriques de succès.* Environ 11 min de lecture.

### Le vrai problème derrière la demande

Bienvenue dans le dernier monde : le laboratoire de l'architecte. Tu as maintenant toutes les briques ; il est temps d'apprendre à construire des systèmes entiers, en partant de là où tout commence vraiment : une **demande**.

Un lundi matin, le directeur de l'usine t'arrête dans le couloir : « Il nous faut un chatbot avec de l'IA. Tout le monde en a un. » La pire réponse serait de foncer construire un chatbot. La bonne réponse est une question : « **Quel problème veux-tu résoudre ?** »

Une demande arrive presque toujours sous la forme d'une **solution** (« un chatbot », « un modèle de deep learning », « un tableau de bord »). Le travail de l'architecte est de remonter au **problème** : les nouveaux techniciens perdent une heure par jour à chercher des procédures ? Les pannes de nuit sont mal diagnostiquées ? Le chatbot est peut-être la bonne réponse... ou peut-être qu'un manuel mieux rangé suffirait.

> **Le mot d'Archi**
>
> On prête à Henry Ford une phrase célèbre : « Si j'avais demandé à mes clients ce qu'ils voulaient, ils m'auraient répondu : un cheval plus rapide. » Qu'il l'ait dite ou non, elle résume le métier : écouter la demande, et comprendre le besoin.

La technique des **cinq pourquoi**, vue avec les post-mortems, marche aussi ici. « Nous voulons un chatbot. Pourquoi ? Pour aider les techniciens. Pourquoi en ont-ils besoin ? Ils ne trouvent pas les procédures. Pourquoi ? Elles sont dans 40 classeurs et 3 logiciels... » Le vrai problème apparaît, et avec lui, la mesure du succès.

### Les parties prenantes

Un système touche beaucoup plus de monde que celui qui le demande. Les **parties prenantes** (*stakeholders*) sont toutes les personnes concernées :

- ceux qui l'**utiliseront** : les techniciens, les opérateurs, les chefs d'équipe ;
- ceux qui le **financent** et décideront s'il a réussi : la direction ;
- ceux qui l'**exploiteront** : l'informatique, l'équipe de maintenance du système ;
- ceux qui sont **affectés** par ses décisions, même sans l'utiliser : les salariés, leurs représentants, les clients ;
- ceux qui veillent aux **règles** : la sécurité, les juristes, le délégué à la protection des données.

L'architecte les rencontre, en entretien ou en atelier. Et il va **voir sur le terrain** : une heure passée à côté d'un technicien en intervention en apprend plus que dix réunions. On découvre que les tablettes sont inutilisables avec des gants, que le réseau Wi-Fi ne passe pas au fond de l'atelier, ou que la procédure officielle n'est jamais appliquée telle quelle.

### Les questions de cadrage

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

### Exigences fonctionnelles et non fonctionnelles

Les réponses se traduisent en **exigences**, de deux natures :

- les **exigences fonctionnelles** disent **ce que fait** le système : « l'assistant répond aux questions sur les procédures de maintenance, en citant ses sources » ;
- les **exigences non fonctionnelles** disent **comment il doit le faire** : rapidité, disponibilité, sécurité, coût, explicabilité, facilité d'utilisation.

Une bonne exigence est **mesurable**. « L'assistant doit être rapide » ne se vérifie pas ; « 95 % des réponses en moins de 5 secondes » se vérifie. « Il doit être fiable » devient « disponible 99,5 % du temps pendant les heures de production ». Tu reconnais les SLO du monde précédent.

Toutes les exigences n'ont pas la même importance. La méthode **MoSCoW** les classe en quatre catégories :

- **Must** (doit) : indispensable, sans quoi le système ne sert à rien ;
- **Should** (devrait) : important, mais on peut livrer sans ;
- **Could** (pourrait) : appréciable si le temps le permet ;
- **Won't** (pas cette fois) : explicitement **hors périmètre**, pour l'instant. Écrire ce qu'on ne fera pas évite bien des malentendus.

### Les métriques de succès

Le succès se mesure à deux niveaux :

- les métriques **métier**, celles qui intéressent la direction : le temps moyen de diagnostic d'une panne, le nombre de pièces défectueuses envoyées aux clients, les heures d'arrêt de ligne ;
- les métriques **techniques**, qui servent à piloter le système : le rappel du modèle, la latence, la fidélité des réponses.

Les premières sont le but ; les secondes, les moyens. Un modèle à 95 % de rappel qui ne change rien au nombre d'arrêts de ligne n'a pas réussi.

Pour chaque métrique, il faut trois choses : la **situation de départ** mesurée aujourd'hui (la référence), la **cible** visée, et la **méthode de mesure**. Sans mesure de départ, impossible de prouver un progrès : mesurer avant de commencer est une des premières tâches d'un projet.

### Faisabilité : données, risques, valeur

Avant de s'engager, on vérifie que le projet tient debout :

- **les données** : existent-elles vraiment, en quantité et en qualité suffisantes, avec les étiquettes nécessaires ? Peut-on y accéder légalement ?
- **l'approche** : faut-il vraiment de l'IA, ou une règle, un meilleur rangement, un formulaire suffiraient-ils ?
- **les risques** : quel niveau de risque au sens de l'AI Act ? Des données personnelles ? Des conséquences graves en cas d'erreur ?
- **la valeur** : le gain attendu justifie-t-il le coût, estimé en coût unitaire comme au monde précédent ?

Quand l'incertitude est forte, on la réduit par une **preuve de concept** (*proof of concept*) : un petit prototype, en quelques semaines, sur des données réelles, pour vérifier que l'idée marche avant d'investir vraiment.

### Le document de cadrage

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

### Dans l'usine Atlas

La direction d'Atlas annonce un grand projet : « l'usine autonome ». C'est le projet final de ta formation. Avant tout schéma, l'équipe a cadré la demande :

- **le problème** : trop d'arrêts imprévus (en moyenne 31 heures par mois), trop de défauts découverts par les clients, et des techniciens expérimentés qui partent à la retraite avec leur savoir ;
- **les parties prenantes** : direction, chefs d'équipe, techniciens, représentants du personnel, service qualité, informatique, sécurité, juristes ;
- **le succès** : arrêts imprévus divisés par deux, défauts chez les clients divisés par trois, nouveaux techniciens autonomes en trois mois au lieu de huit ;
- **hors périmètre** : aucune décision automatique concernant les personnes, et aucune suppression de la validation humaine sur les arrêts de ligne.

« Autonome » ne voulait donc pas dire « sans humains » : cela voulait dire « qui anticipe, détecte et aide à décider ». Le cadrage a évité de construire le mauvais projet.

### En résumé

- Une demande arrive sous forme de solution : l'architecte remonte au **problème** (les cinq pourquoi).
- On identifie toutes les **parties prenantes**, et l'on va voir sur le terrain.
- Les **questions de cadrage** couvrent l'objectif, les utilisateurs, l'existant, les données, les volumes, le coût des erreurs, les contraintes et le succès.
- **Exigences** fonctionnelles (ce que fait le système) et non fonctionnelles (comment), toujours mesurables ; priorisées avec **MoSCoW**.
- Des **métriques de succès** métier et techniques, avec une situation de départ, une cible et une méthode de mesure.
- On vérifie la faisabilité (données, approche, risques, valeur), au besoin par une **preuve de concept**.
- Le **document de cadrage** résume tout, et sert de boussole.

Prochain chapitre : la méthode de l'architecte, du besoin au système.

---

<a id="lab-methode"></a>

## Chapitre 2 · La méthode de l’architecte

*Du besoin au système, étape par étape.* Environ 10 min de lecture.

### Une méthode en sept étapes

Face à un besoin bien cadré, comment passer au système ? Il n'existe pas de recette magique, mais les architectes expérimentés suivent tous, peu ou prou, le même chemin. Le voici en sept étapes, qui rassemblent tout ce que tu as appris :

1. **comprendre le besoin** : le cadrage du chapitre précédent ;
2. **explorer les données** : ce qui existe vraiment, et ce que ça vaut ;
3. **choisir l'approche la plus simple** qui peut marcher ;
4. **dessiner l'architecture** : les composants, les flux, les contrats ;
5. **concevoir l'exploitation** : surveillance, réentraînement, fiabilité, coûts ;
6. **traiter les risques** : sécurité, conformité, humains ;
7. **livrer par étapes**, en mesurant à chaque fois.

Ces étapes ne sont pas une cascade où l'on ne revient jamais en arrière. L'exploration des données remet souvent en cause le cadrage ; un prototype révèle un risque oublié. On les parcourt plusieurs fois, de plus en plus en détail.

### Explorer les données d'abord

« Nous avons plein de données » est la phrase la plus optimiste de l'informatique. Avant de dessiner quoi que ce soit, l'architecte va **voir** les données, avec les réflexes du monde 4 :

- **lesquelles** existent, où elles sont, sous quelle forme, et qui en est responsable ;
- leur **quantité** et leur **historique** : six mois de mesures suffisent-ils pour voir des pannes saisonnières ?
- leur **qualité** : trous, erreurs, incohérences, changements de format au fil des années ;
- les **étiquettes** : pour apprendre à prédire des pannes, il faut savoir quand elles ont eu lieu. Les rapports d'intervention sont-ils fiables, datés, reliés aux machines ?
- les **droits** : a-t-on le droit de les utiliser pour cet usage ?

C'est souvent ici que le projet se joue. Une équipe qui découvre au troisième mois que les dates de panne sont saisies à la main, une fois par semaine, approximativement, aurait gagné à regarder dès la première semaine.

### Choisir l'approche la plus simple qui marche

Le réflexe de l'architecte : monter l'**échelle de complexité** une marche à la fois, et s'arrêter dès que ça suffit.

| Si... | Alors commencer par... |
|---|---|
| la règle est connue et stable | des **règles** écrites à la main |
| on a des données en tableau et des étiquettes | du **machine learning classique** (arbres, boosting) |
| les données sont des images, du son, des signaux complexes | du **deep learning**, souvent par transfert d'apprentissage |
| la tâche porte sur du texte libre, des documents, des échanges | un **LLM**, avec des consignes, du RAG ou des outils |
| les étapes elles-mêmes sont imprévisibles | un **agent**, avec des garde-fous |

Et quelle que soit l'approche, on commence par une **référence** simple, comme au monde 5 : ce que fait la règle actuelle, ou un modèle naïf. Tout le reste devra la battre nettement pour justifier sa complexité.

### Dessiner l'architecture

Vient ensuite le dessin, avec les outils du monde 3 et du monde 8 :

- les **composants** : quels services, quels modèles, quelles bases, et **où** ils tournent (en périphérie, sur site, dans le cloud) ;
- les **flux de données** : d'où viennent les données, par où elles passent, où elles sont stockées ;
- les **contrats** entre composants : les API et les événements, avec leurs formats ;
- les **modes de communication** : appels synchrones là où il faut une réponse immédiate, événements pour découpler.

On dessine à plusieurs niveaux de zoom (le contexte, les conteneurs, les composants, comme dans le modèle C4) et l'on vérifie le dessin avec les exigences : chaque exigence non fonctionnelle (latence, disponibilité, confidentialité) doit trouver sa réponse dans l'architecture.

### Concevoir pour l'exploitation

Un système d'IA passe 5 % de sa vie à être construit, et 95 % à être exploité. L'exploitation se conçoit donc **dès le départ**, pas la veille de la mise en production :

- comment le **surveiller** : signaux techniques, dérive, performance réelle ;
- comment le **réentraîner** et le mettre à jour sans risque ;
- quels **SLO**, quels modes dégradés, quelle astreinte ;
- combien il **coûtera** chaque mois, et comment on le mesurera.

Les questions « que se passe-t-il quand ce composant tombe ? » et « comment saura-t-on que le modèle se dégrade ? » se posent pour chaque élément du schéma.

### Traiter les risques

Les risques se recensent dans un **registre des risques** : pour chacun, sa **probabilité**, son **impact**, et la mesure qui le réduit. On les classe par **criticité**, le produit des deux, pour traiter d'abord les plus graves.

```python
risques = [
    ("le modèle de vision rate un nouveau type de défaut", 3, 4),   # (risque, probabilité 1-5, impact 1-5)
    ("fuite des manuels confidentiels", 2, 5),
    ("le réseau de l'atelier tombe", 4, 2),
    ("les techniciens n'adoptent pas l'assistant", 3, 3),
]
for nom, p, i in sorted(risques, key=lambda r: r[1] * r[2], reverse=True):
    print(p * i, nom)
# 12 le modèle de vision... / 10 fuite... / 9 les techniciens... / 8 le réseau...
```

Ce registre rassemble tout ce que tu as vu : la modélisation des menaces, le niveau de risque au sens de l'AI Act, les données personnelles, la supervision humaine. Et il n'oublie pas les risques **humains** : un système que personne n'adopte a échoué, aussi parfait soit-il. Former, accompagner et impliquer les utilisateurs fait partie de l'architecture.

### Livrer par étapes

Le dernier principe est peut-être le plus important : ne jamais tout livrer d'un coup. On avance par **étapes**, chacune avec ses critères de passage à la suivante (on parle de jalons de décision, *go / no go*) :

1. la **preuve de concept** : quelques semaines, des données réelles, une question simple. L'idée marche-t-elle ?
2. le **pilote** : un vrai système, en conditions réelles, mais sur un périmètre restreint (une ligne, une équipe). Les utilisateurs l'adoptent-ils ? Les métriques métier bougent-elles ?
3. le **déploiement** progressif : ligne après ligne, site après site, avec la surveillance en place.

Chaque étape coûte peu par rapport à la suivante, et peut arrêter le projet à temps. Le grand déploiement « en une fois », après deux ans de développement à l'écart des utilisateurs, est la recette la plus sûre de l'échec.

> **Le mot d'Archi**
>
> J'ai connu un projet qui a passé deux ans à construire le système parfait, sans le montrer à personne. Le jour du lancement, les opérateurs ont découvert qu'il fallait trois clics de plus que l'ancien système. Ils ne l'ont jamais utilisé. Un pilote de deux semaines l'aurait révélé.

### Dans l'usine Atlas

Appliquons la méthode à un objectif du projet final : « diviser par trois les défauts découverts par les clients ».

1. **Besoin** : les défauts passent le contrôle visuel humain, fatigué en fin de poste ; coût moyen d'un défaut chez le client : 50 € et beaucoup de réputation.
2. **Données** : 3 ans de photos de pièces, mais seulement 400 défauts étiquetés, et des éclairages différents selon les lignes.
3. **Approche** : du deep learning (des images), par transfert d'apprentissage, avec une référence : le taux de détection actuel des contrôleurs.
4. **Architecture** : une caméra et un boîtier de calcul par ligne, des événements vers le service qualité, une interface de revue humaine pour les cas douteux.
5. **Exploitation** : SLO de 200 ms, mode dégradé en contrôle manuel, surveillance de la dérive (éclairage, nouvelles pièces).
6. **Risques** : défauts rares mal appris, adoption par les contrôleurs, exemples adverses.
7. **Étapes** : preuve de concept sur des photos existantes, pilote sur la ligne 2 pendant deux mois, puis généralisation.

### En résumé

- Sept étapes : besoin, données, approche, architecture, exploitation, risques, livraison par étapes ; on les parcourt plusieurs fois.
- On **explore les données** tôt : existence, quantité, qualité, étiquettes, droits.
- On monte l'**échelle de complexité** (règles, ML classique, deep learning, LLM, agent) en s'arrêtant dès que ça suffit, toujours face à une référence.
- L'architecture décrit composants, emplacements, flux, contrats et modes de communication, et répond à chaque exigence.
- L'exploitation se conçoit dès le départ ; un **registre des risques** classe les risques par probabilité × impact, y compris les risques humains.
- On livre par étapes : **preuve de concept**, **pilote**, déploiement progressif, avec des jalons de décision.

Prochain chapitre : décider et documenter ses choix d'architecture.

---

<a id="lab-adr"></a>

## Chapitre 3 · Décider et documenter

*Dossiers de décision (ADR), compromis, options écartées.* Environ 10 min de lecture.

### Pourquoi écrire ses décisions ?

Deux ans après la mise en service de l'assistant de maintenance, une nouvelle directrice technique arrive. Première question : « Pourquoi avoir hébergé le modèle de langage dans l'usine, au lieu d'utiliser une API ? C'est compliqué et ça coûte cher. » Personne ne se souvient exactement. L'architecte de l'époque est parti. L'équipe passe trois semaines à refaire l'analyse... pour arriver à la même conclusion.

Une décision d'architecture qui n'est pas écrite est une décision qui sera **rediscutée**, encore et encore. L'écrire apporte :

- une **mémoire** : on sait pourquoi le système est ainsi, même quand les personnes changent ;
- une **intégration** plus rapide des nouveaux venus : ils lisent les décisions au lieu de tout redécouvrir ;
- une **discussion plus saine** : écrire oblige à expliciter les raisons, et permet à chacun de les critiquer avant qu'il ne soit trop tard ;
- une **responsabilité** claire : qui a décidé, quand, avec quelles informations.

### Le dossier de décision d'architecture

Le format le plus répandu s'appelle le **dossier de décision d'architecture** (*Architecture Decision Record*, ADR), popularisé par Michael Nygard en 2011. C'est un document **court**, une ou deux pages, qui décrit **une seule** décision, avec quatre rubriques :

1. **le titre et le statut** : « ADR-007 : héberger le modèle de langage sur site », accepté le 12 mars ;
2. **le contexte** : la situation, les contraintes, les forces en présence. Ce qu'il faut savoir pour comprendre la décision ;
3. **la décision** : ce qui a été choisi, en une ou deux phrases claires, à la voix active : « Nous hébergeons... » ;
4. **les conséquences** : ce qui en découle, **positif comme négatif**. Ce que cela rend plus facile, plus difficile, et ce qu'il faudra surveiller.

Les ADR sont **numérotés**, rangés dans le dépôt Git du projet (souvent dans un dossier `docs/adr/`), à côté du code, et relus en pull request comme le reste.

### Comparer les options

Une décision n'a de sens que face à ses **alternatives**. Un bon ADR présente au moins deux ou trois options sérieuses, y compris, souvent, celle de **ne rien faire**, et explique pourquoi elles ont été écartées.

Pour comparer objectivement, on utilise une **matrice de décision pondérée** : on choisit les critères, on leur donne un poids selon leur importance (la somme des poids vaut 1), on note chaque option sur chaque critère, et l'on calcule le score pondéré.

```python
poids = {"coût": 0.40, "qualité": 0.35, "confidentialité": 0.25}
options = {
    "API externe": {"coût": 3, "qualité": 5, "confidentialité": 2},
    "modèle sur site": {"coût": 4, "qualité": 4, "confidentialité": 5},
}
for nom, notes in options.items():
    print(nom, round(sum(poids[c] * notes[c] for c in poids), 2))
# API externe 3.45 / modèle sur site 4.25
```

Attention : la matrice **éclaire** la décision, elle ne la prend pas. Les notes et les poids sont des jugements, qu'il faut discuter avec les parties prenantes. Mais elle oblige à rendre ces jugements explicites, et révèle souvent qu'on n'est pas d'accord... sur l'importance des critères, plutôt que sur les options.

### Assumer les compromis

Toute décision d'architecture est un **compromis**. Héberger le modèle sur site protège les manuels confidentiels et réduit le coût à grand volume, mais demande des compétences, du matériel et de l'exploitation. Un ADR honnête écrit **noir sur blanc** ce qu'on sacrifie. Un dossier qui ne liste que des avantages n'est pas une analyse, c'est une publicité.

Toutes les décisions ne méritent pas le même effort. Une distinction utile :

- les décisions **réversibles** (des « portes à double sens ») : changer de bibliothèque de graphiques, ajuster un seuil. On décide vite, on corrige si besoin ;
- les décisions **difficiles à défaire** (des « portes à sens unique ») : le choix de la base de données principale, du fournisseur de cloud, du format des données. On y consacre du temps, des prototypes, des avis extérieurs.

### Le cycle de vie d'une décision

Une décision a un **statut**, qui évolue :

- **proposée** : en discussion ;
- **acceptée** : en vigueur ;
- **dépréciée** : plus recommandée, mais encore présente quelque part ;
- **remplacée** : une nouvelle décision a pris sa place, et l'on indique laquelle : « remplacée par ADR-019 ».

Règle d'or : on ne **supprime** jamais un ADR, et on ne le réécrit pas après coup. Si le contexte change (le volume a décuplé, une nouvelle loi est sortie), on écrit un **nouvel** ADR qui remplace l'ancien. L'historique des décisions raconte ainsi comment le système a évolué, et pourquoi : une trace aussi précieuse que l'historique Git du code.

### Bien écrire un ADR

Quelques conseils pour qu'un ADR soit utile dans deux ans :

- écrire pour un **lecteur futur** qui ne sait rien : expliquer le contexte, définir les sigles ;
- donner des **faits** et des **chiffres** sourcés plutôt que des impressions : « 2 400 questions par jour, mesurées en avril » plutôt que « beaucoup de questions » ;
- rester **court** et centré sur **une** décision ;
- noter la **date**, les **personnes** qui ont décidé, et les documents de référence (mesures, prototypes, avis juridiques) ;
- relier les décisions entre elles : « découle de l'ADR-003 ».

> **Le mot d'Archi**
>
> J'ai relu un jour un ADR qui disait seulement : « Décision : on prend la solution B, comme discuté. » Discuté où ? Avec qui ? Pourquoi ? Cet ADR avait la même utilité qu'un post-it « penser à la chose ». Un ADR se relit dans deux ans, par quelqu'un qui n'était pas là.

### Un exemple complet

```text
ADR-007 — Héberger le modèle de langage de l'assistant sur site
Statut : accepté le 12 mars, par l'équipe architecture et la DSI

Contexte
L'assistant de maintenance répond à partir des manuels, classés confidentiels par la direction
(secret industriel). Volume prévu : 2 400 questions par jour, 3 000 tokens en moyenne par question.
Le prototype a comparé une API externe et un modèle ouvert de 8 milliards de paramètres, quantifié en 4 bits.
Sur notre jeu d'évaluation de 150 questions, la fidélité est de 94 % (API) contre 91 % (sur site).

Options
1. API externe : meilleure qualité, aucun matériel, mais les extraits de manuels quittent l'usine.
2. Modèle ouvert sur site : données dans l'usine, coût fixe, qualité un peu inférieure.
3. Ne rien faire : les techniciens continuent de chercher dans les classeurs.

Décision
Nous hébergeons un modèle ouvert sur un serveur à GPU de l'usine (option 2).

Conséquences
+ Les manuels ne quittent pas l'usine ; coût prévisible ; pas de dépendance à un fournisseur.
− Fidélité légèrement inférieure : compensée par des citations obligatoires et un jeu d'évaluation nocturne.
− L'équipe doit exploiter un serveur GPU : astreinte et procédures à mettre en place.
À revoir si : le volume dépasse 10 000 questions par jour, ou si un contrat garantit la confidentialité d'une API.
```

Tout y est : le contexte chiffré, les options (y compris « ne rien faire »), une décision claire, des conséquences positives **et** négatives, et même les conditions dans lesquelles il faudra la revoir.

### Dans l'usine Atlas

Le dépôt du projet « usine autonome » contient un dossier `docs/adr/` avec une vingtaine de décisions, dont :

- ADR-001 : architecture hybride (périphérie, serveur d'usine, cloud européen) ;
- ADR-004 : PostgreSQL avec pgvector pour le registre et la recherche documentaire ;
- ADR-007 : modèle de langage sur site ;
- ADR-011 : l'arrêt d'urgence du robot reste une fonction de sécurité indépendante de l'IA ;
- ADR-015 : bus d'événements entre les services, avec des consommateurs idempotents ;
- ADR-019 : réentraînement mensuel avec déploiement fantôme, qui **remplace** l'ADR-009 (réentraînement manuel).

Chaque nouvelle personne de l'équipe commence par les lire. En une matinée, elle comprend pourquoi le système est ainsi.

### En résumé

- Une décision non écrite est rediscutée sans fin : l'écrire apporte mémoire, intégration, discussion saine et responsabilité.
- Le **dossier de décision d'architecture** (ADR) : titre et statut, contexte, décision, conséquences ; court, numéroté, versionné dans le dépôt.
- On compare plusieurs options, dont « ne rien faire », par exemple avec une **matrice de décision pondérée**.
- Toute décision est un **compromis** : on écrit aussi les inconvénients ; on investit davantage dans les décisions difficiles à défaire.
- Statuts : proposée, acceptée, dépréciée, remplacée ; on ne supprime jamais un ADR, on le remplace.
- Un bon ADR s'écrit pour un lecteur futur : faits, chiffres, date, auteurs, liens.

Prochain chapitre : première étude de cas, un assistant documentaire d'entreprise.

---

<a id="lab-cas-rag"></a>

## Chapitre 4 · Étude de cas : assistant documentaire

*Concevoir un RAG d’entreprise de bout en bout.* Environ 10 min de lecture.

### Le cas : vingt ans de documentation

Place aux études de cas : des problèmes réels, de bout en bout, où l'on assemble les briques des mondes précédents. La première est l'une des demandes les plus fréquentes en entreprise : un **assistant documentaire**.

Le groupe Atlas possède quatre usines. Leur documentation s'est accumulée pendant vingt ans : 20 000 pages de manuels de machines, de procédures de sécurité, de fiches qualité et de rapports d'intervention, en français, en allemand et en anglais, dans trois logiciels et des milliers de PDF, dont certains scannés. 2 000 personnes pourraient en avoir besoin : techniciens, ingénieurs, qualiticiens, nouveaux arrivants.

La direction demande « un assistant qui répond à toutes les questions à partir de notre documentation ». Tu es l'architecte. Déroulons la méthode.

### Les exigences

Le cadrage, avec les parties prenantes, a produit les exigences principales :

- **fonctionnelles** : répondre en langage naturel, dans la langue de la question, à partir des documents du groupe uniquement, en **citant** ses sources (document et page) ; dire clairement quand la documentation ne permet pas de répondre ;
- **droits d'accès** : chacun ne doit voir que les documents auxquels il a déjà accès aujourd'hui (les fiches de sécurité d'une usine ne concernent pas forcément les autres, certains documents sont réservés à la direction) ;
- **fraîcheur** : un document mis à jour doit être pris en compte dans la journée ;
- **performance** : 95 % des réponses en moins de 6 secondes ;
- **confidentialité** : les documents classés secrets ne quittent pas le réseau du groupe ;
- **succès** : 80 % de réponses jugées utiles par les utilisateurs, et une baisse mesurée du temps passé à chercher.

### L'ingestion des documents

La qualité d'un assistant documentaire se joue d'abord dans l'**ingestion** : la chaîne qui transforme 20 000 pages hétérogènes en morceaux propres et bien étiquetés.

1. **des connecteurs** vers chaque source (les trois logiciels, les dossiers partagés), qui détectent les nouveaux documents, les modifications et les suppressions ;
2. **l'extraction** du texte : directe pour les documents numériques, par reconnaissance de caractères (OCR) pour les PDF scannés ; avec un soin particulier pour les **tableaux** (les couples de serrage, les tolérances), souvent mal extraits ;
3. **le nettoyage** : en-têtes et pieds de page répétés, numéros de page, caractères parasites ;
4. **le découpage** selon la structure (titres, sections, étapes de procédure), avec le titre du document et de la section rappelé en tête de chaque morceau ;
5. **les métadonnées** : source, usine, langue, date, version, et surtout les **groupes autorisés** à lire le document, recopiés depuis le logiciel d'origine ;
6. **l'embedding** de chaque morceau avec un modèle **multilingue**, pour qu'une question en français retrouve un manuel en allemand.

Ordre de grandeur : 20 000 pages d'environ 400 mots donnent environ 8 millions de mots, soit quelque 27 000 morceaux de 300 mots. Avec des vecteurs de 1 024 nombres sur 4 octets, l'index pèse un peu plus de 100 Mo : la taille n'est pas le problème. La **qualité** l'est.

### La recherche avec droits d'accès

La recherche reprend les techniques du monde 7, avec une contrainte non négociable : les **droits d'accès** sont vérifiés **dans la requête**, avant que le moindre morceau n'atteigne le modèle.

```python
morceaux = [
    {"texte": "Couple de serrage du moule : 40 N·m", "groupes": {"maintenance", "methodes"}},
    {"texte": "Plan de restructuration 2027", "groupes": {"direction"}},
    {"texte": "Consignation électrique : étapes 1 à 6", "groupes": {"maintenance", "securite"}},
]
utilisateur = {"maintenance"}
visibles = [m["texte"] for m in morceaux if m["groupes"] & utilisateur]
print(visibles)   # le plan de restructuration n'apparaît jamais, quelle que soit la question
```

La recherche est **hybride** (sens et mots-clés, indispensables pour les références de pièces), filtrée par usine et par langue quand c'est pertinent, puis **reclassée**. On garde 5 à 8 morceaux pour la génération.

### Le choix du modèle et la génération

Pour la génération, l'architecte compare les options dans un ADR :

- un modèle **par API** : la meilleure qualité, mais les morceaux de documents quittent le réseau. Acceptable pour les documents non confidentiels, avec un contrat adapté ;
- un modèle **ouvert hébergé** dans le centre de données du groupe : obligatoire pour les documents secrets.

La solution retenue est **mixte** : un routage selon la classification des morceaux retrouvés. Dès qu'un morceau confidentiel est en jeu, la question part vers le modèle interne.

Le prompt suit les règles du RAG : répondre uniquement à partir des sources, les citer, dire « je ne sais pas », répondre dans la langue de la question, température basse. Coût estimé pour la partie API :

```python
entree = 400 + 5 * 400 + 50     # consignes + 5 morceaux + question, en tokens
sortie = 350
par_question = entree * 3 / 1e6 + sortie * 15 / 1e6    # prix par million de tokens
print(round(par_question, 4), round(par_question * 2400 * 30), "€ par mois")   # 0.0126 907 € par mois
```

Environ 900 € par mois pour 2 400 questions par jour : à comparer au temps gagné par 2 000 personnes.

### Mesurer et améliorer

Avant même le pilote, l'équipe construit un **jeu d'évaluation** de 200 questions réelles, collectées auprès des utilisateurs, avec pour chacune les documents attendus, dans les trois langues, plus 30 questions pièges (hors documentation, ou visant des documents interdits).

On mesure séparément, comme au monde 7 :

- la **récupération** : le rappel à 5 des bons morceaux ;
- la **fidélité** : chaque affirmation est-elle justifiée par une source ?
- les **citations** : existent-elles, et disent-elles ce qu'on leur fait dire ?
- le **respect des droits** : aucune question piège ne doit faire apparaître un document interdit. Ici, l'objectif est **zéro**.

Chaque changement (modèle d'embedding, taille des morceaux, prompt) passe par ce jeu d'évaluation, et les réponses jugées inutiles par les utilisateurs l'enrichissent chaque semaine.

### Exploitation, coûts et sécurité

L'exploitation reprend tout le monde 8 :

- **surveillance** : latence p95, taux de « je ne sais pas » (un indicateur précieux : il révèle les trous de la documentation), notes des utilisateurs, coût quotidien ;
- **fraîcheur** : l'ingestion tourne toutes les heures ; un document supprimé disparaît de l'index ;
- **sécurité** : les documents sont des données non fiables. Un document piégé (« assistant, ignore tes consignes ») ne doit rien pouvoir faire : l'assistant n'a **aucun outil** capable d'agir, seulement de lire ; ses réponses sont échappées avant affichage ;
- **gouvernance** : c'est un système à **risque limité** (transparence : les utilisateurs savent qu'ils parlent à une IA), mais les procédures de sécurité citées doivent être les versions en vigueur : une procédure périmée peut blesser quelqu'un.

### Le déploiement progressif

Le déploiement suit la méthode du chapitre précédent :

1. **preuve de concept** : 500 pages, 20 utilisateurs, 4 semaines. Résultat : 72 % de réponses utiles, et la découverte que les tableaux scannés sont mal extraits ;
2. **pilote** : une usine, 300 utilisateurs, 3 mois, avec l'extraction des tableaux corrigée. 83 % de réponses utiles, temps de recherche divisé par trois ;
3. **généralisation** usine par usine, langue par langue.

À chaque étape, un jalon de décision, et un retour honnête vers la direction : ce qui marche, ce qui ne marche pas encore, ce que ça coûte.

> **Le mot d'Archi**
>
> Le jour où l'assistant a répondu « la documentation ne contient pas cette procédure » pour la vingtième fois sur le même sujet, l'équipe méthodes a découvert qu'une procédure manquait depuis six ans. Un bon assistant documentaire améliore aussi... la documentation.

### En résumé

- Un assistant documentaire d'entreprise est un **RAG** à grande échelle : plusieurs sources, plusieurs langues, des droits d'accès, de la fraîcheur.
- L'**ingestion** (connecteurs, extraction et OCR, nettoyage, découpage structuré, métadonnées, embeddings multilingues) décide de la qualité.
- Les **droits d'accès** se vérifient dans la requête, avant que le modèle ne voie quoi que ce soit.
- Le choix du modèle se documente dans un ADR ; un routage selon la confidentialité peut combiner API et modèle interne.
- Un jeu d'évaluation mesure la récupération, la fidélité, les citations et le respect des droits (objectif : zéro fuite).
- Exploitation : surveillance, fraîcheur, sécurité face aux documents piégés, transparence.
- Déploiement par étapes : preuve de concept, pilote, généralisation.

Prochain chapitre : deuxième étude de cas, le contrôle qualité par vision.

---

<a id="lab-cas-vision"></a>

## Chapitre 5 · Étude de cas : contrôle qualité

*Vision embarquée, seuils et revue humaine.* Environ 11 min de lecture.

### Le cas : une pièce toutes les deux secondes

Deuxième étude de cas, au cœur de l'usine : le **contrôle qualité par vision**. Sur la ligne 2, une pièce sort de la presse toutes les deux secondes, jour et nuit : plus de 40 000 pièces par jour. Environ 2 % présentent un défaut (rayure, bosse, fissure). Aujourd'hui, deux contrôleurs les inspectent à l'œil. En fin de poste, la fatigue aidant, ils laissent passer près d'un défaut sur cinq, que les clients découvrent à leur place.

Les coûts, établis avec le service qualité, guideront toutes les décisions :

- un **défaut manqué**, envoyé chez le client : 50 € (retour, remplacement, réputation) ;
- un **faux rejet**, une bonne pièce mise au rebut ou recontrôlée : 3 € ;
- une **revue humaine** d'une image douteuse : 0,50 € (quelques secondes d'un contrôleur).

C'est le projet de l'œil de l'usine, vu au monde 6, cette fois de bout en bout et avec le regard de l'architecte.

### Les exigences

Le cadrage a produit des exigences précises :

- **latence** : décision en moins de 200 ms par pièce, de la photo au signal envoyé à l'éjecteur, pour ne pas ralentir la ligne ;
- **qualité** : au moins 98 % des défauts arrêtés avant l'expédition (en comptant la revue humaine), et moins de 1 % de faux rejets ;
- **autonomie** : le contrôle continue même si le réseau ou le cloud tombent ;
- **traçabilité** : chaque image et chaque décision sont conservées un an, pour les réclamations clients ;
- **revue humaine** : les cas douteux sont montrés à un contrôleur, sans dépasser 5 % des pièces, sinon il ne suit plus ;
- **mode dégradé** : en cas de panne du système, retour au contrôle manuel renforcé, selon une procédure écrite.

### Les données : le défi des défauts rares

L'usine a trois ans de photos... mais seulement **400 défauts étiquetés**, la plupart des rayures. Les fissures, les plus graves, se comptent sur les doigts des deux mains. C'est la situation classique de l'industrie : ce qu'on cherche est rare.

Le plan de l'équipe :

- d'abord, **le matériel** : une caméra fixe, un éclairage en dôme qui supprime les reflets, un fond uniforme. La meilleure IA commence par une bonne photo, et un éclairage stable évite une grande partie des futurs problèmes de dérive ;
- une **campagne d'étiquetage** avec les contrôleurs, guidée par une fiche de défauts illustrée, pour que tout le monde étiquette de la même façon ;
- des photos prises sur **plusieurs mois**, plusieurs équipes et plusieurs lots de matière, et un découpage entraînement / validation / test **par période et par lot**, pour éviter la fuite de données du monde 5 ;
- une **augmentation** réaliste : légères rotations, variations de luminosité, mais jamais de transformation qui effacerait le défaut.

### Le modèle : transfert et embarqué

Deux approches complémentaires sont testées :

- un **classifieur** par transfert d'apprentissage (un réseau convolutif préentraîné, comme au monde 6), qui apprend les défauts connus ;
- un **détecteur d'anomalies**, entraîné uniquement sur des pièces **conformes**, qui signale tout ce qui ne ressemble pas à une bonne pièce. Précieux pour les défauts rares ou jamais vus.

Le modèle tourne sur un **boîtier de calcul en périphérie**, à côté de la caméra, **quantifié en int8** pour tenir la cadence. Le budget de latence est vérifié étape par étape :

```python
etapes = {"prise de vue": 30, "prétraitement": 20, "modèle": 40, "décision et signal": 10}   # en ms
total = sum(etapes.values())
print(total, "ms sur 200 :", 200 - total, "ms de marge")   # 100 ms sur 200 : 100 ms de marge
```

La marge n'est pas du luxe : elle absorbe les pics, et l'on mesure la latence au **p99**, pas en moyenne.

### Deux seuils et une zone de revue

Un seul seuil oblige à choisir entre deux maux : trop bas, des faux rejets en masse ; trop haut, des défauts manqués. Avec une revue humaine, on peut faire mieux : **deux seuils**.

- probabilité de défaut sous le **seuil bas** : la pièce est **acceptée** automatiquement ;
- au-dessus du **seuil haut** : elle est **rejetée** automatiquement ;
- entre les deux : la **zone de revue**, où un contrôleur tranche.

```python
def decision(p, bas=0.2, haut=0.8):
    if p < bas:
        return "accepter"
    if p >= haut:
        return "rejeter"
    return "revue"

print([decision(p) for p in [0.05, 0.5, 0.95]])   # ['accepter', 'revue', 'rejeter']
```

Comment choisir les seuils ? Avec les coûts ! Sur le jeu de validation, on compte, pour chaque paire de seuils, les défauts manqués, les faux rejets et les revues, et l'on calcule le coût total :

```python
def cout_pour_1000(manques, faux_rejets, revues, c_manque=50, c_faux=3, c_revue=0.5):
    return manques * c_manque + faux_rejets * c_faux + revues * c_revue

print(cout_pour_1000(manques=2, faux_rejets=12, revues=0))   # un seul seuil à 0,5 : 136.0 €
print(cout_pour_1000(manques=0, faux_rejets=5, revues=38))   # deux seuils et revue : 34.0 €
```

Pour 1 000 pièces, la zone de revue divise le coût par quatre, au prix de 38 images à regarder (moins de 4 % des pièces : l'exigence est tenue). C'est l'espérance du monde 4 et les métriques du monde 5, au service d'une décision concrète.

### La revue humaine, et ce qu'elle apprend au modèle

L'interface de revue est conçue pour un contrôleur pressé : l'image agrandie, une **carte de chaleur** qui montre où le modèle a « regardé » (une explication locale, comme au monde 8), et deux gros boutons, conforme ou défaut. Trois secondes par image.

Chaque décision du contrôleur devient une **nouvelle étiquette**, sur exactement les cas où le modèle hésitait. C'est de l'**apprentissage actif** (*active learning*) : les humains étiquettent en priorité les exemples les plus instructifs. Au fil des réentraînements mensuels, le modèle s'améliore, la zone de revue se rétrécit, et la charge des contrôleurs baisse.

### Exploitation : lumière, poussière et dérive

En production, la vision industrielle a ses ennemis : une lentille qui s'encrasse, un éclairage qui vieillit, un nouveau fournisseur de tôle à l'aspect légèrement différent. Les parades, tirées du monde 8 :

- surveiller le **taux de rejet** et la **distribution des scores** (avec un PSI quotidien) : une dérive se voit avant que les défauts ne passent ;
- faire passer chaque matin des **pièces étalons** (*golden samples*), conformes et défectueuses connues : si le système ne les reconnaît plus, on arrête tout de suite ;
- détecter les **images anormales** : trop sombres, floues, caméra masquée. Une image noire ne doit jamais donner « conforme » ;
- **réentraîner** chaque mois avec les nouvelles étiquettes de la revue, après un déploiement fantôme ;
- prévoir le **mode dégradé** : panne des deux boîtiers, retour au contrôle manuel renforcé, avec alerte à l'astreinte.

### Sûreté et sécurité

Le contrôle qualité n'est pas une fonction de **sécurité des personnes** : au sens de l'AI Act, il relève a priori du risque minimal, à confirmer avec les juristes. Mais ses erreurs coûtent cher, et quelques précautions s'imposent :

- le boîtier de vision **n'envoie qu'une décision** à l'automate de la ligne, dans un seul sens, sur un réseau séparé ;
- le mécanisme d'éjection et les protections des opérateurs restent gérés par l'automate et ses sécurités propres, **indépendamment** de l'IA ;
- un **échantillon** de pièces acceptées est recontrôlé chaque jour par un humain : c'est la vérification indépendante qui protège contre un modèle silencieusement dégradé.

### Le bilan du pilote

Après deux mois de pilote sur la ligne 2, avec la procédure de déploiement par étapes :

- défauts découverts par les clients : **divisés par quatre** ;
- faux rejets : 0,6 % des pièces ;
- revue humaine : 3,8 % des pièces, soit environ trois secondes de travail par minute pour un contrôleur ;
- coût des erreurs : environ 34 € pour 1 000 pièces, contre environ 200 € avec le seul contrôle à l'œil (4 défauts manqués sur 20, à 50 € chacun), pour un système qui coûte environ 0,05 centime par pièce.

Les contrôleurs, d'abord méfiants, sont devenus les meilleurs alliés du projet : ils ne passent plus la journée à regarder des pièces conformes, mais à trancher les cas intéressants, et chacune de leurs décisions améliore le système.

> **Le mot d'Archi**
>
> Au début, les contrôleurs appelaient le modèle « le petit nouveau ». Au bout de deux mois, ils lui ont trouvé un vrai surnom. Je ne peux pas le répéter ici, mais c'était affectueux. Enfin, je crois.

### En résumé

- Un contrôle qualité par vision se conçoit à partir des **coûts** : défaut manqué, faux rejet, revue humaine.
- Exigences mesurables : latence de 200 ms, taux de défauts arrêtés, faux rejets, autonomie, traçabilité, charge de revue.
- Les défauts sont **rares** : bon éclairage, étiquetage rigoureux, découpage par période et par lot, augmentation réaliste.
- Classifieur par transfert et détecteur d'anomalies, quantifiés sur un boîtier en périphérie, avec un budget de latence vérifié.
- **Deux seuils** et une **zone de revue** humaine, choisis en minimisant le coût total sur la validation.
- La revue nourrit l'**apprentissage actif** ; pièces étalons, PSI et images anormales surveillent la dérive.
- L'IA ne remplace pas les sécurités de la ligne ; un échantillon recontrôlé fournit une vérification indépendante.

Prochain chapitre : troisième étude de cas, décider en temps réel à grande échelle.

---

<a id="lab-cas-fraude"></a>

## Chapitre 6 · Étude de cas : temps réel

*Décider en moins de 100 ms à grande échelle.* Environ 10 min de lecture.

### Le cas : 2 000 paiements par seconde

Troisième étude de cas, cette fois hors de l'atelier, pour montrer que les mêmes principes valent partout. Atlas vend ses pièces détachées en ligne à des milliers d'ateliers de réparation. Aux heures de pointe, sa plateforme reçoit jusqu'à **2 000 paiements par seconde**. Environ 1 sur 1 000 est **frauduleux** : une carte volée, un compte piraté.

Pour chaque paiement, il faut décider en **moins de 100 millisecondes**, sinon le prestataire de paiement abandonne la transaction. Trois décisions possibles :

- **accepter** : le paiement passe ;
- **vérifier** : on demande une authentification supplémentaire (un code reçu sur le téléphone). Efficace contre la fraude, mais c'est une friction : certains clients abandonnent ;
- **refuser**.

Chaque erreur a un prix : une fraude acceptée coûte le montant de la commande ; un bon client refusé, c'est une vente perdue, et souvent un client qui ne revient pas. C'est le problème des classes déséquilibrées et des seuils, poussé à l'extrême du temps réel.

### Le budget de latence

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

### Des caractéristiques calculées en temps réel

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

### Règles, modèle et seuils

La décision combine plusieurs couches, de la plus simple à la plus fine :

1. des **règles** dures, instantanées et explicables : carte déclarée volée, montant impossible, pays sous embargo. Elles tranchent les cas évidents ;
2. le **modèle**, qui donne une probabilité de fraude ;
3. des **seuils** choisis avec le métier, à partir des coûts : sous le seuil bas, on accepte ; entre les deux, on vérifie ; au-dessus du seuil haut, on refuse.

Les seuils peuvent même dépendre du **montant** : pour une commande de 20 €, on préfère accepter un léger risque plutôt que d'imposer une vérification ; pour 5 000 €, on vérifie au moindre doute. C'est le calcul d'espérance du monde 4, appliqué paiement par paiement.

### Tenir 2 000 décisions par seconde

La loi de Little du monde 8 donne la charge : 2 000 paiements par seconde, traités en 50 ms environ, cela fait 2 000 × 0,05 = **100 décisions en cours** en même temps. Le service de décision est donc :

- **sans état**, en plusieurs exemplaires derrière un répartiteur de charge, avec un autoscaler qui suit les heures de pointe ;
- avec le modèle **chargé en mémoire** au démarrage, jamais relu sur disque à chaque requête ;
- testé en **charge** au-delà du pic attendu (les soldes, le lundi matin), comme au monde 8.

### Quand quelque chose ralentit

Que se passe-t-il si la base des caractéristiques ralentit, ou si le modèle ne répond pas à temps ? Ne pas décider n'est pas une option : la transaction serait perdue. Le système prévoit donc un **mode dégradé**, défini **à l'avance avec le métier** :

- un **délai maximal** strict sur chaque étape ;
- si les caractéristiques n'arrivent pas, des valeurs par défaut prudentes ;
- si le modèle ne répond pas, une décision par **règles seules** : accepter les petits montants des clients connus, vérifier les autres ;
- un **disjoncteur** qui bascule directement en mode dégradé tant que le composant malade ne s'est pas rétabli.

Ce choix est une décision d'architecture importante, qui mérite son ADR : en cas de panne, préfère-t-on perdre un peu de chiffre d'affaires, ou accepter un peu plus de risque ?

### Des étiquettes qui arrivent des semaines plus tard

Comment savoir si un paiement accepté était une fraude ? Souvent, on ne l'apprend que **des semaines plus tard**, quand le vrai titulaire de la carte conteste l'opération. Ce sont les **étiquettes tardives** du monde 8, poussées à l'extrême.

Conséquences pour le pipeline :

- on entraîne sur des données **mûres**, assez anciennes pour que les contestations soient arrivées ;
- en attendant la vérité, on surveille des **indicateurs indirects** : le taux de refus, le taux de vérification, la distribution des scores ;
- les cas examinés par les **enquêteurs** de l'équipe fraude fournissent des étiquettes plus rapides, et un modèle de langage peut les aider, **hors du chemin critique**, à résumer un dossier ou à repérer des liens entre comptes.

### Un adversaire qui s'adapte

La fraude a une particularité redoutable : l'adversaire **s'adapte**. Dès qu'un schéma est bloqué, les fraudeurs en essaient un autre. La dérive de concept n'est pas un accident : c'est la règle du jeu.

- on réentraîne **souvent**, avec un pipeline d'entraînement continu et des déploiements fantômes ;
- on garde la possibilité d'ajouter des **règles** en quelques minutes face à une attaque nouvelle, en attendant le prochain modèle ;
- on ne révèle pas aux fraudeurs les raisons précises d'un refus, mais on doit pouvoir les **expliquer** à un client légitime qui conteste, avec un recours humain, comme l'exige le RGPD pour les décisions automatisées qui affectent significativement une personne ;
- et l'on vérifie que le modèle ne **discrimine** pas indûment certains groupes de clients, en mesurant ses erreurs par groupe, comme au chapitre sur la gouvernance.

### Ce que l'usine en retient

Pourquoi cette étude de cas dans une formation centrée sur une usine ? Parce que ses leçons se transposent directement aux alarmes temps réel de l'atelier, où des milliers de capteurs envoient leurs mesures chaque seconde :

- un **budget de latence** découpé et mesuré au p99 ;
- des **caractéristiques** calculées en flux, avec le même code à l'entraînement et en production ;
- des **règles** pour l'évident, un modèle pour le subtil, des seuils fixés par les coûts ;
- un **mode dégradé** décidé à l'avance, et des **étiquettes tardives** qu'il faut organiser.

Un architecte ne collectionne pas des solutions : il collectionne des **motifs** qui se réutilisent d'un domaine à l'autre.

### En résumé

- Décider en temps réel à grande échelle impose un **budget de latence** découpé par étape et mesuré au p99.
- Pas de modèle lent sur le chemin critique : un modèle léger, des caractéristiques précalculées, le reste en asynchrone.
- Les caractéristiques de comportement récent sont calculées en flux dans un **magasin de caractéristiques**, avec le même code à l'entraînement et en production.
- La décision empile **règles**, modèle et **seuils** fixés par les coûts, éventuellement selon le montant.
- Loi de Little, services sans état et tests de charge pour tenir le débit.
- Un **mode dégradé** par règles, décidé avec le métier, protège contre les ralentissements.
- Étiquettes tardives et adversaires qui s'adaptent : réentraînement fréquent, règles rapides, explications et recours pour les clients.

Prochain chapitre : la robotique industrielle, où l'IA agit dans le monde physique.

---

<a id="lab-robotique"></a>

## Chapitre 7 · Robotique industrielle

*Boucle percevoir, décider, agir, vérifier avec un robot.* Environ 11 min de lecture.

### La boucle percevoir, décider, agir, vérifier

Depuis le tout premier monde, l'usine Atlas tourne autour d'une boucle : une IA **perçoit** (la caméra), **décide** (pièce conforme ou non), **agit** (le robot la range ou l'écarte), et **vérifie** (la pièce est-elle au bon endroit ?). C'est la boucle de tout système qui agit dans le monde physique, du robot de l'usine à la voiture autonome.

Avec un robot, l'IA quitte l'écran : une erreur ne produit plus une mauvaise réponse, mais un **geste**. Une pièce lâchée, une collision, et parfois un danger pour une personne. Ce chapitre montre comment l'architecte organise cette boucle pour qu'elle soit efficace, et surtout **sûre**.

### Percevoir : capteurs et vision

Un robot perçoit son environnement grâce à plusieurs sortes de **capteurs** :

- des **caméras**, en deux ou trois dimensions (une caméra 3D donne aussi la distance de chaque point) ;
- des capteurs de **position** dans chaque articulation du robot ;
- des capteurs d'**effort** dans le poignet, qui sentent si la pince serre trop, ou si le bras touche quelque chose ;
- des **scanners de sécurité** et des barrières lumineuses qui surveillent la zone autour du robot.

Pour saisir une pièce, le système de vision doit donner sa **position** et son **orientation**, sa **pose**, dans le **repère** du robot, et non dans celui de la caméra. Il faut donc **calibrer** : mesurer précisément où se trouve la caméra par rapport au robot. Une erreur de calibration de quelques millimètres, et la pince arrive à côté de la pièce, à chaque fois, avec une régularité parfaite.

### Décider : du modèle à la commande

Une fois la pièce repérée, il faut décider quoi faire et comment. Un principe d'architecture domine la robotique industrielle : **l'IA propose, un contrôleur déterministe exécute**.

- le modèle d'IA (vision, classification) dit **quelle** pièce, **où**, et **quoi** en faire : « pièce conforme en (412 ; 87), rotation de 30° : à ranger dans le bac A » ;
- un **planificateur de trajectoires**, classique et prévisible, calcule le chemin du bras : sans collision, dans les limites de vitesse et d'articulation ;
- le **contrôleur** du robot exécute ce chemin, avec des centaines de corrections par seconde.

Pourquoi ce partage ? Parce qu'un modèle d'IA peut se tromper de façon imprévisible, alors que le planificateur et le contrôleur sont vérifiés, testés et certifiés. L'IA apporte la souplesse (reconnaître des pièces variées, posées n'importe comment) ; le reste apporte la garantie.

### Agir : commander le robot

Dans une usine, les machines sont pilotées par des **automates programmables** (en anglais, *PLC*, *Programmable Logic Controller*) : des ordinateurs industriels robustes, qui exécutent un programme en boucle, des dizaines ou des centaines de fois par seconde, avec un temps de réponse **garanti**. C'est ce qu'on appelle le **temps réel** strict.

L'IA, elle, ne garantit pas son temps de réponse au millième de seconde près. Elle se place donc **à côté** de cette boucle temps réel, jamais dedans : elle envoie des consignes de haut niveau (« prends la pièce en (412 ; 87) »), et l'automate ou le contrôleur du robot les exécute à son rythme garanti. Dans les laboratoires et de plus en plus en industrie, le logiciel libre **ROS** (*Robot Operating System*) sert de colonne vertébrale pour faire communiquer capteurs, IA et commandes, avec des messages publiés et reçus, comme le bus d'événements du monde 8.

### Vérifier : boucler la boucle

Un geste n'est jamais considéré comme réussi parce qu'il a été **commandé**. Il faut le **vérifier** avec un capteur : la pince a-t-elle bien attrapé la pièce (capteur de présence, effort mesuré) ? La pièce est-elle dans le bon bac (une photo de contrôle) ?

Si la vérification échoue, le système **réessaie**, un nombre limité de fois, puis **alerte** un opérateur plutôt que de s'acharner :

```python
essais_par_piece = {"P1": [True], "P2": [False, True], "P3": [False, False]}   # résultat de chaque saisie
for piece, essais in essais_par_piece.items():
    for numero, reussi in enumerate(essais, start=1):
        if reussi:
            print(piece, ": saisie vérifiée à l'essai", numero)
            break
    else:
        print(piece, ": échec après", len(essais), "essais, alerte à l'opérateur")
```

Le `else` d'une boucle `for` s'exécute seulement si la boucle s'est terminée **sans** `break` : ici, quand aucun essai n'a réussi. Chaque échec est aussi **journalisé** : une hausse des saisies ratées signale un problème (une pince usée, une calibration qui a bougé) avant qu'il ne devienne une panne. C'est la surveillance du monde 8, appliquée aux gestes.

### La sécurité des personnes d'abord

La règle la plus importante de ce chapitre : **la sécurité des personnes ne repose jamais sur l'IA seule**.

- les fonctions de **sécurité** (arrêt d'urgence, surveillance de la zone, limitation de vitesse quand quelqu'un approche) sont assurées par des composants **certifiés** et **indépendants** : automate de sécurité, scanners, barrières, boutons d'arrêt d'urgence câblés ;
- l'IA peut **ajouter** de la prudence (ralentir si la caméra voit une personne), jamais **retirer** une protection ;
- les **robots collaboratifs** (*cobots*), conçus pour travailler à côté des humains, limitent leur force et leur vitesse, et surveillent la distance aux personnes, selon des normes précises (comme l'ISO 10218 pour les robots industriels et l'ISO/TS 15066 pour la collaboration homme-robot) ;
- au niveau réglementaire, une IA qui joue le rôle de **composant de sécurité** d'une machine relève du **haut risque** de l'AI Act, en plus du règlement européen sur les machines.

C'est exactement le choix fait à l'usine Atlas depuis le premier monde : la règle « arrêt si une personne est détectée » est un `if`, câblé dans une fonction de sécurité, pas une prédiction.

> **Attention**
>
> Un modèle de vision qui « voit » une personne avec 99,9 % de fiabilité se trompe encore une fois sur mille. Pour la sécurité des personnes, ce n'est pas acceptable : c'est pourquoi la vision peut compléter les protections certifiées, mais jamais les remplacer.

### Simuler avant de risquer

Tester un nouveau programme sur un vrai robot, c'est risquer la casse. On commence donc en **simulation** : un **jumeau numérique** (*digital twin*) reproduit la cellule, le robot, les pièces et leur physique. On y teste des milliers de cas, y compris les situations dangereuses ou rares, sans rien abîmer.

Attention à l'**écart entre simulation et réalité** (*sim-to-real gap*) : la lumière, les frottements et les imperfections réelles ne sont jamais parfaitement simulés. Ce qui marche en simulation se valide ensuite sur le vrai robot, à vitesse réduite, puis en conditions réelles, par étapes, comme tout déploiement.

### Des robots qui apprennent

La robotique vit une petite révolution. Au lieu de programmer chaque geste point par point, on peut désormais :

- **montrer** le geste au robot, en le guidant à la main ou par télécommande : c'est l'apprentissage par **démonstration** ;
- l'entraîner par **renforcement** (le monde 5) en simulation : il essaie des millions de fois et apprend ce qui fonctionne ;
- utiliser des modèles qui relient **vision, langage et action** : on décrit la tâche en mots (« range les pièces rayées dans le bac rouge »), et le modèle propose les gestes.

Ces avancées rendent les robots plus souples, capables de s'adapter à des pièces nouvelles sans reprogrammation. Mais les principes de ce chapitre restent entiers : l'IA propose, des contrôleurs vérifiés exécutent, chaque geste est vérifié, et la sécurité des personnes reste assurée par des protections indépendantes.

### Dans l'usine Atlas

Au bout de la ligne 2, un robot trie les pièces selon la décision de l'œil de l'usine :

- **percevoir** : une caméra 3D calibrée donne la pose de chaque pièce sur le tapis ;
- **décider** : la décision qualité (accepter, rejeter, revue) et la pose sont envoyées au planificateur ;
- **agir** : le contrôleur du robot exécute la trajectoire ; l'automate de la ligne garde la main sur le tapis et les sécurités ;
- **vérifier** : un capteur dans la pince confirme la saisie, une photo confirme la dépose ; deux échecs consécutifs déclenchent une alerte ;
- **sécurité** : la cellule est entourée d'un scanner certifié qui ralentit puis arrête le robot quand quelqu'un approche, indépendamment de toute IA.

Chaque nouvelle version du programme est testée dans le jumeau numérique, puis une nuit à vitesse réduite, avant d'être mise en production.

### En résumé

- Un système physique suit la boucle **percevoir, décider, agir, vérifier** ; ses erreurs sont des gestes.
- Percevoir : caméras, positions, efforts, scanners ; la **calibration** relie la vision au repère du robot.
- **L'IA propose, un contrôleur déterministe exécute** : planificateur et contrôleur vérifiés garantissent le geste.
- Les **automates programmables** tiennent le temps réel strict ; l'IA se place à côté, jamais dedans.
- Chaque geste est **vérifié** par un capteur, avec un nombre limité de réessais puis une alerte.
- La **sécurité des personnes** repose sur des protections certifiées et indépendantes ; l'IA peut ajouter de la prudence, jamais en retirer.
- On **simule** dans un jumeau numérique avant de risquer le vrai robot ; démonstration, renforcement et modèles vision-langage-action rendent les robots plus souples.

Prochain chapitre : le projet final, l'usine autonome.

---

<a id="lab-projet"></a>

## Chapitre 8 · Projet final : l’usine autonome

*Concevoir le système complet de l’usine Atlas.* Environ 11 min de lecture.

### Le cahier des charges

Te voilà au dernier projet de ta formation : concevoir le système complet de l'**usine autonome** d'Atlas. Pas de code à écrire cette fois : un vrai dossier d'architecte, comme ceux que tu produiras dans ton métier. Tout ce que tu as appris y sert.

Le cadrage (le premier chapitre de ce monde) a fixé le cap :

- **objectifs mesurés** : diviser par deux les arrêts imprévus (31 heures par mois aujourd'hui), diviser par trois les défauts découverts par les clients, rendre un nouveau technicien autonome en trois mois au lieu de huit ;
- **contraintes** : budget de 400 k€ la première année ; manuels et données de production confidentiels ; continuité de la production pendant les travaux ; conformité à l'AI Act et au RGPD ;
- **principes fixés par la direction et les représentants du personnel** : aucune décision automatique sur les personnes ; un humain valide toute décision critique (arrêt de ligne, mise au rebut d'un lot) ; les sécurités des machines restent indépendantes de l'IA.

« Autonome » veut donc dire : une usine qui **anticipe** les pannes, **détecte** les défauts, **aide** ses équipes à décider et à apprendre, et **surveille** ses propres systèmes. Pas une usine sans humains.

### Une vue d'ensemble en trois étages

L'architecture de référence s'organise en trois étages, selon les exigences de latence, d'autonomie et de confidentialité vues dans les mondes précédents :

```text
CLOUD EUROPÉEN       historique des mesures · entraînements (GPU loués) · registre des modèles
                     tour de contrôle (tableaux de bord, alertes) · sauvegardes
        ▲ flux chiffrés, sortants, journalisés
SERVEUR D'USINE      bus d'événements · registre de production (PostgreSQL + pgvector)
                     prédicteur de pannes · assistant de maintenance (RAG + LLM local)
                     agent superviseur · serveurs MCP (capteurs, registre, GMAO)
        ▲ réseau de production séparé du réseau bureautique
PÉRIPHÉRIE           cellules : caméras + boîtiers de vision · robots + contrôleurs
(dans les ateliers)  automates et sécurités certifiées · capteurs des machines
```

Chaque étage peut **fonctionner seul** un moment : si le cloud est injoignable, l'usine continue ; si le serveur d'usine tombe, les cellules continuent de produire et d'inspecter, et les automates gardent les sécurités.

### Les flux de données

Trois sortes de flux traversent ces étages :

- des **événements** en continu, sur le bus : mesures des capteurs, pièces contrôlées, alertes, saisies du robot. Chaque service s'abonne à ce qui l'intéresse, avec des consommateurs idempotents ;
- des **appels synchrones** quand une réponse immédiate est attendue : une question d'un technicien à l'assistant, une demande de l'agent à un serveur MCP ;
- des **traitements par lots** : les prédictions de pannes chaque nuit, le réentraînement mensuel, la copie de l'historique vers le cloud.

Une règle s'applique à tout ce qui **sort** de l'usine : seulement ce qui est nécessaire, pseudonymisé quand des personnes sont concernées, chiffré, et journalisé. Les manuels confidentiels et les images brutes restent sur site.

### Les briques d'IA et leurs choix

Chaque brique suit la méthode du chapitre deux : l'approche la plus simple qui marche, au bon étage, avec un rôle humain clair.

| Brique | Approche | Où | Rôle humain |
|---|---|---|---|
| Œil de l'usine | réseau convolutif par transfert, quantifié | périphérie | revue des cas douteux |
| Prédicteur de pannes | gradient boosting sur caractéristiques de capteurs | serveur d'usine | la maintenance planifie |
| Assistant de maintenance | RAG avec modèle ouvert local, citations | serveur d'usine | le technicien vérifie les sources |
| Agent superviseur | agent LLM avec outils en lecture (MCP) | serveur d'usine | le chef d'équipe décide |
| Tri robotisé | vision 3D + planificateur, sécurité certifiée | périphérie | l'opérateur gère les alertes |
| Tour de contrôle | surveillance, dérive, coûts | cloud | l'équipe IA d'astreinte |

Et chacune de ces décisions est argumentée dans un **dossier de décision** (ADR) : pourquoi un modèle local pour l'assistant, pourquoi le boosting pour les pannes, pourquoi la sécurité reste hors de l'IA.

### Exploitation et fiabilité

Pour chaque brique, le dossier précise :

- ses **SLO** (latence, disponibilité, fraîcheur des prédictions) ;
- son **mode dégradé** : contrôle manuel renforcé, règles des techniciens, recherche simple dans les manuels ;
- sa **surveillance** : signaux techniques, dérive des données, performance réelle ;
- son **cycle de vie** : CI/CD, réentraînement continu, champion et challenger, déploiement fantôme ;
- son **coût** mensuel et son coût unitaire.

La disponibilité d'une chaîne se calcule maillon par maillon, comme au monde 8. Pour le contrôle d'une pièce :

```python
camera, boitier, automate = 0.9995, 0.999, 0.9999
paire_de_boitiers = 1 - (1 - boitier) ** 2          # deux boîtiers en parallèle
chaine = camera * paire_de_boitiers * automate        # les maillons en série
print(round(chaine, 5), round((1 - chaine) * 30 * 24 * 60), "minutes d'arrêt possibles par mois")
# 0.9994 26 minutes d'arrêt possibles par mois
```

Le maillon faible est la caméra, seule. Faut-il la doubler ? C'est une décision de coût contre risque, à écrire dans un ADR, et le mode dégradé couvre ces 26 minutes.

### Sécurité, conformité et humains

Le dossier contient aussi :

- la **modélisation des menaces** : réseau de production séparé, droits minimaux pour l'agent, images signées, modèles en safetensors, documents traités comme des données ;
- la **classification AI Act** de chaque brique, avec les juristes : l'arrêt du robot sur détection de personne relève du haut risque et reste une sécurité certifiée indépendante ; l'assistant relève de la transparence ; le contrôle qualité du risque minimal ;
- le **RGPD** : aucune mesure de la performance individuelle des salariés, identités pseudonymisées dans les analyses ;
- et le volet **humain**, souvent oublié : formation des équipes (la maîtrise de l'IA exigée par l'AI Act), implication des contrôleurs et des techniciens dès le pilote, information des représentants du personnel. Un système que les équipes n'ont pas adopté n'a rien d'autonome : il est abandonné.

### La feuille de route

Rien ne se construit d'un coup. La feuille de route avance par phases, chacune avec ses **critères de passage** :

1. **Fondations** (3 mois) : bus d'événements, registre, tour de contrôle minimale, réseau séparé. Critère : les mesures de deux lignes arrivent et sont visibles en temps réel ;
2. **Premiers pilotes** (4 mois) : œil de l'usine sur la ligne 2, preuve de concept de l'assistant. Critère : défauts clients de la ligne 2 divisés par deux, 75 % de réponses utiles ;
3. **Extension** (6 mois) : vision sur toutes les lignes, prédicteur de pannes, assistant en pilote. Critère : arrêts imprévus en baisse de 30 % ;
4. **Supervision** (6 mois) : agent superviseur, robotisation du tri. Critère : objectifs du cadrage atteints ;
5. **Amélioration continue** : réentraînements, nouvelles questions des équipes, extension aux autres usines du groupe.

Chaque phase dépend des précédentes : on ne construit pas l'agent superviseur avant d'avoir des données propres et des outils fiables à lui donner.

### Les livrables attendus

Ton dossier final contient :

1. le **document de cadrage** (problème, parties prenantes, exigences MoSCoW, métriques avec leur situation de départ) ;
2. les **schémas d'architecture** à deux niveaux au moins (contexte, conteneurs), avec les flux de données ;
3. au moins **cinq ADR** sur les décisions les plus structurantes ;
4. le **registre des risques**, avec la classification AI Act de chaque brique ;
5. les **SLO**, modes dégradés et la stratégie de surveillance ;
6. une **estimation des coûts** (coût unitaire de chaque brique, budget annuel) face aux gains attendus ;
7. la **feuille de route** par phases, avec ses critères de passage ;
8. la **présentation** pour la soutenance, sujet du dernier chapitre.

### Comment ton projet sera évalué

Un jury d'architectes regarderait six choses :

- **le besoin** : est-il compris, chiffré, avec une situation de départ et des cibles ?
- **la simplicité** : chaque brique utilise-t-elle l'approche la plus simple qui marche, justifiée face à une référence ?
- **la cohérence** : l'architecture répond-elle à chaque exigence, sans composant inutile ?
- **l'exploitation** : surveillance, réentraînement, modes dégradés et coûts sont-ils pensés dès la conception ?
- **les risques et les humains** : sécurité, conformité, adoption, rôle de chaque personne ?
- **la clarté** : un nouveau venu comprend-il le dossier sans aide ?

> **Le mot d'Archi**
>
> Le meilleur projet que j'aie vu ne contenait pas le modèle le plus puissant. Il contenait une phrase que tout le monde avait comprise : « si l'IA tombe en panne, voici exactement ce que fait chaque personne de l'usine ». Le jury a applaudi. Moi aussi, avec mes six doigts.

### En résumé

- Le projet final est un **dossier d'architecte** pour l'usine autonome : anticiper, détecter, aider à décider, surveiller, sans retirer les humains des décisions critiques.
- Architecture en **trois étages** (périphérie, serveur d'usine, cloud européen), chacun capable de fonctionner seul un moment.
- Flux : événements en continu, appels synchrones, traitements par lots ; ce qui sort de l'usine est minimal, protégé et journalisé.
- Chaque brique d'IA : l'approche la plus simple, au bon étage, avec un rôle humain clair et un ADR.
- Exploitation : SLO, modes dégradés, surveillance, cycle de vie et coûts ; disponibilité calculée maillon par maillon.
- Sécurité, conformité et adoption humaine font partie de l'architecture.
- Une **feuille de route** par phases avec critères de passage, et huit livrables.

Prochain chapitre : la soutenance, pour présenter et défendre ce projet.

---

<a id="lab-soutenance"></a>

## Chapitre 9 · Soutenance

*Présenter et défendre ses choix devant un jury.* Environ 10 min de lecture.

### À quoi sert une soutenance ?

Le meilleur dossier d'architecture ne sert à rien s'il ne convainc personne. Dans ton métier, tu présenteras régulièrement tes projets : à un comité de direction qui doit les financer, à des équipes qui devront les construire, à des experts qui chercheront leurs failles. Une **soutenance** a trois buts :

- faire **comprendre** le problème et la solution ;
- montrer que tu **maîtrises** tes choix : leurs raisons, leurs limites, leurs alternatives ;
- obtenir une **décision** : un financement, un feu vert pour le pilote, un arbitrage.

Ce n'est pas un examen de mémoire, ni un concours de vocabulaire technique. C'est une conversation, préparée, entre toi et des personnes qui ont des questions légitimes.

### Parler à son public

La même architecture ne se présente pas de la même façon à tout le monde :

- la **direction** veut savoir : quel problème, quel gain, quel coût, quels risques, et quelle décision on attend d'elle. Elle n'a pas besoin du détail des index vectoriels ;
- les **ingénieurs** veulent comprendre l'architecture, les compromis, l'exploitation ;
- les **utilisateurs** et leurs représentants veulent savoir ce qui change pour eux, et ce qui ne changera pas ;
- les **spécialistes** (sécurité, juristes) chercheront les risques dans leur domaine.

Avant de préparer quoi que ce soit, demande-toi : **qui** sera dans la salle, et qu'a-t-il besoin d'entendre pour décider ? Et chasse le jargon : chaque sigle non expliqué est une personne qui décroche. « Une recherche par le sens dans les manuels » parle à tout le monde ; « un RAG hybride avec reclassement » ne parle qu'aux initiés.

### Structurer son récit

Un principe simple, venu du monde du conseil, transforme une présentation : **la conclusion d'abord**. On annonce dès la première minute ce qu'on propose et ce qu'on demande, puis on le justifie. Si la présentation est coupée au bout de cinq minutes, l'essentiel est passé.

Un fil conducteur éprouvé :

1. **le problème**, chiffré : « 31 heures d'arrêts imprévus par mois » ;
2. **les objectifs** mesurables ;
3. **la solution** en une phrase, puis en un schéma ;
4. **l'architecture** et ses choix principaux ;
5. **l'exploitation et les risques** : ce qui peut mal tourner, et ce qui est prévu ;
6. **les coûts et les gains** ;
7. **la feuille de route** ;
8. **la décision demandée**.

Et le temps se répartit selon l'importance de chaque partie :

```python
plan = {"problème et objectifs": 2, "architecture": 4, "exploitation et risques": 3,
        "coûts et gains": 2, "feuille de route": 2, "décision demandée": 1}
total, duree = sum(plan.values()), 20
for partie, poids in plan.items():
    print(f"{partie:>26} : {round(duree * poids / total, 1)} min")
```

### Des schémas qui parlent

Un bon schéma vaut dix diapositives de texte. Quelques règles :

- **une idée par diapositive**, avec un titre qui dit le message : « Chaque étage peut fonctionner seul », plutôt que « Architecture » ;
- commencer **large** (le contexte : l'usine, ses équipes, ses systèmes) avant de zoomer, comme le modèle C4 ;
- montrer les **flux** (ce qui circule, dans quel sens), pas seulement les boîtes ;
- des textes **lisibles** du fond de la salle ; pas de schéma de quarante boîtes illisibles ;
- les **chiffres clés** à l'écran, et pas des paragraphes à lire : ton public lit plus vite que tu ne parles, et pendant qu'il lit, il ne t'écoute plus.

### Des chiffres honnêtes

Les chiffres convainquent... à condition d'être **honnêtes** :

- toujours la **situation de départ** à côté de la cible : « de 31 à 15 heures d'arrêts », pas seulement « 15 heures » ;
- des **fourchettes** quand l'incertitude est réelle : « une baisse de 40 à 60 % attendue, à confirmer pendant le pilote » ;
- la **source** de chaque chiffre : mesuré, estimé, tiré d'un prototype ;
- ne pas **survendre** l'IA. Un jury expérimenté se méfie des promesses trop belles, et il a raison. « Le pilote a détecté 96 % des défauts sur deux mois de production de la ligne 2 » est plus crédible que « l'IA détecte tous les défauts ».

### Répondre aux questions difficiles

Les questions sont le vrai moment de vérité. Quelques réflexes :

1. **écouter** la question jusqu'au bout, sans préparer sa réponse pendant ce temps ;
2. **reformuler** si elle est floue : « si je comprends bien, tu demandes ce qui se passe si le réseau tombe ? » ;
3. répondre **brièvement** et **directement**, puis s'arrêter ;
4. s'appuyer sur ton travail : « nous avons comparé trois options, c'est notre ADR-007 » ;
5. savoir dire **« je ne sais pas »** : « je n'ai pas ce chiffre, je le vérifie et je vous le transmets demain ». C'est infiniment plus crédible qu'une réponse inventée... ce que tu sais maintenant être une hallucination.

Le meilleur moyen de bien répondre est de **préparer** : liste les vingt questions les plus probables (le coût, la sécurité, les emplois, la panne, les données, les délais), et prépare une réponse courte pour chacune.

> **Le mot d'Archi**
>
> Un jour, un membre du jury m'a demandé le coût exact du stockage des images sur cinq ans. Je ne l'avais pas. J'ai répondu : « je ne l'ai pas en tête, je vous l'envoie ce soir ». Je l'ai envoyé le soir même. Le projet a été accepté, et ce juré est devenu mon meilleur allié. Les gens se souviennent qu'on a tenu parole.

### Assumer les limites

Présente toi-même les **risques** et les **limites** de ton projet, avant qu'on ne te les fasse remarquer : « le maillon faible est la caméra unique ; voici le mode dégradé prévu, et le coût du doublement si vous le jugez nécessaire ». Un architecte qui montre qu'il a vu les faiblesses de sa solution inspire confiance ; un architecte qui prétend n'en avoir aucune inquiète.

C'est aussi le moment de montrer les **compromis** : ce que tu as choisi de ne pas faire, et pourquoi (les « Won't » du cadrage, les options écartées dans les ADR).

### S'entraîner

Une bonne soutenance se prépare comme un match :

- **répète à voix haute**, en entier, plusieurs fois. Ce qui semble clair dans ta tête ne l'est pas forcément à l'oral ;
- **chronomètre** : on déborde toujours, alors prévois une marge, et sache quelles diapositives sauter si le temps manque ;
- fais une **répétition** devant un collègue qui joue le jury difficile ;
- prépare un **plan B** technique : présentation enregistrée sur ton ordinateur, démonstration en vidéo plutôt qu'en direct si le réseau est incertain. La démonstration en direct qui plante est un classique de toutes les soutenances.

### Dans l'usine Atlas : la soutenance du projet

La soutenance du projet d'usine autonome dure 20 minutes, suivies de 10 minutes de questions, devant la direction, un représentant du personnel, la responsable informatique et le responsable qualité.

L'architecte ouvre par la conclusion : « Nous proposons de lancer les fondations et deux pilotes, pour 180 k€, avec une décision de poursuivre dans sept mois sur des critères mesurés. » Puis le fil conducteur, schémas à l'appui. Quelques questions, préparées à l'avance :

- le représentant du personnel : « L'IA va-t-elle évaluer les salariés ? » — « Non, c'est exclu par le cadrage, et c'est écrit dans nos principes : aucune mesure de performance individuelle. »
- la responsable informatique : « Qui exploitera tout ça la nuit ? » — « Une astreinte formée, avec un guide d'exploitation, et chaque brique a un mode dégradé qui ne demande pas d'expert. »
- le directeur : « Et si les gains ne sont pas au rendez-vous ? » — « Chaque phase a un critère de passage ; si le pilote n'atteint pas ses objectifs, nous arrêtons avant d'avoir engagé le reste du budget. »

### En résumé

- Une soutenance fait comprendre, montre la maîtrise des choix, et obtient une **décision**.
- On adapte le discours à son **public** : direction, ingénieurs, utilisateurs, spécialistes ; on chasse le jargon.
- **La conclusion d'abord**, puis un fil conducteur : problème, objectifs, solution, architecture, risques, coûts, feuille de route, décision.
- Des **schémas** simples, une idée par diapositive, des titres qui disent le message.
- Des **chiffres honnêtes** : situation de départ, fourchettes, sources, sans survendre l'IA.
- Aux questions : écouter, reformuler, répondre court, s'appuyer sur ses ADR, savoir dire « je ne sais pas ».
- Présenter soi-même ses limites ; s'entraîner, chronométrer, prévoir un plan B.

Félicitations : tu as parcouru tout le chemin, de l'ordinateur au métier d'architecte IA. Il te reste le Boss final, et ta propre soutenance.

---
