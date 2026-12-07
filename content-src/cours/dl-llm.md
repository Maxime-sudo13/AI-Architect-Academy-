## Un LLM prédit le token suivant {#prediction}
Un **grand modèle de langage** (*large language model*, LLM) comme ceux qui animent les assistants conversationnels repose sur une tâche d'une simplicité déconcertante : **prédire le token suivant**. On lui donne le début d'un texte ; il calcule, pour chaque token de son vocabulaire, la probabilité qu'il vienne ensuite (avec une softmax, comme au monde précédent).

Pour écrire une réponse entière, il répète : il choisit un token, l'ajoute au texte, et recommence avec ce texte allongé. On dit que la génération est **autorégressive** : chaque nouveau token dépend de tous les précédents, y compris de ceux que le modèle vient d'écrire.

Voici le principe en miniature, avec une table de « mot suivant » écrite à la main, et la stratégie la plus simple, qui prend toujours le mot le plus probable :

```python
suite = {
    "la": {"presse": 0.6, "machine": 0.4},
    "presse": {"vibre": 0.5, "chauffe": 0.3, "tourne": 0.2},
    "vibre": {"fort": 0.7, ".": 0.3},
    "fort": {".": 1.0},
}
mots = ["la"]
while mots[-1] in suite:
    options = suite[mots[-1]]
    mots.append(max(options, key=options.get))   # le mot suivant le plus probable
print(" ".join(mots))   # la presse vibre fort .
```

`" ".join(mots)` recolle les mots de la liste en un seul texte, séparés par des espaces. Un vrai LLM fait la même chose, sauf que sa « table » est un Transformer de milliards de paramètres, qui tient compte de **tout** le texte précédent, et non du seul dernier mot.

:::archi
On dit parfois qu'un LLM n'est qu'une « autocomplétion géante ». C'est vrai, comme il est vrai qu'un orchestre n'est que des gens qui soufflent dans des tubes. Pour bien prédire la suite d'un texte de physique, il faut avoir appris un peu de physique.
:::

## Le pré-entraînement {#pretraining}
La première phase, le **pré-entraînement** (*pre-training*), est titanesque. Le modèle lit des **milliers de milliards** de tokens : pages web, livres, articles scientifiques, code informatique. Pour chaque position de chaque texte, il essaie de prédire le token suivant, et la rétropropagation corrige ses poids. Personne n'a besoin d'étiqueter quoi que ce soit : la « bonne réponse » est simplement le vrai token suivant. C'est l'apprentissage **auto-supervisé** du monde sur le machine learning.

L'entraînement des plus grands modèles mobilise des milliers de cartes graphiques pendant des semaines, voire des mois, pour un coût de plusieurs dizaines de millions d'euros. Les chercheurs ont observé des **lois d'échelle** (*scaling laws*) : plus de paramètres, plus de données et plus de calcul font baisser la perte de façon régulière et prévisible.

À force de prédire la suite de textes très variés, le modèle acquiert bien plus que la grammaire : des connaissances sur le monde, des capacités de traduction, de résumé, de programmation. Mais à la fin du pré-entraînement, on obtient un modèle **de base** (*base model*), qui sait **continuer** un texte, pas **répondre** à une question. Demande-lui « Comment régler la presse ? », et il risque de continuer par « Comment régler le four ? Comment régler le robot ? », comme une liste de questions trouvée sur un forum.

## Générer du texte : température et échantillonnage {#generation}
Prendre toujours le token le plus probable (le décodage **glouton**) donne des textes répétitifs. En pratique, on **tire au hasard** le token suivant, selon les probabilités du modèle. Un réglage, la **température**, dose ce hasard : on divise les scores du modèle (ses *logits*) par la température avant la softmax.

```python
import math

def softmax_temperature(logits, t):
    z = [l / t for l in logits]
    m = max(z)
    e = [math.exp(v - m) for v in z]
    return [round(v / sum(e), 2) for v in e]

for t in [0.2, 1, 2]:
    print(t, softmax_temperature([2.0, 1.0, 0.5], t))
# 0.2 [0.99, 0.01, 0.0] : presque toujours le même token
# 1 [0.63, 0.23, 0.14]
# 2 [0.48, 0.29, 0.23] : beaucoup plus de variété
```

- une température **basse** (proche de 0) rend le modèle quasi **déterministe** : idéal pour extraire des informations, répondre de façon factuelle, produire du code ou du JSON ;
- une température **élevée** donne des réponses plus **variées** et créatives, mais aussi plus fantaisistes.

D'autres réglages complètent la température : ne tirer que parmi les k tokens les plus probables (*top-k*), ou parmi les plus probables jusqu'à cumuler une probabilité p (*top-p*).

## L'affinage par instructions {#affinage}
Pour transformer le modèle de base en assistant, on l'**affine** (*fine-tuning*) sur des dizaines ou des centaines de milliers d'exemples de **dialogues** : une consigne ou une question, suivie d'une réponse exemplaire, rédigée ou vérifiée par des humains. On parle d'affinage **par instructions** (*instruction tuning*).

Le modèle apprend ainsi la forme d'une bonne réponse : répondre à la question posée, suivre les consignes (« en trois points », « en JSON », « en français »), reconnaître quand il ne sait pas. Il ne gagne pas beaucoup de connaissances nouvelles dans cette phase : il apprend surtout à **se servir** de celles du pré-entraînement.

## L'alignement : RLHF et ses cousins {#alignement}
Reste à rendre le modèle vraiment utile, honnête et inoffensif : c'est l'**alignement** (*alignment*), qui cherche à faire correspondre son comportement à ce que les humains attendent.

La méthode qui a rendu les assistants célèbres s'appelle le **RLHF** (*Reinforcement Learning from Human Feedback*, apprentissage par renforcement à partir de retours humains) :

1. le modèle produit plusieurs réponses à une même question ;
2. des personnes les **classent**, de la meilleure à la moins bonne ;
3. on entraîne un **modèle de récompense** à prédire ces préférences ;
4. on optimise l'assistant, par renforcement, pour maximiser cette récompense.

Des variantes plus simples, comme le DPO, apprennent directement des paires de réponses préférées, sans modèle de récompense séparé ; d'autres approches s'appuient sur une liste de principes écrits, que le modèle apprend à respecter. Dans tous les cas, l'objectif est le même : un assistant serviable, qui dit la vérité, reconnaît ses limites et refuse d'aider à nuire.

## Les modèles qui raisonnent {#raisonnement}
Pour un problème difficile, un modèle répond mieux s'il **écrit son raisonnement** étape par étape avant de conclure : c'est la **chaîne de pensée** (*chain of thought*). Chaque étape écrite devient du contexte pour les suivantes.

Les modèles de **raisonnement** récents poussent l'idée plus loin : ils sont entraînés, par renforcement, sur des problèmes dont la réponse se **vérifie** automatiquement (des calculs, du code qui doit passer des tests). Ils apprennent à réfléchir longuement, à essayer plusieurs pistes et à se corriger avant de répondre. On peut ainsi échanger du **calcul au moment de la réponse** contre de la qualité : plus le modèle « réfléchit », meilleur il est sur les tâches difficiles, mais plus il est lent et coûteux.

## Ce qu'un LLM ne sait pas faire seul {#limites}
Un LLM est impressionnant, mais il a des limites qu'un architecte doit connaître par cœur :

- les **hallucinations** : le modèle peut affirmer, avec un aplomb parfait, des choses fausses ou inventées (une référence de pièce, une citation, une procédure). Il produit du texte **plausible**, pas forcément **vrai** ;
- la **date de coupure** : ses connaissances s'arrêtent à la fin de ses données d'entraînement ;
- aucune connaissance de tes **données privées** : il n'a jamais lu les manuels de l'usine ;
- les **calculs exacts** et les longues manipulations précises : mieux vaut lui confier une calculatrice ou un programme ;
- la **fenêtre de contexte** : il ne lit qu'une quantité limitée de tokens à la fois.

La plupart de ces limites se contournent en **branchant** le modèle sur des outils et des données : chercher dans des documents (le RAG), appeler des fonctions, vérifier ses réponses. C'est tout le sujet du monde suivant, l'ingénierie de l'IA.

## Modèles fermés, modèles ouverts {#ecosysteme}
Deux grandes familles de modèles s'offrent à un architecte :

- les modèles **fermés**, accessibles uniquement par une API payante (Claude, GPT, Gemini) : souvent les plus performants, sans infrastructure à gérer, mais les données envoyées sortent de chez toi, sous contrat ;
- les modèles **à poids ouverts** (Llama, Mistral, Gemma, Qwen...) : on télécharge leurs poids et on les fait tourner **chez soi**, sur ses propres serveurs ou même sur un ordinateur portable. Les données ne sortent pas, mais il faut gérer le matériel, et les plus petits modèles sont moins capables.

Le professeur IA de cette académie en est un exemple : il utilise **Gemma 4**, un modèle ouvert de Google, qui tourne sur ton propre ordinateur grâce à l'outil Ollama. Tes questions ne quittent jamais ta machine.

## Dans l'usine Atlas {#usine}
L'usine veut un assistant qui aide les techniciens à diagnostiquer les pannes à partir des manuels de maintenance. Les manuels sont confidentiels : l'architecte choisit un modèle **à poids ouverts**, hébergé sur un serveur de l'usine.

Il connaît les limites du modèle : celui-ci n'a jamais lu les manuels, et il peut halluciner une procédure dangereuse. Le système devra donc **chercher** les passages pertinents des manuels et les donner au modèle à chaque question, et chaque réponse devra **citer ses sources**, pour que le technicien vérifie avant d'agir. La température est réglée bas : on veut des réponses fiables, pas créatives.

## En résumé {#resume}
- Un **grand modèle de langage** prédit le token suivant, et génère du texte token par token (génération autorégressive).
- **Pré-entraînement** : des milliers de milliards de tokens, en auto-supervisé ; on obtient un modèle de base qui continue du texte.
- La **température** dose le hasard du choix des tokens : basse pour des réponses factuelles, haute pour la créativité.
- L'**affinage par instructions** apprend à répondre ; l'**alignement** (RLHF, DPO, principes écrits) le rend utile, honnête et inoffensif.
- Les modèles de raisonnement réfléchissent avant de répondre, contre du temps de calcul.
- Limites : **hallucinations**, date de coupure, données privées inconnues, calculs, fenêtre de contexte.
- Modèles fermés par API, ou **à poids ouverts** hébergés chez soi, comme Gemma 4 dans cette académie.

Prochain chapitre : l'inférence et la quantification, pour servir un modèle vite et moins cher.
