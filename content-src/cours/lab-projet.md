## Le cahier des charges {#brief}
Te voilà au dernier projet de ta formation : concevoir le système complet de l'**usine autonome** d'Atlas. Pas de code à écrire cette fois : un vrai dossier d'architecte, comme ceux que tu produiras dans ton métier. Tout ce que tu as appris y sert.

Le cadrage (le premier chapitre de ce monde) a fixé le cap :

- **objectifs mesurés** : diviser par deux les arrêts imprévus (31 heures par mois aujourd'hui), diviser par trois les défauts découverts par les clients, rendre un nouveau technicien autonome en trois mois au lieu de huit ;
- **contraintes** : budget de 400 k€ la première année ; manuels et données de production confidentiels ; continuité de la production pendant les travaux ; conformité à l'AI Act et au RGPD ;
- **principes fixés par la direction et les représentants du personnel** : aucune décision automatique sur les personnes ; un humain valide toute décision critique (arrêt de ligne, mise au rebut d'un lot) ; les sécurités des machines restent indépendantes de l'IA.

« Autonome » veut donc dire : une usine qui **anticipe** les pannes, **détecte** les défauts, **aide** ses équipes à décider et à apprendre, et **surveille** ses propres systèmes. Pas une usine sans humains.

## Une vue d'ensemble en trois étages {#vue}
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

## Les flux de données {#flux}
Trois sortes de flux traversent ces étages :

- des **événements** en continu, sur le bus : mesures des capteurs, pièces contrôlées, alertes, saisies du robot. Chaque service s'abonne à ce qui l'intéresse, avec des consommateurs idempotents ;
- des **appels synchrones** quand une réponse immédiate est attendue : une question d'un technicien à l'assistant, une demande de l'agent à un serveur MCP ;
- des **traitements par lots** : les prédictions de pannes chaque nuit, le réentraînement mensuel, la copie de l'historique vers le cloud.

Une règle s'applique à tout ce qui **sort** de l'usine : seulement ce qui est nécessaire, pseudonymisé quand des personnes sont concernées, chiffré, et journalisé. Les manuels confidentiels et les images brutes restent sur site.

## Les briques d'IA et leurs choix {#briques}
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

## Exploitation et fiabilité {#exploitation}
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

## Sécurité, conformité et humains {#risques}
Le dossier contient aussi :

- la **modélisation des menaces** : réseau de production séparé, droits minimaux pour l'agent, images signées, modèles en safetensors, documents traités comme des données ;
- la **classification AI Act** de chaque brique, avec les juristes : l'arrêt du robot sur détection de personne relève du haut risque et reste une sécurité certifiée indépendante ; l'assistant relève de la transparence ; le contrôle qualité du risque minimal ;
- le **RGPD** : aucune mesure de la performance individuelle des salariés, identités pseudonymisées dans les analyses ;
- et le volet **humain**, souvent oublié : formation des équipes (la maîtrise de l'IA exigée par l'AI Act), implication des contrôleurs et des techniciens dès le pilote, information des représentants du personnel. Un système que les équipes n'ont pas adopté n'a rien d'autonome : il est abandonné.

## La feuille de route {#feuille}
Rien ne se construit d'un coup. La feuille de route avance par phases, chacune avec ses **critères de passage** :

1. **Fondations** (3 mois) : bus d'événements, registre, tour de contrôle minimale, réseau séparé. Critère : les mesures de deux lignes arrivent et sont visibles en temps réel ;
2. **Premiers pilotes** (4 mois) : œil de l'usine sur la ligne 2, preuve de concept de l'assistant. Critère : défauts clients de la ligne 2 divisés par deux, 75 % de réponses utiles ;
3. **Extension** (6 mois) : vision sur toutes les lignes, prédicteur de pannes, assistant en pilote. Critère : arrêts imprévus en baisse de 30 % ;
4. **Supervision** (6 mois) : agent superviseur, robotisation du tri. Critère : objectifs du cadrage atteints ;
5. **Amélioration continue** : réentraînements, nouvelles questions des équipes, extension aux autres usines du groupe.

Chaque phase dépend des précédentes : on ne construit pas l'agent superviseur avant d'avoir des données propres et des outils fiables à lui donner.

## Les livrables attendus {#livrables}
Ton dossier final contient :

1. le **document de cadrage** (problème, parties prenantes, exigences MoSCoW, métriques avec leur situation de départ) ;
2. les **schémas d'architecture** à deux niveaux au moins (contexte, conteneurs), avec les flux de données ;
3. au moins **cinq ADR** sur les décisions les plus structurantes ;
4. le **registre des risques**, avec la classification AI Act de chaque brique ;
5. les **SLO**, modes dégradés et la stratégie de surveillance ;
6. une **estimation des coûts** (coût unitaire de chaque brique, budget annuel) face aux gains attendus ;
7. la **feuille de route** par phases, avec ses critères de passage ;
8. la **présentation** pour la soutenance, sujet du dernier chapitre.

## Comment ton projet sera évalué {#grille}
Un jury d'architectes regarderait six choses :

- **le besoin** : est-il compris, chiffré, avec une situation de départ et des cibles ?
- **la simplicité** : chaque brique utilise-t-elle l'approche la plus simple qui marche, justifiée face à une référence ?
- **la cohérence** : l'architecture répond-elle à chaque exigence, sans composant inutile ?
- **l'exploitation** : surveillance, réentraînement, modes dégradés et coûts sont-ils pensés dès la conception ?
- **les risques et les humains** : sécurité, conformité, adoption, rôle de chaque personne ?
- **la clarté** : un nouveau venu comprend-il le dossier sans aide ?

:::archi
Le meilleur projet que j'aie vu ne contenait pas le modèle le plus puissant. Il contenait une phrase que tout le monde avait comprise : « si l'IA tombe en panne, voici exactement ce que fait chaque personne de l'usine ». Le jury a applaudi. Moi aussi, avec mes six doigts.
:::

## En résumé {#resume}
- Le projet final est un **dossier d'architecte** pour l'usine autonome : anticiper, détecter, aider à décider, surveiller, sans retirer les humains des décisions critiques.
- Architecture en **trois étages** (périphérie, serveur d'usine, cloud européen), chacun capable de fonctionner seul un moment.
- Flux : événements en continu, appels synchrones, traitements par lots ; ce qui sort de l'usine est minimal, protégé et journalisé.
- Chaque brique d'IA : l'approche la plus simple, au bon étage, avec un rôle humain clair et un ADR.
- Exploitation : SLO, modes dégradés, surveillance, cycle de vie et coûts ; disponibilité calculée maillon par maillon.
- Sécurité, conformité et adoption humaine font partie de l'architecture.
- Une **feuille de route** par phases avec critères de passage, et huit livrables.

Prochain chapitre : la soutenance, pour présenter et défendre ce projet.
