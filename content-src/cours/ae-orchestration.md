## Workflow ou agent ? {#workflow-agent}
Un système d'IA utile combine souvent plusieurs appels au modèle, des outils, des vérifications et parfois des humains. L'**orchestration** est l'art d'organiser tout ça. Deux grandes familles s'opposent :

- le **flux de travail** (*workflow*) : le chemin est **écrit à l'avance** par le développeur. Étape 1, puis étape 2, puis si telle condition, étape 3. Le modèle travaille à l'intérieur de chaque étape, mais ne choisit pas le chemin ;
- l'**agent**, vu deux chapitres plus tôt : le modèle **décide lui-même** de ses étapes.

Le workflow est plus prévisible, plus rapide, moins cher et plus facile à tester. L'agent est plus souple face à l'imprévu. Le conseil des équipes expérimentées est toujours le même : commencer par le système **le plus simple** qui fonctionne, souvent un seul appel bien conçu, puis un workflow, et ne passer à un agent que si c'est nécessaire.

Ce chapitre présente quelques motifs d'orchestration qui reviennent partout. Ils se combinent comme des briques.

## Enchaîner des étapes {#chainage}
Le motif le plus simple est la **chaîne** (*prompt chaining*) : on découpe une tâche en étapes successives, chacune confiée à un appel au modèle, qui reçoit la sortie de la précédente. Entre deux étapes, le programme peut ajouter une **vérification** (une porte) : la sortie est-elle au bon format ? Contient-elle ce qu'il faut ?

```python
def extraire(rapport):
    return {"machine": "presse-01", "symptome": "vibration"}      # en vrai : un appel au modèle

def verifier(infos):
    return "machine" in infos and "symptome" in infos               # la porte entre deux étapes

def rediger(infos):
    return f"Intervention demandée sur {infos['machine']} : {infos['symptome']}."

infos = extraire("La presse 01 vibre fort depuis ce matin.")
print(rediger(infos) if verifier(infos) else "À vérifier par un humain")
```

Chaque étape est plus simple qu'une tâche monolithique, donc plus fiable, et se teste séparément. C'est la décomposition du premier monde, appliquée aux modèles.

## Le routage {#routage}
Toutes les demandes ne se ressemblent pas. Le **routage** (*routing*) commence par **classer** la demande, puis l'envoie vers le traitement le plus adapté :

- une question simple sur les horaires de l'atelier va vers un **petit modèle**, rapide et bon marché, ou même vers une réponse toute faite ;
- un diagnostic complexe va vers le **grand modèle** et l'agent superviseur ;
- une demande hors sujet reçoit une réponse polie qui recadre.

```python
regles = [(["horaire", "planning", "équipe"], "petit modèle"),
          (["panne", "vibration", "fuite", "alarme"], "agent de diagnostic")]

def router(question):
    q = question.lower()
    for mots, destination in regles:
        if any(m in q for m in mots):
            return destination
    return "général"

print(router("Quel est le planning de nuit ?"), "/", router("Alarme sur le four 02"))
```

`any(...)` renvoie `True` si au moins un des éléments est vrai : c'est le OU logique appliqué à toute une liste. En production, le classement est souvent fait par un petit modèle plutôt que par des mots-clés, mais le principe reste le même. Le routage fait des économies considérables : la majorité des demandes sont simples.

## La parallélisation {#parallelisation}
Quand plusieurs sous-tâches sont **indépendantes**, inutile de les faire l'une après l'autre : on les lance **en même temps**. Deux variantes :

- le **découpage** (*sectioning*) : vérifier en parallèle les capteurs, l'historique de la machine et le manuel, puis rassembler les trois résultats. Le temps total est celui de la plus longue des trois, et non leur somme ;
- le **vote** (*voting*) : poser la même question plusieurs fois, ou à plusieurs modèles, et garder la réponse **majoritaire**. Utile quand on veut plus de fiabilité sur une décision importante ; la part de votes donne même une idée de la confiance.

## Orchestrateur et exécutants {#orchestrateur}
Pour une tâche dont les sous-tâches ne sont pas connues à l'avance, un modèle **orchestrateur** commence par analyser la demande et la découper lui-même en sous-tâches. Il les confie à des **exécutants** (d'autres appels au modèle, souvent spécialisés), puis **synthétise** leurs résultats.

Exemple : « prépare le rapport mensuel de maintenance ». L'orchestrateur décide d'une section par atelier, d'une analyse des pannes récurrentes et d'une liste de recommandations ; chaque exécutant rédige sa partie ; l'orchestrateur assemble et harmonise. On est à mi-chemin entre le workflow et l'agent.

## Évaluer et corriger en boucle {#evaluateur}
Un autre motif fait travailler deux rôles ensemble : un **générateur** produit un brouillon, un **évaluateur** le critique selon des critères précis (« le rapport cite-t-il la machine, la cause et l'action ? »). Si le brouillon ne convient pas, la critique est renvoyée au générateur, qui corrige, et ainsi de suite.

Comme pour toute boucle, on fixe un **nombre maximal d'itérations** : si l'évaluateur n'est toujours pas satisfait après trois tours, on s'arrête et on transmet à un humain, plutôt que de tourner indéfiniment. Ce motif marche bien quand les critères sont clairs, et qu'une critique permet vraiment d'améliorer le résultat.

## L'humain dans la boucle {#humain}
Dans un système sérieux, certaines décisions reviennent à un **humain** :

- avant une action **irréversible**, coûteuse ou risquée : arrêter une ligne, commander une pièce chère, envoyer un message à un client ;
- quand le système est **incertain** : un vote très partagé, un évaluateur jamais satisfait, une confiance faible ;
- quand la **loi** ou le règlement l'exigent.

L'orchestration prévoit donc des **points de validation** : le système prépare tout (le diagnostic, les sources, la proposition), présente une synthèse claire, et attend la décision. Une bonne interface de validation fait gagner un temps précieux à l'humain, au lieu de lui faire tout relire.

## Rendre l'ensemble robuste {#robustesse}
Un workflow de dix étapes, avec des appels à des services distants, rencontrera forcément des pannes. On le rend robuste avec les outils des mondes précédents :

- des **délais maximaux** et des **réessais** avec recul exponentiel sur chaque appel ;
- des **solutions de repli** (*fallback*) : un autre modèle si le premier est indisponible, une réponse prudente plutôt qu'une erreur ;
- un **état sauvegardé** après chaque étape, pour reprendre là où l'on s'était arrêté, au lieu de tout recommencer ;
- des étapes **idempotentes**, qu'on peut rejouer sans dégât (pas de ticket créé deux fois) ;
- des **traces** de chaque étape, pour comprendre ce qui s'est passé.

## Dans l'usine Atlas {#usine}
Le traitement d'une alerte machine est devenu un workflow orchestré :

1. **routage** : selon le type d'alerte, un simple message aux opérateurs (alerte connue et bénigne) ou une enquête complète ;
2. **parallélisation** : l'enquête lance en même temps la lecture des capteurs, la recherche dans l'historique des interventions et la recherche dans le manuel ;
3. **synthèse** par le grand modèle, avec ses sources ;
4. **boucle d'évaluation** : un évaluateur vérifie que le diagnostic cite ses sources et propose une action concrète, en trois tours au plus ;
5. **validation humaine** : le chef d'équipe reçoit la synthèse et décide ;
6. création du ticket dans la GMAO, une seule fois grâce à une clé d'idempotence.

L'agent superviseur n'intervient qu'à l'étape 2, pour les alertes que les règles ne savent pas traiter : de l'autonomie là où elle sert, et du déterminisme partout ailleurs.

## En résumé {#resume}
- **Flux de travail** (workflow) : un chemin écrit à l'avance ; **agent** : le modèle choisit ses étapes. On commence par le plus simple.
- **Chaîne** : des étapes successives, avec des vérifications entre elles.
- **Routage** : classer la demande et l'envoyer au traitement adapté, souvent un petit modèle pour les cas simples.
- **Parallélisation** : sous-tâches indépendantes en même temps, ou vote majoritaire pour plus de fiabilité.
- **Orchestrateur** et exécutants : un modèle découpe la tâche, d'autres l'exécutent, il synthétise.
- Générateur et évaluateur en boucle, avec un nombre maximal d'itérations.
- L'humain valide les actions risquées ; délais, réessais, replis, état sauvegardé et traces rendent l'ensemble robuste.

Prochain chapitre : évaluer un système LLM, pour savoir s'il marche vraiment.
