## L'intégration continue {#ci}
Tu as découvert l'**intégration continue** (*continuous integration*, CI) avec GitHub : à chaque modification poussée, un robot vérifie automatiquement le projet. Pour un système d'IA en production, elle devient la colonne vertébrale de toute l'équipe. À chaque pull request, la CI :

1. récupère le code et installe les dépendances, aux versions figées ;
2. vérifie le style et les erreurs évidentes (un **linter**) ;
3. lance les **tests** unitaires et d'intégration ;
4. lance le **jeu d'évaluation** des prompts et des modèles, comme au monde précédent ;
5. construit l'image Docker.

Le principe clé : un retour **rapide**. Le développeur sait en quelques minutes si sa modification casse quelque chose, quand il a encore tout en tête. Une erreur trouvée en dix minutes coûte dix fois moins cher qu'une erreur trouvée en production.

## La livraison et le déploiement continus {#cd}
La suite logique est le **CD**, qui recouvre deux idées proches :

- la **livraison continue** (*continuous delivery*) : chaque version qui passe la CI est **prête à être déployée**, en un clic. Un humain décide du moment ;
- le **déploiement continu** (*continuous deployment*) : chaque version qui passe toutes les vérifications part **automatiquement** en production, sans intervention humaine.

Dans les deux cas, l'artefact est construit **une seule fois** (l'image `registre:1.4.0`), puis **promu** d'un environnement à l'autre : test, préproduction, production. C'est le principe du monde 3, automatisé. Des équipes qui pratiquent le déploiement continu livrent plusieurs fois par jour, par petites modifications, ce qui rend chaque livraison moins risquée.

## Un pipeline type {#pipeline}
Un **pipeline** de CI/CD enchaîne des étapes, décrites dans un fichier versionné avec le code. Voici l'esprit d'un pipeline GitHub Actions :

```text
name: livraison
on: [push]
jobs:
  verifier:
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: pytest
      - run: python evals/lancer.py --seuil 0.90
  livrer:
    needs: verifier
    steps:
      - run: docker build -t registre:${{ github.sha }} .
      - run: docker push registre:${{ github.sha }}
      - run: deployer preproduction registre:${{ github.sha }}
      - run: tests-de-bout-en-bout preproduction
      - run: deployer production --canari 10% registre:${{ github.sha }}
```

Chaque étape doit réussir pour passer à la suivante : une erreur arrête tout, et l'équipe est prévenue. C'est l'un des rares cas où l'on attrape **toutes** les erreurs (`except Exception`) : l'exécuteur du pipeline ne sait pas réparer une étape, mais il sait exactement quoi faire de n'importe quel échec, s'arrêter proprement et le signaler. L'image est étiquetée avec l'identifiant du commit, pour savoir exactement quel code tourne où.

## Le MLOps : le modèle aussi est un artefact {#mlops}
Avec un système d'IA, le code ne suffit plus. Le comportement du système dépend de **trois** ingrédients : le **code**, les **données** et le **modèle** entraîné. Le **MLOps** applique les principes du DevOps (automatisation, versions, tests, surveillance) à ces trois ingrédients à la fois.

- les **expériences** sont suivies : pour chaque entraînement, on enregistre le commit du code, la version des données, les hyperparamètres et les scores. Des outils comme MLflow s'en chargent ;
- les modèles entraînés sont rangés dans un **registre de modèles** (*model registry*), avec leur version, leurs scores, leur fiche, et leur **statut** : candidat, en préproduction, en production, archivé ;
- tout est **reproductible** : à partir du registre, on doit pouvoir dire exactement comment chaque modèle a été produit, et le reproduire.

## L'entraînement continu {#ct}
Un modèle vieillit : le monde change, les machines s'usent, de nouveaux fournisseurs de matière arrivent. L'**entraînement continu** (*continuous training*) automatise le réentraînement. Il se déclenche :

- selon un **calendrier** (tous les mois) ;
- quand assez de **nouvelles données** étiquetées sont arrivées ;
- quand la surveillance détecte une **dérive** (le sujet du chapitre suivant).

Le pipeline d'entraînement enchaîne alors : **valider les données** (schéma, valeurs manquantes, distributions), **entraîner**, **évaluer** sur un jeu de test récent, **comparer** au modèle en production, **enregistrer** le nouveau modèle, et le **déployer**, souvent après une validation humaine.

## Valider avant de promouvoir {#validation}
Un nouveau modèle, le **challenger**, ne remplace le modèle en place, le **champion**, qu'après avoir prouvé qu'il fait mieux. Plusieurs filets successifs :

- des **portes de qualité** automatiques : ses métriques (rappel, précision...) sont au moins aussi bonnes que celles du champion sur le même jeu de test, sa latence respecte l'objectif, et ses performances par sous-groupe (par machine, par atelier) ne se dégradent pas ;
- le **déploiement fantôme** (*shadow deployment*) : le challenger tourne en parallèle du champion, sur les vraies données, mais **ses décisions ne sont pas utilisées**. On compare simplement ce qu'il aurait décidé. Aucun risque pour la production ;
- le déploiement **canari** ou un **test A/B** : une petite part des cas réels passe par le challenger, et l'on mesure.

```python
def promouvoir(champion, challenger, marge=0.0):
    """Le challenger doit égaler ou battre le champion sur chaque métrique."""
    return all(challenger[m] >= champion[m] + marge for m in champion)

champion = {"rappel": 0.92, "precision": 0.31}
print(promouvoir(champion, {"rappel": 0.94, "precision": 0.33}))   # True
print(promouvoir(champion, {"rappel": 0.97, "precision": 0.25}))   # False : la précision chute
```

## Revenir en arrière {#rollback}
Malgré toutes les précautions, un nouveau modèle peut décevoir en production. Il faut pouvoir **revenir en arrière** en quelques minutes :

- le registre garde l'**ancien champion**, prêt à être redéployé ;
- des **interrupteurs de fonctionnalité** (*feature flags*) permettent de basculer d'un modèle à l'autre sans redéployer ;
- le **retour arrière automatique** : si une métrique surveillée se dégrade après un déploiement, le pipeline revient de lui-même à la version précédente.

:::archi
Le meilleur moment pour tester ton retour arrière, c'est un mardi matin tranquille. Le pire, c'est la nuit où tu en as besoin. Je l'ai appris la nuit.
:::

## Dans l'usine Atlas {#usine}
Le prédicteur de pannes a son pipeline d'entraînement continu :

- chaque mois, et dès qu'une dérive est détectée, le pipeline valide les nouvelles données, réentraîne le modèle et l'évalue sur les trois derniers mois ;
- le challenger doit égaler ou battre le champion en rappel **et** en précision, sur chaque atelier ;
- il passe ensuite une semaine en **déploiement fantôme** : ses alertes sont enregistrées, mais seules celles du champion partent vers la maintenance ;
- le responsable de la maintenance valide la promotion, et le registre garde l'ancien modèle prêt à reprendre du service.

En un an, ce pipeline a produit douze challengers : sept ont été promus, cinq écartés, dont un qui aurait raté les pannes d'un nouveau modèle de presse.

## En résumé {#resume}
- L'**intégration continue** vérifie chaque modification : style, tests, évaluations, construction de l'image.
- **Livraison continue** : chaque version est prête à partir ; **déploiement continu** : elle part automatiquement.
- Un **pipeline** enchaîne des étapes versionnées ; l'artefact est construit une fois, puis promu.
- Le **MLOps** versionne code, données et modèles ; un **registre de modèles** garde versions, scores et statuts.
- L'**entraînement continu** réentraîne selon un calendrier, de nouvelles données ou une dérive.
- Le challenger ne remplace le champion qu'après les portes de qualité, un **déploiement fantôme** ou un canari.
- On prévoit toujours un retour arrière rapide, voire automatique.

Prochain chapitre : le monitoring, pour savoir quand un modèle se dégrade.
