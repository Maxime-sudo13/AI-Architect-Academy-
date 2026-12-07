## Un modèle derrière une API {#principe}
Discuter avec un assistant dans une fenêtre de chat, c'est bien. Mais pour construire une application (classer des tickets, résumer des rapports, piloter un agent), ton **programme** doit parler au modèle. Il le fait à travers une **interface de programmation**, une **API**, exactement comme celles du monde sur le génie logiciel : une requête HTTP `POST`, avec un corps en JSON, et une réponse en JSON.

Les fournisseurs de modèles (Anthropic pour Claude, OpenAI, Google, Mistral...) proposent chacun leur API, avec de petites différences de format, mais les mêmes principes. Et un modèle local fonctionne pareil : le professeur IA de cette académie envoie ses questions à Ollama, sur ta machine, par une requête `POST` à l'adresse `http://127.0.0.1:11434/api/chat`.

Pour simplifier le code, on utilise souvent la bibliothèque officielle du fournisseur, son **SDK** (*Software Development Kit*), qui fabrique les requêtes HTTP pour toi.

## Le format des messages {#messages}
Une conversation est envoyée sous forme d'une **liste de messages**, chacun avec un **rôle** et un contenu :

- `system` : les consignes générales (le prompt système du chapitre précédent ; certaines API le passent dans un champ à part) ;
- `user` : les messages de l'utilisateur ;
- `assistant` : les réponses précédentes du modèle.

```python
historique = [
    {"role": "system", "content": "Tu es l'assistant de maintenance de l'usine Atlas."},
    {"role": "user", "content": "La presse 01 vibre depuis ce matin."},
    {"role": "assistant", "content": "Depuis quand exactement, et la vibration augmente-t-elle ?"},
]
historique.append({"role": "user", "content": "Depuis le changement de moule, et oui, elle augmente."})
print(len(historique), historique[-1]["role"])   # 4 user
```

Point essentiel : le modèle n'a **aucune mémoire** entre deux appels. À chaque appel, il faut lui renvoyer **tout l'historique des messages** utile. C'est le programme qui garde la conversation, pas le modèle. Conséquence : plus la conversation est longue, plus chaque appel coûte cher en tokens. Les applications résument ou coupent les vieux messages.

## Les paramètres {#parametres}
En plus des messages, chaque requête précise des **paramètres** :

- le **modèle** à utiliser : un gros modèle pour les tâches difficiles, un petit pour les simples ;
- le **nombre maximal de tokens** à générer : un garde-fou contre les réponses interminables, et donc contre les factures surprises ;
- la **température**, vue au monde précédent : basse pour des réponses fiables et reproductibles ;
- des **séquences d'arrêt** : du texte qui interrompt la génération quand il apparaît.

La facture se calcule en **tokens**, avec des prix différents pour les tokens d'**entrée** (ce que tu envoies) et de **sortie** (ce que le modèle écrit, souvent plusieurs fois plus cher), en général exprimés par million de tokens :

```python
def cout(tokens_entree, tokens_sortie, prix_entree, prix_sortie):
    return round(tokens_entree * prix_entree / 1e6 + tokens_sortie * prix_sortie / 1e6, 4)

# 2 000 tokens envoyés, 500 reçus, à 3 € et 15 € le million
print(cout(2000, 500, 3, 15))           # 0.0135 € par appel
print(cout(2000, 500, 3, 15) * 30000)   # environ 405 € pour 30 000 appels par mois
```

Un centime par appel, ça paraît dérisoire... jusqu'à ce qu'on multiplie par le nombre d'appels. Un architecte estime toujours le coût mensuel **avant** de lancer un service.

## Recevoir la réponse au fil de l'eau : le streaming {#streaming}
Un modèle génère sa réponse token par token, et une longue réponse peut prendre une dizaine de secondes. Attendre la fin pour tout afficher d'un coup donne l'impression d'une application figée.

Avec la **diffusion en continu** (*streaming*), l'API envoie les tokens **au fur et à mesure** de leur génération, en petits morceaux. L'interface les affiche immédiatement : l'utilisateur commence à lire après quelques centaines de millisecondes. Le temps total ne change pas, mais l'attente perçue fond. Techniquement, la réponse HTTP reste ouverte et livre une suite de petits messages : des événements serveur (*server-sent events*), ou une ligne JSON par morceau, comme le fait Ollama pour le professeur de l'académie.

## Les appels d'outils {#outils}
Un modèle seul ne peut ni lire un capteur, ni consulter une base de données, ni créer un ticket. Les API modernes lui permettent de **demander** une action, par un **appel d'outil** (*tool call*, ou *function calling*) :

1. le programme décrit à l'API les **outils** disponibles : un nom, une description, et les paramètres attendus, sous forme de schéma JSON ;
2. quand le modèle juge qu'un outil l'aide, il ne répond pas par du texte, mais par une **demande d'appel** : le nom de l'outil et ses arguments, en JSON ;
3. le **programme** exécute l'outil (le modèle n'exécute jamais rien lui-même) ;
4. le programme renvoie le résultat au modèle, qui s'en sert pour poursuivre ou rédiger sa réponse finale.

Côté programme, l'exécution tient en quelques lignes :

```python
def lire_temperature(machine):
    return {"presse-01": 72.5, "four-02": 214.0}.get(machine)

outils = {"lire_temperature": lire_temperature}
appel = {"nom": "lire_temperature", "arguments": {"machine": "four-02"}}   # ce que le modèle a demandé

fonction = outils[appel["nom"]]
resultat = fonction(**appel["arguments"])
print(resultat)   # 214.0 : à renvoyer au modèle dans un message
```

L'écriture `fonction(**arguments)` appelle la fonction en passant chaque paire du dictionnaire comme **argument nommé** : ici, `lire_temperature(machine="four-02")`. Et un dictionnaire qui associe des noms à des fonctions est la façon la plus simple d'aiguiller les demandes du modèle.

## Erreurs, limites et réessais {#erreurs}
Une API de modèle, c'est un service distant : elle peut échouer. Les cas classiques, que tu connais depuis le chapitre sur le web :

- **429** : trop de requêtes, tu dépasses ta limite de débit ;
- **500** ou **503** : le service a un problème ou est surchargé ;
- un **délai dépassé** : pas de réponse dans le temps imparti.

La réponse professionnelle : **réessayer**, mais intelligemment, avec un délai qui **double** à chaque échec (1 s, 2 s, 4 s, 8 s...), plafonné, et un nombre maximal d'essais. On ajoute souvent un peu de hasard au délai, pour que mille clients ne réessaient pas tous à la même seconde. C'est le **recul exponentiel** (*exponential backoff*).

```python
def delais(n, base=1.0, maximum=30.0):
    return [min(base * 2 ** i, maximum) for i in range(n)]

print(delais(7))   # [1.0, 2.0, 4.0, 8.0, 16.0, 30.0, 30.0]
```

Et toujours un **délai maximal** (*timeout*) sur chaque appel, comme pour n'importe quelle API.

## Les clés d'API et les coûts {#cles}
Une clé d'API donne le droit d'utiliser le service... **et de le facturer à ton compte**. Elle se protège comme un mot de passe :

- dans une **variable d'environnement** ou un gestionnaire de secrets, jamais dans le code ni dans Git ;
- **côté serveur uniquement** : jamais dans le JavaScript d'une page web ou dans une application mobile. N'importe qui pourrait l'extraire et s'en servir à tes frais ;
- avec des **plafonds de dépense** et des alertes, configurés chez le fournisseur ;
- et une clé qui a fuité se **révoque** immédiatement.

:::archi
Un jour, un développeur a publié sa clé d'API dans un dépôt public. Trois heures plus tard, des robots l'avaient trouvée, et sa facture atteignait plusieurs milliers d'euros. Les robots qui cherchent des clés ne dorment jamais. Moi non plus, d'ailleurs, mais je suis du bon côté.
:::

## Dans l'usine Atlas {#usine}
Le service de classement des tickets est un petit programme Python, qui tourne sur le serveur de l'usine :

- il envoie chaque ticket au modèle, avec le prompt système versionné, une température de 0 et un maximum de 200 tokens ;
- il met à disposition un outil `historique_machine(machine)`, que le modèle appelle quand il veut savoir si la machine a déjà eu la même panne ;
- il réessaie avec recul exponentiel en cas d'erreur 429 ou 503, et transmet le ticket à un humain après trois échecs ;
- la clé d'API est dans le gestionnaire de secrets, et un tableau de bord suit les tokens consommés chaque jour : environ 120 € par mois, prévus au budget.

## En résumé {#resume}
- Un LLM s'appelle par une **interface de programmation** (API) : une requête HTTP POST en JSON, souvent via le SDK du fournisseur.
- La conversation est une liste de messages (`system`, `user`, `assistant`) ; le modèle n'a pas de mémoire : on renvoie l'**historique des messages** à chaque appel.
- Paramètres : modèle, nombre maximal de tokens, température ; le coût se calcule en tokens d'entrée et de sortie.
- La **diffusion en continu** (streaming) affiche la réponse token par token.
- Un **appel d'outil** : le modèle demande une action, le programme l'exécute et renvoie le résultat.
- Erreurs 429 et 5xx : réessais avec recul exponentiel et délai maximal.
- Les clés restent côté serveur, dans les secrets, avec des plafonds de dépense.

Prochain chapitre : les embeddings et les bases vectorielles, pour chercher par le sens.
