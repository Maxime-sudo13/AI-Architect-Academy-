## Entraîner une fois, servir des millions de fois {#inference}
L'entraînement d'un modèle fait la une des journaux : des milliers de GPU, des millions d'euros. Mais une fois entraîné, le modèle va être **utilisé** : des milliers de requêtes par jour, pendant des mois ou des années. Cette phase d'utilisation s'appelle l'**inférence** (*inference*). Sur toute la vie d'un modèle à succès, c'est souvent elle qui coûte le plus cher.

Deux mesures, que tu connais depuis le chapitre sur les réseaux, résument la qualité d'un service d'inférence :

- la **latence** : combien de temps un utilisateur attend sa réponse. Pour un LLM, on regarde le délai avant le premier token, puis la vitesse d'écriture, en tokens par seconde ;
- le **débit** : combien de requêtes, ou de tokens, le système traite par seconde au total, tous utilisateurs confondus.

Ce chapitre présente les techniques qui rendent l'inférence plus rapide et moins chère. Un architecte les connaît, car elles décident souvent du matériel à acheter, et de la faisabilité même d'un projet.

## Combien de mémoire pour un modèle ? {#memoire}
Tu as fait ce calcul dès le premier chapitre : la mémoire des poids vaut le **nombre de paramètres** multiplié par le **nombre d'octets par paramètre**. Un modèle de 8 milliards de paramètres en 16 bits (2 octets) occupe 16 Go.

```python
def memoire_go(parametres, bits):
    return round(parametres * bits / 8 / 1e9, 1)   # bits → octets → gigaoctets

for bits in [32, 16, 8, 4]:
    print(bits, "bits :", memoire_go(8e9, bits), "Go")
# 32 bits : 32.0 Go / 16 bits : 16.0 Go / 8 bits : 8.0 Go / 4 bits : 4.0 Go
```

Et ce n'est qu'un minimum : pendant la génération, il faut aussi de la mémoire pour les calculs intermédiaires et pour le cache dont on parle plus bas. Si le modèle ne tient pas dans la mémoire de la carte graphique, il tourne beaucoup plus lentement, voire pas du tout.

## La quantification {#quantification}
D'où une idée simple et redoutablement efficace : stocker les poids avec **moins de bits**. C'est la **quantification** (*quantization*). Les poids d'un réseau sont entraînés en nombres décimaux sur 32 ou 16 bits ; on les remplace par des entiers sur 8 bits (int8), ou même sur 4 bits.

Le principe, pour 8 bits : on choisit une **échelle** commune, le plus grand poids en valeur absolue divisé par 127 ; chaque poids est divisé par l'échelle et **arrondi** à l'entier le plus proche, entre −127 et 127. Pour calculer, on remultiplie par l'échelle.

```python
poids = [0.42, -1.3, 0.05, 0.873]
echelle = max(abs(w) for w in poids) / 127
entiers = [round(w / echelle) for w in poids]
reconstruits = [round(q * echelle, 4) for q in entiers]
print(entiers)        # [41, -127, 5, 85] : quatre petits entiers, un octet chacun
print(reconstruits)   # [0.4197, -1.3, 0.0512, 0.8701] : très proches des poids d'origine
```

Chaque poids prend désormais 1 octet au lieu de 4 : le modèle est **quatre fois plus petit** qu'en 32 bits, et souvent plus rapide, car il y a moins de données à transporter. En contrepartie, chaque poids subit une petite **erreur d'arrondi**. Sur les grands modèles, la perte de qualité est généralement faible en 8 bits, et reste acceptable en 4 bits pour beaucoup d'usages, à condition de la **mesurer** sur ses propres tâches.

:::astuce
Les modèles que l'on télécharge pour Ollama sont presque toujours quantifiés, souvent en 4 bits : c'est ce qui permet de faire tourner un modèle de plusieurs milliards de paramètres sur un simple ordinateur portable. Le professeur IA de l'académie en profite.
:::

## Pourquoi générer du texte est lent {#generation}
Un LLM génère son texte **un token à la fois**, chaque token dépendant de tous les précédents. Impossible de calculer le dixième token avant le neuvième. La génération se fait donc en deux phases :

- la lecture de la question, ou **préremplissage** (*prefill*) : tous les tokens de la question sont traités **en parallèle**. C'est rapide ;
- l'**écriture** de la réponse (*decode*) : un token, puis un autre, puis un autre... Chaque nouveau token demande une passe complète dans le réseau, et donc de relire **tous** les poids en mémoire.

Pendant l'écriture, la carte graphique passe surtout son temps à **transporter** les poids depuis sa mémoire, plus qu'à calculer. C'est une autre raison pour laquelle la quantification accélère : des poids plus petits se transportent plus vite.

## Le cache clés-valeurs {#cache}
Souviens-toi de l'attention : chaque nouveau token compare sa requête aux **clés** de tous les tokens précédents, et mélange leurs **valeurs**. Sans précaution, à chaque nouveau token, le modèle recalculerait les clés et les valeurs de tout le texte déjà écrit : un gâchis énorme.

Le **cache clés-valeurs** (*KV cache*) garde en mémoire les clés et les valeurs déjà calculées, couche par couche. Chaque nouveau token n'a plus qu'à calculer les siennes et à les ajouter au cache. La génération devient beaucoup plus rapide.

Le prix à payer : la **mémoire**. Le cache grandit avec la longueur du texte et avec le nombre d'utilisateurs servis en même temps. Sur de longs contextes, il peut occuper plus de mémoire que le modèle lui-même ! C'est l'une des raisons pour lesquelles les longues fenêtres de contexte coûtent cher.

## Servir plusieurs utilisateurs : le traitement par lots {#lots}
Puisque chaque token demande de relire tous les poids, autant en profiter pour servir **plusieurs utilisateurs à la fois** : on regroupe les requêtes en **lots** (*batches*), et une seule lecture des poids fait avancer toutes les réponses d'un token.

Le **débit** augmente fortement : plus de tokens produits par seconde au total. Mais chaque utilisateur peut attendre un peu plus : c'est le compromis classique entre débit et latence. Les serveurs d'inférence modernes, comme vLLM, pratiquent le traitement par lots **continu** (*continuous batching*) : dès qu'une réponse se termine, une nouvelle requête prend sa place dans le lot, sans attendre les autres.

## D'autres astuces {#autres}
Quelques autres techniques reviennent souvent :

- la **distillation** (*distillation*) : on entraîne un **petit** modèle, l'élève, à imiter les réponses d'un **grand** modèle, le professeur. L'élève est bien plus rapide, et garde une bonne part des capacités du maître sur la tâche visée ;
- l'**élagage** (*pruning*) : retirer les poids ou les neurones qui servent peu ;
- le **décodage spéculatif** : un petit modèle rapide propose plusieurs tokens d'avance, et le grand modèle les vérifie tous d'un coup. Quand le petit a deviné juste, on gagne du temps sans rien perdre en qualité ;
- et le plus simple de tous : **choisir le bon modèle** pour chaque tâche. Inutile d'appeler un géant pour classer un e-mail : un petit modèle fera l'affaire, cent fois moins cher.

## Où faire tourner le modèle ? {#materiel}
Trois grandes options, à arbitrer selon la latence, le coût, la confidentialité et le volume :

- **une API dans le cloud** : rien à gérer, on paie au token. Simple pour démarrer, mais les données sortent, et la facture grandit avec l'usage ;
- **ses propres serveurs à GPU**, dans un centre de données ou dans l'usine : investissement initial élevé, coût marginal faible, données maîtrisées ;
- **en périphérie** (*edge*) : directement sur l'appareil, comme un petit boîtier de calcul à côté de la caméra, un téléphone ou un portable. Latence minimale et fonctionnement sans réseau, mais peu de puissance : il faut de petits modèles, souvent quantifiés et distillés.

## Dans l'usine Atlas {#usine}
L'œil de l'usine doit inspecter une pièce toutes les 200 millisecondes, sans dépendre du réseau. L'architecte choisit un **boîtier de calcul en périphérie**, à côté de la caméra. Le modèle de vision est **quantifié en int8** : quatre fois plus petit, trois fois plus rapide. Sur le jeu de test, la détection des défauts ne baisse que de 0,3 point : l'équipe valide ce compromis par écrit.

L'assistant des techniciens, lui, tourne sur un serveur à GPU de l'usine : un modèle à poids ouverts, quantifié en 4 bits, servi par lots à toute l'équipe, avec un cache clés-valeurs. Pour classer automatiquement les tickets de maintenance, une tâche bien plus simple, l'équipe utilise un petit modèle distillé, bien moins coûteux.

## En résumé {#resume}
- L'**inférence** est l'utilisation du modèle ; sur la durée, elle coûte souvent plus que l'entraînement. On mesure latence et débit.
- Mémoire des poids = nombre de paramètres × octets par paramètre (8 milliards en 16 bits = 16 Go).
- La **quantification** stocke les poids sur 8 ou 4 bits : modèle plus petit et plus rapide, pour une petite perte de qualité à mesurer.
- Un LLM écrit token par token ; la lecture de la question est parallèle, l'écriture non.
- Le **cache clés-valeurs** évite de recalculer les tokens précédents, mais consomme de la mémoire.
- Le traitement par **lots** augmente le débit ; **distillation**, élagage, décodage spéculatif et choix du bon modèle réduisent les coûts.
- Cloud, serveurs maison ou périphérie : un arbitrage entre latence, coût, confidentialité et volume.

Prochain chapitre : l'affinage, pour adapter un modèle à son domaine.
