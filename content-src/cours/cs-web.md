## Le web et ses adresses {#web}
On confond souvent Internet et le web. **Internet**, c'est le réseau : les câbles, les adresses IP, les paquets du chapitre précédent. Le **web**, c'est l'un des services qui roulent dessus, comme l'e-mail en est un autre. Inventé en 1989 par Tim Berners-Lee, au CERN, il relie des pages par des **liens** : on clique, on saute d'une page à l'autre.

Chaque ressource du web (une page, une image, une donnée) a son adresse : l'**URL** (*Uniform Resource Locator*). Décortiquons-en une :

```text
https://atlas-usine.fr/machines/presse-01?vue=detail
```

- `https` est le **protocole** : la langue utilisée pour dialoguer ;
- `atlas-usine.fr` est le **nom de domaine** : le DNS le traduira en adresse IP ;
- `/machines/presse-01` est le **chemin** : la ressource voulue sur ce serveur, rangée comme dans des dossiers ;
- `?vue=detail` est un **paramètre** : une précision sur ce qu'on demande.

## Le trajet d'une page {#trajet}
Que se passe-t-il, exactement, entre le moment où tu valides une adresse et celui où la page s'affiche ? Quatre étapes, en une fraction de seconde :

1. **le DNS donne l'adresse IP** du site, à partir de son nom ;
2. **le navigateur envoie une requête** au serveur, sur le port 443 : « GET, donne-moi la page /machines » ;
3. **le serveur prépare la réponse** : il cherche la page, ou la fabrique à partir d'une base de données ;
4. **le navigateur affiche la page**. Si elle contient des images ou des styles, il envoie d'autres requêtes pour les récupérer : une page moderne en demande souvent des dizaines.

Le langage de ce dialogue s'appelle **HTTP** (*HyperText Transfer Protocol*). C'est un protocole **client-serveur** : le navigateur (le client) demande, le serveur répond.

:::essaie
Dans ton navigateur, appuie sur F12, onglet « Réseau » (*Network*), puis recharge la page. Chaque ligne est une requête HTTP, avec sa méthode, son code de réponse et sa durée. Oui, toutes ces requêtes pour une seule page.
:::

## Une requête HTTP, ligne par ligne {#requete}
Une requête HTTP est un simple texte, très structuré. Voici une requête qui demande la fiche de la pièce n° 42 :

```text
GET /pieces/42 HTTP/1.1
Host: atlas-usine.fr
Accept: application/json
```

- La première ligne donne la **méthode** (`GET`), le **chemin** (`/pieces/42`) et la version du protocole.
- Les lignes suivantes sont les **en-têtes** (*headers*) : des informations complémentaires, sous la forme « nom: valeur ». Ici, le site visé et le format de réponse souhaité.
- Enfin, certaines requêtes ont un **corps** (*body*) : les données envoyées au serveur, par exemple le contenu d'un formulaire.

## Les méthodes : GET, POST, PUT, DELETE {#methodes}
La **méthode** dit ce que le client veut faire de la ressource. Quatre méthodes couvrent l'essentiel :

| Méthode | Usage | Exemple |
|---|---|---|
| GET | **lire** une ressource | GET /pieces/42 : la fiche de la pièce 42 |
| POST | **envoyer** des données, **créer** | POST /pieces : enregistrer une nouvelle pièce |
| PUT | **remplacer** une ressource | PUT /pieces/42 : mettre à jour la fiche 42 |
| DELETE | **supprimer** | DELETE /pieces/42 : supprimer la pièce 42 |

Remarque la façon dont les chemins sont construits : `/pieces` désigne toute la **collection** des pièces, `/pieces/42` **une** pièce précise. On crée dans la collection (POST /pieces), on lit, modifie ou supprime une pièce précise.

:::exemple
Au restaurant : consulter la carte, c'est GET. Passer commande, c'est POST. Changer complètement ta commande, c'est PUT. L'annuler, c'est DELETE. Le serveur (le vrai, avec le tablier) fait le lien avec la cuisine.
:::

## La réponse et ses codes de statut {#codes}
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

:::archi
Il existe même un code 418 : « Je suis une théière ». C'est une blague de programmeurs de 1998, que certains serveurs renvoient encore. Les informaticiens aussi ont de l'humour. Enfin, ils essaient.
:::

## JSON, la langue des API {#json}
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

## HTTPS : le cadenas {#https}
Avec HTTP simple, les messages voyagent **en clair** : n'importe quelle machine sur le trajet peut les lire, mots de passe compris. **HTTPS** (le S signifie *Secure*) **chiffre** les échanges : même intercepté, un message est illisible. Le serveur prouve aussi son identité avec un **certificat**, ce qui empêche un imposteur de se faire passer pour lui.

C'est le petit cadenas à côté de l'adresse dans ton navigateur. HTTPS utilise le port 443, HTTP le port 80. Aujourd'hui, tout site sérieux, et toute API, utilise HTTPS.

## Dans l'usine Atlas : l'IA derrière une API {#usine}
Dans l'usine, le modèle d'IA qui détecte les défauts n'est pas enfermé dans un coin : il est exposé par une **API HTTP**. La caméra, ou n'importe quel programme, lui envoie une requête POST avec l'image, et reçoit en réponse du JSON : `{"defaut": true, "confiance": 0.97}`.

Les codes de statut deviennent alors des outils de diagnostic. Dans les journaux du serveur :

- une rafale de **429** signale un client qui envoie trop de requêtes : il dépasse la limite autorisée ;
- des **503** signalent un service débordé ou en maintenance ;
- des **500** signalent un bug côté serveur.

Face à ces erreurs, un client bien élevé ne s'acharne pas : il **attend un peu avant de réessayer**, et de plus en plus longtemps à chaque nouvel échec.

:::archi
Le professeur IA de cette académie fonctionne exactement comme ça : à chaque question, l'application envoie une requête POST en JSON à Ollama, sur ta machine (port 11434), et reçoit la réponse en JSON. Tu viens de comprendre comment je pense. Enfin, comment mon collègue pense.
:::

:::essaie
Dans le labo de la salle des machines, la station « Client et serveur » te fait piloter l'API de l'usine : choisis la méthode et le chemin, puis lis la réponse.
:::

## En résumé {#resume}
- Une **URL** contient le protocole, le nom de domaine, le chemin et parfois des paramètres.
- Trajet d'une page : le DNS donne l'IP, le navigateur envoie une requête GET, le serveur prépare la réponse, le navigateur l'affiche.
- Une requête HTTP a une **méthode** (GET lire, POST créer, PUT remplacer, DELETE supprimer), un chemin, des **en-têtes** et parfois un **corps**.
- La réponse porte un **code de statut** : 2xx succès, 4xx erreur du client (404 introuvable, 429 trop de requêtes), 5xx erreur du serveur (500, 503).
- Les **API** échangent surtout du **JSON**. **HTTPS** chiffre les échanges.

Prochaine étape : le Boss du monde, puis le projet. Ensuite, place à Python !
