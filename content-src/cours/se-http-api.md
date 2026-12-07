## Une API, c'est un contrat {#contrat}
Dans le premier monde, tu as découvert HTTP en tant qu'**utilisateur** : un navigateur qui demande, un serveur qui répond. Dans ce chapitre, tu passes de l'autre côté du comptoir : tu vas apprendre à **concevoir** une API.

Une **API** (*Application Programming Interface*) est la porte d'entrée d'un programme pour les autres programmes. Elle fonctionne comme un **contrat** :

- voici les requêtes que j'accepte ;
- voici ce que tu dois m'envoyer ;
- voici ce que je te répondrai, y compris en cas d'erreur.

Le client n'a pas besoin de savoir comment le serveur fonctionne à l'intérieur, quel langage il utilise ou comment il range ses données. Il lui suffit de respecter le contrat. C'est exactement comme une fonction : tu connais ses paramètres et sa valeur de retour, pas son code.

:::retenir
Un contrat qui change casse ses clients. Ajouter un champ dans une réponse ne gêne personne ; renommer ou supprimer un champ casse tous les programmes qui l'utilisaient. Une API se conçoit avec soin, et se fait évoluer avec prudence.
:::

## Penser en ressources : le style REST {#ressources}
La façon la plus répandue de concevoir une API web s'appelle **REST** (*REpresentational State Transfer*). Son idée centrale : l'API expose des **ressources** (des choses : des machines, des pièces, des mesures), désignées par des **chemins**, et on agit sur elles avec les **méthodes HTTP**.

- Les chemins sont des **noms**, au pluriel : `/machines`, `/pieces`.
- Une ressource précise se désigne par son identifiant : `/machines/presse-01`.
- Les ressources liées s'emboîtent : `/machines/presse-01/mesures`.
- Le **verbe** n'est pas dans le chemin : c'est la méthode qui le porte.

| À éviter | Style REST |
|---|---|
| `GET /getMachine?nom=presse-01` | `GET /machines/presse-01` |
| `POST /supprimerPiece/42` | `DELETE /pieces/42` |
| `GET /machines/afficherToutes` | `GET /machines` |

## Les endpoints d'une API {#endpoints}
Un **endpoint** (point d'accès) est une combinaison d'une **méthode** et d'un **chemin**. Voici les endpoints classiques d'une ressource « pièces » :

| Endpoint | Rôle | Réponse en cas de succès |
|---|---|---|
| `GET /pieces` | lister les pièces | 200 et la liste |
| `POST /pieces` | créer une pièce | 201 et la pièce créée |
| `GET /pieces/42` | lire la pièce 42 | 200 et la pièce |
| `PUT /pieces/42` | remplacer la pièce 42 | 200 et la pièce modifiée |
| `DELETE /pieces/42` | supprimer la pièce 42 | 204, sans contenu |

Deux sortes de paramètres complètent les chemins :

- les **paramètres de chemin** désignent **une** ressource : le `42` de `/pieces/42` ;
- les **paramètres de requête** (*query parameters*), après le `?`, **filtrent** ou **paginent** une liste : `GET /pieces?machine=presse-01&limite=50`.

:::astuce
Une liste peut contenir des millions d'éléments. Une API sérieuse ne renvoie jamais tout d'un coup : elle **pagine**, avec des paramètres comme `limite` et `page`, et une limite par défaut raisonnable.
:::

## Le corps JSON et sa validation {#corps}
Pour créer ou modifier une ressource, le client envoie ses données dans le **corps** de la requête, en JSON :

```text
POST /pieces
Content-Type: application/json

{"machine": "presse-01", "longueur": 100.2, "conforme": true}
```

Règle d'or : le serveur ne fait **jamais confiance** aux données reçues. Un client peut oublier un champ, envoyer du texte à la place d'un nombre, ou être malveillant. Avant de traiter une requête, on **valide** son corps : champs obligatoires présents, bons types, valeurs plausibles.

```python
def valider(donnees):
    erreurs = []
    if "machine" not in donnees:
        erreurs.append("machine manquante")
    if not isinstance(donnees.get("longueur"), (int, float)):
        erreurs.append("longueur : un nombre est attendu")
    return erreurs

print(valider({"machine": "presse-01", "longueur": 100.2}))   # []
print(valider({"longueur": "cent"}))   # deux erreurs
```

La fonction `isinstance(valeur, types)` répond à la question « cette valeur est-elle de ce type ? ». Ici, `(int, float)` accepte un entier ou un décimal.

Si la validation échoue, le serveur répond avec un code d'erreur et un corps qui **explique** le problème. Un message comme « longueur : un nombre est attendu » fait gagner une heure au développeur du client.

## Choisir le bon code de statut {#codes}
Tu connais les familles de codes. Côté concepteur, il faut choisir le plus précis :

| Situation | Code |
|---|---|
| lecture réussie | 200 OK |
| ressource créée | 201 Created |
| suppression réussie, rien à renvoyer | 204 No Content |
| requête mal formée, JSON illisible | 400 Bad Request |
| client non identifié / identifié mais sans droit | 401 Unauthorized / 403 Forbidden |
| ressource inexistante | 404 Not Found |
| méthode non prévue sur ce chemin | 405 Method Not Allowed |
| conflit, par exemple un doublon | 409 Conflict |
| JSON lisible mais données invalides | 422 Unprocessable Entity |
| trop de requêtes | 429 Too Many Requests |
| bug du serveur | 500 Internal Server Error |

Et un corps d'erreur toujours de la même forme, par exemple `{"erreur": "longueur invalide", "champ": "longueur"}`, pour que les clients puissent le traiter automatiquement.

## Réessayer sans risque : l'idempotence {#idempotence}
Sur un réseau, une requête peut échouer sans qu'on sache si le serveur l'a traitée. Le client réessaie... mais est-ce dangereux ?

Une méthode est **idempotente** quand la répéter donne le même résultat que l'exécuter une seule fois :

- `GET` lit sans rien changer : on peut le répéter à volonté ;
- `PUT /pieces/42` remplace la pièce 42 par le même contenu : deux fois ou une, le résultat est identique ;
- `DELETE /pieces/42` : une fois supprimée, elle reste supprimée ;
- `POST /pieces`, lui, **n'est pas** idempotent : l'envoyer deux fois crée **deux** pièces !

C'est pour ça que les API sérieuses protègent leurs POST importants avec une **clé d'idempotence** : un identifiant unique envoyé avec la requête, qui permet au serveur de reconnaître et d'ignorer un doublon. Imagine un paiement envoyé deux fois à cause d'un réseau capricieux...

## Appeler une API depuis Python {#client}
Côté client, la bibliothèque la plus utilisée s'appelle `requests` (à installer avec pip). Voici un appel typique :

```python requests
import requests

reponse = requests.get(
    "https://api.atlas-usine.fr/v1/pieces",
    params={"machine": "presse-01", "limite": 50},   # devient ?machine=presse-01&limite=50
    headers={"Authorization": "Bearer MA_CLE"},       # la clé va dans un en-tête
    timeout=5,                                        # jamais d'appel sans délai maximal
)
if reponse.status_code == 200:
    pieces = reponse.json()      # le corps JSON, transformé en liste ou en dictionnaire
else:
    print("Erreur", reponse.status_code, reponse.text)
```

Trois réflexes de professionnel :

- toujours un **délai maximal** (`timeout`) : sans lui, un serveur muet bloque ton programme pour toujours ;
- toujours **vérifier le code de statut** avant d'utiliser la réponse ;
- la **clé d'API** va dans un **en-tête**, jamais dans l'URL : les URL sont écrites dans les journaux des serveurs, où n'importe qui pourrait la lire. Et elle ne figure jamais dans le code : on la lit dans une variable d'environnement.

## Dans l'usine Atlas : l'API du registre {#usine}
Le registre de production expose une API. Les postes des opérateurs l'utilisent pour enregistrer les pièces contrôlées, le tableau de bord pour afficher la production, et bientôt l'IA de contrôle qualité pour y écrire ses verdicts.

Ses chemins commencent par `/v1/` : c'est la **version** du contrat. Le jour où un changement incompatible devient nécessaire, l'équipe publie une `/v2/`, et laisse la `/v1/` en service le temps que tous les clients migrent. Personne n'est cassé du jour au lendemain.

## En résumé {#resume}
- Une **API** est un contrat entre programmes : requêtes acceptées, données attendues, réponses promises.
- Style **REST** : des **ressources** au pluriel (`/pieces`, `/pieces/42`), le verbe porté par la méthode.
- Un **endpoint** = une méthode + un chemin. Paramètres de chemin pour désigner, paramètres de requête pour filtrer et paginer.
- On **valide** toujours le corps JSON reçu, et on explique les erreurs.
- Codes précis : 201 créé, 204 sans contenu, 404 introuvable, 405 méthode non prévue, 422 données invalides.
- GET, PUT et DELETE sont **idempotents** ; POST ne l'est pas.
- Côté client : un `timeout`, la vérification du code, la clé dans un en-tête.

Prochain chapitre : construire ta propre API en Python, avec FastAPI.
