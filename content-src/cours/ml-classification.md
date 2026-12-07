## Prédire une catégorie {#probleme}
La régression prédit un nombre. Mais beaucoup de questions de l'usine ont une réponse en **catégories** : cette pièce est-elle conforme ou défectueuse ? Cette machine tombera-t-elle en panne cette semaine, oui ou non ? Ce défaut est-il une rayure, une bosse ou une fissure ? C'est la **classification** (*classification*).

- Avec deux catégories, on parle de classification **binaire**. On les code souvent 1 (la classe qui nous intéresse, dite « positive » : panne, défaut) et 0 (« négative »).
- Avec plus de deux catégories, c'est une classification **multiclasse**.

On pourrait faire une régression et arrondir le résultat à 0 ou 1. Mais une droite produit n'importe quel nombre, 3,7 ou −12, ce qui n'a aucun sens pour une catégorie. Il nous faut un modèle qui donne une **probabilité**, entre 0 et 1.

## D'un score à une probabilité : la sigmoïde {#score}
L'idée est simple. On garde le score linéaire du chapitre précédent, z = w · x + b, qui peut prendre n'importe quelle valeur, et on le fait passer dans une fonction qui l'écrase entre 0 et 1 : la **sigmoïde** (*sigmoid*).

σ(z) = 1 ÷ (1 + e⁻ᶻ)

```python
import math

def sigmoide(z):
    return 1 / (1 + math.exp(-z))

for z in [-6, -2, 0, 2, 6]:
    print(z, round(sigmoide(z), 3))
# -6 0.002 / -2 0.119 / 0 0.5 / 2 0.881 / 6 0.998
```

Sa courbe en forme de S se lit facilement : un score très négatif donne une probabilité proche de 0, un score très positif une probabilité proche de 1, et un score nul donne exactement 0,5. Le nombre e (environ 2,718) et sa fonction exponentielle `math.exp` apparaissent partout en IA ; ici, il suffit de savoir que e⁻ᶻ devient énorme quand z est très négatif, et minuscule quand z est très positif.

## La régression logistique {#logistique}
Ce modèle, un score linéaire passé dans une sigmoïde, s'appelle la **régression logistique** (*logistic regression*). Malgré son nom, c'est bien un modèle de **classification** : le mot « régression » vient de son histoire, pas de son usage.

Pour l'entraîner, on ne peut plus utiliser l'erreur quadratique. On utilise la **perte logistique** (*log loss*), aussi appelée **entropie croisée** (*cross-entropy*) : elle pénalise très fortement un modèle qui annonce une probabilité de 0,01 pour une pièce qui s'avère défectueuse. Plus le modèle est sûr de lui **et** se trompe, plus la perte est élevée. On la minimise par descente de gradient, comme d'habitude.

Le résultat est un modèle simple, rapide, interprétable (chaque caractéristique a un poids, qui pousse vers une classe ou l'autre) et qui fournit de vraies probabilités. C'est souvent le premier modèle à essayer, et une excellente référence.

## Le seuil de décision {#seuil}
Le modèle donne une probabilité ; l'usine a besoin d'une **décision** : on arrête la machine ou pas ? Le **seuil de décision** (*decision threshold*) fait la traduction : si la probabilité dépasse le seuil, on décide « panne ».

Le seuil par défaut vaut 0,5, mais rien n'oblige à le garder. Le déplacer, c'est arbitrer entre deux types d'erreurs :

- **baisser** le seuil (0,2 par exemple) : on signale davantage de pannes. On en rate moins, mais on déclenche plus de **fausses alertes** ;
- **monter** le seuil (0,8) : on ne signale que les cas très probables. Moins de fausses alertes, mais plus de pannes **manquées**.

Le bon seuil dépend des **coûts** de chaque erreur, comme dans le chapitre sur les probabilités. Si une panne manquée coûte 20 000 € et une inspection inutile 300 €, il vaut mieux inspecter large : un seuil bas.

```python
probas = [0.15, 0.35, 0.55, 0.92]
for seuil in [0.5, 0.3]:
    print(seuil, [1 if p >= seuil else 0 for p in probas])
# 0.5 [0, 0, 1, 1]
# 0.3 [0, 1, 1, 1] : une alerte de plus
```

## La frontière de décision {#frontiere}
Avec deux caractéristiques, par exemple la température et la vibration, chaque machine est un point sur un graphique. La **frontière de décision** (*decision boundary*) est la ligne qui sépare la zone où le modèle prédit « panne » de la zone où il prédit « ok ».

Pour la régression logistique, cette frontière est une **droite** (en dimension plus grande, un plan). C'est parfait si les deux classes se séparent bien par une droite. Mais si les pannes se trouvent à la fois quand il fait très froid et très chaud, aucune droite ne peut les isoler : il faudra des caractéristiques transformées, ou des modèles capables de tracer des frontières courbes, comme les arbres ou les réseaux de neurones.

## Plus de deux classes {#multiclasse}
Pour distinguer trois types de défauts, le modèle calcule **un score par classe**, puis les transforme en probabilités avec la fonction **softmax** : on prend l'exponentielle de chaque score, et on divise par la somme. Toutes les probabilités sont alors positives, et leur somme vaut 1.

```python
import math

def softmax(scores):
    m = max(scores)                          # astuce de stabilité
    exps = [math.exp(s - m) for s in scores]
    total = sum(exps)
    return [round(e / total, 3) for e in exps]

print(softmax([2.0, 1.0, 0.1]))   # [0.659, 0.242, 0.099] : rayure, bosse, fissure
```

La prédiction est la classe de plus forte probabilité. L'astuce de stabilité, retirer le score maximum avant l'exponentielle, ne change pas le résultat, mais évite que `math.exp` ne déborde sur des scores très grands (essaie `math.exp(1000)` : Python refuse). Retiens cette fonction : les grands modèles de langage s'en servent pour choisir chaque mot qu'ils écrivent.

## Les classes déséquilibrées {#desequilibre}
À l'usine, 99 % des pièces sont conformes. Un « modèle » paresseux qui répond **toujours** « conforme » a donc raison 99 fois sur 100 : 99 % d'**exactitude** ! Et il est parfaitement inutile, puisqu'il ne détecte aucun défaut.

C'est le piège des **classes déséquilibrées**, omniprésent dans l'industrie, la fraude ou la médecine : ce qu'on cherche est rare. Les remèdes :

- ne pas juger le modèle sur la seule exactitude, mais sur des métriques adaptées, qui regardent la classe rare (le sujet d'un prochain chapitre) ;
- donner plus de **poids** aux exemples de la classe rare pendant l'entraînement ;
- **rééchantillonner** : dupliquer des exemples rares, ou en retirer des fréquents ;
- choisir le seuil de décision en fonction des coûts.

## Avec scikit-learn {#sklearn}
```python sklearn
from sklearn.linear_model import LogisticRegression

modele = LogisticRegression(class_weight="balanced")   # compense le déséquilibre des classes
modele.fit(X_entrainement, y_entrainement)
probas = modele.predict_proba(X_test)[:, 1]   # la probabilité de la classe 1 (panne)
decisions = probas >= 0.3                      # notre propre seuil, choisi selon les coûts
```

`predict` applique le seuil de 0,5 ; `predict_proba` donne les probabilités, pour choisir son seuil soi-même.

## Dans l'usine Atlas {#usine}
Le prédicteur de pannes est d'abord une régression logistique : simple, rapide, explicable. Il calcule chaque matin, pour chaque machine, la probabilité d'une panne dans les 7 jours.

Le seuil a été choisi avec l'équipe de maintenance, en comparant les coûts : une panne manquée arrête la ligne (20 000 €), une inspection inutile mobilise un technicien une heure (300 €). Le seuil retenu, 0,25, déclenche environ trois inspections par vraie panne... et en rate très peu. Les poids du modèle ont même appris quelque chose aux techniciens : la **tendance** de la vibration sur trois jours compte plus que sa valeur du jour.

## En résumé {#resume}
- La **classification** prédit une catégorie : binaire (1 positif, 0 négatif) ou multiclasse.
- La **sigmoïde** transforme un score en probabilité entre 0 et 1 ; σ(0) = 0,5.
- La **régression logistique** = score linéaire + sigmoïde, entraînée avec la perte logistique (entropie croisée).
- Le **seuil de décision** transforme une probabilité en décision ; on le choisit selon le coût des erreurs.
- La **frontière de décision** d'un modèle linéaire est une droite.
- **Softmax** transforme plusieurs scores en probabilités qui somment à 1.
- Classes **déséquilibrées** : une exactitude élevée peut cacher un modèle inutile.

Prochain chapitre : la validation, pour mesurer honnêtement la qualité d'un modèle.
