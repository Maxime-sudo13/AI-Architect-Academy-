## Pourquoi écrire ses décisions ? {#pourquoi}
Deux ans après la mise en service de l'assistant de maintenance, une nouvelle directrice technique arrive. Première question : « Pourquoi avoir hébergé le modèle de langage dans l'usine, au lieu d'utiliser une API ? C'est compliqué et ça coûte cher. » Personne ne se souvient exactement. L'architecte de l'époque est parti. L'équipe passe trois semaines à refaire l'analyse... pour arriver à la même conclusion.

Une décision d'architecture qui n'est pas écrite est une décision qui sera **rediscutée**, encore et encore. L'écrire apporte :

- une **mémoire** : on sait pourquoi le système est ainsi, même quand les personnes changent ;
- une **intégration** plus rapide des nouveaux venus : ils lisent les décisions au lieu de tout redécouvrir ;
- une **discussion plus saine** : écrire oblige à expliciter les raisons, et permet à chacun de les critiquer avant qu'il ne soit trop tard ;
- une **responsabilité** claire : qui a décidé, quand, avec quelles informations.

## Le dossier de décision d'architecture {#adr}
Le format le plus répandu s'appelle le **dossier de décision d'architecture** (*Architecture Decision Record*, ADR), popularisé par Michael Nygard en 2011. C'est un document **court**, une ou deux pages, qui décrit **une seule** décision, avec quatre rubriques :

1. **le titre et le statut** : « ADR-007 : héberger le modèle de langage sur site », accepté le 12 mars ;
2. **le contexte** : la situation, les contraintes, les forces en présence. Ce qu'il faut savoir pour comprendre la décision ;
3. **la décision** : ce qui a été choisi, en une ou deux phrases claires, à la voix active : « Nous hébergeons... » ;
4. **les conséquences** : ce qui en découle, **positif comme négatif**. Ce que cela rend plus facile, plus difficile, et ce qu'il faudra surveiller.

Les ADR sont **numérotés**, rangés dans le dépôt Git du projet (souvent dans un dossier `docs/adr/`), à côté du code, et relus en pull request comme le reste.

## Comparer les options {#options}
Une décision n'a de sens que face à ses **alternatives**. Un bon ADR présente au moins deux ou trois options sérieuses, y compris, souvent, celle de **ne rien faire**, et explique pourquoi elles ont été écartées.

Pour comparer objectivement, on utilise une **matrice de décision pondérée** : on choisit les critères, on leur donne un poids selon leur importance (la somme des poids vaut 1), on note chaque option sur chaque critère, et l'on calcule le score pondéré.

```python
poids = {"coût": 0.40, "qualité": 0.35, "confidentialité": 0.25}
options = {
    "API externe": {"coût": 3, "qualité": 5, "confidentialité": 2},
    "modèle sur site": {"coût": 4, "qualité": 4, "confidentialité": 5},
}
for nom, notes in options.items():
    print(nom, round(sum(poids[c] * notes[c] for c in poids), 2))
# API externe 3.45 / modèle sur site 4.25
```

Attention : la matrice **éclaire** la décision, elle ne la prend pas. Les notes et les poids sont des jugements, qu'il faut discuter avec les parties prenantes. Mais elle oblige à rendre ces jugements explicites, et révèle souvent qu'on n'est pas d'accord... sur l'importance des critères, plutôt que sur les options.

## Assumer les compromis {#compromis}
Toute décision d'architecture est un **compromis**. Héberger le modèle sur site protège les manuels confidentiels et réduit le coût à grand volume, mais demande des compétences, du matériel et de l'exploitation. Un ADR honnête écrit **noir sur blanc** ce qu'on sacrifie. Un dossier qui ne liste que des avantages n'est pas une analyse, c'est une publicité.

Toutes les décisions ne méritent pas le même effort. Une distinction utile :

- les décisions **réversibles** (des « portes à double sens ») : changer de bibliothèque de graphiques, ajuster un seuil. On décide vite, on corrige si besoin ;
- les décisions **difficiles à défaire** (des « portes à sens unique ») : le choix de la base de données principale, du fournisseur de cloud, du format des données. On y consacre du temps, des prototypes, des avis extérieurs.

## Le cycle de vie d'une décision {#statuts}
Une décision a un **statut**, qui évolue :

- **proposée** : en discussion ;
- **acceptée** : en vigueur ;
- **dépréciée** : plus recommandée, mais encore présente quelque part ;
- **remplacée** : une nouvelle décision a pris sa place, et l'on indique laquelle : « remplacée par ADR-019 ».

Règle d'or : on ne **supprime** jamais un ADR, et on ne le réécrit pas après coup. Si le contexte change (le volume a décuplé, une nouvelle loi est sortie), on écrit un **nouvel** ADR qui remplace l'ancien. L'historique des décisions raconte ainsi comment le système a évolué, et pourquoi : une trace aussi précieuse que l'historique Git du code.

## Bien écrire un ADR {#ecrire}
Quelques conseils pour qu'un ADR soit utile dans deux ans :

- écrire pour un **lecteur futur** qui ne sait rien : expliquer le contexte, définir les sigles ;
- donner des **faits** et des **chiffres** sourcés plutôt que des impressions : « 2 400 questions par jour, mesurées en avril » plutôt que « beaucoup de questions » ;
- rester **court** et centré sur **une** décision ;
- noter la **date**, les **personnes** qui ont décidé, et les documents de référence (mesures, prototypes, avis juridiques) ;
- relier les décisions entre elles : « découle de l'ADR-003 ».

:::archi
J'ai relu un jour un ADR qui disait seulement : « Décision : on prend la solution B, comme discuté. » Discuté où ? Avec qui ? Pourquoi ? Cet ADR avait la même utilité qu'un post-it « penser à la chose ». Un ADR se relit dans deux ans, par quelqu'un qui n'était pas là.
:::

## Un exemple complet {#exemple}
```text
ADR-007 — Héberger le modèle de langage de l'assistant sur site
Statut : accepté le 12 mars, par l'équipe architecture et la DSI

Contexte
L'assistant de maintenance répond à partir des manuels, classés confidentiels par la direction
(secret industriel). Volume prévu : 2 400 questions par jour, 3 000 tokens en moyenne par question.
Le prototype a comparé une API externe et un modèle ouvert de 8 milliards de paramètres, quantifié en 4 bits.
Sur notre jeu d'évaluation de 150 questions, la fidélité est de 94 % (API) contre 91 % (sur site).

Options
1. API externe : meilleure qualité, aucun matériel, mais les extraits de manuels quittent l'usine.
2. Modèle ouvert sur site : données dans l'usine, coût fixe, qualité un peu inférieure.
3. Ne rien faire : les techniciens continuent de chercher dans les classeurs.

Décision
Nous hébergeons un modèle ouvert sur un serveur à GPU de l'usine (option 2).

Conséquences
+ Les manuels ne quittent pas l'usine ; coût prévisible ; pas de dépendance à un fournisseur.
− Fidélité légèrement inférieure : compensée par des citations obligatoires et un jeu d'évaluation nocturne.
− L'équipe doit exploiter un serveur GPU : astreinte et procédures à mettre en place.
À revoir si : le volume dépasse 10 000 questions par jour, ou si un contrat garantit la confidentialité d'une API.
```

Tout y est : le contexte chiffré, les options (y compris « ne rien faire »), une décision claire, des conséquences positives **et** négatives, et même les conditions dans lesquelles il faudra la revoir.

## Dans l'usine Atlas {#usine}
Le dépôt du projet « usine autonome » contient un dossier `docs/adr/` avec une vingtaine de décisions, dont :

- ADR-001 : architecture hybride (périphérie, serveur d'usine, cloud européen) ;
- ADR-004 : PostgreSQL avec pgvector pour le registre et la recherche documentaire ;
- ADR-007 : modèle de langage sur site ;
- ADR-011 : l'arrêt d'urgence du robot reste une fonction de sécurité indépendante de l'IA ;
- ADR-015 : bus d'événements entre les services, avec des consommateurs idempotents ;
- ADR-019 : réentraînement mensuel avec déploiement fantôme, qui **remplace** l'ADR-009 (réentraînement manuel).

Chaque nouvelle personne de l'équipe commence par les lire. En une matinée, elle comprend pourquoi le système est ainsi.

## En résumé {#resume}
- Une décision non écrite est rediscutée sans fin : l'écrire apporte mémoire, intégration, discussion saine et responsabilité.
- Le **dossier de décision d'architecture** (ADR) : titre et statut, contexte, décision, conséquences ; court, numéroté, versionné dans le dépôt.
- On compare plusieurs options, dont « ne rien faire », par exemple avec une **matrice de décision pondérée**.
- Toute décision est un **compromis** : on écrit aussi les inconvénients ; on investit davantage dans les décisions difficiles à défaire.
- Statuts : proposée, acceptée, dépréciée, remplacée ; on ne supprime jamais un ADR, on le remplace.
- Un bon ADR s'écrit pour un lecteur futur : faits, chiffres, date, auteurs, liens.

Prochain chapitre : première étude de cas, un assistant documentaire d'entreprise.
