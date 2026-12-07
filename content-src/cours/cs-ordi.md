## Un ordinateur, trois métiers {#trois-metiers}
Bienvenue dans ton tout premier chapitre ! On va ouvrir le capot d'un ordinateur. Pas besoin de tournevis : juste des idées, et un peu de cuisine.

Un ordinateur, que ce soit ton téléphone, un PC portable ou un énorme serveur dans un centre de données, fait toujours trois choses :

1. il **calcule** : il exécute des instructions, une par une, très très vite ;
2. il **se souvient** de ce qu'il est en train de faire : le programme ouvert, le document en cours ;
3. il **range** ce qu'il faut garder pour plus tard : tes fichiers, tes photos, tes programmes.

Chacun de ces métiers a son composant : le **processeur** calcule, la **mémoire vive** se souvient du moment présent, le **stockage** range pour longtemps.

:::exemple
Imagine la cuisine d'un restaurant. Le **chef** cuisine : c'est le processeur. Le **plan de travail** accueille ce qu'il prépare en ce moment : c'est la mémoire vive. Le **garde-manger** contient toutes les réserves : c'est le stockage. Un chef génial avec un plan de travail minuscule passe son temps à courir au garde-manger... et le service prend du retard.
:::

Garde cette cuisine en tête : elle va nous servir pendant tout le chapitre.

## Le processeur, le chef cuisinier {#processeur}
Le **processeur**, ou CPU (*Central Processing Unit*), exécute les programmes. Vu par le processeur, un programme n'est qu'une longue liste d'**instructions** minuscules : « additionne ces deux nombres », « compare cette valeur à 80 », « va lire telle case de la mémoire ».

Chaque instruction est bête comme chou. Le secret, c'est la vitesse : un processeur moderne en exécute **plusieurs milliards par seconde**. Sa cadence se mesure en gigahertz (GHz) : 3 GHz, c'est trois milliards de « tops d'horloge » par seconde.

Un processeur contient aussi plusieurs **cœurs** (*cores*) : ce sont plusieurs chefs dans la même cuisine. Avec 8 cœurs, l'ordinateur fait avancer 8 tâches à la fois.

:::archi
Moi, Archi, je suis un robot, donc j'ai un processeur. Quand je réfléchis très fort, c'est lui qui chauffe. Quand le ventilateur de ton PC se met à souffler, c'est le chef qui transpire.
:::

:::retenir
Le processeur **exécute** les instructions des programmes, des milliards par seconde. Il ne garde presque rien : il travaille sur ce qu'on lui apporte.
:::

## La mémoire vive, le plan de travail {#memoire-vive}
La **mémoire vive**, ou RAM (*Random Access Memory*), contient ce qui sert **maintenant** : les programmes ouverts, la page web affichée, le fichier en cours de modification. Le processeur y va chercher ses instructions et ses données, et y range ses résultats.

Deux propriétés à retenir :

- elle est **très rapide** : le processeur y lit une donnée en une centaine de nanosecondes environ (une nanoseconde, c'est un milliardième de seconde) ;
- elle est **volatile** : quand le courant s'arrête, elle se vide complètement. C'est pour ça qu'un document non enregistré disparaît quand l'ordinateur s'éteint brutalement.

Sa taille se compte en gigaoctets (Go) : 8 Go, 16 Go, 32 Go. Plus il y en a, plus on peut garder de choses ouvertes en même temps sans ralentir.

:::attention
Quand la RAM est pleine, le système déplace une partie de son contenu vers le stockage : c'est le **swap** (on parle aussi de mémoire virtuelle). Comme le stockage est bien plus lent, tout se met à ramer. C'est exactement le chef qui court au garde-manger à chaque geste. La solution : fermer des programmes, ou ajouter de la RAM.
:::

## Le stockage, le garde-manger {#stockage}
Le **stockage** garde tes données **pour longtemps**, même éteint : c'est une mémoire **persistante** (on dit aussi non volatile). On y trouve le système d'exploitation, les programmes installés, tes photos, tes fichiers.

Il en existe deux grandes familles :

- le **disque dur** (HDD, *Hard Disk Drive*) : des plateaux magnétiques qui tournent et une tête de lecture qui se déplace. C'est mécanique, donc lent, mais pas cher ;
- le **SSD** (*Solid-State Drive*) : de la mémoire électronique, sans pièce mobile, beaucoup plus rapide. C'est la norme aujourd'hui.

Le stockage est bien plus grand que la RAM (souvent 500 Go à 2 To, soit 2 000 Go), mais aussi bien plus lent.

:::retenir
RAM : rapide, petite, elle s'efface à l'extinction. Stockage : plus lent, grand, il garde tout même éteint. On a besoin des deux : l'une pour travailler vite, l'autre pour ne rien perdre.
:::

## Qui est le plus rapide ? {#vitesses}
Pour sentir les écarts, ramenons les temps d'accès à l'échelle humaine. Si lire une donnée en RAM prenait **une seconde**, alors :

| Où est la donnée ? | Temps réel (environ) | À l'échelle humaine |
|---|---|---|
| Mémoire vive (RAM) | 100 nanosecondes | 1 seconde |
| SSD | 100 microsecondes | 17 minutes |
| Disque dur (HDD) | 10 millisecondes | plus d'une journée |

La RAM est donc environ **mille fois plus rapide** qu'un SSD, et cent mille fois plus qu'un disque dur. Voilà pourquoi l'ordinateur copie toujours un programme en mémoire vive avant de l'exécuter.

## Ce qui se passe quand tu ouvres un programme {#ouvrir-programme}
Tu double-cliques sur l'application de contrôle qualité de l'usine. Voici son voyage, dans l'ordre :

1. Le programme est **lu sur le stockage**, où il dormait depuis son installation.
2. Il est **copié en mémoire vive**, pour être accessible rapidement.
3. Le **processeur exécute** ses instructions, une par une, en lisant et en écrivant dans la RAM.
4. Le **résultat s'affiche** à l'écran (c'est la carte graphique qui dessine l'image).

Et quand tu enregistres ton travail, le chemin se fait dans l'autre sens : de la RAM vers le stockage, pour que rien ne se perde à l'extinction.

:::essaie
Sous Windows, ouvre le gestionnaire des tâches (Ctrl + Maj + Échap), onglet « Performances ». Tu y vois en direct l'activité du processeur, de la mémoire vive et du disque. Ouvre un gros programme et regarde la mémoire grimper.
:::

## La carte graphique, l'armée de petits cuisiniers {#gpu}
La **carte graphique**, ou GPU (*Graphics Processing Unit*), a été inventée pour dessiner des images : calculer la couleur de millions de points, soixante fois par seconde. Pour ça, elle n'a pas quelques gros cœurs comme le processeur, mais des **milliers de petits cœurs** qui font tous la même opération simple, **en parallèle**.

Et c'est là que l'intelligence artificielle entre en scène. Entraîner un réseau de neurones, c'est multiplier d'énormes tableaux de nombres (des matrices) : des millions d'opérations identiques et indépendantes. Exactement le travail rêvé pour un GPU. Voilà pourquoi l'IA moderne tourne sur des cartes graphiques.

:::exemple
Un CPU, c'est un chef étoilé capable de tout faire, mais seul. Un GPU, c'est une armée de mille commis qui épluchent chacun une pomme de terre en même temps. Pour éplucher dix mille pommes de terre, l'armée gagne à tous les coups.
:::

La carte graphique a sa propre mémoire, la **VRAM**. En IA, c'est souvent elle qui limite : un modèle doit tenir dans la mémoire du GPU pour tourner vite.

## Dans l'usine Atlas {#usine}
Un architecte IA choisit les machines. Prenons un exemple concret : un modèle de langage de 8 milliards de paramètres, chaque paramètre stocké sur 2 octets. Il occupe 8 × 2 = **16 Go** de mémoire GPU, rien que pour exister. Avec une carte de 12 Go, il ne rentre pas ; avec une carte de 24 Go, il passe.

Dans l'usine Atlas :

- l'ordinateur de contrôle qualité a besoin d'un bon GPU pour analyser les images des caméras ;
- le serveur de la base de données a surtout besoin de RAM et d'un SSD rapide ;
- les vieilles mesures des capteurs peuvent dormir sur des disques durs bon marché.

Choisir la bonne machine, c'est éviter de payer dix fois trop cher, ou de manquer de mémoire le jour de la mise en service.

:::essaie
Dans le labo de la salle des machines, la station « Le chemin d'un programme » te fait suivre ce voyage en 3D, puis dimensionner la RAM de l'usine.
:::

## En résumé {#resume}
- Le **processeur** (CPU) exécute les instructions, des milliards par seconde.
- La **mémoire vive** (RAM) garde ce qui sert maintenant : rapide mais volatile.
- Le **stockage** (SSD, disque dur) garde tout pour longtemps : persistant mais plus lent.
- Pour s'exécuter, un programme passe du stockage à la RAM, puis le processeur l'exécute.
- La **carte graphique** (GPU) fait des milliers de calculs simples en parallèle : c'est le moteur de l'IA.

Prochain chapitre : comment toutes ces données, des photos aux textes, tiennent dans des 0 et des 1.
