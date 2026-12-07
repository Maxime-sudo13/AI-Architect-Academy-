## L'exactitude et ses limites {#exactitude}
La mesure la plus intuitive de la qualité d'un classifieur est l'**exactitude** (*accuracy*) : la part de prédictions correctes. 950 bonnes réponses sur 1 000, c'est 95 %.

Mais tu connais déjà son piège : avec des classes déséquilibrées, elle ment. Si 99 % des pièces sont conformes, un modèle qui dit toujours « conforme » affiche 99 % d'exactitude sans jamais détecter un seul défaut. Pour savoir ce que vaut vraiment un modèle, il faut regarder **quelles** erreurs il fait. C'est le rôle de la matrice de confusion.

## La matrice de confusion {#matrice}
La **matrice de confusion** (*confusion matrix*) range les prédictions dans un tableau à quatre cases, en croisant la réalité et la prédiction. Prenons le prédicteur de pannes, où « positif » veut dire « panne » :

| | Panne prédite | Pas de panne prédite |
|---|---|---|
| **Panne réelle** | VP : vrai positif | FN : faux négatif |
| **Pas de panne réelle** | FP : faux positif | VN : vrai négatif |

- **Vrai positif** (VP) : le modèle a annoncé une panne, et elle est arrivée. Bravo.
- **Faux positif** (FP) : il a annoncé une panne, et rien ne s'est passé. Une fausse alerte : un technicien s'est déplacé pour rien.
- **Faux négatif** (FN) : il n'a rien dit, et la machine est tombée en panne. L'erreur la plus grave ici.
- **Vrai négatif** (VN) : il n'a rien dit, et tout allait bien.

```python
y_vrai = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 1, 0, 1, 0, 0, 1, 0]
vp = sum(1 for v, p in zip(y_vrai, y_pred) if v == 1 and p == 1)
fp = sum(1 for v, p in zip(y_vrai, y_pred) if v == 0 and p == 1)
fn = sum(1 for v, p in zip(y_vrai, y_pred) if v == 1 and p == 0)
vn = sum(1 for v, p in zip(y_vrai, y_pred) if v == 0 and p == 0)
print(vp, fp, fn, vn)   # 3 1 1 3
```

## Précision et rappel {#precision-rappel}
De ces quatre cases, on tire deux mesures essentielles, qui répondent à deux questions différentes :

- la **précision** (*precision*) : **quand le modèle annonce une panne, a-t-il raison ?** Précision = VP ÷ (VP + FP). Sur 100 alertes, 30 étaient de vraies pannes : précision de 30 % ;
- le **rappel** (*recall*) : **parmi les vraies pannes, combien le modèle en a-t-il attrapé ?** Rappel = VP ÷ (VP + FN). Sur 20 pannes réelles, il en a signalé 18 : rappel de 90 %.

:::exemple
Un pêcheur jette son filet pour attraper des thons. Le **rappel**, c'est la part des thons du coin qu'il a attrapés. La **précision**, c'est la part de thons dans son filet (le reste, ce sont des bottes et des algues). Un filet immense attrape tous les thons, mais aussi beaucoup de bottes : bon rappel, mauvaise précision. Une canne à pêche très sélective n'attrape que des thons, mais en laisse filer beaucoup : bonne précision, mauvais rappel.
:::

Attention à ne pas confondre : en français courant, « précision » évoque l'exactitude. En machine learning, la précision est **seulement** la fiabilité des alertes positives.

## Le compromis précision-rappel {#compromis}
Précision et rappel tirent en sens inverse, et c'est le **seuil de décision** du chapitre sur la classification qui règle leur équilibre :

- **baisser** le seuil : plus d'alertes, donc plus de pannes attrapées (le rappel monte), mais plus de fausses alertes (la précision baisse) ;
- **monter** le seuil : des alertes plus sûres (la précision monte), mais plus de pannes ratées (le rappel baisse).

Pour résumer les deux en un seul nombre, on utilise souvent le **score F1** (*F1 score*) : la **moyenne harmonique** de la précision et du rappel, F1 = 2 × P × R ÷ (P + R). Contrairement à la moyenne ordinaire, elle reste basse si l'une des deux est mauvaise : un modèle avec 100 % de rappel et 2 % de précision a une moyenne ordinaire de 51 %, mais un F1 d'environ 4 %.

```python
def f1(p, r):
    return 0 if p + r == 0 else 2 * p * r / (p + r)

print(round(f1(1.0, 0.02), 3), round(f1(0.3, 0.9), 3))   # 0.039 0.45
```

## Courbe ROC et AUC {#courbes}
Plutôt que de juger un modèle à un seul seuil, on peut regarder **tous** les seuils à la fois. La **courbe ROC** trace, pour chaque seuil possible, le taux de vrais positifs (le rappel) en fonction du taux de faux positifs (la part des pièces saines déclenchant une alerte).

L'**aire sous cette courbe**, l'**AUC** (*Area Under the Curve*), résume le tout en un nombre :

- **AUC = 1** : le modèle classe parfaitement, toutes les pannes avant toutes les non-pannes ;
- **AUC = 0,5** : il ne fait pas mieux que le **hasard** ;
- entre les deux, plus c'est haut, mieux il **ordonne** les cas, du plus suspect au moins suspect.

L'AUC a une interprétation élégante : c'est la probabilité qu'une panne tirée au hasard reçoive un score plus élevé qu'une non-panne tirée au hasard. Quand la classe positive est très rare, on regarde aussi la courbe **précision-rappel**, plus sévère et souvent plus parlante.

## Les métriques de régression {#regression}
Pour une régression, tu connais déjà les principales :

- la **MAE**, erreur absolue moyenne : « on se trompe en moyenne de 3 jours » ;
- la **RMSE**, qui pénalise davantage les grosses erreurs ;
- le **R²**, la part de variation expliquée ;
- et parfois la **MAPE**, l'erreur en pourcentage : « on se trompe en moyenne de 8 % ». Pratique pour comparer des grandeurs d'échelles différentes, mais trompeuse quand les vraies valeurs sont proches de zéro.

Le choix dépend du métier : si une erreur de 10 jours est bien plus de deux fois pire qu'une erreur de 5 jours, la RMSE est plus adaptée que la MAE.

## Choisir la métrique du métier {#metier}
La bonne métrique n'est pas une question technique : c'est une question de **conséquences**. Pour chaque type d'erreur, on demande au métier : combien ça coûte ?

- une panne manquée (faux négatif) arrête la ligne : 20 000 € ;
- une fausse alerte (faux positif) mobilise un technicien une heure : 300 €.

Avec de tels écarts, on privilégie le **rappel** : rater une panne coûte soixante fois plus cher qu'une fausse alerte. On peut même calculer le **coût total** de chaque seuil, FN × 20 000 + FP × 300, et choisir le seuil qui le minimise : c'est l'espérance du chapitre sur les probabilités, appliquée au modèle.

:::retenir
La métrique se choisit **avant** l'entraînement, avec les personnes qui subiront les erreurs, et elle s'écrit dans le cahier des charges : « rappel d'au moins 90 %, avec une précision d'au moins 25 % ». Sinon, on finit toujours par choisir après coup la métrique qui flatte le modèle.
:::

## Dans l'usine Atlas {#usine}
Le prédicteur de pannes est jugé sur des critères fixés avec la maintenance : un **rappel** d'au moins 90 % (ne presque jamais rater une panne) et une **précision** d'au moins 25 % (pas plus de trois fausses alertes par vraie panne, sinon les techniciens cesseraient de répondre). Sur le jeu de test, le modèle retenu atteint 92 % de rappel et 31 % de précision, avec une AUC de 0,94.

Le tableau de bord du modèle affiche chaque semaine sa matrice de confusion réelle, en comparant les alertes aux pannes effectivement survenues. Ainsi, on saura vite si sa qualité se dégrade : c'est le sujet de la surveillance, dans le monde sur le MLOps.

## En résumé {#resume}
- L'**exactitude** trompe quand les classes sont déséquilibrées.
- La **matrice de confusion** compte les vrais positifs (VP), faux positifs (FP), faux négatifs (FN) et vrais négatifs (VN).
- **Précision** = VP ÷ (VP + FP) : la fiabilité des alertes. **Rappel** = VP ÷ (VP + FN) : la part des cas réels détectés.
- Le seuil arbitre entre précision et rappel ; le **score F1** est leur moyenne harmonique.
- L'**AUC** juge le classement des cas sur tous les seuils : 0,5 = hasard, 1 = parfait.
- En régression : MAE, RMSE, R², MAPE.
- La métrique se choisit avec le métier, à partir du **coût** de chaque type d'erreur.

Prochain chapitre : le surapprentissage, quand un modèle apprend trop bien.
