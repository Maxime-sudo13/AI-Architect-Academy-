## Pourquoi taper au lieu de cliquer ? {#pourquoi}
Dans les films, le génie de l'informatique tape à toute vitesse dans une fenêtre noire pendant que la musique monte. Bonne nouvelle : à la fin de ce chapitre, tu sauras le faire aussi. Mauvaise nouvelle : la musique dramatique n'est pas fournie.

Cette fenêtre, c'est le **terminal** : au lieu de cliquer sur des icônes, tu écris des **commandes**, et l'ordinateur te répond par écrit. On parle aussi de **ligne de commande** (*command line*).

Pourquoi s'embêter à taper, alors que la souris existe ? Trois raisons, toutes vitales pour un ingénieur IA :

1. **Les serveurs n'ont pas d'écran.** Les machines qui entraînent les modèles sont dans des centres de données, parfois à l'autre bout du monde. On s'y connecte à distance et on les pilote uniquement par commandes.
2. **On automatise.** Une suite de commandes s'enregistre dans un fichier, un **script**, qui se rejoue à l'identique, chaque nuit si on veut. Essaie donc d'enregistrer cent clics de souris.
3. **C'est rapide et précis.** Créer dix dossiers, renommer cinq cents photos ou lancer un entraînement tient en une ligne.

## Le terminal et le shell {#shell}
Deux mots reviennent sans cesse :

- le **terminal** est la fenêtre dans laquelle tu tapes ;
- le **shell** (l'**interpréteur de commandes**) est le programme qui lit tes commandes, les exécute et affiche la réponse. Les plus courants : **bash** et **zsh** sous Linux et macOS, **PowerShell** sous Windows.

Quand le shell attend une commande, il affiche une **invite** (*prompt*), qui rappelle souvent où tu te trouves :

```text
max@atlas:~/projet$
```

Une commande a toujours la même forme : son **nom**, puis d'éventuelles **options** (qui commencent par un tiret) et des **arguments** (ce sur quoi elle agit).

```text
ls -l data
```

Ici, `ls` est la commande, `-l` une option (« affichage détaillé ») et `data` l'argument (le dossier à lister).

:::astuce
Sous Windows, ouvre **PowerShell** ou **Windows Terminal** (menu Démarrer, tape « terminal »). Les commandes de ce chapitre y fonctionnent presque toutes, car PowerShell connaît leurs noms Linux. Les différences sont signalées au fil du texte.
:::

## Où suis-je ? pwd et ls {#se-reperer}
Dans le terminal, tu te trouves toujours **quelque part** dans l'arborescence : c'est le **dossier courant** (*working directory*), celui du chapitre précédent. Deux commandes servent à se repérer.

`pwd` (*print working directory*) affiche le dossier dans lequel tu te trouves :

```text
$ pwd
/home/max/projet
```

`ls` (*list*) liste le contenu du dossier courant :

```text
$ ls
data  main.py  README.md
```

Quelques variantes utiles :

- `ls -l` affiche le détail : taille, date, droits ;
- `ls -a` montre aussi les fichiers cachés, dont le nom commence par un point ;
- `ls -R` liste aussi le contenu de tous les sous-dossiers (R pour récursif).

:::astuce
Dans l'ancienne invite de commandes de Windows (cmd), on tape `dir` au lieu de `ls`, et `cd` tout seul au lieu de `pwd`. PowerShell, lui, comprend `ls` et `pwd`.
:::

## Se déplacer : cd {#se-deplacer}
`cd` (*change directory*) change le dossier courant. Tu lui donnes un chemin, absolu ou relatif :

| Commande | Effet |
|---|---|
| `cd data` | entre dans le sous-dossier data |
| `cd ..` | remonte au dossier parent |
| `cd ~` | revient à ton dossier personnel |
| `cd /` | va à la racine (sous Linux et macOS) |

Deux réflexes changent la vie :

- la touche **Tab** complète automatiquement les noms. Tape `cd da` puis Tab : le shell écrit `data` pour toi. Moins de frappe, zéro faute ;
- la **flèche du haut** rappelle les commandes précédentes. Inutile de retaper.

:::archi
Le premier jour, tout le monde tape `cd..` sans espace, ou se perd au fond de huit sous-dossiers. Moi, je me suis perdu dans un dossier vide pendant trois jours. Retiens : `pwd` pour savoir où tu es, `ls` pour voir ce qu'il y a, `cd` pour bouger.
:::

## Créer, copier, déplacer {#creer}
Voici les commandes qui fabriquent et réorganisent les fichiers :

- `mkdir rapports` crée le dossier rapports (*make directory*). Avec plusieurs noms, `mkdir data src` crée plusieurs dossiers d'un coup ;
- `touch notes.txt` crée un fichier vide. Sous PowerShell, `touch` n'existe pas : on écrit `New-Item notes.txt` ;
- `cp rapport.txt sauvegarde.txt` copie un fichier (*copy*) ;
- `mv brouillon.txt final.txt` **renomme** un fichier ; `mv final.txt rapports/` le **déplace** dans un dossier (*move*) ;
- `cat notes.txt` affiche le contenu d'un fichier texte.

Note la logique : les commandes qui agissent sur deux choses prennent toujours **la source d'abord, la destination ensuite**.

## Supprimer : rm, sans filet {#supprimer}
`rm fichier.txt` (*remove*) supprime un fichier. Et pour un dossier entier, avec tout son contenu : `rm -r dossier`.

:::attention
`rm` ne passe **pas par la corbeille**. Le fichier est supprimé définitivement, sans demande de confirmation. Une faute de frappe dans un `rm -r`, et des semaines de travail disparaissent. Trois habitudes de survie : vérifie avec `pwd` et `ls` avant de supprimer, évite les commandes de suppression trop larges, et garde des sauvegardes.
:::

C'est la commande dont on raconte les histoires d'horreur à la machine à café. Ne deviens pas un personnage de ces histoires.

## Lancer un programme {#lancer}
Le terminal sert aussi à lancer des programmes. Pour exécuter un script Python, on tape `python` suivi du nom du fichier :

```text
$ python main.py
```

On peut aussi lui passer des arguments, par exemple le fichier à analyser : `python analyse.py data/mesures.csv`. Et si un programme tourne trop longtemps, ou en boucle, **Ctrl + C** l'interrompt.

Voici une petite séance complète : créer un dossier d'essai, y entrer, créer un script, puis le lancer.

```text
$ mkdir labo
$ cd labo
$ touch essai.py
$ python essai.py
```

L'ordre compte : on ne peut pas entrer dans un dossier qui n'existe pas encore, ni lancer un script qui n'a pas été créé. Ici, le script est vide, donc il ne fait rien... mais il le fait très bien.

## Dans l'usine Atlas {#usine}
Le serveur d'analyse de l'usine est rangé dans une armoire, sans écran ni clavier. Pour le piloter, l'ingénieur s'y connecte depuis son poste avec **SSH** (*Secure Shell*), une connexion chiffrée qui ouvre un terminal à distance :

```text
$ ssh max@192.168.1.10
```

Le nombre `192.168.1.10` est l'adresse du serveur sur le réseau de l'usine : tu verras les adresses dans le chapitre sur les réseaux. Une fois connecté, l'ingénieur fait exactement ce que tu viens d'apprendre : `cd` vers le dossier du projet, `ls` pour vérifier les images reçues, `python entrainer.py` pour lancer l'entraînement d'un modèle. Et pour ne pas tout retaper chaque semaine, il range ces commandes dans un script.

## En résumé {#resume}
- Le **terminal** permet de piloter l'ordinateur en tapant des commandes, interprétées par le **shell**.
- `pwd` affiche le dossier courant, `ls` liste son contenu, `cd` change de dossier (`cd ..` remonte d'un niveau).
- `mkdir` crée un dossier, `touch` un fichier vide, `cp` copie, `mv` déplace ou renomme.
- `rm` supprime **définitivement**, sans corbeille.
- `python script.py` lance un programme ; Ctrl + C l'arrête.
- Sur un serveur, on se connecte avec **SSH** et on travaille uniquement en ligne de commande.

Prochain chapitre : la logique booléenne, ou comment un programme prend des décisions.
