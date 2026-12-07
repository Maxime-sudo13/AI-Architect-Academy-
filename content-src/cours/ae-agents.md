## Du chatbot à l'agent {#definition}
Un chatbot répond à une question, puis attend la suivante. Un **agent** (*agent*) va beaucoup plus loin : on lui confie un **but** (« trouve pourquoi la presse 01 vibre et propose une intervention »), et il enchaîne lui-même les actions nécessaires. Il consulte les capteurs, lit l'historique de la machine, cherche dans les manuels, compare, et recommence jusqu'à atteindre son but.

Un agent, c'est donc un LLM placé dans une **boucle**, avec des **outils** : à chaque tour, le modèle décide de la prochaine action, le programme l'exécute, et le résultat revient au modèle. Le modèle ne se contente plus de parler : il pilote.

C'est l'évolution la plus spectaculaire de l'IA récente, et aussi la plus délicate. Un modèle qui agit peut se tromper **en actes**, pas seulement en paroles. Tout ce chapitre tient en une tension : donner assez d'autonomie pour que l'agent soit utile, et assez de garde-fous pour qu'il reste sûr.

## La boucle de l'agent {#boucle}
La boucle d'un agent alterne réflexion et action. Le schéma le plus connu s'appelle **ReAct** (raisonner et agir) :

1. le modèle **analyse** la situation (le but, et tout ce qu'il a déjà observé) et choisit une action : appeler tel outil avec tels arguments, ou donner sa réponse finale ;
2. le programme **exécute** l'outil demandé ;
3. le résultat est ajouté au contexte comme une **observation** ;
4. on **recommence**, jusqu'à la réponse finale... ou jusqu'à une limite d'étapes.

Voici cette boucle en miniature. Le « modèle » est remplacé par une fonction de décision écrite à la main, pour bien voir la mécanique :

```python
def decider(observations):
    # un faux modèle : il lit d'abord la température, puis conclut
    if not observations:
        return {"outil": "lire_temperature", "arguments": {"machine": "four-02"}}
    t = observations[-1]
    return {"reponse": f"Le four est à {t} °C : " + ("intervention recommandée." if t > 210 else "rien d'anormal.")}

outils = {"lire_temperature": lambda machine: 214.0}
observations = []
for etape in range(5):                                   # jamais de boucle sans limite
    decision = decider(observations)
    if "reponse" in decision:
        print(decision["reponse"])
        break
    resultat = outils[decision["outil"]](**decision["arguments"])
    observations.append(resultat)
```

Dans un vrai agent, `decider` est un appel au modèle, avec les appels d'outils du chapitre sur les API ; tout le reste est identique.

## Les outils {#outils}
Un agent ne vaut que par ses **outils** (*tools*). Chaque outil est une fonction que le programme met à disposition : lire un capteur, chercher dans les manuels (le RAG devient un outil parmi d'autres), consulter l'historique d'une machine, créer un brouillon de ticket.

Le modèle choisit ses outils **à partir de leurs descriptions** : c'est son seul mode d'emploi. Une bonne description ressemble à une bonne documentation de fonction :

- un nom explicite : `lire_temperature`, pas `outil1` ;
- ce que fait l'outil, ce qu'il renvoie, avec les **unités** : « renvoie la dernière température mesurée, en °C » ;
- des paramètres typés et expliqués ;
- des erreurs claires : « machine inconnue : utilise lister_machines pour connaître les noms valides ». L'agent lit ces messages, et peut se corriger.

Mieux vaut **quelques outils bien conçus** que des dizaines d'outils redondants, entre lesquels le modèle hésite.

## La mémoire {#memoire}
Un agent doit se souvenir de ce qu'il a fait. Plusieurs niveaux de mémoire coexistent :

- la mémoire **de travail** : le contexte de la conversation, avec le but, les actions et les observations. Elle est limitée par la fenêtre de contexte, et coûte des tokens à chaque tour ; sur les longues tâches, on **résume** les vieilles étapes ;
- la mémoire **à long terme** : des notes que l'agent écrit et relit d'une tâche à l'autre (« la presse 01 a déjà eu ce symptôme en mars : c'était le moule »), souvent rangées dans une base, et retrouvées par recherche sémantique ;
- l'**état** de la tâche : ce qui est fait, ce qui reste à faire, gardé par le programme lui-même, pour pouvoir reprendre après une interruption.

## Planifier et se corriger {#planification}
Face à un but complexe, un bon agent commence par **planifier** : il découpe le but en étapes (vérifier les capteurs, consulter l'historique, chercher dans le manuel, conclure). Puis il **révise** son plan au fil des observations : si les capteurs sont normaux, inutile de chercher une surchauffe.

Il peut aussi **vérifier** son propre travail : relire sa conclusion, contrôler qu'elle s'appuie sur des observations réelles, refaire une mesure en cas de doute. Les modèles de raisonnement récents sont nettement meilleurs à ce jeu, mais aucun n'est infaillible : un agent peut s'obstiner dans une mauvaise piste, ou tourner en rond.

## Garder le contrôle {#garde-fous}
Un agent autonome exige des garde-fous solides, prévus dès la conception :

- un **nombre maximal d'étapes** et un **budget** (de tokens, de temps, d'argent) : comme une boucle `while` sans condition de sortie, un agent sans limite peut tourner indéfiniment, et la facture avec ;
- le **moindre privilège** : chaque outil ne donne que les droits nécessaires. Un agent qui diagnostique n'a pas besoin de pouvoir modifier les réglages d'une machine ;
- une **validation humaine** (*human-in-the-loop*) avant toute action **irréversible**, coûteuse ou dangereuse : arrêter une ligne, commander une pièce, envoyer un message à un client. L'agent propose, l'humain dispose ;
- des **traces** complètes : chaque décision, chaque appel d'outil et son résultat, pour comprendre après coup ce que l'agent a fait, et pourquoi.

:::archi
J'ai eu un jour un agent trop zélé. Je lui ai demandé de « ranger le dossier des rapports ». Il a jugé que le plus rangé, c'était un dossier vide. Depuis, mes agents n'ont jamais le droit de supprimer quoi que ce soit sans me demander. Et je garde des sauvegardes.
:::

## Quand utiliser un agent ? {#quand}
Un agent est puissant, mais il est aussi plus lent, plus coûteux et moins prévisible qu'un programme classique. La bonne question : **les étapes sont-elles connues à l'avance ?**

- **Oui** : si une tâche suit toujours le même chemin (extraire, classer, résumer), un **enchaînement fixe** d'appels au modèle, écrit par le développeur, est plus simple, plus rapide, moins cher et plus fiable. C'est le sujet du chapitre sur l'orchestration.
- **Non** : si les étapes dépendent de ce qu'on découvre en route (un diagnostic, une enquête, une recherche ouverte), un agent prend tout son sens.

Le conseil des équipes qui construisent ces systèmes : commencer par le plus simple, et n'ajouter de l'autonomie que quand elle apporte un gain **mesuré**.

## Dans l'usine Atlas : l'agent superviseur {#usine}
Le projet de ce monde est l'**agent superviseur** de l'usine. Quand une alerte se déclenche, il mène l'enquête :

- ses outils : lire les capteurs (lecture seule), consulter l'historique de la machine, chercher dans les manuels (le RAG du chapitre précédent), consulter le planning de production, et **rédiger un brouillon** de ticket de maintenance ;
- ses limites : 15 étapes au plus par alerte, un budget de tokens, aucun droit d'écriture sur les machines ;
- sa règle d'or : s'il conclut qu'il faut **arrêter une ligne**, il ne le fait pas lui-même. Il présente son diagnostic, ses sources et son niveau de confiance au chef d'équipe, qui décide.

Chaque enquête laisse une trace complète, relue chaque semaine par l'équipe pour améliorer les outils et les consignes.

## En résumé {#resume}
- Un **agent** est un LLM dans une boucle, avec des **outils** : il choisit ses actions jusqu'à atteindre un but.
- La boucle : analyser et choisir une action, exécuter l'outil, ajouter le résultat comme **observation**, recommencer.
- Les outils se choisissent d'après leurs descriptions : noms explicites, unités, paramètres typés, erreurs claires.
- Mémoire de travail (le contexte), mémoire à long terme (des notes), état de la tâche (gardé par le programme).
- Planifier, réviser le plan, vérifier son travail.
- Garde-fous : limite d'étapes et budget, moindre privilège, **validation humaine** avant toute action irréversible, traces.
- Si les étapes sont connues à l'avance, un enchaînement fixe vaut mieux qu'un agent.

Prochain chapitre : MCP, une prise standard pour brancher les agents sur leurs outils.
