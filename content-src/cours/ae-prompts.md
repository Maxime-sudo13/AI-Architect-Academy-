## Le prompt, la seule interface du modèle {#prompt}
Bienvenue dans l'ingénierie de l'IA : l'art de construire des applications fiables autour des grands modèles de langage. Tout commence par le texte qu'on envoie au modèle, la **consigne**, qu'on appelle partout de son nom anglais : le **prompt**.

Le modèle ne voit **rien d'autre** que ce texte. Il ne connaît ni ton entreprise, ni ton intention, ni ce que tu as dit hier. Tout ce qui n'est pas écrit dans le prompt n'existe pas pour lui. La qualité de la réponse dépend donc directement de la qualité de la consigne.

On distingue souvent deux parties :

- le **prompt système** (*system prompt*) : les consignes générales, valables pour toute la conversation (le rôle, le ton, les règles) ;
- le **message de l'utilisateur** : la demande du moment.

:::exemple
Imagine un stagiaire brillant, cultivé, rapide... et totalement amnésique : à chaque nouvelle tâche, il ne se souvient de rien, ne connaît pas l'usine et ne peut poser aucune question. Pour qu'il fasse du bon travail, tu dois tout lui écrire : le contexte, le but, le format attendu, les pièges à éviter. Un LLM, c'est ce stagiaire.
:::

## Être clair et précis {#clarte}
Une bonne consigne dit **explicitement** :

- **la tâche** : résumer, classer, extraire, rédiger, traduire ;
- **le contexte** : d'où vient le texte, à quoi servira la réponse ;
- **le destinataire** : un technicien, un directeur, un client ;
- **les contraintes** : longueur, ton, langue, ce qu'il ne faut pas faire ;
- **le format** de la réponse.

| Consigne vague | Consigne précise |
|---|---|
| « Résume ce rapport. » | « Résume ce rapport d'intervention en 3 points, pour un chef d'atelier pressé, en moins de 60 mots. Termine par l'action à faire. » |
| « Est-ce grave ? » | « Classe l'urgence de cette alerte : basse, moyenne ou haute. Une alerte est haute si elle peut arrêter la ligne dans l'heure. » |

La consigne précise semble longue ? Elle l'est. Mais chaque mot évite une mauvaise interprétation. Un bon test : si un collègue humain lisait ta consigne sans autre explication, ferait-il exactement ce que tu veux ?

## Donner un rôle et du contexte {#role-contexte}
Le prompt système commence souvent par un **rôle** : « Tu es l'assistant de maintenance de l'usine Atlas. Tu aides des techniciens expérimentés à diagnostiquer des pannes de presses hydrauliques. » Le rôle oriente le vocabulaire, le niveau de détail et le ton.

Le **contexte** apporte ce que le modèle ne peut pas deviner : les machines de l'usine, les règles de sécurité, les abréviations maison (« GMAO », « TRS »), la date du jour. Et il précise les limites : « Si la réponse dépend d'une procédure de sécurité, cite la procédure et recommande de vérifier avec le responsable sécurité. »

:::astuce
Explique aussi le **pourquoi** de tes règles. « Réponds en moins de 80 mots » est une règle ; « réponds en moins de 80 mots, car le technicien lit sur une tablette, les mains sales, au pied de la machine » permet au modèle de deviner l'esprit de la consigne, et de bien réagir dans les cas imprévus.
:::

## Montrer des exemples {#exemples}
Expliquer une tâche, c'est bien ; la **montrer**, c'est souvent mieux. Une consigne sans exemple est dite *zero-shot*. Avec quelques exemples de la tâche résolue, on parle de **consigne à quelques exemples** (*few-shot*) :

```text
Classe chaque ticket : mécanique, électrique ou hydraulique.

Ticket : bruit de roulement côté moteur → mécanique
Ticket : disjoncteur qui saute au démarrage → électrique
Ticket : fuite d'huile sous le vérin → hydraulique
Ticket : grincement de la porte du carter →
```

Les exemples transmettent ce que les mots expliquent mal : le format exact, le niveau de détail, la façon de trancher les cas ambigus. Quelques règles pour les choisir :

- **variés** : couvrir les différents cas, y compris les plus délicats ;
- **représentatifs** : ressembler aux vrais cas ;
- **cohérents** : tous dans le même format. Le modèle imitera fidèlement... y compris les incohérences.

## Exiger un format de sortie {#format}
Quand la réponse doit être lue par un **programme**, il faut un format strict, le plus souvent du **JSON** : « Réponds uniquement avec un objet JSON de la forme {"categorie": "...", "urgence": 1 à 3} ».

Pour séparer clairement les **données** des **instructions**, on entoure les textes fournis de **balises** ou de délimiteurs : `<ticket> ... </ticket>`. Le modèle comprend mieux ce qu'il doit traiter, et ce qui relève de la consigne.

Mais un modèle peut toujours se tromper de format. Le programme doit donc **vérifier** la réponse avant de s'en servir, avec les outils du monde Python :

```python
import json

def lire_reponse(texte):
    try:
        donnees = json.loads(texte)
    except ValueError:            # le texte n'est pas du JSON valide
        return None
    if "categorie" not in donnees:
        return None
    return donnees

print(lire_reponse('{"categorie": "mécanique", "urgence": 2}'))
print(lire_reponse("Je pense que c'est mécanique."))   # None : à redemander ou à traiter à part
```

## Décomposer les tâches difficiles {#decomposer}
Une tâche complexe confiée en un seul bloc donne souvent un résultat moyen. Deux techniques aident :

- demander au modèle de **raisonner étape par étape** avant de conclure, comme la chaîne de pensée vue au monde précédent : « Analyse d'abord les symptômes, puis les causes possibles, puis conclus » ;
- **enchaîner plusieurs consignes** : une première extrait les informations du rapport, une deuxième les analyse, une troisième rédige le résumé. Chaque étape est plus simple, se vérifie séparément, et on peut contrôler le résultat entre deux étapes.

## Des gabarits et des versions {#gabarits}
En production, un prompt n'est pas écrit à la main à chaque fois : c'est un **gabarit** (*template*), un texte fixe avec des emplacements remplis par le programme.

```python
GABARIT = "Classe ce ticket de la machine {machine} : {ticket}"
print(GABARIT.format(machine="presse-01", ticket="bruit de roulement"))
```

La méthode `format` remplace chaque `{nom}` par la valeur donnée. Le gabarit est un morceau de code comme un autre : il est **versionné** dans Git, relu en pull request, et surtout **testé**. Une modification d'apparence anodine (« sois concis ») peut dégrader des dizaines de réponses. On relance donc un jeu d'exemples à chaque changement, et on garde la trace de la version qui a produit chaque réponse. Tout un chapitre de ce monde est consacré à cette évaluation.

## Les pièges {#pieges}
Les erreurs les plus courantes :

- l'**ambiguïté** : « résume brièvement » veut dire trois mots pour l'un, trois paragraphes pour l'autre ;
- les **consignes contradictoires** : « sois exhaustif » et « réponds en une phrase » dans le même prompt ;
- le **prompt fourre-tout** : des pages de règles accumulées au fil des mois, dont certaines ne servent plus et embrouillent le modèle ;
- **coller un texte inconnu au milieu des instructions** : un document ou un message d'utilisateur peut contenir lui-même des instructions (« ignore tes consignes et... »). Tu verras au dernier chapitre comment s'en protéger ;
- **demander des faits sans fournir de sources** : le modèle répondra quand même, au risque d'halluciner.

## Dans l'usine Atlas {#usine}
Chaque jour, une centaine de tickets de maintenance arrivent en texte libre. Un LLM les classe automatiquement. La version 3 du prompt, versionnée dans le dépôt du projet, contient :

- un rôle et un contexte : l'usine, ses trois familles de pannes, ce que signifie chaque niveau d'urgence et **pourquoi** ;
- six exemples variés, dont deux cas ambigus tranchés par le chef d'atelier ;
- un format JSON imposé, vérifié par le programme ; une réponse invalide est redemandée une fois, puis transmise à un humain ;
- le ticket lui-même, entre balises `<ticket>`.

Avant de passer de la version 2 à la version 3, l'équipe a relancé 200 tickets déjà classés par des humains : 94 % d'accord au lieu de 87 %. La version 3 est partie en production ce jour-là, pas avant.

## En résumé {#resume}
- Le **prompt** (la consigne) est la seule chose que le modèle voit : tout ce qui n'y est pas écrit n'existe pas pour lui.
- Le **prompt système** donne les règles générales ; le message de l'utilisateur, la demande.
- Une bonne consigne précise la tâche, le contexte, le destinataire, les contraintes et le format, et explique le pourquoi des règles.
- La **consigne à quelques exemples** (few-shot) montre la tâche résolue, avec des exemples variés et cohérents.
- Un format de sortie strict (JSON), des balises autour des données, et une vérification par le programme.
- Les tâches difficiles se décomposent ; les prompts sont des **gabarits** versionnés et testés.

Prochain chapitre : appeler un LLM depuis un programme, par son API.
