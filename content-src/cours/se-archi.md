## Le plat de spaghettis {#pourquoi}
Au début, le registre tenait dans un seul fichier de cent lignes. Puis on a ajouté l'export CSV, les alertes, les statistiques, la base de données, les droits des opérateurs... Un an plus tard, le fichier fait 4 000 lignes. La route HTTP calcule la cadence, écrit du SQL, envoie un e-mail et formate un PDF. Changer le format d'une date casse l'envoi des alertes. Personne n'ose plus rien toucher.

Les développeurs ont un nom pour ce genre de code : le **plat de spaghettis**. Tout est emmêlé avec tout.

L'**architecture logicielle** (*software architecture*), c'est l'art d'organiser un programme en **parties** qui ont chacune un rôle clair, et de décider **comment elles communiquent**. Une bonne architecture rend le code :

- **compréhensible** : on sait où chercher ;
- **testable** : on vérifie chaque partie séparément ;
- **modifiable** : on change une partie sans casser les autres.

C'est ici que ton futur métier commence vraiment : un architecte IA fait exactement ce travail, à l'échelle de systèmes entiers.

## Les couches : chacun son métier {#couches}
L'organisation la plus classique découpe une application en **couches** (*layers*), empilées :

1. la **couche de présentation**, ici l'**API** : elle reçoit les requêtes HTTP, vérifie leur forme et renvoie les réponses. Elle ne contient aucune règle de l'usine ;
2. la **couche service**, ou **métier** : elle applique les règles de l'usine (une pièce hors tolérance est rejetée, la cadence se calcule ainsi, une alerte part au-delà de 5 % de rejets) ;
3. la **couche d'accès aux données** : elle lit et écrit dans la base. C'est le seul endroit où l'on trouve du SQL.

Chaque couche ne parle qu'à celle du dessous : l'API appelle le service, le service appelle l'accès aux données. Jamais l'inverse.

:::exemple
Au restaurant, le serveur prend la commande en salle (la présentation), le cuisinier prépare le plat selon la recette (le métier), le magasinier gère la réserve (les données). Le serveur ne cuisine pas, et le cuisinier ne vient pas prendre les commandes. Si on change de fournisseur, seul le magasinier est concerné.
:::

## Une seule responsabilité {#responsabilite}
À l'intérieur des couches, chaque module, chaque classe et chaque fonction devrait avoir **une seule responsabilité** : une seule raison de changer. C'est le principe que tu appliquais déjà avec les fonctions courtes qui font une seule chose.

Deux mots résument une bonne découpe :

- **forte cohésion** (*cohesion*) : ce qui est dans un même module va ensemble. Le module `alertes.py` ne contient que ce qui concerne les alertes ;
- **faible couplage** (*coupling*) : les modules dépendent peu les uns des autres. On peut modifier l'un sans devoir modifier les autres.

Le plat de spaghettis, c'est l'inverse : une cohésion faible (tout est partout) et un couplage fort (tout dépend de tout).

## Dépendre d'un contrat, pas d'un détail {#interfaces}
Le service a besoin d'enregistrer des pièces. Doit-il savoir que c'est dans PostgreSQL, dans la table `pieces`, avec telle requête SQL ? Non ! Il a seulement besoin de « quelque chose qui sait enregistrer une pièce ». Ce « quelque chose », défini par les méthodes qu'il offre, s'appelle une **interface** : un contrat, comme celui d'une API.

Et plutôt que de créer lui-même sa connexion à la base, le service **reçoit** son dépôt de données en paramètre. C'est l'**injection de dépendance** (*dependency injection*) :

```python
class DepotMemoire:
    """Un dépôt qui garde les pièces en mémoire : parfait pour les tests."""
    def __init__(self):
        self.pieces = []

    def ajouter(self, piece):
        self.pieces.append(piece)
        return len(self.pieces)

def enregistrer_piece(depot, longueur):
    """Le service : il applique la règle, puis confie la pièce au dépôt, quel qu'il soit."""
    verdict = "conforme" if abs(longueur - 100) <= 0.5 else "rejet"
    return depot.ajouter({"longueur": longueur, "verdict": verdict})

depot = DepotMemoire()
print(enregistrer_piece(depot, 100.2), depot.pieces)
```

En production, on passe au service un `DepotPostgres`, qui a les **mêmes méthodes** mais écrit en SQL. Dans les tests, on passe un `DepotMemoire`, sans base de données ni réseau : les tests sont instantanés. Le service, lui, ne voit pas la différence. Le jour où l'usine change de base, on écrit un nouveau dépôt, et le service ne bouge pas d'une ligne.

## Quelques principes qui sauvent {#principes}
Les développeurs se transmettent quelques maximes, souvent sous forme d'acronymes :

- **DRY** (*Don't Repeat Yourself*) : ne pas dupliquer la même logique. Une règle écrite à deux endroits finit toujours par diverger ;
- **KISS** (*Keep It Simple, Stupid*) : garder la solution la plus simple qui marche ;
- **YAGNI** (*You Aren't Gonna Need It*) : ne pas coder aujourd'hui ce dont on aura « peut-être » besoin un jour. Il y a de fortes chances que ce jour n'arrive jamais, ou que le besoin soit différent ;
- **séparation des préoccupations** (*separation of concerns*) : chaque partie s'occupe d'un seul aspect du problème.

:::archi
Un jour, j'ai construit un système de plugins ultra-flexible pour pouvoir changer la couleur de mes yeux. Il m'a fallu trois semaines. Je ne l'ai utilisé qu'une fois. YAGNI. L'architecture, c'est aussi savoir ne pas en faire trop.
:::

## Isoler la logique : le cœur pur {#pur}
Une fonction **pure** ne fait que calculer : son résultat dépend seulement de ses paramètres, et elle n'a aucun **effet de bord** (*side effect*) : elle n'affiche rien, ne lit aucun fichier, n'appelle aucun réseau, ne modifie rien autour d'elle.

```python
def verdict(longueur, cible=100, tolerance=0.5):
    return "conforme" if abs(longueur - cible) <= tolerance else "rejet"

print(verdict(100.2), verdict(100.6))   # conforme rejet
```

Les fonctions pures sont un bonheur : faciles à comprendre, à tester (une entrée, une sortie attendue), à réutiliser. La stratégie gagnante consiste à mettre **toutes les règles métier** dans des fonctions pures, au cœur du programme, et à repousser les entrées-sorties (HTTP, base, fichiers) à la **périphérie**, dans des couches fines. On parle parfois d'architecture **hexagonale** : un cœur métier pur, entouré d'adaptateurs vers le monde extérieur.

## Séparer la configuration du code {#configuration}
Le seuil d'alerte, l'adresse de la base, le mot de passe de la base, la clé de l'API météo : ces valeurs **changent d'un environnement à l'autre** (ton ordinateur, le serveur de test, la production) alors que le code, lui, est le même partout. On les sort donc du code, dans la **configuration** : des **variables d'environnement** ou un fichier de configuration.

Pour les secrets, c'est même une obligation : un mot de passe écrit dans le code finit dans Git, donc dans l'historique, donc potentiellement entre de mauvaises mains. Le chapitre sur le déploiement montrera comment faire.

## Dessiner l'architecture {#schemas}
Une architecture se **dessine** : des boîtes pour les composants, des flèches pour les échanges, en précisant ce qui circule (« requête HTTP », « SQL »). Un bon schéma vaut mieux qu'un long discours, et se discute en équipe.

Une méthode populaire, le modèle **C4**, propose plusieurs niveaux de zoom, comme une carte :

1. le **contexte** : le système et ce qui l'entoure (les opérateurs, l'ERP de l'usine, les caméras) ;
2. les **conteneurs** : les grandes pièces techniques (l'API, la base, le tableau de bord) ;
3. les **composants** : l'intérieur d'une pièce (les couches, les modules).

Et chaque décision importante (« pourquoi PostgreSQL et pas une base NoSQL ? ») mérite d'être écrite, avec ses raisons. Tu verras comment dans le dernier monde, avec les dossiers de décision.

## Dans l'usine Atlas : le registre en couches {#usine}
Le registre a été réorganisé :

```text
registre/
├── api.py        # couche présentation : les routes FastAPI, rien d'autre
├── service.py    # couche métier : verdicts, cadences, alertes (fonctions pures)
├── depot.py      # couche données : DepotPostgres, le seul fichier avec du SQL
├── config.py     # lecture de la configuration (seuils, adresse de la base)
└── tests/        # tests du service avec un DepotMemoire, tests de l'API avec TestClient
```

Résultat : les règles métier se testent en quelques millisecondes, sans base. Le jour où l'usine a voulu ajouter un deuxième canal d'entrée (des fichiers déposés par les machines anciennes), il a suffi d'écrire un petit lecteur qui appelle **le même** service : les règles n'ont pas été dupliquées. Et quand un bug touche les cadences, tout le monde sait qu'il faut regarder `service.py`.

## En résumé {#resume}
- L'**architecture logicielle** organise un programme en parties au rôle clair, qui communiquent selon des règles précises.
- Trois **couches** classiques : présentation (API), service (règles métier), accès aux données ; chacune n'appelle que celle du dessous.
- Une **seule responsabilité** par élément ; **forte cohésion**, **faible couplage**.
- Dépendre d'une **interface**, et recevoir ses dépendances en paramètre (**injection de dépendance**) : on peut les remplacer, par exemple dans les tests.
- DRY, KISS, YAGNI : simple, sans duplication, sans prévoir l'improbable.
- Règles métier dans des **fonctions pures** ; configuration et secrets hors du code.

Prochain chapitre : Docker, pour emballer ton application avec tout ce dont elle a besoin.
