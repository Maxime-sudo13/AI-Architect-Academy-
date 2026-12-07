## Quand faut-il affiner un modèle ? {#quand}
Un modèle généraliste sait beaucoup de choses, mais il ne connaît ni ton usine, ni ton vocabulaire, ni le format de tes rapports. Pour l'adapter, on dispose de trois leviers, du plus simple au plus lourd :

1. **la consigne** (le *prompt*) : expliquer précisément ce qu'on veut, avec des exemples. Rapide, gratuit, et souvent suffisant ;
2. **la recherche documentaire** (le RAG, au monde suivant) : donner au modèle, à chaque question, les passages pertinents de tes documents. C'est la bonne méthode pour lui faire utiliser des **connaissances** précises et à jour ;
3. **l'affinage** (*fine-tuning*) : continuer l'entraînement du modèle sur tes propres exemples, pour modifier durablement son **comportement**.

L'affinage est adapté pour imposer un **style** ou un **format** (rédiger les rapports à la façon de l'usine), spécialiser un petit modèle sur une **tâche étroite** (classer les tickets de maintenance), ou obtenir avec un petit modèle bon marché ce qu'un grand modèle fait avec de longues consignes. Il est mal adapté pour ajouter des **connaissances** qui changent souvent : réaffiner chaque mois sur des manuels mis à jour serait coûteux, et le modèle mélangerait les versions. Pour ça, le RAG est bien meilleur.

:::retenir
La règle des architectes : d'abord la consigne, puis la recherche documentaire, et l'affinage seulement si les deux premières ne suffisent pas. On mesure à chaque étape.
:::

## Les données d'affinage {#donnees}
Les données d'affinage sont des **exemples** de ce qu'on attend : une consigne ou une question, et la réponse idéale. On les range souvent dans un fichier JSONL, une ligne JSON par exemple :

```text
{"consigne": "Rédige le rapport : roulement côté moteur bruyant, remplacé, essai OK.", "reponse": "INTERVENTION — Presse-01\nConstat : bruit anormal du roulement côté moteur.\nAction : remplacement du roulement.\nContrôle : essai de fonctionnement conforme."}
```

La règle d'or : la **qualité** compte bien plus que la quantité. Quelques centaines d'exemples excellents, cohérents entre eux et vérifiés par les experts du métier, valent souvent mieux que des milliers d'exemples médiocres : le modèle imitera fidèlement les défauts comme les qualités. Comme toujours, on garde des exemples de côté pour l'évaluation, et on retire toute donnée personnelle ou confidentielle qui n'a rien à faire dans les poids d'un modèle.

## L'affinage complet et son prix {#complet}
L'approche naïve consiste à poursuivre l'entraînement en modifiant **tous** les poids du modèle : c'est l'affinage complet. Il est très coûteux en mémoire : en plus des poids, il faut stocker leurs gradients, et les états de l'optimiseur Adam (deux nombres par poids). En pratique, on compte environ **16 octets par paramètre** : pour un modèle de 8 milliards de paramètres, environ 128 Go, soit plusieurs grosses cartes graphiques.

Et il comporte un risque : l'**oubli catastrophique** (*catastrophic forgetting*). En s'adaptant fortement à une tâche étroite, le modèle peut perdre une partie de ses capacités générales. Un modèle affiné uniquement sur des rapports de maintenance peut, par exemple, devenir moins bon pour suivre des consignes ordinaires.

## LoRA : de petites matrices en plus {#lora}
En 2021, une équipe de Microsoft a proposé une astuce devenue incontournable : **LoRA** (*Low-Rank Adaptation*, l'adaptation de faible **rang**). L'idée :

1. on **gèle** les poids d'origine du modèle : ils ne bougent plus ;
2. à côté de chaque grande matrice de poids W, de forme d × k, on ajoute deux **petites** matrices entraînables : B, de forme d × r, et A, de forme r × k, avec un rang r très petit (8, 16, 32) ;
3. le modèle utilise W + B · A au lieu de W. Seules A et B sont apprises.

Le produit B · A a la même forme que W, mais il ne contient que d × r + r × k paramètres entraînables au lieu de d × k :

```python
d, k, r = 4096, 4096, 16
complet = d * k
lora = d * r + r * k
print(complet, lora, round(100 * lora / complet, 2))   # 16777216 131072 0.78 : moins de 1 % des paramètres
```

Les avantages sont énormes : beaucoup moins de mémoire pour l'entraînement, des entraînements rapides, et un résultat qui tient dans un petit fichier, l'**adaptateur** (*adapter*), de quelques dizaines de mégaoctets. On peut garder **un seul** modèle de base et plusieurs adaptateurs, un par usage (rapports, tickets, traduction technique), et les échanger à la demande. Et comme les poids d'origine ne bougent pas, l'oubli catastrophique est fortement réduit.

## QLoRA : affiner sur une seule carte {#qlora}
**QLoRA** combine LoRA avec la **quantification** du chapitre précédent : le modèle de base, gelé, est chargé en **4 bits**, tandis que les petits adaptateurs restent en 16 bits et s'entraînent normalement. Un modèle de 8 milliards de paramètres, qui demandait plusieurs grosses cartes en affinage complet, s'affine alors sur **une seule** carte graphique de 24 Go.

Avec LoRA et QLoRA, l'affinage est devenu accessible aux PME, aux laboratoires, et même aux passionnés équipés d'une bonne carte graphique.

## Évaluer un modèle affiné {#evaluer}
Un affinage se juge comme n'importe quel modèle : sur des exemples **jamais vus**, mis de côté au départ. Trois comparaisons s'imposent :

- face au **modèle de base avec une bonne consigne** : l'affinage apporte-t-il vraiment quelque chose ? Si la différence est faible, la consigne suffisait ;
- sur la **tâche visée** : avec une métrique adaptée (exactitude d'une classification, respect du format, notes données par des experts sur un échantillon de réponses) ;
- sur des **tâches générales** : le modèle a-t-il régressé ailleurs ? C'est la vérification de l'oubli catastrophique.

L'avis des futurs utilisateurs reste irremplaçable : quelques techniciens qui comparent, à l'aveugle, des rapports produits par l'ancien et le nouveau modèle en apprennent plus qu'un tableau de chiffres.

## Les risques {#risques}
Affiner un modèle n'est pas anodin :

- **surapprentissage** : avec peu d'exemples et trop d'époques, le modèle récite ses exemples au lieu de généraliser ;
- **oubli catastrophique** : la perte de capacités générales, à surveiller même avec LoRA ;
- **amplification des biais** : si les exemples contiennent des erreurs ou des préjugés, le modèle les apprendra et les reproduira avec assurance ;
- **fuite de données** : ce qui entre dans l'entraînement peut ressortir dans les réponses. Pas de données personnelles ni de secrets dans les exemples ;
- **licence** : chaque modèle à poids ouverts a sa licence, qui encadre l'affinage et l'usage commercial. On la lit avant de commencer.

:::archi
Un jour, j'ai affiné mon modèle sur toutes mes blagues. Il est devenu très drôle... et incapable de répondre sérieusement à quoi que ce soit. Depuis, je garde toujours un jeu de questions générales pour vérifier ce que l'affinage a cassé.
:::

## Dans l'usine Atlas {#usine}
Les techniciens tapent leurs comptes rendus en style télégraphique : « roulement HS côté moteur, changé, essai OK ». Le service qualité veut des rapports au format officiel. Une longue consigne avec un grand modèle y arrive, mais c'est lent et coûteux pour des centaines de rapports par semaine.

L'équipe affine donc un **petit** modèle à poids ouverts avec **QLoRA**, sur 600 paires « notes du technicien → rapport officiel » validées par le service qualité. Résultat sur 100 exemples mis de côté : 94 % de rapports au bon format, contre 81 % pour le modèle de base avec consigne, pour un coût par rapport dix fois plus faible. L'adaptateur fait 40 Mo et se charge à côté du modèle de base.

Les connaissances, elles, restent dans les manuels : l'assistant de diagnostic utilisera la recherche documentaire, au monde suivant. Et pour l'œil de l'usine, l'équipe a appliqué la même idée aux images : affiner seulement les dernières couches du réseau préentraîné, comme au chapitre sur les réseaux convolutifs.

## En résumé {#resume}
- Trois leviers pour adapter un modèle : la consigne, la recherche documentaire (RAG), puis l'**affinage** si nécessaire.
- L'affinage change le **comportement** (style, format, tâche étroite) ; pour des connaissances qui évoluent, le RAG est préférable.
- Données : des exemples consigne → réponse idéale ; la qualité prime sur la quantité.
- L'affinage complet coûte environ 16 octets par paramètre et expose à l'**oubli catastrophique**.
- **LoRA** gèle W et apprend deux petites matrices B (d × r) et A (r × k) de faible **rang** : moins de 1 % des paramètres, dans un **adaptateur** léger.
- **QLoRA** affine un modèle de base quantifié en 4 bits sur une seule carte graphique.
- On évalue face au modèle de base avec consigne, sur la tâche et sur des tâches générales ; on surveille biais, fuites et licence.

Fin du monde du deep learning ! Prochaine étape : le Boss, puis le projet de l'œil de l'usine.
