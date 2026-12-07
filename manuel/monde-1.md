# Monde 1 · Computer Science

*Étape 1*

1. [Comment fonctionne un ordinateur](#cs-ordi)
2. [Binaire et encodage](#cs-binaire)
3. [Système d’exploitation et fichiers](#cs-os)
4. [Le terminal](#cs-terminal)
5. [Logique booléenne](#cs-logique)
6. [Penser en algorithmes](#cs-algo)
7. [Réseaux et Internet](#cs-reseau)
8. [Le web et HTTP](#cs-web)

<a id="cs-ordi"></a>

## Chapitre 1 · Comment fonctionne un ordinateur

*Processeur, mémoire vive et stockage : qui fait quoi.* Environ 11 min de lecture.

### Un ordinateur, trois métiers

Bienvenue dans ton tout premier chapitre ! On va ouvrir le capot d'un ordinateur. Pas besoin de tournevis : juste des idées, et un peu de cuisine.

Un ordinateur, que ce soit ton téléphone, un PC portable ou un énorme serveur dans un centre de données, fait toujours trois choses :

1. il **calcule** : il exécute des instructions, une par une, très très vite ;
2. il **se souvient** de ce qu'il est en train de faire : le programme ouvert, le document en cours ;
3. il **range** ce qu'il faut garder pour plus tard : tes fichiers, tes photos, tes programmes.

Chacun de ces métiers a son composant : le **processeur** calcule, la **mémoire vive** se souvient du moment présent, le **stockage** range pour longtemps.

> **Exemple**
>
> Imagine la cuisine d'un restaurant. Le **chef** cuisine : c'est le processeur. Le **plan de travail** accueille ce qu'il prépare en ce moment : c'est la mémoire vive. Le **garde-manger** contient toutes les réserves : c'est le stockage. Un chef génial avec un plan de travail minuscule passe son temps à courir au garde-manger... et le service prend du retard.

Garde cette cuisine en tête : elle va nous servir pendant tout le chapitre.

### Le processeur, le chef cuisinier

Le **processeur**, ou CPU (*Central Processing Unit*), exécute les programmes. Vu par le processeur, un programme n'est qu'une longue liste d'**instructions** minuscules : « additionne ces deux nombres », « compare cette valeur à 80 », « va lire telle case de la mémoire ».

Chaque instruction est bête comme chou. Le secret, c'est la vitesse : un processeur moderne en exécute **plusieurs milliards par seconde**. Sa cadence se mesure en gigahertz (GHz) : 3 GHz, c'est trois milliards de « tops d'horloge » par seconde.

Un processeur contient aussi plusieurs **cœurs** (*cores*) : ce sont plusieurs chefs dans la même cuisine. Avec 8 cœurs, l'ordinateur fait avancer 8 tâches à la fois.

> **Le mot d'Archi**
>
> Moi, Archi, je suis un robot, donc j'ai un processeur. Quand je réfléchis très fort, c'est lui qui chauffe. Quand le ventilateur de ton PC se met à souffler, c'est le chef qui transpire.

> **À retenir**
>
> Le processeur **exécute** les instructions des programmes, des milliards par seconde. Il ne garde presque rien : il travaille sur ce qu'on lui apporte.

### La mémoire vive, le plan de travail

La **mémoire vive**, ou RAM (*Random Access Memory*), contient ce qui sert **maintenant** : les programmes ouverts, la page web affichée, le fichier en cours de modification. Le processeur y va chercher ses instructions et ses données, et y range ses résultats.

Deux propriétés à retenir :

- elle est **très rapide** : le processeur y lit une donnée en une centaine de nanosecondes environ (une nanoseconde, c'est un milliardième de seconde) ;
- elle est **volatile** : quand le courant s'arrête, elle se vide complètement. C'est pour ça qu'un document non enregistré disparaît quand l'ordinateur s'éteint brutalement.

Sa taille se compte en gigaoctets (Go) : 8 Go, 16 Go, 32 Go. Plus il y en a, plus on peut garder de choses ouvertes en même temps sans ralentir.

> **Attention**
>
> Quand la RAM est pleine, le système déplace une partie de son contenu vers le stockage : c'est le **swap** (on parle aussi de mémoire virtuelle). Comme le stockage est bien plus lent, tout se met à ramer. C'est exactement le chef qui court au garde-manger à chaque geste. La solution : fermer des programmes, ou ajouter de la RAM.

### Le stockage, le garde-manger

Le **stockage** garde tes données **pour longtemps**, même éteint : c'est une mémoire **persistante** (on dit aussi non volatile). On y trouve le système d'exploitation, les programmes installés, tes photos, tes fichiers.

Il en existe deux grandes familles :

- le **disque dur** (HDD, *Hard Disk Drive*) : des plateaux magnétiques qui tournent et une tête de lecture qui se déplace. C'est mécanique, donc lent, mais pas cher ;
- le **SSD** (*Solid-State Drive*) : de la mémoire électronique, sans pièce mobile, beaucoup plus rapide. C'est la norme aujourd'hui.

Le stockage est bien plus grand que la RAM (souvent 500 Go à 2 To, soit 2 000 Go), mais aussi bien plus lent.

> **À retenir**
>
> RAM : rapide, petite, elle s'efface à l'extinction. Stockage : plus lent, grand, il garde tout même éteint. On a besoin des deux : l'une pour travailler vite, l'autre pour ne rien perdre.

### Qui est le plus rapide ?

Pour sentir les écarts, ramenons les temps d'accès à l'échelle humaine. Si lire une donnée en RAM prenait **une seconde**, alors :

| Où est la donnée ? | Temps réel (environ) | À l'échelle humaine |
|---|---|---|
| Mémoire vive (RAM) | 100 nanosecondes | 1 seconde |
| SSD | 100 microsecondes | 17 minutes |
| Disque dur (HDD) | 10 millisecondes | plus d'une journée |

La RAM est donc environ **mille fois plus rapide** qu'un SSD, et cent mille fois plus qu'un disque dur. Voilà pourquoi l'ordinateur copie toujours un programme en mémoire vive avant de l'exécuter.

### Ce qui se passe quand tu ouvres un programme

Tu double-cliques sur l'application de contrôle qualité de l'usine. Voici son voyage, dans l'ordre :

1. Le programme est **lu sur le stockage**, où il dormait depuis son installation.
2. Il est **copié en mémoire vive**, pour être accessible rapidement.
3. Le **processeur exécute** ses instructions, une par une, en lisant et en écrivant dans la RAM.
4. Le **résultat s'affiche** à l'écran (c'est la carte graphique qui dessine l'image).

Et quand tu enregistres ton travail, le chemin se fait dans l'autre sens : de la RAM vers le stockage, pour que rien ne se perde à l'extinction.

> **À toi de jouer**
>
> Sous Windows, ouvre le gestionnaire des tâches (Ctrl + Maj + Échap), onglet « Performances ». Tu y vois en direct l'activité du processeur, de la mémoire vive et du disque. Ouvre un gros programme et regarde la mémoire grimper.

### La carte graphique, l'armée de petits cuisiniers

La **carte graphique**, ou GPU (*Graphics Processing Unit*), a été inventée pour dessiner des images : calculer la couleur de millions de points, soixante fois par seconde. Pour ça, elle n'a pas quelques gros cœurs comme le processeur, mais des **milliers de petits cœurs** qui font tous la même opération simple, **en parallèle**.

Et c'est là que l'intelligence artificielle entre en scène. Entraîner un réseau de neurones, c'est multiplier d'énormes tableaux de nombres (des matrices) : des millions d'opérations identiques et indépendantes. Exactement le travail rêvé pour un GPU. Voilà pourquoi l'IA moderne tourne sur des cartes graphiques.

> **Exemple**
>
> Un CPU, c'est un chef étoilé capable de tout faire, mais seul. Un GPU, c'est une armée de mille commis qui épluchent chacun une pomme de terre en même temps. Pour éplucher dix mille pommes de terre, l'armée gagne à tous les coups.

La carte graphique a sa propre mémoire, la **VRAM**. En IA, c'est souvent elle qui limite : un modèle doit tenir dans la mémoire du GPU pour tourner vite.

### Dans l'usine Atlas

Un architecte IA choisit les machines. Prenons un exemple concret : un modèle de langage de 8 milliards de paramètres, chaque paramètre stocké sur 2 octets. Il occupe 8 × 2 = **16 Go** de mémoire GPU, rien que pour exister. Avec une carte de 12 Go, il ne rentre pas ; avec une carte de 24 Go, il passe.

Dans l'usine Atlas :

- l'ordinateur de contrôle qualité a besoin d'un bon GPU pour analyser les images des caméras ;
- le serveur de la base de données a surtout besoin de RAM et d'un SSD rapide ;
- les vieilles mesures des capteurs peuvent dormir sur des disques durs bon marché.

Choisir la bonne machine, c'est éviter de payer dix fois trop cher, ou de manquer de mémoire le jour de la mise en service.

> **À toi de jouer**
>
> Dans le labo de la salle des machines, la station « Le chemin d'un programme » te fait suivre ce voyage en 3D, puis dimensionner la RAM de l'usine.

### En résumé

- Le **processeur** (CPU) exécute les instructions, des milliards par seconde.
- La **mémoire vive** (RAM) garde ce qui sert maintenant : rapide mais volatile.
- Le **stockage** (SSD, disque dur) garde tout pour longtemps : persistant mais plus lent.
- Pour s'exécuter, un programme passe du stockage à la RAM, puis le processeur l'exécute.
- La **carte graphique** (GPU) fait des milliers de calculs simples en parallèle : c'est le moteur de l'IA.

Prochain chapitre : comment toutes ces données, des photos aux textes, tiennent dans des 0 et des 1.

---

<a id="cs-binaire"></a>

## Chapitre 2 · Binaire et encodage

*Comment des 0 et des 1 représentent nombres, textes et images.* Environ 12 min de lecture.

### Tout est 0 ou 1

Au chapitre précédent, tu as vu le processeur calculer et la mémoire se souvenir. Mais se souvenir **de quoi**, exactement ? Ouvre une mémoire au microscope et tu ne trouveras ni lettres, ni photos, ni musique. Seulement des milliards de minuscules interrupteurs électroniques, les **transistors**.

Un interrupteur n'a que deux positions : le courant passe, ou il ne passe pas. On note ces deux états **1** et **0**. Un chiffre qui ne peut valoir que 0 ou 1 s'appelle un **bit** (de l'anglais *binary digit*, chiffre binaire).

Pourquoi seulement deux états ? Parce que c'est fiable. Distinguer « courant » de « pas de courant », même avec des parasites, l'électronique sait le faire des milliards de fois par seconde sans se tromper. Distinguer dix niveaux de tension différents serait bien plus fragile.

> **Le mot d'Archi**
>
> On me dit souvent que je suis un peu binaire : oui ou non, jamais « bof ». J'assume. C'est grâce à ça que je ne me trompe jamais dans mes calculs. Dans mes blagues, en revanche...

Toute la suite du chapitre répond à une seule question : comment, avec seulement des 0 et des 1, représenter des nombres, du texte et des images ?

### Compter avec deux chiffres

Commençons par la façon dont **toi**, tu comptes. Dans le nombre 352, chaque chiffre a un poids qui dépend de sa place :

- le 2 compte pour des unités : 2 × 1 ;
- le 5 compte pour des dizaines : 5 × 10 ;
- le 3 compte pour des centaines : 3 × 100.

Chaque position vaut **dix fois** celle de droite. C'est le système **décimal** (base 10), avec dix chiffres, de 0 à 9. Sans doute parce que nous avons dix doigts.

Le **binaire** (base 2) fonctionne exactement pareil, mais avec deux chiffres seulement, 0 et 1, et chaque position vaut **deux fois** celle de droite :

| Position | 8e | 7e | 6e | 5e | 4e | 3e | 2e | 1re |
|---|---|---|---|---|---|---|---|---|
| Poids | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Pour lire un nombre binaire, on additionne les poids des positions qui contiennent un 1 :

- **101** = 4 + 0 + 1 = **5** ;
- **1011** = 8 + 0 + 2 + 1 = **11** ;
- **1111** = 8 + 4 + 2 + 1 = **15**.

> **Astuce**
>
> Lis toujours le nombre binaire en partant de la droite : la position la plus à droite vaut 1, puis 2, puis 4, puis 8... Chaque poids est le double du précédent.

> **À toi de jouer**
>
> Que vaut **1001** ? Et **10000** ? (Réponses : 8 + 1 = 9, puis 16.)

### Écrire un nombre en binaire

Dans l'autre sens, comment écrire un nombre décimal en binaire ? La méthode la plus simple ressemble au rendu de monnaie : on utilise d'abord la plus grosse pièce possible.

Prenons **13** :

1. Le plus grand poids qui tient dans 13 est 8. On met un 1 en position 8. Il reste 13 − 8 = 5.
2. Le poids 4 tient dans 5 : un 1 en position 4. Il reste 1.
3. Le poids 2 ne tient pas dans 1 : on met un 0.
4. Le poids 1 tient : un 1. Il reste 0, c'est fini.

Résultat : 13 = 8 + 4 + 1, soit **1101**.

Autre exemple, plus court : **6** = 4 + 2, donc on écrit 1 sous le 4, 1 sous le 2 et 0 sous le 1 : **110**.

> **À retenir**
>
> Décimal vers binaire : décompose le nombre en somme de puissances de 2 (1, 2, 4, 8, 16...), puis écris 1 pour chaque poids utilisé et 0 pour les autres.

Si tu es curieux, Python sait faire la conversion tout seul. Tu découvriras Python dans le monde suivant, mais tu peux déjà essayer :

```python
print(bin(13))         # 0b1101 : le préfixe 0b veut dire « binaire »
print(int("1101", 2))  # 13 : lit "1101" comme un nombre en base 2
```

### Le bit et l'octet

Un bit tout seul ne dit pas grand-chose : 0 ou 1, deux possibilités. Mais chaque bit ajouté **double** le nombre de combinaisons :

| Nombre de bits | Combinaisons | Valeurs possibles |
|---|---|---|
| 1 | 2 | 0 et 1 |
| 2 | 4 | de 0 à 3 |
| 4 | 16 | de 0 à 15 |
| 8 | 256 | de 0 à 255 |

On regroupe les bits par paquets de huit : un **octet** (*byte* en anglais). Un octet peut prendre **2⁸ = 256 valeurs**, de 0 (00000000) à 255 (11111111). Pourquoi 255 et pas 256 ? Parce qu'on commence à compter à 0.

Les tailles de fichiers se comptent en octets, avec les préfixes habituels :

- 1 kilooctet (Ko) = 1 000 octets, une page de texte simple ;
- 1 mégaoctet (Mo) = 1 000 Ko, une photo ;
- 1 gigaoctet (Go) = 1 000 Mo, un film ;
- 1 téraoctet (To) = 1 000 Go, un disque entier.

> **Attention**
>
> Ne confonds pas **bit** et **octet**. Les débits Internet sont annoncés en bits par seconde (Mb/s, avec un petit b), les fichiers en octets (Mo, ou MB en anglais). Une connexion à 100 Mb/s télécharge donc au mieux 100 ÷ 8 = 12,5 Mo par seconde. Ce n'est pas une arnaque, c'est juste une unité huit fois plus petite.

### Du texte en nombres : l'encodage

Pour stocker du texte, on fait une liste : chaque caractère reçoit un numéro. On stocke ensuite le numéro, en binaire. Cette correspondance s'appelle un **encodage** (*encoding*).

La première table célèbre, l'**ASCII** (1963), numérote 128 caractères : les lettres sans accent, les chiffres, la ponctuation. Quelques repères :

| Caractère | Numéro | En binaire |
|---|---|---|
| A | 65 | 01000001 |
| B | 66 | 01000010 |
| a | 97 | 01100001 |
| espace | 32 | 00100000 |

Les lettres se suivent : si « A » vaut 65, « B » vaut 66 et « C » vaut 67.

Mais 128 caractères, c'est trop peu pour le monde : où mettre « é », « ß », « 漢 » ou « 🤖 » ? D'où **Unicode**, une table géante de plus de 150 000 caractères. Pour les ranger en octets, on utilise presque partout l'encodage **UTF-8** : un octet pour les caractères ASCII, deux pour « é », jusqu'à quatre pour les emojis.

> **Attention**
>
> Un fichier enregistré en UTF-8 mais relu avec un autre encodage (souvent Latin-1, l'ancien standard de Windows) affiche des caractères parasites : « Ã© » au lieu de « é ». Le disque n'est pas abîmé, le texte non plus. Il est simplement lu avec la mauvaise table. La solution : préciser le bon encodage à l'ouverture du fichier.

```python
print(ord("A"))   # 65 : le numéro du caractère
print(chr(67))    # C : le caractère du numéro 67
```

### Des images en nombres : les pixels

Approche ton nez d'un écran : l'image est faite de petits carrés de couleur, les **pixels** (de *picture element*). Une image numérique est donc une grille de pixels, et chaque pixel est décrit par des nombres.

Pour une image en couleur, chaque pixel est souvent codé par **trois valeurs** : la quantité de **rouge**, de **vert** et de **bleu** (le codage RVB, *RGB* en anglais). Chaque valeur tient sur un octet, de 0 à 255 :

- (255, 0, 0) donne un rouge vif ;
- (0, 0, 0) donne du noir, (255, 255, 255) du blanc ;
- (255, 200, 0) donne un jaune orangé, comme celui de l'usine Atlas.

Trois octets par pixel, cela fait 256 × 256 × 256, soit environ **16,7 millions** de couleurs possibles. Une image en niveaux de gris, elle, n'a besoin que d'une valeur par pixel.

On peut donc calculer la place d'une image non compressée : largeur × hauteur × octets par pixel. Une image Full HD fait 1 920 × 1 080 pixels : 1 920 × 1 080 × 3 = 6 220 800 octets, soit environ **6,2 Mo**.

### Compresser : faire tenir plus dans moins

6 Mo par image, c'est lourd. Une caméra qui filme 30 images par seconde produirait près de 200 Mo chaque seconde ! On **compresse** donc les données, de deux façons.

- La compression **sans perte** (*lossless*), comme le ZIP ou le format d'image PNG : on réécrit les données de façon plus courte, et on peut tout retrouver à l'identique. Exemple : au lieu de stocker « bleu, bleu, bleu... » mille fois, on écrit « mille fois bleu ».
- La compression **avec perte** (*lossy*), comme le JPEG pour les photos ou le MP3 pour la musique : on supprime les détails que l'œil ou l'oreille remarquent peu. Le fichier devient souvent **dix fois plus petit**, mais ces détails sont perdus pour toujours.

> **Exemple**
>
> C'est comme résumer un livre. Une compression sans perte, c'est écrire en abrégé : on peut tout reconstituer. Une compression avec perte, c'est un résumé : on garde l'histoire, mais les descriptions du paysage ont disparu.

### Dans l'usine Atlas : tout devient nombres

Pour une IA, il n'existe que des nombres. Tout ce qui entre dans un modèle doit d'abord être encodé :

- une image de caméra de 224 × 224 pixels en couleur devient 224 × 224 × 3 = **150 528 valeurs** ;
- un texte est découpé en morceaux, les **tokens**, et chaque token reçoit un numéro, exactement comme les caractères dans une table ;
- une mesure de capteur est déjà un nombre, mais il faut savoir sur combien d'octets elle est stockée.

Les problèmes d'encodage, eux, sont des pannes très concrètes. Le jour où le fichier des machines affiche « Presse-Ã‰querre » au lieu de « Presse-Équerre », la machine n'est plus reconnue par le programme. L'architecte impose donc une règle simple : **tout en UTF-8**, partout.

> **À toi de jouer**
>
> Dans le labo de la salle des machines, la station « Le registre binaire » te fait allumer des bits pour coder des nombres et une lettre.

### En résumé

- Un **bit** vaut 0 ou 1 ; un **octet** regroupe 8 bits et prend 256 valeurs, de 0 à 255.
- En binaire, chaque position vaut le double de sa voisine de droite : 1, 2, 4, 8, 16... Ainsi, 1011 = 8 + 2 + 1 = 11.
- Le texte est stocké grâce à un **encodage** : chaque caractère a un numéro. « A » vaut 65. Aujourd'hui, on utilise **UTF-8**.
- Une image est une grille de **pixels**, souvent trois octets par pixel : rouge, vert, bleu.
- La compression **avec perte** (JPEG) supprime des détails ; la compression **sans perte** (ZIP, PNG) n'en supprime aucun.

Prochain chapitre : le système d'exploitation, le chef d'orchestre qui range tous ces octets dans des fichiers.

---

<a id="cs-os"></a>

## Chapitre 3 · Système d’exploitation et fichiers

*Le rôle de l’OS, les dossiers, les chemins et les extensions.* Environ 11 min de lecture.

### Le chef d'orchestre

Sur ton ordinateur, en ce moment, des dizaines de programmes tournent en même temps : le navigateur, la musique, l'antivirus, les mises à jour... Tous veulent le processeur, de la mémoire, l'écran, le disque. Qui décide qui passe en premier ?

C'est le rôle du **système d'exploitation** (*operating system*, ou OS). C'est le tout premier programme qui démarre quand tu allumes la machine, et le dernier à s'éteindre. Les plus connus : **Windows**, **macOS** et **Linux** sur les ordinateurs, **Android** et **iOS** sur les téléphones.

Son travail tient en quatre missions :

1. **partager le processeur** entre les programmes ;
2. **attribuer la mémoire** vive à chacun, sans qu'ils se marchent dessus ;
3. **piloter les périphériques** : clavier, écran, imprimante, carte réseau, grâce à de petits programmes appelés **pilotes** (*drivers*) ;
4. **ranger les fichiers** sur le stockage, dans des dossiers.

> **Exemple**
>
> Imagine un grand immeuble de bureaux. Le système d'exploitation, c'est le gardien. Il attribue les salles (la mémoire), tient le planning des réunions (le processeur), gère les clés des placards (les périphériques) et garde le plan des étages (les dossiers). Sans lui, chaque employé devrait se battre pour une salle. Ambiance garantie.

Sans système d'exploitation, chaque programme devrait savoir lui-même parler au disque, à l'écran et au clavier. Ce serait des années de travail en plus pour chaque logiciel, et le premier bug ferait tout planter.

### Les processus

Un programme qui dort sur le disque n'est qu'un fichier. Quand tu le lances, le système le charge en mémoire et il devient un **processus** (*process*) : un programme **en cours d'exécution**. Un même programme peut d'ailleurs lancer plusieurs processus : chaque onglet de ton navigateur en est souvent un.

Le processeur ne fait qu'un petit nombre de choses à la fois (une par cœur). Alors le système fait tourner les processus à toute vitesse : quelques millisecondes pour l'un, puis pour l'autre, puis pour le suivant. C'est si rapide que tout semble se passer en même temps.

Le système **isole** aussi les processus : chacun a sa propre zone de mémoire. Si un programme plante, les autres continuent de tourner. C'est pour ça que tu peux fermer une application bloquée sans redémarrer tout l'ordinateur.

> **À toi de jouer**
>
> Ouvre le gestionnaire des tâches (Ctrl + Maj + Échap), onglet « Processus ». Chaque ligne est un processus, avec le processeur et la mémoire qu'il consomme. Un programme figé ? Clic droit, « Fin de tâche » : c'est le système qui l'arrête.

### Fichiers et dossiers : l'arborescence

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

### Les chemins : l'adresse d'un fichier

Pour désigner un fichier, on donne son **chemin** (*path*) : la liste des dossiers à traverser pour l'atteindre, séparés par des barres obliques.

Un chemin **absolu** part de la racine. Il désigne toujours le même fichier, d'où que tu sois :

- `/home/max/projet/data/mesures.csv` sous Linux ;
- `C:\Users\max\projet\data\mesures.csv` sous Windows.

Un chemin **relatif** part du dossier où tu te trouves, le **dossier courant**. Si tu es dans `/home/max/projet`, alors `data/mesures.csv` suffit pour atteindre le même fichier.

Deux raccourcis servent dans les chemins relatifs :

- `.` désigne le dossier courant ;
- `..` désigne le dossier parent, celui du dessus. Depuis `projet/data`, le chemin `../main.py` remonte d'un cran pour trouver `main.py`.

> **À retenir**
>
> Absolu : part de la racine (`/` ou `C:\`), toujours valable. Relatif : part du dossier courant, plus court mais dépendant de l'endroit où tu te trouves.

> **Astuce**
>
> Windows sépare les dossiers par `\`, Linux et macOS par `/`. Bonne nouvelle : Python accepte `/` partout, même sous Windows.

### Le dossier courant, champion des bugs

Voici le bug que tout développeur a rencontré au moins une fois. Ton programme `main.py` ouvre le fichier `data/mesures.csv`. Tout marche. Le lendemain, il plante avec « fichier introuvable » (*FileNotFoundError*). Pourtant, le fichier n'a pas bougé !

L'explication : un chemin relatif est résolu depuis le **dossier courant**, c'est-à-dire le dossier **depuis lequel tu as lancé le programme**, et non le dossier où se trouve le script.

- Lancé depuis `projet`, le programme cherche `projet/data/mesures.csv` : il le trouve.
- Lancé depuis `max`, il cherche `max/data/mesures.csv` : ce fichier n'existe pas.

> **Exemple**
>
> C'est comme donner l'itinéraire « deuxième rue à gauche ». Il est juste depuis la gare, mais faux depuis la mairie. Un chemin absolu, lui, ressemble à une adresse postale complète : il marche depuis partout.

Le remède : lancer le programme depuis le bon dossier, ou construire les chemins à partir de l'emplacement du script. On verra comment faire en Python.

### Les extensions : une étiquette, pas un tour de magie

La fin du nom d'un fichier, après le point, s'appelle l'**extension** : `.py` pour du Python, `.csv` pour un tableau, `.jpg` pour une photo, `.txt` pour du texte. Elle indique au système quel programme utiliser pour ouvrir le fichier.

Mais l'extension n'est qu'une **étiquette**. Renommer `photo.jpg` en `photo.txt` ne transforme pas l'image en texte : les octets à l'intérieur sont exactement les mêmes. Le bloc-notes essaiera seulement de lire une image comme du texte, et t'affichera une bouillie de symboles.

> **Astuce**
>
> Par défaut, Windows cache les extensions. Affiche-les (Explorateur, menu « Afficher », « Extensions de noms de fichiers ») : tu éviteras les fichiers `rapport.pdf.exe` qui ne sont pas du tout des PDF.

### Linux, le système des serveurs

Ton ordinateur tourne peut-être sous Windows, mais presque tous les **serveurs** du monde, et la quasi-totalité des machines qui entraînent des IA, tournent sous **Linux**. Il est gratuit, stable, et se pilote très bien à distance, en tapant des commandes (c'est le chapitre suivant).

Deux différences avec Windows piègent souvent les débutants :

- Linux est **sensible à la casse** (*case sensitive*) : `Data.csv` et `data.csv` sont deux fichiers différents. Sous Windows, c'est le même. Un code qui marche sur ton PC peut donc échouer sur le serveur ;
- les espaces et les accents dans les noms compliquent les commandes et les scripts. Préfère `releves-mars.csv` à `Relevés de Mars.csv`.

### Ranger un projet proprement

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

### Dans l'usine Atlas

Dans l'usine, le serveur d'analyse tourne sous Linux. Le programme de détection y lit les images des caméras dans un dossier, écrit ses résultats dans un autre, et garde un journal de tout ce qu'il fait.

C'est là que tout ce chapitre devient concret : un chemin relatif mal pensé, et le programme qui marchait sur le portable du développeur ne trouve plus ses images une fois sur le serveur. Une majuscule de trop dans un nom de fichier, et Linux ne le reconnaît pas. Un architecte qui connaît ces pièges les évite dès la conception.

### En résumé

- Le **système d'exploitation** partage le processeur et la mémoire entre les programmes, pilote les périphériques et range les fichiers.
- Un **processus** est un programme en cours d'exécution.
- Les fichiers sont rangés dans une **arborescence** de dossiers qui part de la **racine**.
- Un **chemin absolu** part de la racine ; un **chemin relatif** part du dossier courant, celui depuis lequel on lance le programme.
- L'**extension** indique le format attendu, mais ne change pas le contenu du fichier.
- Les serveurs tournent sous **Linux**, sensible à la casse.

Prochain chapitre : le terminal, pour parler à ce système d'exploitation en tapant des commandes.

---

<a id="cs-terminal"></a>

## Chapitre 4 · Le terminal

*Naviguer, créer et lancer des programmes avec des commandes.* Environ 9 min de lecture.

### Pourquoi taper au lieu de cliquer ?

Dans les films, le génie de l'informatique tape à toute vitesse dans une fenêtre noire pendant que la musique monte. Bonne nouvelle : à la fin de ce chapitre, tu sauras le faire aussi. Mauvaise nouvelle : la musique dramatique n'est pas fournie.

Cette fenêtre, c'est le **terminal** : au lieu de cliquer sur des icônes, tu écris des **commandes**, et l'ordinateur te répond par écrit. On parle aussi de **ligne de commande** (*command line*).

Pourquoi s'embêter à taper, alors que la souris existe ? Trois raisons, toutes vitales pour un ingénieur IA :

1. **Les serveurs n'ont pas d'écran.** Les machines qui entraînent les modèles sont dans des centres de données, parfois à l'autre bout du monde. On s'y connecte à distance et on les pilote uniquement par commandes.
2. **On automatise.** Une suite de commandes s'enregistre dans un fichier, un **script**, qui se rejoue à l'identique, chaque nuit si on veut. Essaie donc d'enregistrer cent clics de souris.
3. **C'est rapide et précis.** Créer dix dossiers, renommer cinq cents photos ou lancer un entraînement tient en une ligne.

### Le terminal et le shell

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

> **Astuce**
>
> Sous Windows, ouvre **PowerShell** ou **Windows Terminal** (menu Démarrer, tape « terminal »). Les commandes de ce chapitre y fonctionnent presque toutes, car PowerShell connaît leurs noms Linux. Les différences sont signalées au fil du texte.

### Où suis-je ? pwd et ls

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

> **Astuce**
>
> Dans l'ancienne invite de commandes de Windows (cmd), on tape `dir` au lieu de `ls`, et `cd` tout seul au lieu de `pwd`. PowerShell, lui, comprend `ls` et `pwd`.

### Se déplacer : cd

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

> **Le mot d'Archi**
>
> Le premier jour, tout le monde tape `cd..` sans espace, ou se perd au fond de huit sous-dossiers. Moi, je me suis perdu dans un dossier vide pendant trois jours. Retiens : `pwd` pour savoir où tu es, `ls` pour voir ce qu'il y a, `cd` pour bouger.

### Créer, copier, déplacer

Voici les commandes qui fabriquent et réorganisent les fichiers :

- `mkdir rapports` crée le dossier rapports (*make directory*). Avec plusieurs noms, `mkdir data src` crée plusieurs dossiers d'un coup ;
- `touch notes.txt` crée un fichier vide. Sous PowerShell, `touch` n'existe pas : on écrit `New-Item notes.txt` ;
- `cp rapport.txt sauvegarde.txt` copie un fichier (*copy*) ;
- `mv brouillon.txt final.txt` **renomme** un fichier ; `mv final.txt rapports/` le **déplace** dans un dossier (*move*) ;
- `cat notes.txt` affiche le contenu d'un fichier texte.

Note la logique : les commandes qui agissent sur deux choses prennent toujours **la source d'abord, la destination ensuite**.

### Supprimer : rm, sans filet

`rm fichier.txt` (*remove*) supprime un fichier. Et pour un dossier entier, avec tout son contenu : `rm -r dossier`.

> **Attention**
>
> `rm` ne passe **pas par la corbeille**. Le fichier est supprimé définitivement, sans demande de confirmation. Une faute de frappe dans un `rm -r`, et des semaines de travail disparaissent. Trois habitudes de survie : vérifie avec `pwd` et `ls` avant de supprimer, évite les commandes de suppression trop larges, et garde des sauvegardes.

C'est la commande dont on raconte les histoires d'horreur à la machine à café. Ne deviens pas un personnage de ces histoires.

### Lancer un programme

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

### Dans l'usine Atlas

Le serveur d'analyse de l'usine est rangé dans une armoire, sans écran ni clavier. Pour le piloter, l'ingénieur s'y connecte depuis son poste avec **SSH** (*Secure Shell*), une connexion chiffrée qui ouvre un terminal à distance :

```text
$ ssh max@192.168.1.10
```

Le nombre `192.168.1.10` est l'adresse du serveur sur le réseau de l'usine : tu verras les adresses dans le chapitre sur les réseaux. Une fois connecté, l'ingénieur fait exactement ce que tu viens d'apprendre : `cd` vers le dossier du projet, `ls` pour vérifier les images reçues, `python entrainer.py` pour lancer l'entraînement d'un modèle. Et pour ne pas tout retaper chaque semaine, il range ces commandes dans un script.

### En résumé

- Le **terminal** permet de piloter l'ordinateur en tapant des commandes, interprétées par le **shell**.
- `pwd` affiche le dossier courant, `ls` liste son contenu, `cd` change de dossier (`cd ..` remonte d'un niveau).
- `mkdir` crée un dossier, `touch` un fichier vide, `cp` copie, `mv` déplace ou renomme.
- `rm` supprime **définitivement**, sans corbeille.
- `python script.py` lance un programme ; Ctrl + C l'arrête.
- Sur un serveur, on se connecte avec **SSH** et on travaille uniquement en ligne de commande.

Prochain chapitre : la logique booléenne, ou comment un programme prend des décisions.

---

<a id="cs-logique"></a>

## Chapitre 5 · Logique booléenne

*Vrai, faux, ET, OU, NON : la base de toute décision d’un programme.* Environ 9 min de lecture.

### Vrai ou faux

Un programme passe son temps à se poser des questions. « La température dépasse-t-elle 80 °C ? » « Une personne est-elle devant le robot ? » « Le mot de passe est-il correct ? » Chaque fois, la réponse est **oui** ou **non**. Jamais « peut-être », jamais « ça dépend de mon humeur ».

Une valeur qui ne peut être que **vrai** ou **faux** s'appelle un **booléen** (*boolean*), en hommage au mathématicien anglais George Boole. En 1847, il a eu l'idée de faire des calculs avec le vrai et le faux, comme on en fait avec des nombres. Cent ans plus tard, cette idée faisait tourner les premiers ordinateurs.

Tu as déjà vu que l'ordinateur ne connaît que 0 et 1. Ce n'est pas un hasard : faux, c'est 0 ; vrai, c'est 1.

Une **comparaison** produit un booléen :

- `85 > 80` est vrai ;
- `72 > 80` est faux ;
- `3 == 3` est vrai (le double égal signifie « est égal à ») ;
- `3 != 4` est vrai (« est différent de »).

Le plus intéressant arrive quand on **combine** plusieurs questions. Pour cela, trois opérateurs suffisent : **ET**, **OU** et **NON**.

### ET : toutes les conditions

**A ET B** (*AND*) est vrai **seulement si A et B sont vrais tous les deux**. Il suffit qu'une seule condition soit fausse pour que tout soit faux.

On résume un opérateur dans une **table de vérité** (*truth table*), qui liste tous les cas possibles :

| A | B | A ET B |
|---|---|---|
| faux | faux | faux |
| faux | vrai | faux |
| vrai | faux | faux |
| vrai | vrai | **vrai** |

> **Exemple**
>
> Une porte blindée à deux serrures : il faut la clé du haut **et** la clé du bas. Avec une seule clé, tu restes dehors.

Dans l'usine : « le tapis démarre si le carter de protection est fermé **ET** si l'opérateur appuie sur Marche ». Carter ouvert ? Le tapis ne bouge pas, même si on appuie.

### OU : au moins une

**A OU B** (*OR*) est vrai **dès qu'au moins une des deux conditions est vraie**. Il n'est faux que si les deux sont fausses.

| A | B | A OU B |
|---|---|---|
| faux | faux | **faux** |
| faux | vrai | vrai |
| vrai | faux | vrai |
| vrai | vrai | vrai |

> **Attention**
>
> Le OU logique n'est pas le « ou » du menu de restaurant. Au restaurant, « fromage ou dessert » veut dire l'un ou l'autre, pas les deux. En logique, A OU B reste vrai quand les **deux** sont vrais. Le « l'un ou l'autre mais pas les deux » existe aussi : c'est le **OU exclusif** (*XOR*), vrai seulement quand A et B sont différents.

Dans l'usine : « l'alarme sonne si une personne est détectée **OU** si le four surchauffe ». Une seule de ces raisons suffit à donner l'alerte. Et si les deux arrivent en même temps, l'alarme sonne bien sûr aussi.

### NON : l'inverse

**NON A** (*NOT*) inverse la valeur : NON vrai donne faux, NON faux donne vrai.

| A | NON A |
|---|---|
| faux | vrai |
| vrai | faux |

Il sert à exprimer une absence ou un contraire. « Le robot avance s'il n'y a **pas** d'obstacle » s'écrit : le robot avance si NON obstacle.

> **Le mot d'Archi**
>
> Si NON vrai donne faux, alors NON NON vrai donne vrai. Une double négation s'annule : « je ne suis pas pas content » veut dire que je suis content. Mais ne parle pas comme ça à tes collègues.

### Combiner : l'ordre et les parenthèses

On peut enchaîner les opérateurs. Comme en calcul, où la multiplication passe avant l'addition, il existe un ordre de priorité : **NON d'abord, puis ET, puis OU**.

Prenons une lampe d'atelier qui s'allume « s'il y a du mouvement ET qu'il fait nuit, OU si on appuie sur le bouton ». Deux écritures sont possibles, et elles ne disent pas la même chose :

- **(mouvement ET nuit) OU bouton** : le bouton allume la lampe à toute heure ;
- **mouvement ET (nuit OU bouton)** : sans mouvement, la lampe reste éteinte, même si on appuie sur le bouton.

En plein jour, avec quelqu'un qui appuie sur le bouton sans bouger, la première lampe s'allume et la seconde non.

> **À retenir**
>
> Dès qu'une règle mélange ET et OU, mets des **parenthèses**. Elles rendent la règle impossible à mal lire, pour l'ordinateur comme pour tes collègues.

### Les lois de De Morgan

Le mathématicien Augustus De Morgan a remarqué deux règles très pratiques pour faire entrer un NON dans des parenthèses :

- **NON (A ET B)** = **(NON A) OU (NON B)** ;
- **NON (A OU B)** = **(NON A) ET (NON B)**.

Le NON entre dans la parenthèse, et en passant, il transforme le ET en OU, et le OU en ET.

> **Exemple**
>
> « Il n'est pas vrai qu'il fait beau ET chaud » veut dire « il ne fait pas beau, OU il ne fait pas chaud » (ou les deux). Et « je ne veux ni thé ni café », c'est-à-dire NON (thé OU café), veut dire « pas de thé ET pas de café ».

Ces lois servent tous les jours pour simplifier une condition compliquée, ou pour écrire son contraire sans se tromper.

### En Python : and, or, not

Dans le monde suivant, tu programmeras en Python. Les booléens s'y écrivent `True` et `False`, avec une majuscule, et les opérateurs en anglais : `and`, `or`, `not`.

```python
presence = False
temperature = 85

print(temperature > 80)                    # True
print(presence or temperature > 80)        # True : une raison suffit
print(presence and temperature > 80)       # False : il faudrait les deux
print(not presence)                        # True : personne n'est là
```

Python accepte aussi les **comparaisons enchaînées**, très lisibles : `6 <= heure < 22` veut dire « heure est entre 6 inclus et 22 exclu ». C'est exactement `6 <= heure and heure < 22`.

### Dans l'usine Atlas : la sécurité avant tout

Les règles de sécurité de l'usine sont de la logique booléenne. Prenons l'arrêt d'urgence du robot : il doit s'arrêter si une personne est détectée **ou** si la température dépasse 80 °C.

- La bonne règle : `presence or temperature > 80`. Une seule raison suffit.
- La règle piège : `presence and temperature > 80`. Elle n'arrête le robot que si quelqu'un est là **et** que le four surchauffe. Une personne devant un robot à 25 °C ? Le robot continue. Une erreur d'un seul mot, et c'est un accident.

Pour vérifier une règle de sécurité, on ne se contente pas de la relire : on la teste sur **tous les cas** de sa table de vérité. Avec deux conditions, il n'y a que quatre cas : aucune excuse pour en oublier un.

> **À toi de jouer**
>
> Dans le labo de la salle des machines, la station « Les portes logiques » te fait câbler les règles de l'usine avec des portes ET, OU et NON, puis les tester sur tous les cas.

### En résumé

- Un **booléen** vaut vrai ou faux. Une comparaison, comme `85 > 80`, produit un booléen.
- **A ET B** est vrai seulement si les deux sont vrais. **A OU B** est vrai si au moins l'un l'est. **NON** inverse la valeur.
- Priorité : NON, puis ET, puis OU. Les **parenthèses** lèvent toute ambiguïté.
- **De Morgan** : NON (A ET B) = (NON A) OU (NON B), et NON (A OU B) = (NON A) ET (NON B).
- En Python : `True`, `False`, `and`, `or`, `not`.

Prochain chapitre : les algorithmes, pour enchaîner ces décisions en une méthode complète.

---

<a id="cs-algo"></a>

## Chapitre 6 · Penser en algorithmes

*Décomposer un problème en étapes précises et vérifiables.* Environ 10 min de lecture.

### Une recette très précise

Un **algorithme** (*algorithm*) est une suite d'étapes précises qui mène à un résultat. Le mot vient du nom d'un savant persan du IXe siècle, al-Khwârizmî, qui décrivait des méthodes de calcul pas à pas.

Tu en utilises tous les jours sans le savoir : une recette de cuisine, l'itinéraire du GPS, la notice de montage d'un meuble. Un algorithme a toujours :

- des **entrées** : ce qu'on lui donne (les ingrédients) ;
- des **étapes** : ce qu'il faut faire, dans l'ordre ;
- une **sortie** : le résultat (le gâteau).

Pour un ordinateur, chaque étape doit être **précise** : exécutable sans réfléchir ni interpréter. Et l'algorithme doit **se terminer** : une recette qui ne finit jamais ne nourrit personne.

> **Le mot d'Archi**
>
> Une recette dit « salez à votre goût ». Un humain s'en sort. Moi, je reste planté devant la casserole, parce que je n'ai pas de goût. Pour un ordinateur, il faut écrire « ajoute 5 grammes de sel ». Une étape comme « faire au mieux » n'existe pas dans un algorithme.

### Trois briques suffisent

Bonne nouvelle : tous les algorithmes du monde, du plus simple au plus fou, sont construits avec seulement **trois briques**.

1. **La séquence** : faire les étapes l'une après l'autre, dans l'ordre. « Ouvre le fichier, lis les mesures, calcule la moyenne. »
2. **La condition** : choisir selon une question vrai ou faux. « SI la température dépasse 80, ALORS déclenche l'alerte. » C'est la logique du chapitre précédent.
3. **La répétition** (la **boucle**) : refaire des étapes plusieurs fois. « POUR chaque pièce, mesure-la. » ou « TANT QUE le réservoir n'est pas plein, ajoute de l'eau. »

Un programme de dix lignes ou de dix millions de lignes, c'est toujours ces trois briques, emboîtées les unes dans les autres. Comme les briques de construction : peu de formes différentes, une infinité de constructions.

### Le pseudo-code : écrire avant de coder

Avant d'écrire du vrai code, on décrit souvent l'algorithme en **pseudo-code** (*pseudocode*) : un langage simple, à mi-chemin entre le français et la programmation. Il n'a pas de règles strictes : il doit juste être clair et précis.

Voici le calcul de la température moyenne d'une journée :

```text
total ← 0
nombre ← 0
POUR chaque mesure de la journée :
    total ← total + mesure
    nombre ← nombre + 1
SI nombre > 0 :
    RENVOYER total / nombre
SINON :
    RENVOYER « aucune mesure »
```

La flèche `←` veut dire « prend la valeur » : `total ← 0` met 0 dans la boîte nommée total. On retrouve nos briques : une séquence, une répétition (POUR) et une condition (SI).

Pourquoi écrire du pseudo-code au lieu de coder directement ? Parce qu'il permet de réfléchir à la **logique** sans se soucier de la syntaxe. On y repère les oublis (ici, le cas « aucune mesure », qui ferait diviser par zéro) avant d'avoir écrit la moindre ligne de code.

### Décomposer un problème

Face à un gros problème, un bon développeur ne fonce pas. Il **découpe** : un grand problème devient plusieurs petits problèmes, chacun facile à résoudre. Puis, si besoin, chaque petit problème est découpé à son tour.

Exemple : « détecter les pièces défectueuses sur la ligne de production ». Dit comme ça, c'est intimidant. Découpé, ça devient :

1. prendre une photo de la pièce ;
2. préparer l'image (la recadrer, corriger la lumière) ;
3. repérer d'éventuels défauts sur l'image ;
4. décider : pièce bonne ou à rejeter ;
5. agir : pousser la pièce vers le bon bac ;
6. vérifier : la pièce est-elle dans le bon bac ?

Chaque étape est un petit algorithme, qu'on peut écrire et tester séparément.

### Un classique : trouver le plus grand

Voici un algorithme que tu réutiliseras souvent : trouver le plus grand nombre d'une liste. L'idée est celle d'un tournoi : on garde un champion provisoire, et chaque nouveau candidat qui le bat prend sa place.

1. Prendre le premier nombre comme **maximum provisoire**.
2. Parcourir les nombres suivants, un par un.
3. Si un nombre est plus grand que le maximum provisoire, il **devient** le maximum.
4. À la fin, renvoyer le maximum.

Suivons-le pas à pas sur la liste 12, 45, 7, 60, 33 :

| Nombre lu | Plus grand que le maximum ? | Maximum provisoire |
|---|---|---|
| 12 | (départ) | 12 |
| 45 | oui, 45 > 12 | 45 |
| 7 | non | 45 |
| 60 | oui, 60 > 45 | 60 |
| 33 | non | 60 |

Résultat : **60**. Ce tableau qui suit l'algorithme à la main s'appelle une **trace**. C'est le meilleur moyen de vérifier un algorithme... et de comprendre un bug.

### Chercher vite : la dichotomie

Comment trouver un nom dans une liste de un million de noms ? La méthode naïve : les regarder **un par un** depuis le début. Dans le pire des cas, il faut un million d'étapes.

Mais si la liste est **triée**, par ordre alphabétique par exemple, on peut faire beaucoup mieux. Tu connais le jeu « plus ou moins » ? Je pense à un nombre entre 1 et 100. Tu dis 50 ; je réponds « plus grand ». Tu dis 75 ; je réponds « plus petit ». À chaque question, tu élimines **la moitié** des possibilités. En 7 questions au plus, tu trouves.

C'est la **recherche dichotomique** (*binary search*) :

1. regarder l'élément du milieu ;
2. si c'est lui, c'est fini ;
3. sinon, garder seulement la moitié où il peut se trouver ;
4. recommencer avec cette moitié.

Et c'est redoutablement efficace, car chaque étape divise la taille par deux :

| Taille de la liste | Étapes, une par une (au pire) | Étapes par dichotomie (environ) |
|---|---|---|
| 100 | 100 | 7 |
| 1 000 | 1 000 | 10 |
| 1 000 000 | 1 000 000 | 20 |
| 1 000 000 000 | 1 000 000 000 | 30 |

Pourquoi 20 pour un million ? Parce qu'en divisant un million par deux vingt fois de suite, il ne reste plus qu'un seul élément : 2²⁰ vaut environ un million. Ce nombre d'étapes s'appelle le logarithme en base 2, noté log₂(n).

### Comparer des algorithmes : le coût

Deux algorithmes peuvent donner le même résultat, mais pas à la même vitesse. On les compare par leur **coût**, ou leur **complexité** (*complexity*) : la façon dont le nombre d'étapes grandit quand les données grandissent.

- La recherche une par une a un coût **proportionnel** à n : deux fois plus de données, deux fois plus d'étapes.
- La dichotomie a un coût **logarithmique**, en log₂(n) : deux fois plus de données, une seule étape de plus !

Sur cent éléments, la différence ne se voit pas. Sur un milliard, c'est 30 étapes contre un milliard. En IA, où l'on manipule des millions d'images ou de documents, choisir le bon algorithme fait passer un calcul de plusieurs jours à quelques secondes.

### Dans l'usine Atlas : un pipeline est un algorithme

Le système d'IA de l'usine est un grand algorithme, qu'on appelle un **pipeline** : capter l'image, la préparer, détecter les défauts, décider, agir sur le robot, vérifier le résultat. Exactement le découpage vu plus haut.

L'architecte le dessine d'abord sur papier, en pseudo-code et en schémas, bien avant la première ligne de code. Chaque étape a ses entrées et ses sorties, et se teste séparément. Quand quelque chose cloche, on sait ainsi dans quelle étape chercher.

### En résumé

- Un **algorithme** est une suite d'étapes précises, avec des entrées et une sortie, qui se termine toujours.
- Trois briques suffisent : la **séquence**, la **condition** et la **répétition**.
- Le **pseudo-code** décrit la logique avant d'écrire le vrai code, pour repérer les erreurs tôt.
- On **décompose** un gros problème en petites étapes faciles à tester.
- La **recherche dichotomique**, sur une liste triée, divise l'espace de recherche par deux à chaque étape : environ 20 étapes pour un million d'éléments.

Prochain chapitre : les réseaux, pour que les machines se parlent entre elles.

---

<a id="cs-reseau"></a>

## Chapitre 7 · Réseaux et Internet

*Adresses IP, DNS, ports et modèle client-serveur.* Environ 11 min de lecture.

### Un réseau, c'est quoi ?

Un **réseau** (*network*), ce sont des machines reliées entre elles pour échanger des messages. Les liens peuvent être des câbles, des ondes Wi-Fi ou des fibres optiques : peu importe le tuyau, l'important est que les messages passent.

Chez toi, l'ordinateur, le téléphone, la télévision et la box forment un **réseau local** (*LAN*, *Local Area Network*). Dans l'usine Atlas, c'est pareil, en plus grand : caméras, capteurs, robot, serveur d'analyse et postes des opérateurs sont reliés au même réseau local.

Et **Internet** ? C'est un réseau de réseaux : des millions de réseaux locaux, reliés entre eux par les opérateurs, des câbles sous-marins et des centres de données. Ton message part de ton réseau, saute de réseau en réseau, et arrive à destination à l'autre bout du monde en une fraction de seconde.

### L'adresse IP

Pour envoyer un message, il faut savoir où l'envoyer. Chaque machine d'un réseau a donc une adresse : l'**adresse IP** (*IP address*, pour *Internet Protocol*).

Une adresse IP classique (en version 4) s'écrit avec quatre nombres séparés par des points, par exemple **192.168.1.20**. Chaque nombre va de 0 à 255 : tu reconnais la plage d'un **octet**, vu dans le chapitre sur le binaire. Une adresse IP tient donc sur 4 octets, soit 32 bits.

Les adresses qui commencent par **192.168** sont des **adresses privées** : elles ne servent qu'à l'intérieur d'un réseau local. Ta box, elle, possède aussi une **adresse publique**, visible depuis Internet. Une adresse spéciale mérite d'être connue : **127.0.0.1**, surnommée **localhost**, désigne toujours ta propre machine.

> **À toi de jouer**
>
> Sous Windows, tape `ipconfig` dans un terminal : la ligne « Adresse IPv4 » donne l'adresse de ton ordinateur sur ton réseau local.

> **Astuce**
>
> Les 4 milliards d'adresses de la version 4 ne suffisent plus pour toutes les machines du monde. La version 6 (IPv6), beaucoup plus longue, prend le relais petit à petit. Le principe reste le même : une adresse par machine.

### La passerelle : la porte vers Internet

Dans un réseau local, les machines se parlent directement. Mais pour joindre une machine **hors** du réseau, sur Internet, un message doit passer par une machine spéciale : la **passerelle** (*gateway*). C'est le rôle du **routeur** : chez toi, c'est la box.

Dans l'usine, le routeur a l'adresse 192.168.1.1. Quand le serveur d'analyse envoie un rapport vers le cloud, le paquet passe par lui ; sans lui, impossible de sortir du réseau de l'usine.

### Le DNS : l'annuaire d'Internet

Les adresses IP, c'est pratique pour les machines, mais pas pour les humains : qui retient 203.0.113.7 ? Nous préférons les **noms de domaine**, comme `atlas-cloud.fr`.

Le **DNS** (*Domain Name System*, le système des noms de domaine) fait la traduction : on demande un nom à un **serveur de noms**, il répond par l'adresse IP correspondante. C'est l'**annuaire** d'Internet, comme le répertoire de ton téléphone : tu touches « Maman », le téléphone compose le numéro.

Avant de joindre un site, ton ordinateur fait donc deux choses :

1. il demande au DNS l'adresse IP du nom ;
2. il contacte cette adresse.

Quand le DNS tombe en panne, des sites parfaitement en état de marche deviennent injoignables : plus personne ne trouve leur adresse.

### Les ports : le bon service sur la bonne machine

L'adresse IP désigne une **machine**. Mais sur une même machine tournent souvent plusieurs services : un site web, une base de données, un accès à distance... Comment le message trouve-t-il le bon ?

Grâce au **port** (*port*) : un numéro, de 0 à 65 535, qui désigne le programme qui attend les messages sur la machine. On dit que ce programme **écoute** sur ce port.

| Port | Service habituel |
|---|---|
| 80 | HTTP, le web non chiffré |
| 443 | HTTPS, le web chiffré |
| 22 | SSH, l'administration à distance |
| 5432 | PostgreSQL, une base de données |
| 8000 | une application en développement (souvent) |

> **Exemple**
>
> L'adresse IP est l'adresse d'un immeuble ; le port est le numéro de l'appartement. Le facteur a besoin des deux. Écrire `192.168.1.10:8000`, c'est viser la machine 192.168.1.10, appartement 8000.

> **Le mot d'Archi**
>
> D'ailleurs, cette académie tourne sur ta machine (localhost) sur le port 8000, et le professeur IA Gemma écoute sur le port 11434. Tu vois : tu fais déjà des réseaux sans le savoir.

Par sécurité, un **pare-feu** (*firewall*) bloque tous les ports, sauf ceux qu'on ouvre volontairement. La règle d'or : n'ouvrir que les ports strictement nécessaires.

### Client et serveur

La plupart des échanges suivent le modèle **client-serveur** (*client-server*) :

- le **serveur** est un programme qui attend, en écoutant sur un port ;
- le **client** est celui qui prend l'initiative : il envoie une **requête** ;
- le serveur traite la requête et renvoie une **réponse**.

C'est toujours le client qui parle en premier. Ton navigateur est un client ; le site que tu visites est un serveur. Dans l'usine, la caméra (cliente) envoie ses images au serveur d'analyse, qui répond « bien reçu ».

### Les paquets et TCP

Un gros fichier ne voyage pas d'un seul bloc. Il est découpé en petits morceaux, les **paquets**, qui contiennent chacun l'adresse de l'expéditeur, celle du destinataire, et un bout des données. Chaque paquet trouve son chemin dans le réseau, parfois par des routes différentes, et le destinataire les rassemble.

Mais un paquet peut se perdre, ou arriver après le suivant. Le protocole **TCP** (*Transmission Control Protocol*) règle le problème : il numérote les paquets, le destinataire accuse réception, et tout paquet perdu est renvoyé. TCP garantit ainsi que les données arrivent **complètes et dans l'ordre**. C'est lui qui transporte les pages web, les e-mails et les fichiers.

Pour les appels vidéo ou les jeux en ligne, on préfère parfois **UDP**, plus rapide mais sans garantie : mieux vaut perdre une image de la vidéo que de tout figer pour l'attendre.

### Latence et débit

Deux mesures décrivent la qualité d'une connexion, et on les confond souvent :

- la **latence** (*latency*) est le temps d'un aller-retour, en millisecondes (ms). La commande `ping` la mesure ;
- le **débit** (*throughput*) est la quantité de données transportée par seconde, en mégabits par seconde (Mb/s).

> **Exemple**
>
> Imagine une autoroute. Le débit, c'est le nombre de voies : plus il y en a, plus de voitures passent en même temps. La latence, c'est la durée du trajet : ajouter des voies ne raccourcit pas la distance !

Même la lumière met du temps à voyager : dans une fibre optique, elle parcourt environ 200 kilomètres par milliseconde. Un aller-retour vers un serveur situé à 800 km prend donc au moins 8 ms, et en pratique souvent 20 à 50 ms, avec les détours du réseau et les équipements traversés.

### Dans l'usine Atlas : sur place ou dans le cloud ?

L'architecte doit décider où placer chaque calcul.

- **Sur place**, dans l'usine (on parle d'*edge computing*) : la latence est très faible, et tout continue de fonctionner même si Internet est coupé. C'est indispensable pour ce qui doit réagir vite ou ne jamais s'arrêter : analyser les images de la caméra, commander l'arrêt du robot.
- **Dans le cloud**, des centres de données distants : une puissance quasi illimitée, mais une latence plus forte et une dépendance à Internet. C'est idéal pour stocker l'historique, faire des analyses ou entraîner de nouveaux modèles.

Et pour la sécurité, le réseau des machines de production est séparé de celui des bureaux, et seuls les ports nécessaires sont ouverts.

> **À toi de jouer**
>
> Dans le labo de la salle des machines, la station « Le réseau de l'usine » te fait acheminer de vrais paquets entre la caméra, le serveur et Internet : adresses IP, DNS, passerelle et ports.

### En résumé

- Chaque machine a une **adresse IP**, comme 192.168.1.20 ; 127.0.0.1 (localhost) désigne ta propre machine.
- La **passerelle** (le routeur) relie le réseau local à Internet.
- Le **DNS** traduit un nom de domaine en adresse IP.
- Le **port** désigne le service sur la machine : 443 pour HTTPS, 22 pour SSH, 5432 pour PostgreSQL, 80 pour HTTP.
- Dans le modèle **client-serveur**, le client envoie la requête et le serveur répond.
- **TCP** garantit que les paquets arrivent complets et dans l'ordre.
- La **latence** est un temps, le **débit** une quantité par seconde.

Prochain chapitre : le web et HTTP, le langage que parlent les navigateurs et les API.

---

<a id="cs-web"></a>

## Chapitre 8 · Le web et HTTP

*Ce qui se passe entre un clic et l’affichage d’une page.* Environ 10 min de lecture.

### Le web et ses adresses

On confond souvent Internet et le web. **Internet**, c'est le réseau : les câbles, les adresses IP, les paquets du chapitre précédent. Le **web**, c'est l'un des services qui roulent dessus, comme l'e-mail en est un autre. Inventé en 1989 par Tim Berners-Lee, au CERN, il relie des pages par des **liens** : on clique, on saute d'une page à l'autre.

Chaque ressource du web (une page, une image, une donnée) a son adresse : l'**URL** (*Uniform Resource Locator*). Décortiquons-en une :

```text
https://atlas-usine.fr/machines/presse-01?vue=detail
```

- `https` est le **protocole** : la langue utilisée pour dialoguer ;
- `atlas-usine.fr` est le **nom de domaine** : le DNS le traduira en adresse IP ;
- `/machines/presse-01` est le **chemin** : la ressource voulue sur ce serveur, rangée comme dans des dossiers ;
- `?vue=detail` est un **paramètre** : une précision sur ce qu'on demande.

### Le trajet d'une page

Que se passe-t-il, exactement, entre le moment où tu valides une adresse et celui où la page s'affiche ? Quatre étapes, en une fraction de seconde :

1. **le DNS donne l'adresse IP** du site, à partir de son nom ;
2. **le navigateur envoie une requête** au serveur, sur le port 443 : « GET, donne-moi la page /machines » ;
3. **le serveur prépare la réponse** : il cherche la page, ou la fabrique à partir d'une base de données ;
4. **le navigateur affiche la page**. Si elle contient des images ou des styles, il envoie d'autres requêtes pour les récupérer : une page moderne en demande souvent des dizaines.

Le langage de ce dialogue s'appelle **HTTP** (*HyperText Transfer Protocol*). C'est un protocole **client-serveur** : le navigateur (le client) demande, le serveur répond.

> **À toi de jouer**
>
> Dans ton navigateur, appuie sur F12, onglet « Réseau » (*Network*), puis recharge la page. Chaque ligne est une requête HTTP, avec sa méthode, son code de réponse et sa durée. Oui, toutes ces requêtes pour une seule page.

### Une requête HTTP, ligne par ligne

Une requête HTTP est un simple texte, très structuré. Voici une requête qui demande la fiche de la pièce n° 42 :

```text
GET /pieces/42 HTTP/1.1
Host: atlas-usine.fr
Accept: application/json
```

- La première ligne donne la **méthode** (`GET`), le **chemin** (`/pieces/42`) et la version du protocole.
- Les lignes suivantes sont les **en-têtes** (*headers*) : des informations complémentaires, sous la forme « nom: valeur ». Ici, le site visé et le format de réponse souhaité.
- Enfin, certaines requêtes ont un **corps** (*body*) : les données envoyées au serveur, par exemple le contenu d'un formulaire.

### Les méthodes : GET, POST, PUT, DELETE

La **méthode** dit ce que le client veut faire de la ressource. Quatre méthodes couvrent l'essentiel :

| Méthode | Usage | Exemple |
|---|---|---|
| GET | **lire** une ressource | GET /pieces/42 : la fiche de la pièce 42 |
| POST | **envoyer** des données, **créer** | POST /pieces : enregistrer une nouvelle pièce |
| PUT | **remplacer** une ressource | PUT /pieces/42 : mettre à jour la fiche 42 |
| DELETE | **supprimer** | DELETE /pieces/42 : supprimer la pièce 42 |

Remarque la façon dont les chemins sont construits : `/pieces` désigne toute la **collection** des pièces, `/pieces/42` **une** pièce précise. On crée dans la collection (POST /pieces), on lit, modifie ou supprime une pièce précise.

> **Exemple**
>
> Au restaurant : consulter la carte, c'est GET. Passer commande, c'est POST. Changer complètement ta commande, c'est PUT. L'annuler, c'est DELETE. Le serveur (le vrai, avec le tablier) fait le lien avec la cuisine.

### La réponse et ses codes de statut

Le serveur répond avec, lui aussi, un texte structuré : une ligne de statut, des en-têtes, puis un corps (la page, l'image ou les données). La ligne de statut porte un **code de statut** (*status code*) à trois chiffres, qui dit tout de suite comment ça s'est passé. Le premier chiffre donne la famille :

- **2xx : succès.** Tout va bien.
- **3xx : redirection.** La ressource est ailleurs, va voir là-bas.
- **4xx : erreur du client.** Ta demande pose problème.
- **5xx : erreur du serveur.** Ta demande était correcte, mais le serveur a un souci.

Les codes à connaître par cœur :

| Code | Signification |
|---|---|
| 200 OK | succès |
| 201 Created | ressource créée (réponse typique à un POST) |
| 204 No Content | succès, sans rien à renvoyer (après un DELETE, souvent) |
| 400 Bad Request | requête mal formée |
| 401 / 403 | non identifié / accès interdit |
| 404 Not Found | ressource introuvable |
| 405 Method Not Allowed | méthode non autorisée sur ce chemin |
| 429 Too Many Requests | trop de requêtes : ralentis ! |
| 500 Internal Server Error | le serveur a planté |
| 503 Service Unavailable | serveur surchargé ou en maintenance |

> **Le mot d'Archi**
>
> Il existe même un code 418 : « Je suis une théière ». C'est une blague de programmeurs de 1998, que certains serveurs renvoient encore. Les informaticiens aussi ont de l'humour. Enfin, ils essaient.

### JSON, la langue des API

Les pages web sont faites pour les humains. Mais très souvent, ce sont des **programmes** qui se parlent : l'application de l'usine demande l'état d'une machine, un capteur envoie ses mesures. On passe alors par une **API** (*Application Programming Interface*, interface de programmation) : un service web prévu pour les programmes, qui répond avec des données plutôt qu'avec des pages.

Le format d'échange le plus courant est le **JSON** (*JavaScript Object Notation*), lisible à la fois par les humains et par les machines :

```text
{
  "machine": "Presse-01",
  "temperature": 72.5,
  "alerte": false,
  "capteurs": ["vibration", "chaleur"]
}
```

Entre accolades, des paires « clé : valeur ». Les valeurs peuvent être du texte (entre guillemets), des nombres, des booléens (`true` ou `false`), des listes entre crochets, ou d'autres objets. Tu retrouveras exactement cette structure en Python, avec les dictionnaires.

### HTTPS : le cadenas

Avec HTTP simple, les messages voyagent **en clair** : n'importe quelle machine sur le trajet peut les lire, mots de passe compris. **HTTPS** (le S signifie *Secure*) **chiffre** les échanges : même intercepté, un message est illisible. Le serveur prouve aussi son identité avec un **certificat**, ce qui empêche un imposteur de se faire passer pour lui.

C'est le petit cadenas à côté de l'adresse dans ton navigateur. HTTPS utilise le port 443, HTTP le port 80. Aujourd'hui, tout site sérieux, et toute API, utilise HTTPS.

### Dans l'usine Atlas : l'IA derrière une API

Dans l'usine, le modèle d'IA qui détecte les défauts n'est pas enfermé dans un coin : il est exposé par une **API HTTP**. La caméra, ou n'importe quel programme, lui envoie une requête POST avec l'image, et reçoit en réponse du JSON : `{"defaut": true, "confiance": 0.97}`.

Les codes de statut deviennent alors des outils de diagnostic. Dans les journaux du serveur :

- une rafale de **429** signale un client qui envoie trop de requêtes : il dépasse la limite autorisée ;
- des **503** signalent un service débordé ou en maintenance ;
- des **500** signalent un bug côté serveur.

Face à ces erreurs, un client bien élevé ne s'acharne pas : il **attend un peu avant de réessayer**, et de plus en plus longtemps à chaque nouvel échec.

> **Le mot d'Archi**
>
> Le professeur IA de cette académie fonctionne exactement comme ça : à chaque question, l'application envoie une requête POST en JSON à Ollama, sur ta machine (port 11434), et reçoit la réponse en JSON. Tu viens de comprendre comment je pense. Enfin, comment mon collègue pense.

> **À toi de jouer**
>
> Dans le labo de la salle des machines, la station « Client et serveur » te fait piloter l'API de l'usine : choisis la méthode et le chemin, puis lis la réponse.

### En résumé

- Une **URL** contient le protocole, le nom de domaine, le chemin et parfois des paramètres.
- Trajet d'une page : le DNS donne l'IP, le navigateur envoie une requête GET, le serveur prépare la réponse, le navigateur l'affiche.
- Une requête HTTP a une **méthode** (GET lire, POST créer, PUT remplacer, DELETE supprimer), un chemin, des **en-têtes** et parfois un **corps**.
- La réponse porte un **code de statut** : 2xx succès, 4xx erreur du client (404 introuvable, 429 trop de requêtes), 5xx erreur du serveur (500, 503).
- Les **API** échangent surtout du **JSON**. **HTTPS** chiffre les échanges.

Prochaine étape : le Boss du monde, puis le projet. Ensuite, place à Python !

---
