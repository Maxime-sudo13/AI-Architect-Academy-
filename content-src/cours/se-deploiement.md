## Du portable à la production {#environnements}
Ton registre est versionné, testé, bien architecturé et emballé dans une image Docker. Dernière étape : le mettre **en service**, là où les opérateurs de l'usine vont s'en servir chaque jour. C'est le **déploiement** (*deployment*).

Un logiciel professionnel vit dans plusieurs **environnements** :

1. le **développement** : l'ordinateur du développeur, où tout peut casser ;
2. le **test**, ou **préproduction** (*staging*) : une copie fidèle de la production, où l'on vérifie chaque version avant de la livrer ;
3. la **production** : le vrai système, utilisé par les vrais utilisateurs, avec les vraies données. Ici, une panne arrête une ligne de fabrication.

La règle d'or : on construit **une seule fois** l'artefact (l'image Docker `registre:1.0.0`), puis on fait passer **ce même artefact** d'un environnement à l'autre. Seule la configuration change. Ce qui a été testé est exactement ce qui part en production.

## La configuration par l'environnement {#configuration}
Entre les environnements, presque rien ne doit changer... sauf la configuration : l'adresse de la base, le niveau des journaux, les seuils, les clés des services externes. Une méthode très suivie, résumée dans un manifeste nommé *The Twelve-Factor App*, recommande de tout passer par des **variables d'environnement** :

```python
import os

port = int(os.environ.get("PORT", "8000"))           # 8000 si la variable n'existe pas
seuil = float(os.environ.get("SEUIL_ALERTE", "80"))
debug = os.environ.get("DEBUG") == "1"
print(port, seuil, debug)
```

`os.environ` se comporte comme un dictionnaire, dont toutes les valeurs sont du **texte** : il faut les convertir, et prévoir une valeur par défaut.

Sur ton ordinateur, on range souvent ces variables dans un fichier `.env`, chargé au démarrage. Ce fichier contient des secrets : il est dans le `.gitignore`. On commite à la place un fichier `.env.example`, qui liste les variables attendues **sans leurs vraies valeurs** :

```text
PORT=8000
SEUIL_ALERTE=80
DATABASE_URL=postgresql://utilisateur:motdepasse@hote:5432/registre
```

Un nouveau développeur copie `.env.example` en `.env`, remplit ses valeurs, et c'est parti.

## Les secrets {#secrets}
Mots de passe, clés d'API, certificats : les **secrets** méritent un soin particulier.

- Jamais dans le code, jamais dans Git, jamais dans une image Docker, jamais dans les journaux.
- En production, ils sont rangés dans un **gestionnaire de secrets** (*secret manager*), un coffre-fort fourni par le cloud ou par un outil dédié, qui les distribue aux applications au démarrage.
- Chaque application n'a accès qu'aux secrets **dont elle a besoin** : c'est le principe du **moindre privilège**.
- Un secret qui a fuité est un secret **à changer**, immédiatement. Le supprimer du fichier ne suffit pas.

## Numéroter les versions {#versions}
Chaque version livrée porte un numéro. La convention la plus répandue, le **versionnage sémantique** (*semantic versioning*), utilise trois nombres : **MAJEUR.MINEUR.CORRECTIF**, par exemple `2.3.1`.

| Changement | Exemple | Nouvelle version |
|---|---|---|
| correction de bug, rien d'autre | arrondi corrigé | 2.3.1 devient **2.3.2** |
| nouvelle fonctionnalité compatible | export CSV ajouté | 2.3.1 devient **2.4.0** |
| changement **incompatible** | un champ supprimé de l'API | 2.3.1 devient **3.0.0** |

Le numéro informe donc les utilisateurs : un passage de 2.x à 3.0 les prévient que quelque chose risque de casser chez eux. Dans Git, on marque la version avec une **étiquette** : `git tag v2.3.2`. Et un fichier `CHANGELOG.md` résume, pour chaque version, ce qui a changé.

## Mettre en ligne sans tout casser {#strategies}
Remplacer brutalement l'ancienne version par la nouvelle, c'est accepter une coupure, et parier que tout ira bien. Les équipes professionnelles utilisent des stratégies plus prudentes :

- la **mise à jour progressive** (*rolling update*) : les serveurs sont remplacés un par un, le service ne s'interrompt jamais ;
- le déploiement **bleu-vert** (*blue-green*) : deux environnements de production complets, l'ancien (bleu) et le nouveau (vert). On prépare le vert tranquillement, puis on bascule tout le trafic d'un coup. Problème ? On rebascule sur le bleu en une seconde ;
- le déploiement **canari** (*canary*) : on envoie d'abord une petite part du trafic, 5 % par exemple, vers la nouvelle version, et on surveille. Si tout va bien, on augmente progressivement. (Le nom vient des canaris que les mineurs emportaient au fond des mines pour détecter les gaz : un sacrifice pour la sécurité de tous.)

Dans tous les cas, deux outils sont indispensables : un **point de santé** (*health check*), une route comme `GET /sante` qui répond « je vais bien » si l'application et sa base fonctionnent, et un **plan de retour arrière** (*rollback*) testé : relancer la version précédente doit prendre une minute.

:::archi
Règle non écrite de tous les informaticiens : on ne déploie pas le vendredi à 17 h. Sinon, le week-end devient un week-end de dépannage. J'ai essayé une fois. Je m'en souviens encore.
:::

## Le README : la porte d'entrée {#readme}
Le fichier `README.md`, à la racine du dépôt, est la première chose qu'on lit en découvrant un projet. Il répond aux questions d'un nouveau venu, dans cet ordre :

```text
# Registre de production Atlas

À quoi ça sert : enregistrer les pièces produites et leurs contrôles qualité.

## Installation
pip install -r requirements.txt   (ou : docker compose up)

## Lancement
fastapi dev main.py, puis http://127.0.0.1:8000/docs

## Tests
pytest

## Configuration
Voir .env.example : PORT, SEUIL_ALERTE, DATABASE_URL.

## Contribuer
Une branche par sujet, une pull request relue, des tests qui passent.
```

Un bon README permet à quelqu'un de lancer le projet **en dix minutes**, sans poser de question. S'il faut appeler le développeur pour démarrer, le README a raté sa mission.

## Documenter le reste {#documentation}
Le README n'est que l'entrée. Un projet sérieux documente aussi :

- le **code** : des noms clairs et des docstrings, comme tu l'as appris ;
- l'**API** : générée automatiquement par FastAPI sur `/docs` ;
- l'**architecture** : un schéma des composants et des échanges ;
- les **décisions** importantes, avec leurs raisons (tu verras les dossiers de décision dans le dernier monde) ;
- l'**exploitation** : un **guide d'exploitation** (*runbook*) qui dit quoi faire quand quelque chose casse. « Le registre ne répond plus : vérifier `/sante`, lire les journaux, redémarrer le conteneur, sinon revenir à la version précédente. »

Cette documentation vit **dans le dépôt**, à côté du code, et se met à jour dans les mêmes pull requests. Une documentation rangée ailleurs est une documentation en retard.

## Savoir ce qui se passe : les journaux {#journaux}
En production, personne ne regarde l'écran du serveur. Pour savoir ce que fait l'application, elle écrit des **journaux** (*logs*). En Python, on utilise le module `logging` plutôt que `print` :

```python
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("registre")

log.info("Pièce enregistrée : id=%s machine=%s", 43, "presse-01")
log.warning("Taux de rejet élevé : %s %%", 6.2)
log.error("Base de données injoignable")
```

Chaque message a un **niveau** (`DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`), l'heure et un format régulier. En production, on garde `INFO` et au-dessus ; pendant une enquête, on peut passer en `DEBUG`. Les journaux sont collectés et cherchables : « montre-moi toutes les erreurs de la nuit dernière ». Et bien sûr, jamais de secret ni de donnée personnelle dans un journal.

## Dans l'usine Atlas : la mise en service du registre {#usine}
Pour la version 1.0.0 du registre, l'équipe suit sa procédure :

1. étiqueter la version dans Git (`v1.0.0`) et construire l'image `registre:1.0.0`, une seule fois ;
2. la déployer en préproduction, avec une copie anonymisée des données, et lancer les tests de bout en bout ;
3. la déployer en production un mardi matin, pendant une période de faible activité ;
4. surveiller `/sante`, les journaux et le taux d'erreurs pendant une heure ;
5. garder `registre:0.9.3` prête à être relancée en cas de problème.

Le README explique comment tout lancer, et le guide d'exploitation est imprimé dans la salle de contrôle. Quand l'équipe de nuit a un doute, elle sait quoi faire sans réveiller personne.

## En résumé {#resume}
- Trois environnements : **développement**, **test** (préproduction), **production** ; on y fait passer le **même** artefact.
- La **configuration** passe par des **variables d'environnement** ; `.env` reste hors de Git, `.env.example` le documente.
- Les **secrets** vivent dans un gestionnaire de secrets, avec le moindre privilège ; un secret qui fuit se change.
- **Versionnage sémantique** : MAJEUR (rupture), MINEUR (nouveauté compatible), CORRECTIF (correction).
- Déployer prudemment : mise à jour progressive, **bleu-vert**, **canari** ; un point de santé et un plan de retour arrière.
- Le **README** permet de lancer le projet en dix minutes ; le guide d'exploitation dit quoi faire en cas de panne.
- `logging` plutôt que `print` : niveaux, horodatage, jamais de secret.

Fin du monde du génie logiciel ! Prochaine étape : le Boss, puis le projet du registre de production.
