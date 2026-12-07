## Tout est 0 ou 1 {#deux-etats}
Au chapitre précédent, tu as vu le processeur calculer et la mémoire se souvenir. Mais se souvenir **de quoi**, exactement ? Ouvre une mémoire au microscope et tu ne trouveras ni lettres, ni photos, ni musique. Seulement des milliards de minuscules interrupteurs électroniques, les **transistors**.

Un interrupteur n'a que deux positions : le courant passe, ou il ne passe pas. On note ces deux états **1** et **0**. Un chiffre qui ne peut valoir que 0 ou 1 s'appelle un **bit** (de l'anglais *binary digit*, chiffre binaire).

Pourquoi seulement deux états ? Parce que c'est fiable. Distinguer « courant » de « pas de courant », même avec des parasites, l'électronique sait le faire des milliards de fois par seconde sans se tromper. Distinguer dix niveaux de tension différents serait bien plus fragile.

:::archi
On me dit souvent que je suis un peu binaire : oui ou non, jamais « bof ». J'assume. C'est grâce à ça que je ne me trompe jamais dans mes calculs. Dans mes blagues, en revanche...
:::

Toute la suite du chapitre répond à une seule question : comment, avec seulement des 0 et des 1, représenter des nombres, du texte et des images ?

## Compter avec deux chiffres {#compter-binaire}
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

:::astuce
Lis toujours le nombre binaire en partant de la droite : la position la plus à droite vaut 1, puis 2, puis 4, puis 8... Chaque poids est le double du précédent.
:::

:::essaie
Que vaut **1001** ? Et **10000** ? (Réponses : 8 + 1 = 9, puis 16.)
:::

## Écrire un nombre en binaire {#decimal-vers-binaire}
Dans l'autre sens, comment écrire un nombre décimal en binaire ? La méthode la plus simple ressemble au rendu de monnaie : on utilise d'abord la plus grosse pièce possible.

Prenons **13** :

1. Le plus grand poids qui tient dans 13 est 8. On met un 1 en position 8. Il reste 13 − 8 = 5.
2. Le poids 4 tient dans 5 : un 1 en position 4. Il reste 1.
3. Le poids 2 ne tient pas dans 1 : on met un 0.
4. Le poids 1 tient : un 1. Il reste 0, c'est fini.

Résultat : 13 = 8 + 4 + 1, soit **1101**.

Autre exemple, plus court : **6** = 4 + 2, donc on écrit 1 sous le 4, 1 sous le 2 et 0 sous le 1 : **110**.

:::retenir
Décimal vers binaire : décompose le nombre en somme de puissances de 2 (1, 2, 4, 8, 16...), puis écris 1 pour chaque poids utilisé et 0 pour les autres.
:::

Si tu es curieux, Python sait faire la conversion tout seul. Tu découvriras Python dans le monde suivant, mais tu peux déjà essayer :

```python
print(bin(13))         # 0b1101 : le préfixe 0b veut dire « binaire »
print(int("1101", 2))  # 13 : lit "1101" comme un nombre en base 2
```

## Le bit et l'octet {#octet}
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

:::attention
Ne confonds pas **bit** et **octet**. Les débits Internet sont annoncés en bits par seconde (Mb/s, avec un petit b), les fichiers en octets (Mo, ou MB en anglais). Une connexion à 100 Mb/s télécharge donc au mieux 100 ÷ 8 = 12,5 Mo par seconde. Ce n'est pas une arnaque, c'est juste une unité huit fois plus petite.
:::

## Du texte en nombres : l'encodage {#texte}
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

:::attention
Un fichier enregistré en UTF-8 mais relu avec un autre encodage (souvent Latin-1, l'ancien standard de Windows) affiche des caractères parasites : « Ã© » au lieu de « é ». Le disque n'est pas abîmé, le texte non plus. Il est simplement lu avec la mauvaise table. La solution : préciser le bon encodage à l'ouverture du fichier.
:::

```python
print(ord("A"))   # 65 : le numéro du caractère
print(chr(67))    # C : le caractère du numéro 67
```

## Des images en nombres : les pixels {#images}
Approche ton nez d'un écran : l'image est faite de petits carrés de couleur, les **pixels** (de *picture element*). Une image numérique est donc une grille de pixels, et chaque pixel est décrit par des nombres.

Pour une image en couleur, chaque pixel est souvent codé par **trois valeurs** : la quantité de **rouge**, de **vert** et de **bleu** (le codage RVB, *RGB* en anglais). Chaque valeur tient sur un octet, de 0 à 255 :

- (255, 0, 0) donne un rouge vif ;
- (0, 0, 0) donne du noir, (255, 255, 255) du blanc ;
- (255, 200, 0) donne un jaune orangé, comme celui de l'usine Atlas.

Trois octets par pixel, cela fait 256 × 256 × 256, soit environ **16,7 millions** de couleurs possibles. Une image en niveaux de gris, elle, n'a besoin que d'une valeur par pixel.

On peut donc calculer la place d'une image non compressée : largeur × hauteur × octets par pixel. Une image Full HD fait 1 920 × 1 080 pixels : 1 920 × 1 080 × 3 = 6 220 800 octets, soit environ **6,2 Mo**.

## Compresser : faire tenir plus dans moins {#compression}
6 Mo par image, c'est lourd. Une caméra qui filme 30 images par seconde produirait près de 200 Mo chaque seconde ! On **compresse** donc les données, de deux façons.

- La compression **sans perte** (*lossless*), comme le ZIP ou le format d'image PNG : on réécrit les données de façon plus courte, et on peut tout retrouver à l'identique. Exemple : au lieu de stocker « bleu, bleu, bleu... » mille fois, on écrit « mille fois bleu ».
- La compression **avec perte** (*lossy*), comme le JPEG pour les photos ou le MP3 pour la musique : on supprime les détails que l'œil ou l'oreille remarquent peu. Le fichier devient souvent **dix fois plus petit**, mais ces détails sont perdus pour toujours.

:::exemple
C'est comme résumer un livre. Une compression sans perte, c'est écrire en abrégé : on peut tout reconstituer. Une compression avec perte, c'est un résumé : on garde l'histoire, mais les descriptions du paysage ont disparu.
:::

## Dans l'usine Atlas : tout devient nombres {#usine}
Pour une IA, il n'existe que des nombres. Tout ce qui entre dans un modèle doit d'abord être encodé :

- une image de caméra de 224 × 224 pixels en couleur devient 224 × 224 × 3 = **150 528 valeurs** ;
- un texte est découpé en morceaux, les **tokens**, et chaque token reçoit un numéro, exactement comme les caractères dans une table ;
- une mesure de capteur est déjà un nombre, mais il faut savoir sur combien d'octets elle est stockée.

Les problèmes d'encodage, eux, sont des pannes très concrètes. Le jour où le fichier des machines affiche « Presse-Ã‰querre » au lieu de « Presse-Équerre », la machine n'est plus reconnue par le programme. L'architecte impose donc une règle simple : **tout en UTF-8**, partout.

:::essaie
Dans le labo de la salle des machines, la station « Le registre binaire » te fait allumer des bits pour coder des nombres et une lettre.
:::

## En résumé {#resume}
- Un **bit** vaut 0 ou 1 ; un **octet** regroupe 8 bits et prend 256 valeurs, de 0 à 255.
- En binaire, chaque position vaut le double de sa voisine de droite : 1, 2, 4, 8, 16... Ainsi, 1011 = 8 + 2 + 1 = 11.
- Le texte est stocké grâce à un **encodage** : chaque caractère a un numéro. « A » vaut 65. Aujourd'hui, on utilise **UTF-8**.
- Une image est une grille de **pixels**, souvent trois octets par pixel : rouge, vert, bleu.
- La compression **avec perte** (JPEG) supprime des détails ; la compression **sans perte** (ZIP, PNG) n'en supprime aucun.

Prochain chapitre : le système d'exploitation, le chef d'orchestre qui range tous ces octets dans des fichiers.
