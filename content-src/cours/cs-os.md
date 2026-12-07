## Le chef d'orchestre {#chef-orchestre}
Sur ton ordinateur, en ce moment, des dizaines de programmes tournent en même temps : le navigateur, la musique, l'antivirus, les mises à jour... Tous veulent le processeur, de la mémoire, l'écran, le disque. Qui décide qui passe en premier ?

C'est le rôle du **système d'exploitation** (*operating system*, ou OS). C'est le tout premier programme qui démarre quand tu allumes la machine, et le dernier à s'éteindre. Les plus connus : **Windows**, **macOS** et **Linux** sur les ordinateurs, **Android** et **iOS** sur les téléphones.

Son travail tient en quatre missions :

1. **partager le processeur** entre les programmes ;
2. **attribuer la mémoire** vive à chacun, sans qu'ils se marchent dessus ;
3. **piloter les périphériques** : clavier, écran, imprimante, carte réseau, grâce à de petits programmes appelés **pilotes** (*drivers*) ;
4. **ranger les fichiers** sur le stockage, dans des dossiers.

:::exemple
Imagine un grand immeuble de bureaux. Le système d'exploitation, c'est le gardien. Il attribue les salles (la mémoire), tient le planning des réunions (le processeur), gère les clés des placards (les périphériques) et garde le plan des étages (les dossiers). Sans lui, chaque employé devrait se battre pour une salle. Ambiance garantie.
:::

Sans système d'exploitation, chaque programme devrait savoir lui-même parler au disque, à l'écran et au clavier. Ce serait des années de travail en plus pour chaque logiciel, et le premier bug ferait tout planter.

## Les processus {#processus}
Un programme qui dort sur le disque n'est qu'un fichier. Quand tu le lances, le système le charge en mémoire et il devient un **processus** (*process*) : un programme **en cours d'exécution**. Un même programme peut d'ailleurs lancer plusieurs processus : chaque onglet de ton navigateur en est souvent un.

Le processeur ne fait qu'un petit nombre de choses à la fois (une par cœur). Alors le système fait tourner les processus à toute vitesse : quelques millisecondes pour l'un, puis pour l'autre, puis pour le suivant. C'est si rapide que tout semble se passer en même temps.

Le système **isole** aussi les processus : chacun a sa propre zone de mémoire. Si un programme plante, les autres continuent de tourner. C'est pour ça que tu peux fermer une application bloquée sans redémarrer tout l'ordinateur.

:::essaie
Ouvre le gestionnaire des tâches (Ctrl + Maj + Échap), onglet « Processus ». Chaque ligne est un processus, avec le processeur et la mémoire qu'il consomme. Un programme figé ? Clic droit, « Fin de tâche » : c'est le système qui l'arrête.
:::

## Fichiers et dossiers : l'arborescence {#arborescence}
Sur le stockage, les données sont rangées dans des **fichiers** : un fichier, c'est une suite d'octets avec un nom. Les fichiers sont classés dans des **dossiers**, qu'on appelle aussi **répertoires** (*directories*). Un dossier peut contenir des fichiers et d'autres dossiers, qui en contiennent d'autres...

Le tout forme un arbre renversé : l'**arborescence**. En haut se trouve le point de départ, la **racine** (*root*) :

- sous Linux et macOS, la racine s'écrit simplement `/` ;
- sous Windows, chaque disque a sa racine : `C:\` pour le disque principal.

```text
/
├── home/
│   └── max/
│       ├── photos/
│       └── projet/
│           ├── main.py
│           └── data/
│               └── mesures.csv
└── etc/
```

Ici, le fichier `mesures.csv` est dans le dossier `data`, lui-même dans `projet`, dans `max`, dans `home`, sous la racine.

## Les chemins : l'adresse d'un fichier {#chemins}
Pour désigner un fichier, on donne son **chemin** (*path*) : la liste des dossiers à traverser pour l'atteindre, séparés par des barres obliques.

Un chemin **absolu** part de la racine. Il désigne toujours le même fichier, d'où que tu sois :

- `/home/max/projet/data/mesures.csv` sous Linux ;
- `C:\Users\max\projet\data\mesures.csv` sous Windows.

Un chemin **relatif** part du dossier où tu te trouves, le **dossier courant**. Si tu es dans `/home/max/projet`, alors `data/mesures.csv` suffit pour atteindre le même fichier.

Deux raccourcis servent dans les chemins relatifs :

- `.` désigne le dossier courant ;
- `..` désigne le dossier parent, celui du dessus. Depuis `projet/data`, le chemin `../main.py` remonte d'un cran pour trouver `main.py`.

:::retenir
Absolu : part de la racine (`/` ou `C:\`), toujours valable. Relatif : part du dossier courant, plus court mais dépendant de l'endroit où tu te trouves.
:::

:::astuce
Windows sépare les dossiers par `\`, Linux et macOS par `/`. Bonne nouvelle : Python accepte `/` partout, même sous Windows.
:::

## Le dossier courant, champion des bugs {#dossier-courant}
Voici le bug que tout développeur a rencontré au moins une fois. Ton programme `main.py` ouvre le fichier `data/mesures.csv`. Tout marche. Le lendemain, il plante avec « fichier introuvable » (*FileNotFoundError*). Pourtant, le fichier n'a pas bougé !

L'explication : un chemin relatif est résolu depuis le **dossier courant**, c'est-à-dire le dossier **depuis lequel tu as lancé le programme**, et non le dossier où se trouve le script.

- Lancé depuis `projet`, le programme cherche `projet/data/mesures.csv` : il le trouve.
- Lancé depuis `max`, il cherche `max/data/mesures.csv` : ce fichier n'existe pas.

:::exemple
C'est comme donner l'itinéraire « deuxième rue à gauche ». Il est juste depuis la gare, mais faux depuis la mairie. Un chemin absolu, lui, ressemble à une adresse postale complète : il marche depuis partout.
:::

Le remède : lancer le programme depuis le bon dossier, ou construire les chemins à partir de l'emplacement du script. On verra comment faire en Python.

## Les extensions : une étiquette, pas un tour de magie {#extensions}
La fin du nom d'un fichier, après le point, s'appelle l'**extension** : `.py` pour du Python, `.csv` pour un tableau, `.jpg` pour une photo, `.txt` pour du texte. Elle indique au système quel programme utiliser pour ouvrir le fichier.

Mais l'extension n'est qu'une **étiquette**. Renommer `photo.jpg` en `photo.txt` ne transforme pas l'image en texte : les octets à l'intérieur sont exactement les mêmes. Le bloc-notes essaiera seulement de lire une image comme du texte, et t'affichera une bouillie de symboles.

:::astuce
Par défaut, Windows cache les extensions. Affiche-les (Explorateur, menu « Afficher », « Extensions de noms de fichiers ») : tu éviteras les fichiers `rapport.pdf.exe` qui ne sont pas du tout des PDF.
:::

## Linux, le système des serveurs {#linux}
Ton ordinateur tourne peut-être sous Windows, mais presque tous les **serveurs** du monde, et la quasi-totalité des machines qui entraînent des IA, tournent sous **Linux**. Il est gratuit, stable, et se pilote très bien à distance, en tapant des commandes (c'est le chapitre suivant).

Deux différences avec Windows piègent souvent les débutants :

- Linux est **sensible à la casse** (*case sensitive*) : `Data.csv` et `data.csv` sont deux fichiers différents. Sous Windows, c'est le même. Un code qui marche sur ton PC peut donc échouer sur le serveur ;
- les espaces et les accents dans les noms compliquent les commandes et les scripts. Préfère `releves-mars.csv` à `Relevés de Mars.csv`.

## Ranger un projet proprement {#ranger}
Un projet bien rangé se comprend en un coup d'œil, par toi dans six mois et par tes collègues dès demain. Quelques principes valent pour tous les projets :

1. **un dossier par type de contenu** : le code d'un côté, les données de l'autre, les documents ailleurs ;
2. **ne jamais modifier les données brutes** : on les garde intactes dans leur propre dossier, et on écrit les données transformées ailleurs. Ainsi, on peut toujours tout recalculer depuis le début ;
3. **des noms courts, en minuscules, sans espaces ni accents** ;
4. **un fichier README** à la racine, qui explique ce qu'est le projet et comment s'en servir.

Exemple pour un rapport qualité mensuel :

```text
rapport-qualite/
├── README.md
├── scripts/
├── donnees/
│   ├── brutes/
│   └── propres/
└── rapports/
```

## Dans l'usine Atlas {#usine}
Dans l'usine, le serveur d'analyse tourne sous Linux. Le programme de détection y lit les images des caméras dans un dossier, écrit ses résultats dans un autre, et garde un journal de tout ce qu'il fait.

C'est là que tout ce chapitre devient concret : un chemin relatif mal pensé, et le programme qui marchait sur le portable du développeur ne trouve plus ses images une fois sur le serveur. Une majuscule de trop dans un nom de fichier, et Linux ne le reconnaît pas. Un architecte qui connaît ces pièges les évite dès la conception.

## En résumé {#resume}
- Le **système d'exploitation** partage le processeur et la mémoire entre les programmes, pilote les périphériques et range les fichiers.
- Un **processus** est un programme en cours d'exécution.
- Les fichiers sont rangés dans une **arborescence** de dossiers qui part de la **racine**.
- Un **chemin absolu** part de la racine ; un **chemin relatif** part du dossier courant, celui depuis lequel on lance le programme.
- L'**extension** indique le format attendu, mais ne change pas le contenu du fichier.
- Les serveurs tournent sous **Linux**, sensible à la casse.

Prochain chapitre : le terminal, pour parler à ce système d'exploitation en tapant des commandes.
