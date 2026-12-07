## Ne pas réinventer la roue {#pourquoi}
Calculer une racine carrée, tirer un nombre au hasard, lire un CSV, manipuler des dates... Tu pourrais tout coder toi-même. Mais d'autres l'ont déjà fait, testé et amélioré pendant des années. Pourquoi réinventer la roue ?

Un **module** (*module*) est simplement un fichier de code Python qui contient des fonctions (et d'autres choses), prêtes à être réutilisées. Il en existe de trois sortes :

1. la **bibliothèque standard** (*standard library*) : des centaines de modules installés avec Python. On dit que Python est livré « piles incluses » (*batteries included*) : `math`, `random`, `csv`, `json`, `pathlib`... tu en as déjà utilisé plusieurs ;
2. les **paquets externes**, écrits par la communauté et installés à la demande. L'IA en Python repose entièrement sur eux : NumPy, Pandas, scikit-learn, PyTorch ;
3. **tes propres** modules, pour ranger ton code en plusieurs fichiers.

## Importer : import et from {#import}
Pour utiliser un module, on l'**importe**, en haut du programme. Trois écritures sont courantes :

```python
import math
print(math.sqrt(16))      # 4.0 : on préfixe par le nom du module
print(math.pi)            # 3.141592653589793

from math import sqrt
print(sqrt(25))           # 5.0 : on importe seulement sqrt, sans préfixe

import statistics as stats
print(stats.mean([72, 75, 81]))   # 76 : un alias, plus court
```

- `import math` importe tout le module ; on écrit ensuite `math.sqrt()`. Le préfixe dit clairement d'où vient la fonction ;
- `from math import sqrt` importe seulement `sqrt`, utilisable directement ;
- `import ... as ...` donne un **alias**, un surnom. Certains sont des conventions universelles : `import numpy as np`, `import pandas as pd`.

:::attention
Évite `from math import *`, qui importe tout sans prévenir. Tu ne sais plus d'où vient chaque nom, et un module peut écraser une de tes variables sans que tu t'en rendes compte.
:::

## La bibliothèque standard : quelques trésors {#bibliotheque}
Un petit tour des modules les plus utiles :

| Module | Pour | Exemple |
|---|---|---|
| `math` | les maths | `math.sqrt(2)`, `math.ceil(4.2)` donne 5 |
| `random` | le hasard | `random.randint(1, 6)`, `random.choice(liste)` |
| `statistics` | les statistiques | `statistics.mean`, `median`, `stdev` |
| `datetime` | les dates et heures | `datetime.date.today()` |
| `collections` | des collections pratiques | `Counter` compte les occurrences |
| `csv`, `json`, `pathlib` | les fichiers | vus au chapitre précédent |

Deux exemples concrets :

```python
import statistics
from collections import Counter

mesures = [72, 95, 71, 80, 300]   # 300 : un capteur qui a eu un hoquet
print(statistics.mean(mesures))    # 123.6 : la moyenne, tirée vers le haut par 300
print(statistics.median(mesures))  # 80 : la médiane, la valeur du milieu, insensible au hoquet

defauts = ["rayure", "bosse", "rayure"]
print(Counter(defauts))            # Counter({'rayure': 2, 'bosse': 1})
```

La **médiane** est la valeur du milieu quand on trie les mesures : ici 71, 72, **80**, 95, 300. Contrairement à la moyenne, une valeur aberrante ne la fait pas bouger. Et `Counter` fait en une ligne le comptage que tu as écrit à la main au chapitre sur les dictionnaires.

## Le hasard reproductible : random.seed {#hasard}
Le module `random` produit des nombres « au hasard ». En réalité, ils sont calculés par une formule à partir d'un point de départ, la **graine** (*seed*). Fixe la graine avec `random.seed()`, et tu obtiendras **exactement les mêmes** tirages à chaque exécution :

```python
import random

random.seed(42)
print([random.randint(1, 6) for _ in range(5)])
random.seed(42)
print([random.randint(1, 6) for _ in range(5)])   # la même liste !
```

Tu remarques le `_` dans la compréhension ? Par convention, on nomme ainsi une variable de boucle dont on ne se sert pas : on veut juste répéter 5 fois.

Pourquoi vouloir un hasard reproductible ? En IA, l'entraînement d'un modèle utilise beaucoup de hasard (l'ordre des exemples, les valeurs de départ). Fixer la graine permet de **refaire exactement la même expérience**, pour comparer deux réglages honnêtement ou pour retrouver un bug. Un résultat qu'on ne peut pas reproduire ne vaut pas grand-chose.

## Créer ton propre module {#mon-module}
Quand un programme grandit, on le découpe en plusieurs fichiers. Chaque fichier `.py` est un module, qu'on peut importer depuis un autre fichier **du même dossier**.

```python outils_usine.py
def ttc(ht, taux=0.2):
    return round(ht * (1 + taux), 2)

def est_anormale(mesure, seuil=80):
    return mesure > seuil

if __name__ == "__main__":
    # exécuté seulement si on lance CE fichier directement
    print("Test rapide :", ttc(100), est_anormale(85))
```

```python main.py
import outils_usine

print(outils_usine.est_anormale(92))   # True
```

Et ce mystérieux `if __name__ == "__main__":` ? Chaque module a une variable spéciale `__name__`. Quand on lance le fichier directement (`python outils_usine.py`), elle vaut `"__main__"`, et le bloc s'exécute. Quand on l'**importe** depuis `main.py`, elle vaut `"outils_usine"`, et le bloc est ignoré. On y met donc les essais et les démonstrations, qui ne doivent pas se lancer à chaque import.

## Installer des paquets : pip et les environnements virtuels {#pip}
Les paquets externes se téléchargent depuis **PyPI** (*Python Package Index*), un catalogue de plus de 500 000 paquets, avec l'outil **pip**, dans un terminal :

```text
pip install requests
```

Mais attention : si tous tes projets partagent les mêmes paquets, le jour où un projet a besoin de la version 2 d'un paquet et un autre de la version 1, c'est le drame. La solution : un **environnement virtuel** (*virtual environment*, ou venv) par projet, une installation de Python isolée avec ses propres paquets.

```text
python -m venv .venv              # crée l'environnement dans le dossier .venv
.venv\Scripts\activate            # l'active sous Windows
source .venv/bin/activate         # l'active sous Linux et macOS
pip install requests              # s'installe dans CET environnement seulement
pip freeze > requirements.txt     # note les paquets et leurs versions exactes
pip install -r requirements.txt   # réinstalle tout, ailleurs, à l'identique
```

Le fichier `requirements.txt` voyage avec le code : un collègue, ou un serveur, peut recréer exactement le même environnement.

:::archi
« Ça marche sur ma machine ! » est la phrase la plus prononcée de l'histoire de l'informatique. L'environnement virtuel et le requirements.txt sont là pour qu'elle disparaisse. Moi, je ne la prononce plus. Enfin, presque plus.
:::

## Les paquets : des modules rangés en dossiers {#paquets}
Quand les modules se multiplient, on les range dans des dossiers. Un dossier de modules s'appelle un **paquet** (*package*), et contient souvent un fichier `__init__.py` qui le signale à Python :

```text
usine/
├── __init__.py
├── capteurs.py
└── rapports.py
main.py
```

On importe alors avec un point, qui descend dans le dossier : `from usine.capteurs import lire_mesures`. C'est le rangement de projet du chapitre sur le système d'exploitation, appliqué au code.

## Dans l'usine Atlas : la boîte à outils de l'IA {#usine}
Le système d'IA de l'usine repose sur une pile de paquets externes, chacun spécialiste de son domaine :

- **NumPy** pour calculer sur de grands tableaux de nombres ;
- **Pandas** pour manipuler des tableaux de données, comme un tableur programmable ;
- **scikit-learn** pour l'apprentissage automatique classique ;
- **PyTorch** pour les réseaux de neurones ;
- **FastAPI** pour exposer le modèle par une API web.

Leurs versions exactes sont notées dans le `requirements.txt` du projet. Ainsi, le serveur de l'usine exécute exactement le même code que celui qui a été testé, et l'expérience de la semaine dernière peut être rejouée à l'identique.

## En résumé {#resume}
- Un **module** est un fichier de code réutilisable ; la **bibliothèque standard** est fournie avec Python.
- `import math` puis `math.sqrt()` ; `from math import sqrt` ; `import pandas as pd` donne un alias.
- `statistics`, `random`, `datetime`, `collections.Counter` : des trésors tout prêts. La médiane résiste aux valeurs aberrantes.
- `random.seed(n)` rend le hasard **reproductible**, indispensable pour des expériences honnêtes.
- `if __name__ == "__main__":` contient le code à exécuter seulement quand on lance le fichier directement.
- `pip install` installe un paquet, dans un **environnement virtuel** par projet ; `requirements.txt` fige les versions.

Prochain chapitre : la programmation orientée objet, la façon dont sont construites toutes ces bibliothèques.
