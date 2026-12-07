## Pourquoi c'est difficile, et indispensable {#pourquoi}
Tu modifies une phrase du prompt système de l'assistant de maintenance. Tu essaies trois questions : les réponses ont l'air bonnes. Tu déploies. Une semaine plus tard, les techniciens se plaignent : l'assistant ne cite plus ses sources dans un cas sur cinq. Ta modification l'a cassé, et tes trois essais n'avaient rien vu.

Évaluer un système LLM est plus difficile qu'évaluer un classifieur :

- les réponses sont du **texte libre** : il n'y a pas une seule bonne réponse, mais beaucoup de façons de bien répondre ;
- le système n'est pas parfaitement **déterministe** : la même question peut donner deux réponses différentes ;
- une modification **anodine** (une phrase du prompt, une nouvelle version du modèle, une autre taille de morceaux pour le RAG) peut changer des comportements à des endroits inattendus.

« Ça a l'air bien » n'est donc pas une mesure. Il faut une démarche aussi rigoureuse que les tests du monde sur le génie logiciel, adaptée à ce nouveau terrain.

## Construire un jeu d'évaluation {#jeu}
Tout commence par un **jeu d'évaluation** (*evaluation set*) : une liste de cas, chacun avec une entrée et ce qu'on attend en sortie. Ce qu'on attend peut être :

- une **réponse exacte** (« urgence : haute ») ;
- des **éléments obligatoires** (la réponse doit mentionner « 40 N·m » et citer la source M3-p12) ;
- des **critères** à juger (la réponse est polie, factuelle, et recommande de consigner la machine).

Un bon jeu contient des cas **représentatifs** (les questions les plus fréquentes, idéalement tirées des vraies conversations), des cas **limites** (les questions ambiguës, hors sujet, mal orthographiées) et des cas **pièges** (une question dont la réponse n'est pas dans les documents, une tentative de détourner l'assistant). Cinquante à deux cents cas bien choisis suffisent pour commencer ; on en ajoute un à chaque bug découvert. Le jeu est **versionné** avec le code, comme les tests.

## Les vérifications automatiques {#automatiques}
Beaucoup de critères se vérifient par un simple programme, rapide et sans ambiguïté :

- le JSON est-il **valide**, avec les bons champs ?
- la réponse **contient**-elle les éléments attendus ?
- respecte-t-elle la **longueur** maximale, le bon format, la bonne langue ?
- cite-t-elle des sources **existantes** ?
- pour du code généré : passe-t-il ses **tests** ?

```python
def verifier(reponse, attendus):
    texte = reponse.lower()
    presents = [a for a in attendus if a.lower() in texte]
    return round(len(presents) / len(attendus), 2)

reponse = "Serrer les vis à 40 N·m, en croix [M3-p12]."
print(verifier(reponse, ["40 N·m", "croix", "[M3-p12]"]))   # 1.0
print(verifier(reponse, ["40 N·m", "consigner"]))            # 0.5
```

La fonction `all(...)`, cousine de `any(...)` vue au chapitre sur l'orchestration, renvoie `True` si **tous** les éléments sont vrais : `all(a.lower() in texte for a in attendus)` vérifie qu'aucun élément attendu ne manque.

On commence toujours par ces vérifications : elles sont gratuites, reproductibles, et attrapent déjà une bonne partie des régressions.

## Le LLM juge {#juge}
Certains critères résistent aux programmes : la réponse est-elle **juste** ? **Pertinente** ? **Bien expliquée** ? Une technique très répandue consiste à demander à un autre modèle de juger : c'est le **LLM juge** (*LLM-as-a-judge*). On lui donne la question, la réponse, éventuellement la réponse de référence, et une **grille** de critères précise, avec une note pour chacun.

Le LLM juge est pratique, rapide et bon marché, mais il a ses **biais** connus :

- il préfère souvent les réponses **longues**, même quand elles ne sont pas meilleures ;
- quand il compare deux réponses, il favorise parfois celle présentée **en premier** ;
- il peut préférer les réponses produites par un modèle de sa propre famille.

On le **calibre** donc : sur un échantillon de cas, on compare ses notes à celles d'experts humains. S'ils sont d'accord, on peut lui faire confiance sur le reste ; sinon, on améliore sa grille. On réduit aussi ses biais en lui demandant une note sur des critères précis plutôt qu'un avis global, et en inversant l'ordre des réponses comparées.

## L'évaluation humaine {#humains}
Le jugement d'experts humains reste la référence, surtout pour les critères subtils : la justesse technique d'un diagnostic, l'utilité réelle d'une réponse pour un technicien. Mais il est lent et coûteux. On le réserve à ce qu'il fait le mieux :

- **calibrer** les vérifications automatiques et le LLM juge ;
- évaluer un **échantillon** régulier de vraies conversations ;
- trancher les cas **ambigus**.

Quand plusieurs personnes évaluent, on mesure leur **accord** : si deux experts ne sont pas d'accord entre eux, c'est souvent que le critère est mal défini, et il faut le préciser avant de demander quoi que ce soit au système.

## Évaluer un RAG étape par étape {#rag}
Un RAG a deux étapes qui peuvent échouer séparément ; on les évalue donc séparément :

- la **récupération** : les bons passages ont-ils été trouvés ? On mesure le rappel à k du chapitre sur les bases vectorielles ;
- la **fidélité** (*faithfulness*) : la réponse s'appuie-t-elle **vraiment** sur les passages fournis, sans rien inventer ? Chaque affirmation doit être justifiée par une source ;
- la **pertinence** de la réponse : répond-elle à la question posée ?
- la **justesse des citations** : les sources citées existent-elles, et disent-elles bien ce qu'on leur fait dire ?

Ce découpage indique tout de suite où agir : une mauvaise récupération se corrige dans l'indexation ou la recherche, une mauvaise fidélité dans les consignes ou le choix du modèle.

## Les traces {#traces}
Pour comprendre **pourquoi** un système s'est trompé, il faut voir ce qu'il a fait. Une **trace** (*trace*) enregistre chaque étape d'une requête : le prompt exact envoyé, les passages récupérés, chaque appel d'outil et son résultat, la réponse, les tokens consommés et la durée de chaque étape.

Avec les traces, un bug devient une enquête rapide : on rejoue la requête, on voit à quelle étape le système a dérapé. Des outils d'**observabilité** spécialisés collectent et affichent ces traces pour des milliers de requêtes. Bien sûr, elles contiennent des données sensibles : on les protège, et on en limite la durée de conservation.

## Éviter les régressions {#regression}
Le jeu d'évaluation sert surtout à **comparer** : la nouvelle version est-elle au moins aussi bonne que l'ancienne ? On le relance à **chaque changement** : nouveau prompt, nouveau modèle, nouvelle base documentaire, nouvelle version d'une bibliothèque. Exactement comme les tests automatisés, et souvent dans la même intégration continue :

- si le score moyen baisse au-delà d'une tolérance, le changement est **bloqué** ;
- on examine aussi les cas qui se sont **dégradés** individuellement : une moyenne stable peut cacher dix cas cassés et dix cas améliorés.

Et après le déploiement, on continue de mesurer **en production** : retours des utilisateurs (pouce levé ou baissé), échantillons relus par des experts, et vérifications automatiques sur les vraies conversations. Tu retrouveras cette surveillance dans le monde sur le MLOps.

:::archi
Un jour, mon fournisseur a mis à jour son modèle « en mieux ». Mon assistant s'est mis à répondre en anglais une fois sur dix. Sans mon jeu d'évaluation lancé chaque nuit, ce sont les techniciens qui me l'auraient appris. Ils parlent moins poliment que mes tests.
:::

## Dans l'usine Atlas {#usine}
L'assistant de maintenance a son jeu d'évaluation : 150 vraies questions de techniciens, chacune avec les sources attendues et les éléments obligatoires de la réponse, plus 20 questions pièges dont la réponse n'est pas dans les manuels.

- Chaque nuit, et à chaque pull request, le jeu est relancé : vérifications automatiques (citations valides, éléments présents, refus correct des questions pièges), rappel à 5 de la récupération, et fidélité notée par un LLM juge.
- Le LLM juge a été calibré sur 50 réponses notées par deux chefs d'équipe : 92 % d'accord.
- Une baisse de plus de 2 points bloque la fusion ; les cas dégradés sont listés dans la pull request.
- En production, les techniciens notent les réponses d'un pouce, et chaque pouce baissé devient un nouveau cas du jeu d'évaluation.

## En résumé {#resume}
- « Ça a l'air bien » n'est pas une mesure : les sorties sont libres, non déterministes, et sensibles aux moindres changements.
- Un **jeu d'évaluation** versionné : cas représentatifs, limites et pièges, avec la réponse ou les critères attendus.
- D'abord les **vérifications automatiques** : format, éléments présents, citations, tests.
- Le **LLM juge** note selon une grille ; on le calibre sur des jugements humains et on surveille ses biais.
- Pour un RAG : récupération (rappel à k), **fidélité** aux sources, pertinence, justesse des citations.
- Les **traces** enregistrent chaque étape pour diagnostiquer.
- On relance l'évaluation à chaque changement et on bloque les régressions ; on continue de mesurer en production.

Prochain chapitre : les garde-fous et la sécurité des systèmes LLM.
