## Pourquoi tester automatiquement ? {#pourquoi}
Tu modifies la fonction qui calcule la cadence du registre. Tu l'essaies sur un exemple : ça marche. Tu fusionnes. Le lendemain, le rapport mensuel affiche n'importe quoi : ta modification a cassé un cas que tu n'avais pas essayé. Ce genre de bug, introduit dans du code qui fonctionnait, s'appelle une **régression** (à ne pas confondre avec la régression du machine learning, que tu rencontreras plus tard).

Vérifier tout à la main après chaque changement ? Avec dix fonctions, c'est pénible. Avec mille, c'est impossible. La solution : des **tests automatisés**, de petits programmes qui vérifient que ton code fait ce qu'il doit, et qu'on relance en une commande, des centaines de fois par jour.

Un bon jeu de tests, c'est un **filet de sécurité** : tu peux modifier, améliorer, réorganiser ton code sans crainte. Si quelque chose casse, un test te le dit dans la minute, au lieu qu'un client te le dise dans un mois.

:::archi
Sans tests, je change une ligne et je prie. Avec des tests, je change une ligne et je lance `pytest`. C'est moins mystique, mais beaucoup plus efficace.
:::

## Ton premier test avec pytest {#premier-test}
Un test, c'est une fonction qui appelle ton code et **vérifie** le résultat avec `assert`, que tu as découvert au chapitre sur les erreurs :

```python
def cadence(pieces, heures):
    return round(pieces / heures, 1)

def test_cadence():
    assert cadence(1437, 7) == 205.3
    assert cadence(100, 4) == 25.0

test_cadence()       # pytest le fera pour toi
print("test réussi")
```

Dans un vrai projet, on utilise l'outil **pytest** (`pip install pytest`). Ses conventions sont simples :

- les tests sont rangés dans des fichiers dont le nom commence par `test_`, par exemple `test_registre.py` ;
- chaque fonction de test a un nom qui commence par `test_` ;
- on lance **tous** les tests avec la commande `pytest`, dans le dossier du projet.

```text
$ pytest
test_registre.py ....F                                   [100%]
FAILED test_registre.py::test_cadence_zero - ZeroDivisionError
4 passed, 1 failed in 0.12s
```

Chaque point est un test réussi, chaque `F` un échec, avec le nom du test et l'erreur. Tu n'appelles pas toi-même les fonctions de test : pytest les trouve et les exécute toutes.

## Quels cas tester ? {#cas}
Tester une seule valeur ne prouve pas grand-chose. Pour chaque fonction, pense à trois familles de cas :

1. **le cas normal** : une entrée ordinaire, le résultat attendu ;
2. **les cas limites** : les **bornes** et les valeurs extrêmes. Une liste vide, zéro, une seule valeur, et surtout les valeurs **pile sur un seuil** ;
3. **les cas d'erreur** : une entrée invalide doit être refusée proprement.

Les bugs se cachent aux bornes. Une fonction qui accepte les longueurs « entre 99,5 et 100,5 inclus » doit être testée avec 99.5 et 100.5 exactement, et avec des valeurs juste à côté. Un `<` écrit à la place d'un `<=` passe inaperçu avec 100, mais pas avec 99.5.

:::retenir
Un test qui ne peut jamais échouer ne sert à rien. Demande-toi toujours : « si le code avait tel bug, est-ce que l'un de mes tests le verrait ? »
:::

## Tester qu'une erreur est bien levée {#exceptions}
Quand une fonction doit refuser une donnée, on teste qu'elle lève bien l'exception prévue. Avec pytest, on écrit :

```python pytest
import pytest

def test_seuil_negatif():
    with pytest.raises(ValueError):
        regler_seuil(-5)
```

Le test réussit seulement si le bloc lève une `ValueError`. En Python pur, sans pytest, on obtient le même effet avec `try` :

```python
def regler_seuil(seuil):
    if seuil < 0:
        raise ValueError("seuil négatif")
    return seuil

def test_seuil_negatif():
    try:
        regler_seuil(-5)
    except ValueError:
        return                     # l'erreur attendue est arrivée : test réussi
    assert False, "regler_seuil(-5) aurait dû lever une ValueError"

test_seuil_negatif()
print("test réussi")
```

## Préparer les données : les fixtures {#fixtures}
Beaucoup de tests ont besoin du même décor : un registre avec trois machines, un fichier de mesures... Plutôt que de le recopier dans chaque test, pytest propose les **fixtures** : des fonctions qui préparent ce décor, et que les tests reçoivent en paramètre.

```python pytest
import pytest

@pytest.fixture
def registre():
    return {1: {"machine": "presse", "longueur": 100.2}}

def test_lecture(registre):
    assert registre[1]["machine"] == "presse"

def test_ajout(registre):
    registre[2] = {"machine": "four", "longueur": 99.9}
    assert len(registre) == 2
```

pytest appelle la fixture **pour chaque test** : chaque test reçoit un registre tout neuf. C'est essentiel : un test ne doit **jamais** dépendre d'un autre, ni de l'ordre dans lequel ils s'exécutent. Ici, l'ajout fait dans `test_ajout` n'affecte aucun autre test. Pour les fichiers, la fixture prédéfinie `tmp_path` fournit un dossier temporaire, effacé après le test.

## Tests unitaires, d'intégration, de bout en bout {#unitaires}
On distingue trois niveaux de tests, souvent représentés en **pyramide** :

- à la base, beaucoup de **tests unitaires** : ils vérifient une fonction isolée. Rapides (des millisecondes), précis, ils disent exactement ce qui casse ;
- au milieu, des **tests d'intégration** : ils vérifient que plusieurs morceaux marchent ensemble, par exemple l'API et la base de données ;
- au sommet, quelques **tests de bout en bout** (*end-to-end*) : ils pilotent l'application comme un vrai utilisateur, dans un navigateur. Très réalistes, mais lents et plus fragiles.

FastAPI fournit un client de test qui envoie de vraies requêtes à ton API, sans lancer de serveur :

```python fastapi
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_piece_introuvable():
    reponse = client.get("/v1/pieces/999")
    assert reponse.status_code == 404
```

## Écrire le test d'abord {#tdd}
Une méthode célèbre inverse l'ordre habituel : on écrit le **test avant le code**. C'est le développement piloté par les tests (*Test-Driven Development*, TDD), en trois temps :

1. **rouge** : écrire un test pour la fonctionnalité voulue. Il échoue, forcément : le code n'existe pas encore ;
2. **vert** : écrire le code minimal qui fait passer le test ;
3. **refactoriser** : améliorer le code (le rendre plus clair, plus rapide) en gardant tous les tests verts.

Même sans pratiquer le TDD au quotidien, adopte au moins ce réflexe : **pour corriger un bug, écris d'abord un test qui le reproduit**. Tu vérifies qu'il échoue, tu corriges, il passe. Et ce bug ne reviendra jamais en douce : le test montera la garde.

## La couverture, et ses limites {#couverture}
La **couverture de code** (*code coverage*) mesure la part des lignes de ton code exécutées par les tests : avec l'outil `pytest-cov`, tu obtiens un pourcentage par fichier.

C'est un bon indicateur pour repérer le code **jamais testé**. Mais ce n'est pas une preuve de qualité : un test qui exécute une ligne sans rien vérifier la « couvre » quand même. 100 % de couverture avec des `assert` mal choisis ne garantit pas l'absence de bugs. Vise des tests **pertinents** sur ce qui compte (les règles métier, les calculs, les cas d'erreur), plutôt qu'un chiffre.

## Dans l'usine Atlas {#usine}
Les tests du registre tournent automatiquement sur chaque pull request, grâce à l'intégration continue vue avec GitHub : une croix rouge, et la fusion est bloquée.

Les règles de sécurité ont droit à un traitement de faveur : la fonction qui décide d'arrêter le robot est testée sur **tous** les cas de sa table de vérité, et chaque seuil sur ses bornes exactes. Une régression à cet endroit-là ne coûte pas seulement un rapport faux.

Et d'ailleurs, cette académie elle-même a ses tests : tests unitaires du moteur, contrôle automatique de chaque exercice et de chaque exemple de cours, et tests de bout en bout dans un navigateur. Chaque exercice de code que tu as résolu cachait quelques `assert`.

## En résumé {#resume}
- Les **tests automatisés** vérifient le code à chaque changement et attrapent les **régressions**.
- Avec **pytest** : des fichiers `test_*.py`, des fonctions `test_*`, des `assert`, et la commande `pytest`.
- On teste le cas normal, les **cas limites** (bornes, liste vide, zéro) et les cas d'erreur (`pytest.raises`).
- Les **fixtures** préparent un décor neuf pour chaque test ; les tests sont indépendants.
- Pyramide : beaucoup de tests **unitaires**, moins d'**intégration**, quelques **bout en bout**.
- **TDD** : rouge, vert, refactoriser ; pour un bug, d'abord un test qui le reproduit.
- La **couverture** repère le code non testé, mais ne prouve pas l'absence de bugs.

Prochain chapitre : l'architecture logicielle, pour organiser un programme qui grandit.
