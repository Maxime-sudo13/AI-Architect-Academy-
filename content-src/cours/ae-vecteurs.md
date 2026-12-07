## Les limites de la recherche par mots-clés {#limites-mots}
Un technicien cherche dans vingt ans de rapports d'intervention : « grincement au démarrage ». Le moteur de recherche classique compare les **mots**, et ne trouve rien. Pourtant, le rapport R-2019-114 décrit exactement le même problème : « bruit anormal à la mise en route ». Aucun mot en commun, le même sens.

La recherche par mots-clés a de vraies qualités : elle est rapide, prévisible, et imbattable pour retrouver un terme **exact**, comme une référence de pièce (« roulement 6204-2RS ») ou un code d'erreur. Mais elle ignore les synonymes, les reformulations, les fautes de frappe et les autres langues.

L'idée de ce chapitre : chercher par le **sens** plutôt que par les mots. On parle de **recherche sémantique** (*semantic search*). Elle s'appuie sur les embeddings du monde précédent.

## Des textes en vecteurs {#embeddings}
Un **modèle d'embedding** transforme un texte entier, une phrase ou un paragraphe, en un vecteur de quelques centaines à quelques milliers de nombres. Il a été entraîné pour que deux textes de **sens proche** donnent des vecteurs **proches**, même s'ils n'ont aucun mot en commun.

Le principe de la recherche :

1. **à l'avance**, on calcule le vecteur de chaque document, et on le range ;
2. **à chaque question**, on calcule le vecteur de la question, **avec le même modèle** ;
3. on cherche les documents dont les vecteurs sont les plus proches de celui de la question.

Le « même modèle » est essentiel : deux modèles d'embedding différents rangent le sens dans des espaces différents, et leurs vecteurs ne sont pas comparables. Changer de modèle d'embedding oblige à recalculer tous les vecteurs.

## Chercher les plus proches voisins {#recherche}
Pour mesurer la proximité, on utilise la **similarité cosinus** du chapitre sur les tokens. Il suffit ensuite de garder les k documents les plus similaires : ce sont les **plus proches voisins** (*nearest neighbors*), qu'on appelle souvent le « top k ».

```python
import math

def cosinus(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

rapports = [   # des vecteurs jouets de dimension 3 ; un vrai modèle en produit des centaines
    ("R-2019-114 : bruit anormal à la mise en route", [0.9, 0.2, 0.1]),
    ("R-2021-087 : fuite d'huile sous le vérin", [0.1, 0.9, 0.3]),
    ("R-2023-005 : grincement du roulement au démarrage", [0.8, 0.1, 0.3]),
    ("R-2024-210 : écran de contrôle noir", [0.1, 0.2, 0.95]),
]
question = [0.85, 0.15, 0.2]   # « grincement au démarrage »
classement = sorted(rapports, key=lambda r: cosinus(question, r[1]), reverse=True)
for texte, vecteur in classement[:2]:
    print(round(cosinus(question, vecteur), 3), texte)
# 0.992 R-2019-114 ... / 0.991 R-2023-005 ...
```

`sorted(..., key=..., reverse=True)` trie du plus similaire au moins similaire. Comparer la question à **tous** les vecteurs, comme ici, s'appelle une recherche **exhaustive** : parfaite pour quelques milliers de documents, trop lente pour des millions.

## Les bases de données vectorielles {#base}
Une **base de données vectorielle** (*vector database*) range, pour chaque morceau de document, son **vecteur**, son **texte** et ses **métadonnées** (source, date, machine...), et sait trouver très vite les plus proches voisins d'un vecteur.

Pour des millions de vecteurs, elle utilise un **index** de recherche **approximative** (*approximate nearest neighbors*) : au lieu de tout comparer, elle navigue dans une structure astucieuse, souvent un graphe appelé **HNSW**, qui relie chaque vecteur à ses voisins. On saute de proche en proche vers la zone de la question, comme on demande son chemin de quartier en quartier. Le résultat est presque toujours le même que celui d'une recherche exhaustive, des centaines de fois plus vite.

Quelques outils courants : **pgvector**, une extension de **PostgreSQL** (pratique : les vecteurs vivent dans la même base que le reste des données, avec le SQL que tu connais), Qdrant, Chroma, Milvus, ou la bibliothèque FAISS.

## Filtrer avec les métadonnées {#metadonnees}
La similarité ne suffit pas toujours. On veut souvent restreindre la recherche :

- aux rapports **d'une machine** précise, ou **d'une période** ;
- à un **type** de document (procédures, rapports, fiches de sécurité) ;
- et surtout aux documents que **l'utilisateur a le droit de voir**.

On stocke donc des **métadonnées** avec chaque vecteur, et on filtre avec elles, avant ou pendant la recherche. Ce dernier point est une question de **sécurité** : la recherche par le sens ne connaît pas les droits d'accès. Sans filtre, un technicien pourrait voir apparaître, au détour d'une question, un rapport confidentiel de la direction. Les droits se vérifient **dans la requête**, jamais en espérant que le modèle n'en parlera pas.

## La recherche hybride {#hybride}
Recherche par mots-clés et recherche par le sens ont des forces **complémentaires** : la première trouve les références exactes, la seconde les reformulations. La **recherche hybride** fait les deux, et fusionne les résultats.

On ajoute souvent une étape de **reclassement** (*re-ranking*) : un modèle plus lent mais plus fin relit la question et chacun des 20 ou 50 meilleurs candidats, et les réordonne. Les premiers résultats y gagnent beaucoup en pertinence.

## Mesurer la qualité d'une recherche {#qualite}
Comment savoir si la recherche marche bien ? Comme toujours : avec un **jeu de test**. On réunit des questions réelles, et pour chacune, les documents qu'un expert juge pertinents. Puis on mesure, par exemple, le **rappel à k** (*recall@k*) : la part des documents pertinents qui apparaissent parmi les k premiers résultats.

```python
trouves = ["R-2019-114", "R-2024-210", "R-2023-005"]    # les résultats, dans l'ordre
pertinents = {"R-2019-114", "R-2023-005", "R-2017-033"}  # selon l'expert
k = 2
rappel = len(set(trouves[:k]) & pertinents) / len(pertinents)
print(round(rappel, 3))   # 0.333 : un seul des trois documents pertinents dans le top 2
```

L'opérateur `&` calcule l'intersection de deux ensembles, comme au chapitre sur les dictionnaires. Avec ce jeu de test, on compare objectivement deux modèles d'embedding, deux tailles de morceaux, ou l'intérêt d'une recherche hybride.

## Dans l'usine Atlas {#usine}
Les 38 000 rapports d'intervention de l'usine ont été découpés en paragraphes, transformés en vecteurs par un modèle d'embedding multilingue, et rangés dans PostgreSQL avec **pgvector**, à côté du registre de production. Chaque vecteur porte ses métadonnées : machine, date, atelier, niveau de confidentialité.

Quand un technicien décrit une panne, l'application cherche les 5 rapports les plus proches, filtrés sur les machines du même modèle et sur ses droits d'accès, avec une recherche hybride pour ne pas rater les références de pièces exactes. Sur un jeu de 120 questions réelles, le rappel à 5 est passé de 41 % (mots-clés seuls) à 83 % (hybride). La prochaine étape : laisser un modèle de langage lire ces rapports et rédiger une réponse. C'est le RAG, au chapitre suivant.

## En résumé {#resume}
- La recherche par mots-clés rate les reformulations ; la **recherche sémantique** compare le sens, grâce aux embeddings.
- Documents et questions sont transformés en vecteurs avec **le même** modèle d'embedding.
- On garde les k **plus proches voisins** selon la similarité cosinus.
- Une **base de données vectorielle** range vecteurs, textes et métadonnées, avec un index approximatif (HNSW) ; pgvector ajoute les vecteurs à PostgreSQL.
- Les **métadonnées** filtrent par machine, date, type, et surtout par droits d'accès.
- La recherche hybride combine mots-clés et sens ; le reclassement affine le haut de la liste.
- On mesure la qualité avec un jeu de test et le rappel à k.

Prochain chapitre : le RAG, pour répondre à partir de tes propres documents.
