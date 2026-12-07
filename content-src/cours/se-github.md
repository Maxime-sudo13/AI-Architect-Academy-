## Un dépôt dans le nuage {#distant}
Avec Git, ton historique vit sur ton ordinateur. Très bien... jusqu'au jour où ton disque lâche, ou qu'un collègue veut travailler avec toi. Il faut une copie du dépôt **en ligne**, accessible à toute l'équipe : un **dépôt distant** (*remote repository*).

**GitHub** est le service le plus connu pour héberger des dépôts Git (GitLab et Bitbucket en sont d'autres). Plus de cent millions de développeurs l'utilisent, et presque tous les projets libres d'IA y vivent : PyTorch, scikit-learn, et des milliers d'autres.

Attention à ne pas confondre :

- **Git** est l'outil de gestion de versions, installé sur ta machine ;
- **GitHub** est un site web qui héberge des dépôts Git, et ajoute des outils pour collaborer : revues de code, tickets, vérifications automatiques.

Par convention, le dépôt distant principal s'appelle `origin`.

## Envoyer et récupérer : clone, push, pull {#push-pull}
Trois commandes font circuler les commits entre ton ordinateur et GitHub :

| Commande | Effet |
|---|---|
| `git clone <adresse>` | copie un dépôt distant sur ta machine, historique compris, la première fois |
| `git push` | **envoie** tes nouveaux commits vers le dépôt distant |
| `git pull` | **récupère** les nouveaux commits des autres et les fusionne avec les tiens |

```text
git clone https://github.com/atlas-usine/registre-production.git
cd registre-production
git switch -c export-csv
git push -u origin export-csv     # publie ta branche (le -u, une seule fois)
```

Le bon réflexe : un `git pull` **avant** de commencer à travailler, pour partir de la dernière version de l'équipe. Tu évites ainsi bien des conflits.

:::exemple
GitHub, c'est la bibliothèque centrale de l'équipe. `clone`, c'est photocopier tout le classeur la première fois. `pull`, c'est récupérer les nouvelles pages ajoutées par les collègues. `push`, c'est déposer tes pages dans le classeur commun.
:::

## La pull request : proposer une modification {#pull-request}
Dans une équipe, personne ne pousse directement sur `main`. On passe par une **pull request** (souvent abrégée PR ; GitLab parle de *merge request*) : une **demande de fusion** d'une branche, que l'équipe peut discuter avant de l'accepter.

Le chemin complet d'une modification :

1. créer une branche ;
2. commiter son travail sur cette branche ;
3. pousser la branche sur GitHub ;
4. ouvrir une pull request, avec un titre et une description qui expliquent **quoi** et **pourquoi** ;
5. fusionner, une fois la revue faite et les vérifications passées.

La page de la pull request montre toutes les lignes modifiées, les commentaires des relecteurs, et le résultat des tests automatiques. C'est le lieu de discussion du changement.

## La revue de code {#revue}
Avant la fusion, au moins un collègue relit les modifications : c'est la **revue de code** (*code review*). Il peut commenter une ligne précise, poser des questions, suggérer une amélioration, puis **approuver** la PR ou **demander des changements**.

La revue sert à :

- attraper les bugs avant qu'ils n'arrivent en production ;
- garder un code lisible et cohérent ;
- **partager la connaissance** : au moins deux personnes connaissent chaque partie du code.

Elle ne sert pas à juger les personnes. Un bon commentaire de revue est précis, bienveillant et propose une solution : « Ici, si la liste est vide, on divise par zéro. On pourrait retourner 0 dans ce cas ? » plutôt que « c'est faux ».

:::archi
Ma première pull request a reçu 47 commentaires. J'ai d'abord boudé. Puis j'ai compris que mes collègues venaient de m'éviter 47 bugs. Aujourd'hui, je les remercie. Avec un petit pincement, mais je les remercie.
:::

## Les tickets : organiser le travail {#issues}
GitHub propose aussi des **tickets** (*issues*) : une liste de tâches, de bugs et d'idées, chacun avec un numéro, une discussion et des étiquettes (« bug », « amélioration »...).

Une pull request peut faire référence à un ticket. Si sa description contient `Closes #12`, le ticket n° 12 sera **fermé automatiquement** quand la PR sera fusionnée. Ainsi, on sait toujours quel changement a résolu quel problème.

## Les vérifications automatiques {#ci}
À chaque pull request, GitHub peut lancer automatiquement les **tests** du projet, grâce à **GitHub Actions**. Le résultat s'affiche sur la PR : une coche verte si tout passe, une croix rouge si quelque chose échoue.

On peut alors **protéger** la branche `main` : impossible de fusionner tant que les tests échouent ou que personne n'a approuvé. Une croix rouge, ce n'est pas une punition, c'est un service : le robot a trouvé un problème avant tes utilisateurs. On corrige sur la branche, on pousse à nouveau, et les tests se relancent.

Cette automatisation s'appelle l'**intégration continue** (*continuous integration*, CI). Tu la retrouveras en détail dans le monde sur le MLOps.

## Les bonnes pratiques d'équipe {#bonnes-pratiques}
Quelques règles simples font les équipes efficaces :

- **des petites pull requests**, un seul sujet chacune. 200 lignes se relisent sérieusement ; 3 000 lignes se survolent en priant ;
- des titres et des descriptions qui expliquent le **but** du changement ;
- **jamais de push direct sur main** ;
- un `README.md` à la racine, qui explique le projet et comment le lancer ;
- un `.gitignore` soigné, et **aucun secret** dans le dépôt. GitHub analyse d'ailleurs les dépôts à la recherche de clés oubliées... comme les pirates.

## Dans l'usine Atlas {#usine}
Trois développeurs travaillent sur le registre de production. Chacun prend un ticket, crée sa branche, ouvre une pull request. Les tests tournent automatiquement, un collègue relit, puis la PR est fusionnée dans `main`.

Résultat : `main` contient toujours une version testée et relue, chaque changement est relié au problème qu'il résout, et quand un développeur part en vacances, les autres connaissent son code. Le jour où l'usine demande « depuis quand le registre arrondit-il les cadences ? », la réponse est dans l'historique, avec la discussion qui a mené à cette décision.

## En résumé {#resume}
- **GitHub** héberge des dépôts Git en ligne et ajoute des outils de collaboration ; le dépôt distant s'appelle `origin`.
- `git clone` copier un dépôt distant pour la première fois ; `git push` envoyer ses commits vers le dépôt distant ; `git pull` récupérer les commits des autres.
- Une **pull request** est une demande pour proposer de fusionner une branche : branche, commits, push, PR, revue, fusion.
- La **revue de code** attrape les bugs et partage la connaissance ; elle reste bienveillante et précise.
- Les **tickets** organisent le travail ; `Closes #12` ferme le ticket à la fusion.
- Les **tests automatiques** (CI) s'exécutent sur chaque PR ; on ne fusionne pas une croix rouge.

Prochain chapitre : les API, pour que les programmes communiquent entre eux.
