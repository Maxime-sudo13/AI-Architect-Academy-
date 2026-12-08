## La boucle percevoir, décider, agir, vérifier {#boucle}
Depuis le tout premier monde, l'usine Atlas tourne autour d'une boucle : une IA **perçoit** (la caméra), **décide** (pièce conforme ou non), **agit** (le robot la range ou l'écarte), et **vérifie** (la pièce est-elle au bon endroit ?). C'est la boucle de tout système qui agit dans le monde physique, du robot de l'usine à la voiture autonome.

Avec un robot, l'IA quitte l'écran : une erreur ne produit plus une mauvaise réponse, mais un **geste**. Une pièce lâchée, une collision, et parfois un danger pour une personne. Ce chapitre montre comment l'architecte organise cette boucle pour qu'elle soit efficace, et surtout **sûre**.

## Percevoir : capteurs et vision {#percevoir}
Un robot perçoit son environnement grâce à plusieurs sortes de **capteurs** :

- des **caméras**, en deux ou trois dimensions (une caméra 3D donne aussi la distance de chaque point) ;
- des capteurs de **position** dans chaque articulation du robot ;
- des capteurs d'**effort** dans le poignet, qui sentent si la pince serre trop, ou si le bras touche quelque chose ;
- des **scanners de sécurité** et des barrières lumineuses qui surveillent la zone autour du robot.

Pour saisir une pièce, le système de vision doit donner sa **position** et son **orientation**, sa **pose**, dans le **repère** du robot, et non dans celui de la caméra. Il faut donc **calibrer** : mesurer précisément où se trouve la caméra par rapport au robot. Une erreur de calibration de quelques millimètres, et la pince arrive à côté de la pièce, à chaque fois, avec une régularité parfaite.

## Décider : du modèle à la commande {#decider}
Une fois la pièce repérée, il faut décider quoi faire et comment. Un principe d'architecture domine la robotique industrielle : **l'IA propose, un contrôleur déterministe exécute**.

- le modèle d'IA (vision, classification) dit **quelle** pièce, **où**, et **quoi** en faire : « pièce conforme en (412 ; 87), rotation de 30° : à ranger dans le bac A » ;
- un **planificateur de trajectoires**, classique et prévisible, calcule le chemin du bras : sans collision, dans les limites de vitesse et d'articulation ;
- le **contrôleur** du robot exécute ce chemin, avec des centaines de corrections par seconde.

Pourquoi ce partage ? Parce qu'un modèle d'IA peut se tromper de façon imprévisible, alors que le planificateur et le contrôleur sont vérifiés, testés et certifiés. L'IA apporte la souplesse (reconnaître des pièces variées, posées n'importe comment) ; le reste apporte la garantie.

## Agir : commander le robot {#agir}
Dans une usine, les machines sont pilotées par des **automates programmables** (en anglais, *PLC*, *Programmable Logic Controller*) : des ordinateurs industriels robustes, qui exécutent un programme en boucle, des dizaines ou des centaines de fois par seconde, avec un temps de réponse **garanti**. C'est ce qu'on appelle le **temps réel** strict.

L'IA, elle, ne garantit pas son temps de réponse au millième de seconde près. Elle se place donc **à côté** de cette boucle temps réel, jamais dedans : elle envoie des consignes de haut niveau (« prends la pièce en (412 ; 87) »), et l'automate ou le contrôleur du robot les exécute à son rythme garanti. Dans les laboratoires et de plus en plus en industrie, le logiciel libre **ROS** (*Robot Operating System*) sert de colonne vertébrale pour faire communiquer capteurs, IA et commandes, avec des messages publiés et reçus, comme le bus d'événements du monde 8.

## Vérifier : boucler la boucle {#verifier}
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

## La sécurité des personnes d'abord {#securite}
La règle la plus importante de ce chapitre : **la sécurité des personnes ne repose jamais sur l'IA seule**.

- les fonctions de **sécurité** (arrêt d'urgence, surveillance de la zone, limitation de vitesse quand quelqu'un approche) sont assurées par des composants **certifiés** et **indépendants** : automate de sécurité, scanners, barrières, boutons d'arrêt d'urgence câblés ;
- l'IA peut **ajouter** de la prudence (ralentir si la caméra voit une personne), jamais **retirer** une protection ;
- les **robots collaboratifs** (*cobots*), conçus pour travailler à côté des humains, limitent leur force et leur vitesse, et surveillent la distance aux personnes, selon des normes précises (comme l'ISO 10218 pour les robots industriels et l'ISO/TS 15066 pour la collaboration homme-robot) ;
- au niveau réglementaire, une IA qui joue le rôle de **composant de sécurité** d'une machine relève du **haut risque** de l'AI Act, en plus du règlement européen sur les machines.

C'est exactement le choix fait à l'usine Atlas depuis le premier monde : la règle « arrêt si une personne est détectée » est un `if`, câblé dans une fonction de sécurité, pas une prédiction.

:::attention
Un modèle de vision qui « voit » une personne avec 99,9 % de fiabilité se trompe encore une fois sur mille. Pour la sécurité des personnes, ce n'est pas acceptable : c'est pourquoi la vision peut compléter les protections certifiées, mais jamais les remplacer.
:::

## Simuler avant de risquer {#simulation}
Tester un nouveau programme sur un vrai robot, c'est risquer la casse. On commence donc en **simulation** : un **jumeau numérique** (*digital twin*) reproduit la cellule, le robot, les pièces et leur physique. On y teste des milliers de cas, y compris les situations dangereuses ou rares, sans rien abîmer.

Attention à l'**écart entre simulation et réalité** (*sim-to-real gap*) : la lumière, les frottements et les imperfections réelles ne sont jamais parfaitement simulés. Ce qui marche en simulation se valide ensuite sur le vrai robot, à vitesse réduite, puis en conditions réelles, par étapes, comme tout déploiement.

## Des robots qui apprennent {#apprentissage}
La robotique vit une petite révolution. Au lieu de programmer chaque geste point par point, on peut désormais :

- **montrer** le geste au robot, en le guidant à la main ou par télécommande : c'est l'apprentissage par **démonstration** ;
- l'entraîner par **renforcement** (le monde 5) en simulation : il essaie des millions de fois et apprend ce qui fonctionne ;
- utiliser des modèles qui relient **vision, langage et action** : on décrit la tâche en mots (« range les pièces rayées dans le bac rouge »), et le modèle propose les gestes.

Ces avancées rendent les robots plus souples, capables de s'adapter à des pièces nouvelles sans reprogrammation. Mais les principes de ce chapitre restent entiers : l'IA propose, des contrôleurs vérifiés exécutent, chaque geste est vérifié, et la sécurité des personnes reste assurée par des protections indépendantes.

## Dans l'usine Atlas {#usine}
Au bout de la ligne 2, un robot trie les pièces selon la décision de l'œil de l'usine :

- **percevoir** : une caméra 3D calibrée donne la pose de chaque pièce sur le tapis ;
- **décider** : la décision qualité (accepter, rejeter, revue) et la pose sont envoyées au planificateur ;
- **agir** : le contrôleur du robot exécute la trajectoire ; l'automate de la ligne garde la main sur le tapis et les sécurités ;
- **vérifier** : un capteur dans la pince confirme la saisie, une photo confirme la dépose ; deux échecs consécutifs déclenchent une alerte ;
- **sécurité** : la cellule est entourée d'un scanner certifié qui ralentit puis arrête le robot quand quelqu'un approche, indépendamment de toute IA.

Chaque nouvelle version du programme est testée dans le jumeau numérique, puis une nuit à vitesse réduite, avant d'être mise en production.

## En résumé {#resume}
- Un système physique suit la boucle **percevoir, décider, agir, vérifier** ; ses erreurs sont des gestes.
- Percevoir : caméras, positions, efforts, scanners ; la **calibration** relie la vision au repère du robot.
- **L'IA propose, un contrôleur déterministe exécute** : planificateur et contrôleur vérifiés garantissent le geste.
- Les **automates programmables** tiennent le temps réel strict ; l'IA se place à côté, jamais dedans.
- Chaque geste est **vérifié** par un capteur, avec un nombre limité de réessais puis une alerte.
- La **sécurité des personnes** repose sur des protections certifiées et indépendantes ; l'IA peut ajouter de la prudence, jamais en retirer.
- On **simule** dans un jumeau numérique avant de risquer le vrai robot ; démonstration, renforcement et modèles vision-langage-action rendent les robots plus souples.

Prochain chapitre : le projet final, l'usine autonome.
