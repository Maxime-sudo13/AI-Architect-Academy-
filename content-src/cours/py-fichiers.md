## Garder les données après la fin du programme {#pourquoi}
Toutes les variables de tes programmes vivent dans la **mémoire vive**. Et tu te souviens du tout premier chapitre : la mémoire vive est **volatile**. Quand le programme se termine, ses variables disparaissent. Tous ces beaux calculs, envolés !

Pour garder des données, il faut les écrire sur le **stockage**, dans des **fichiers**. Et pour en recevoir (les mesures d'un capteur, un export de la base de données, une configuration), il faut savoir les lire. Dans ce chapitre, tu vas apprendre à lire et écrire trois sortes de fichiers : le **texte** simple, le **CSV** pour les tableaux, et le **JSON** pour les données structurées.

:::astuce
Les exemples de ce chapitre écrivent de vrais fichiers. Dans le Code Lab de l'académie, ils sont rangés dans un petit disque virtuel, propre à ta session : tu peux expérimenter sans rien abîmer.
:::

## Ouvrir et écrire : with open {#ouvrir}
Pour travailler avec un fichier, on l'**ouvre** avec la fonction `open()`, de préférence dans un bloc `with` :

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Première ligne\n")
    f.write("Deuxième ligne\n")
print("Fichier écrit")
```

Décortiquons :

- `"notes.txt"` est le chemin du fichier (relatif au dossier courant, comme au chapitre sur le système d'exploitation) ;
- `"w"` est le **mode d'ouverture**, ici l'écriture ;
- `encoding="utf-8"` impose l'encodage, pour que les accents soient écrits et relus correctement : souviens-toi des « Ã© » du chapitre sur le binaire ;
- `as f` donne un nom à l'objet fichier, avec lequel on lit ou on écrit ;
- le bloc `with` **ferme automatiquement** le fichier à la fin du bloc, même si une erreur survient.

`f.write()` écrit du texte tel quel : il n'ajoute pas de retour à la ligne. C'est à toi de mettre `\n`, le caractère spécial qui signifie « passer à la ligne ».

Les trois modes principaux :

| Mode | Effet |
|---|---|
| `"r"` | lire (*read*), le mode par défaut ; erreur si le fichier n'existe pas |
| `"w"` | écrire (*write*) : crée le fichier, ou **efface** son contenu s'il existe déjà |
| `"a"` | ajouter (*append*) : écrit à la fin, sans effacer ce qui existe |

:::attention
Le mode `"w"` efface le fichier **sans demander**. Pour compléter un journal jour après jour, utilise `"a"`. Ouvrir le journal de l'année en `"w"`, c'est l'effacer d'un coup : une erreur qu'on ne fait qu'une fois.
:::

## Lire un fichier texte {#lire}
Pour lire, on ouvre en mode `"r"`, ou sans préciser le mode, puisque c'est la valeur par défaut. Deux façons de faire :

```python
with open("journal.txt", "w", encoding="utf-8") as f:
    f.write("presse;72.5\nfour;210\n")

# 1. Tout le contenu d'un coup, dans un seul texte
with open("journal.txt", encoding="utf-8") as f:
    contenu = f.read()
print(contenu)

# 2. Ligne par ligne, idéal pour les gros fichiers
with open("journal.txt", encoding="utf-8") as f:
    for ligne in f:
        machine, valeur = ligne.strip().split(";")
        print(machine, float(valeur))
```

Chaque ligne lue se termine par le caractère `\n`. La méthode `strip()` retire ce caractère et les espaces autour. Puis `split(";")` découpe le texte à chaque point-virgule, et renvoie une liste : `"presse;72.5"` devient `["presse", "72.5"]`. N'oublie pas : ce qu'on lit dans un fichier est toujours du **texte**, à convertir avec `float()` ou `int()`.

## Les chemins avec pathlib {#chemins}
Le module `pathlib`, fourni avec Python, rend les chemins faciles à manipuler, sous Windows comme sous Linux. On l'importe en haut du programme (les modules sont le sujet d'un prochain chapitre) :

```python
from pathlib import Path

dossier = Path("donnees")
dossier.mkdir(exist_ok=True)              # crée le dossier s'il n'existe pas
fichier = dossier / "mesures.txt"         # l'opérateur / assemble les morceaux du chemin
fichier.write_text("72.5\n", encoding="utf-8")
print(fichier, fichier.exists())          # donnees/mesures.txt True
print(fichier.read_text(encoding="utf-8"))
```

Et le fameux bug du dossier courant ? Dans un vrai script, `Path(__file__).parent` désigne le dossier **où se trouve le script**. En construisant tes chemins à partir de lui, par exemple `Path(__file__).parent / "data" / "mesures.csv"`, ton programme trouve ses fichiers d'où qu'on le lance.

## Les fichiers CSV : des tableaux en texte {#csv}
Un fichier **CSV** (*Comma-Separated Values*, valeurs séparées par des virgules) est un tableau écrit en texte : une ligne par enregistrement, des colonnes séparées par une virgule, et souvent une première ligne d'en-tête avec le nom des colonnes.

```text
machine,temperature
four,210
presse,72.5
```

Plutôt que de découper les lignes à la main, on utilise le module `csv`. Son lecteur `DictReader` transforme chaque ligne en **dictionnaire**, dont les clés sont les noms des colonnes :

```python
import csv

with open("mesures.csv", "w", encoding="utf-8", newline="") as f:
    f.write("machine,temperature\nfour,210\npresse,72.5\n")

with open("mesures.csv", encoding="utf-8", newline="") as f:
    for ligne in csv.DictReader(f):
        print(ligne["machine"], float(ligne["temperature"]))
```

Pour écrire un CSV, `csv.writer` fait le travail inverse :

```python
import csv

with open("rapport.csv", "w", encoding="utf-8", newline="") as f:
    ecrivain = csv.writer(f)
    ecrivain.writerow(["machine", "alertes"])
    ecrivain.writerow(["four", 3])
print(open("rapport.csv", encoding="utf-8").read())
```

:::astuce
Le paramètre `newline=""` est recommandé avec le module `csv`, pour éviter des lignes vides parasites sous Windows. Et un CSV exporté par un Excel français utilise souvent le point-virgule : on le précise alors avec `csv.DictReader(f, delimiter=";")`.
:::

## Les fichiers JSON {#json}
Pour des données structurées, avec des niveaux imbriqués, on préfère le **JSON**, que tu connais depuis le chapitre sur le web. Le module `json` convertit les dictionnaires et les listes en JSON, et inversement :

```python
import json

rapport = {"machine": "Presse-Équerre", "alertes": 3, "mesures": [72.5, 81.2]}

with open("rapport.json", "w", encoding="utf-8") as f:
    json.dump(rapport, f, ensure_ascii=False, indent=2)

with open("rapport.json", encoding="utf-8") as f:
    relu = json.load(f)
print(relu["mesures"][1])   # 81.2
```

- `json.dump(objet, f)` écrit dans un fichier, `json.load(f)` relit ;
- `json.dumps(objet)` et `json.loads(texte)`, avec un **s** pour *string*, font la même chose avec un texte plutôt qu'un fichier : très pratique pour les réponses des API ;
- `ensure_ascii=False` garde les accents lisibles dans le fichier, et `indent=2` le met en forme pour les humains.

```python
import json

texte = '{"machine": "Four-02", "temperature": 85.5}'
donnees = json.loads(texte)        # du texte JSON vers un dictionnaire
print(donnees["temperature"] > 80) # True
```

## Quand le fichier n'est pas là {#erreurs}
Ouvrir en lecture un fichier qui n'existe pas déclenche une `FileNotFoundError` : le nom est mal écrit, le chemin relatif part du mauvais dossier, ou le fichier n'a tout simplement pas encore été créé.

Pour l'éviter, on peut vérifier avant d'ouvrir :

```python
from pathlib import Path

chemin = Path("absent.csv")
if chemin.exists():
    print(chemin.read_text(encoding="utf-8"))
else:
    print(f"{chemin} est introuvable : vérifie le nom et le dossier courant")
```

Le chapitre suivant montre une autre méthode, plus générale : **attraper** l'erreur quand elle se produit, pour réagir proprement au lieu de planter.

## Dans l'usine Atlas : du capteur au rapport {#usine}
Chaque nuit, le système de l'usine enchaîne trois étapes, qui mobilisent tout ce chapitre :

1. **lire** le fichier CSV des mesures de la journée, exporté par les capteurs ;
2. **calculer**, pour chaque machine, la moyenne et le nombre d'alertes, rangés dans un dictionnaire ;
3. **écrire** le résultat dans un fichier JSON, que le tableau de bord de l'usine affiche le lendemain matin.

Les données brutes restent intactes dans leur dossier, et le rapport est écrit ailleurs : c'est la règle du rangement de projet vue au chapitre sur le système d'exploitation.

## En résumé {#resume}
- `with open(chemin, mode, encoding="utf-8") as f:` ouvre un fichier et le referme automatiquement.
- Modes : `"r"` lire, `"w"` écrire (en effaçant), `"a"` ajouter à la fin.
- `f.read()` lit tout ; `for ligne in f:` lit ligne par ligne ; ce qu'on lit est toujours du texte.
- `pathlib.Path` assemble les chemins avec `/` ; `Path(__file__).parent` désigne le dossier du script.
- Le module `csv` lit les tableaux, et `DictReader` donne un dictionnaire par ligne.
- Le module `json` : `dump` et `load` pour les fichiers, `dumps` et `loads` pour les textes.
- Un fichier absent provoque une `FileNotFoundError`.

Prochain chapitre : les erreurs, pour que ton programme réagisse proprement quand quelque chose tourne mal.
