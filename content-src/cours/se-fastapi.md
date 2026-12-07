## Transformer tes fonctions en service {#pourquoi}
Tu sais écrire des fonctions Python, et tu sais à quoi ressemble une bonne API. Il reste à relier les deux : rendre tes fonctions **accessibles sur le réseau**, pour que d'autres programmes puissent les appeler en HTTP.

Pour ça, on utilise un **framework** (*cadre de développement*) : une bibliothèque qui s'occupe de toute la mécanique (écouter sur un port, lire les requêtes, fabriquer les réponses) et te laisse écrire seulement ta logique. En Python, le plus apprécié pour les API s'appelle **FastAPI**. Il est rapide, moderne, et il a deux super-pouvoirs : il **valide** les données tout seul, et il **documente** ton API automatiquement.

On l'installe dans l'environnement virtuel du projet :

```text
pip install "fastapi[standard]"
```

:::attention
FastAPI ne fait pas partie de la bibliothèque standard : le Python intégré à l'académie ne peut pas lancer les exemples marqués « python · fastapi ». Lis-les attentivement, puis essaie-les sur ton ordinateur, dans un environnement virtuel. Les exercices, eux, ne demandent que du Python standard.
:::

## Ta première API en dix lignes {#premiere}
Voici une API complète, dans un fichier `main.py` :

```python fastapi
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def accueil():
    return {"message": "Bienvenue sur le registre de l'usine Atlas"}

@app.get("/machines")
def lister_machines():
    return ["presse-01", "four-02", "robot-03"]
```

On la lance dans un terminal, depuis le dossier du projet :

```text
fastapi dev main.py
```

FastAPI démarre un serveur sur `http://127.0.0.1:8000`. Ouvre cette adresse dans ton navigateur : tu reçois du JSON. Tu viens de créer un service web.

Et ce `@app.get("/")` posé au-dessus de la fonction ? C'est un **décorateur** (*decorator*) : une étiquette qui enregistre la fonction auprès de FastAPI. Elle dit : « quand une requête **GET** arrive sur le chemin **/**, appelle cette fonction ». La valeur renvoyée, un dictionnaire ou une liste, est **automatiquement convertie en JSON**. Il existe bien sûr `@app.post`, `@app.put` et `@app.delete`.

## Les annotations de type {#types}
Le premier super-pouvoir de FastAPI repose sur une fonctionnalité de Python que tu n'as pas encore vue : les **annotations de type** (*type hints*). On peut indiquer le type attendu de chaque paramètre, et celui de la valeur renvoyée :

```python
def cadence(pieces: int, heures: float) -> float:
    return round(pieces / heures, 1)

print(cadence(1437, 7.0))       # 205.3
print(cadence.__annotations__)  # les annotations sont rangées dans la fonction
```

`pieces: int` se lit « pieces est un entier », et `-> float` « renvoie un décimal ». Python lui-même **n'applique pas** ces annotations : elles servent de documentation, et aux outils qui les lisent. Ton éditeur s'en sert pour te prévenir d'une erreur... et FastAPI s'en sert pour valider les requêtes.

## Paramètres de chemin et de requête {#parametres}
Pour un **paramètre de chemin**, on écrit son nom entre accolades dans le chemin, et on le reçoit comme paramètre de la fonction :

```python fastapi
@app.get("/pieces/{piece_id}")
def lire_piece(piece_id: int):
    return {"id": piece_id, "machine": "presse-01"}
```

Grâce à l'annotation `int`, FastAPI **convertit** le texte « 42 » de l'URL en entier 42. Et si quelqu'un demande `/pieces/abc`, il répond tout seul par une erreur **422**, avec une explication : « abc n'est pas un entier valide ». Tu n'as pas écrit une seule ligne de validation.

Les paramètres de la fonction qui ne figurent pas dans le chemin deviennent des **paramètres de requête**. S'ils ont une valeur par défaut, ils sont facultatifs :

```python fastapi
@app.get("/pieces")
def lister_pieces(machine: str | None = None, limite: int = 50):
    # GET /pieces?machine=four&limite=10 donne machine="four" et limite=10
    return {"machine": machine, "limite": limite}
```

L'annotation `str | None` signifie « un texte, ou rien ».

## Valider le corps avec Pydantic {#pydantic}
Pour les données envoyées dans le corps d'un POST, FastAPI s'appuie sur la bibliothèque **Pydantic**. On décrit la forme attendue des données avec une **classe**, comme au chapitre sur la programmation orientée objet :

```python fastapi
from pydantic import BaseModel, Field

class Piece(BaseModel):
    machine: str
    longueur: float = Field(gt=0)   # doit être strictement positive
    conforme: bool = True           # facultatif : True par défaut

@app.post("/pieces", status_code=201)
def creer_piece(piece: Piece):
    return {"id": 43, **piece.model_dump()}
```

Quand une requête arrive, FastAPI lit le JSON, vérifie chaque champ (présent ? bon type ? positif ?), puis te donne un objet `piece` propre, avec `piece.machine`, `piece.longueur`... Si quoi que ce soit cloche, il renvoie un **422** qui détaille chaque erreur. La fonction de validation écrite à la main au chapitre précédent ? Pydantic la fait pour toi.

`status_code=201` choisit le code renvoyé en cas de succès : une création mérite un 201, pas un simple 200. Quant à `model_dump()`, il transforme l'objet en dictionnaire, et `**` déverse ce dictionnaire dans le nouveau.

## Renvoyer une erreur : HTTPException {#erreurs}
Quand la requête est valide mais impossible à satisfaire (une pièce qui n'existe pas, par exemple), on **lève** une exception spéciale, `HTTPException`, comme au chapitre sur les erreurs :

```python fastapi
from fastapi import HTTPException

PIECES = {42: {"id": 42, "machine": "presse-01"}}

@app.get("/pieces/{piece_id}")
def lire_piece(piece_id: int):
    if piece_id not in PIECES:
        raise HTTPException(status_code=404, detail="pièce introuvable")
    return PIECES[piece_id]
```

FastAPI attrape l'exception et la transforme en réponse HTTP : le code 404, et le corps `{"detail": "pièce introuvable"}`.

## La documentation automatique {#docs}
Le deuxième super-pouvoir : ouvre `http://127.0.0.1:8000/docs`. Tu y trouves la **documentation interactive** de ton API, générée à partir de ton code : chaque endpoint, ses paramètres, la forme du corps attendu, les réponses possibles. Un bouton « Try it out » permet même de l'essayer directement depuis le navigateur.

Derrière cette page, FastAPI publie le contrat de l'API dans un format standard, **OpenAPI**, sur `/openapi.json`. D'autres outils savent lire ce contrat, par exemple pour générer automatiquement un client dans un autre langage.

:::archi
Une documentation écrite à la main est toujours en retard d'une version. Celle-ci est générée depuis le code : elle ne peut pas mentir. J'aimerais avoir la même chose pour mes promesses de ranger mon atelier.
:::

## Dans l'usine Atlas : le registre prend vie {#usine}
Voici le cœur de l'API du registre de production, version 1. Les pièces sont gardées dans un dictionnaire en mémoire : c'est provisoire, une vraie base de données prendra le relais dans deux chapitres.

```python fastapi
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Registre de production Atlas")
REGISTRE = {}

class Piece(BaseModel):
    machine: str
    longueur: float = Field(gt=0)

@app.post("/v1/pieces", status_code=201)
def creer_piece(piece: Piece):
    piece_id = len(REGISTRE) + 1
    REGISTRE[piece_id] = {"id": piece_id, **piece.model_dump()}
    return REGISTRE[piece_id]

@app.get("/v1/pieces/{piece_id}")
def lire_piece(piece_id: int):
    if piece_id not in REGISTRE:
        raise HTTPException(status_code=404, detail="pièce introuvable")
    return REGISTRE[piece_id]
```

Moins de vingt lignes, et le registre accepte des pièces, refuse les données invalides, répond 404 quand il faut, et publie sa documentation. Les postes des opérateurs peuvent déjà s'y connecter.

## En résumé {#resume}
- **FastAPI** transforme des fonctions Python en API web ; on le lance avec `fastapi dev main.py`.
- Un **décorateur** comme `@app.get("/machines")` relie un endpoint à une fonction ; un dictionnaire renvoyé devient du JSON.
- Les **annotations de type** (`piece_id: int`) servent à FastAPI pour convertir et valider : en cas d'échec, **422**.
- Une classe **Pydantic** (`class Piece(BaseModel)`) décrit et valide le corps JSON.
- `raise HTTPException(status_code=404, detail=...)` renvoie une erreur HTTP.
- `/docs` affiche la documentation interactive, générée depuis le code (contrat OpenAPI).

Prochain chapitre : SQL, pour interroger les données d'une vraie base.
