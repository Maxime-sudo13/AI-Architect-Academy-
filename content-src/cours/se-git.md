## rapport_final_v3_VRAIMENT_final.py {#pourquoi}
Bienvenue dans le monde du génie logiciel ! Jusqu'ici, tu écrivais des programmes seul, dans un seul fichier. Les vrais projets durent des mois, comptent des centaines de fichiers et réunissent plusieurs développeurs. Il faut de nouveaux outils, et le premier de tous s'appelle **Git**.

Tu as sûrement déjà vu un dossier comme celui-ci :

```text
rapport.py
rapport_v2.py
rapport_v2_corrige.py
rapport_final.py
rapport_final_v3_VRAIMENT_final.py
```

Qui contient la bonne version ? Qu'est-ce qui a changé entre la v2 et la v3 ? Et si la dernière modification a tout cassé, comment revenir en arrière ? Personne ne sait. C'est le chaos.

**Git** est un **logiciel de gestion de versions** (*version control system*). Il garde l'**historique complet** de ton projet : chaque version enregistrée, avec qui l'a faite, quand, et pourquoi. Tu peux revenir à n'importe quelle version, comparer deux versions, et travailler à plusieurs sans t'écraser mutuellement. Créé en 2005 par Linus Torvalds (le père de Linux), il est aujourd'hui utilisé par la quasi-totalité des développeurs du monde.

:::archi
Avant Git, j'avais un dossier « archi_cerveau_final_final_2 ». Un jour, j'ai écrasé la mauvaise version. J'ai oublié trois blagues. Elles n'étaient pas drôles, mais quand même.
:::

## Un dépôt et ses trois zones {#depot}
Un projet suivi par Git s'appelle un **dépôt** (*repository*, ou *repo*). On le crée une fois pour toutes, dans le dossier du projet, depuis le terminal :

```text
cd registre-production
git init
```

Git crée un dossier caché `.git`, où il rangera tout l'historique. Ensuite, chaque fichier du projet passe par **trois zones** :

1. le **répertoire de travail** (*working directory*) : tes fichiers, tels que tu les modifies dans ton éditeur ;
2. la **zone de préparation** (*staging area*, aussi appelée **index**) : les modifications que tu as choisies pour la prochaine version ;
3. le **dépôt** lui-même : les versions enregistrées pour toujours.

La commande `git status` te dit à tout moment où en sont tes fichiers : modifiés, préparés, ou nouveaux et pas encore suivis. C'est la commande que tu taperas le plus souvent. Quand tu es perdu, tape `git status`.

:::exemple
Pense à un photographe de mariage. Le répertoire de travail, c'est la salle où tout le monde bouge. La zone de préparation, c'est le groupe qu'il place devant l'objectif : « toi, toi et toi, sur la photo ». Le dépôt, c'est l'album, où les photos restent pour toujours.
:::

## Le commit : une photo du projet {#commit}
Enregistrer une version se fait en deux temps. D'abord, on **prépare** les modifications avec `git add`, puis on les **enregistre** avec `git commit` :

```text
git add registre.py
git commit -m "Ajoute le calcul de la cadence horaire"
```

Le résultat s'appelle un **commit** : une photo de l'état du projet à cet instant. Chaque commit contient :

- les modifications enregistrées ;
- l'auteur et la date ;
- un **message** qui explique le changement ;
- un **identifiant** unique, une longue suite de chiffres et de lettres comme `3f2a9c1...` (on l'appelle le *hash*).

Pourquoi deux étapes ? Pour choisir précisément ce qui entre dans chaque commit. Tu as corrigé un bug **et** commencé une nouvelle fonction ? Fais deux commits séparés : un par idée.

:::retenir
Un bon message de commit dit **ce que fait** le changement, à l'impératif, et si besoin **pourquoi** : « Corrige la division par zéro quand aucune pièce n'est produite ». Un mauvais message : « modifs », « truc », « ça marche enfin ». Ton toi du futur, qui fouillera l'historique un soir de panne, appréciera.
:::

## Remonter le temps : log, diff, restore, revert {#historique}
L'historique sert à comprendre et à réparer. Quatre commandes suffisent pour commencer :

| Commande | Effet |
|---|---|
| `git log --oneline` | affiche l'historique, un commit par ligne |
| `git diff` | montre les lignes modifiées depuis le dernier commit |
| `git restore fichier.py` | annule tes modifications non enregistrées de ce fichier |
| `git revert 3f2a9c1` | annule un commit en créant un **nouveau** commit qui fait l'inverse |

`git diff` affiche les lignes retirées précédées d'un `-` et les lignes ajoutées précédées d'un `+`. C'est le meilleur moyen de relire son travail avant de le commiter.

Remarque que `git revert` ne **supprime** pas le commit fautif : il ajoute un commit qui le compense. L'historique reste honnête et complet, ce qui est indispensable quand d'autres personnes ont déjà récupéré ce commit.

:::attention
`git restore` jette tes modifications non commitées **sans retour possible** : Git ne peut pas restaurer ce qu'il n'a jamais enregistré. Commite souvent : un commit, c'est un point de sauvegarde.
:::

## Les branches : travailler sans tout casser {#branches}
Imagine : le registre de production tourne à l'usine, et tu veux lui ajouter un export CSV. Pendant que tu codes, le programme est à moitié modifié, peut-être cassé. Hors de question de toucher la version qui tourne !

Les **branches** (*branches*) règlent le problème. Une branche est une ligne de développement indépendante. La branche principale s'appelle en général `main` : c'est la version stable. Pour chaque nouveau travail, on crée une branche à part :

```text
git switch -c export-csv     # crée la branche export-csv et s'y place
git add export.py
git commit -m "Ajoute l'export CSV du registre"
git switch main              # retour sur main : l'export n'y existe pas encore
```

Dans la branche `export-csv`, tu peux tout essayer, commiter, te tromper. `main` ne bouge pas. La commande `git branch` liste les branches existantes, et signale celle où tu te trouves.

:::exemple
Une branche, c'est un univers parallèle. Dans l'univers « export-csv », tu fais des expériences. L'univers « main » continue tranquillement sa vie. Quand l'expérience est réussie, on fusionne les deux univers. Les auteurs de science-fiction n'ont rien inventé.
:::

## Fusionner : merge et conflits {#fusion}
Quand le travail de la branche est terminé et testé, on le **fusionne** (*merge*) dans `main` :

```text
git switch main
git merge export-csv
```

Le plus souvent, Git fusionne tout seul. Mais si les deux branches ont modifié **les mêmes lignes** d'un même fichier, Git ne peut pas deviner quelle version garder : c'est un **conflit** (*merge conflict*). Il marque alors l'endroit dans le fichier :

```text
<<<<<<< HEAD
SEUIL_ALERTE = 80
=======
SEUIL_ALERTE = 85
>>>>>>> export-csv
```

Au-dessus de `=======`, la version de la branche où tu es (`main`) ; en dessous, celle de la branche fusionnée. Pour résoudre le conflit :

1. ouvre le fichier et choisis la bonne version (ou combine les deux) ;
2. supprime les trois lignes de marqueurs ;
3. enregistre, puis `git add` et `git commit` pour terminer la fusion.

Pas de panique : un conflit n'est pas une erreur, juste une question que Git te pose.

## Ce qui ne va pas dans Git : .gitignore {#gitignore}
Certains fichiers ne doivent **jamais** entrer dans le dépôt :

- l'environnement virtuel `.venv/` : il se recrée avec `requirements.txt` ;
- les fichiers générés automatiquement, comme `__pycache__/` ;
- les gros jeux de données et les modèles entraînés, trop lourds ;
- et surtout les **secrets** : mots de passe, clés d'API, fichier `.env`.

On les liste dans un fichier nommé `.gitignore`, à la racine du dépôt, et Git fait comme s'ils n'existaient pas :

```text
.venv/
__pycache__/
data/raw/
.env
```

:::attention
Un secret commité par erreur reste dans l'**historique**, même si tu supprimes le fichier au commit suivant : n'importe qui peut remonter le temps et le lire. Si ça arrive, il faut considérer le secret comme volé et le **changer** immédiatement. Mieux vaut un `.gitignore` bien écrit dès le premier jour.
:::

## Dans l'usine Atlas {#usine}
Le code du registre de production vit dans un dépôt Git. Chaque amélioration se fait dans sa branche, chaque commit raconte un petit pas, et `main` contient toujours une version qui fonctionne.

Le jour où une nouvelle version fait planter le poste de contrôle de la ligne 2, l'équipe ne cherche pas pendant des heures : `git log` montre ce qui a changé depuis la veille, `git diff` montre les lignes exactes, et `git revert` remet en service la version précédente en une minute. Ensuite seulement, on prend le temps de comprendre et de corriger. En production, revenir vite à une version saine vaut mieux que réparer dans l'urgence.

## En résumé {#resume}
- **Git** garde l'historique complet d'un projet : qui a changé quoi, quand et pourquoi.
- Trois zones : le répertoire de travail, la zone de préparation (`git add`) et le dépôt (`git commit`).
- Un **commit** est une photo du projet, avec un message clair à l'impératif.
- `git status` voir l'état des fichiers ; `git log` lister l'historique des commits ; `git diff` voir les lignes modifiées ; `git revert` annuler un commit proprement.
- `git switch -c nom` crée une branche et y va ; `git merge` fusionne ; un **conflit** se résout à la main, puis `git add` et `git commit`.
- `.gitignore` exclut `.venv`, les fichiers générés, les gros fichiers et les **secrets**.

Prochain chapitre : GitHub, pour partager ton dépôt et travailler en équipe.
