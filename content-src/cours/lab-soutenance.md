## À quoi sert une soutenance ? {#objectif}
Le meilleur dossier d'architecture ne sert à rien s'il ne convainc personne. Dans ton métier, tu présenteras régulièrement tes projets : à un comité de direction qui doit les financer, à des équipes qui devront les construire, à des experts qui chercheront leurs failles. Une **soutenance** a trois buts :

- faire **comprendre** le problème et la solution ;
- montrer que tu **maîtrises** tes choix : leurs raisons, leurs limites, leurs alternatives ;
- obtenir une **décision** : un financement, un feu vert pour le pilote, un arbitrage.

Ce n'est pas un examen de mémoire, ni un concours de vocabulaire technique. C'est une conversation, préparée, entre toi et des personnes qui ont des questions légitimes.

## Parler à son public {#public}
La même architecture ne se présente pas de la même façon à tout le monde :

- la **direction** veut savoir : quel problème, quel gain, quel coût, quels risques, et quelle décision on attend d'elle. Elle n'a pas besoin du détail des index vectoriels ;
- les **ingénieurs** veulent comprendre l'architecture, les compromis, l'exploitation ;
- les **utilisateurs** et leurs représentants veulent savoir ce qui change pour eux, et ce qui ne changera pas ;
- les **spécialistes** (sécurité, juristes) chercheront les risques dans leur domaine.

Avant de préparer quoi que ce soit, demande-toi : **qui** sera dans la salle, et qu'a-t-il besoin d'entendre pour décider ? Et chasse le jargon : chaque sigle non expliqué est une personne qui décroche. « Une recherche par le sens dans les manuels » parle à tout le monde ; « un RAG hybride avec reclassement » ne parle qu'aux initiés.

## Structurer son récit {#structure}
Un principe simple, venu du monde du conseil, transforme une présentation : **la conclusion d'abord**. On annonce dès la première minute ce qu'on propose et ce qu'on demande, puis on le justifie. Si la présentation est coupée au bout de cinq minutes, l'essentiel est passé.

Un fil conducteur éprouvé :

1. **le problème**, chiffré : « 31 heures d'arrêts imprévus par mois » ;
2. **les objectifs** mesurables ;
3. **la solution** en une phrase, puis en un schéma ;
4. **l'architecture** et ses choix principaux ;
5. **l'exploitation et les risques** : ce qui peut mal tourner, et ce qui est prévu ;
6. **les coûts et les gains** ;
7. **la feuille de route** ;
8. **la décision demandée**.

Et le temps se répartit selon l'importance de chaque partie :

```python
plan = {"problème et objectifs": 2, "architecture": 4, "exploitation et risques": 3,
        "coûts et gains": 2, "feuille de route": 2, "décision demandée": 1}
total, duree = sum(plan.values()), 20
for partie, poids in plan.items():
    print(f"{partie:>26} : {round(duree * poids / total, 1)} min")
```

## Des schémas qui parlent {#schemas}
Un bon schéma vaut dix diapositives de texte. Quelques règles :

- **une idée par diapositive**, avec un titre qui dit le message : « Chaque étage peut fonctionner seul », plutôt que « Architecture » ;
- commencer **large** (le contexte : l'usine, ses équipes, ses systèmes) avant de zoomer, comme le modèle C4 ;
- montrer les **flux** (ce qui circule, dans quel sens), pas seulement les boîtes ;
- des textes **lisibles** du fond de la salle ; pas de schéma de quarante boîtes illisibles ;
- les **chiffres clés** à l'écran, et pas des paragraphes à lire : ton public lit plus vite que tu ne parles, et pendant qu'il lit, il ne t'écoute plus.

## Des chiffres honnêtes {#chiffres}
Les chiffres convainquent... à condition d'être **honnêtes** :

- toujours la **situation de départ** à côté de la cible : « de 31 à 15 heures d'arrêts », pas seulement « 15 heures » ;
- des **fourchettes** quand l'incertitude est réelle : « une baisse de 40 à 60 % attendue, à confirmer pendant le pilote » ;
- la **source** de chaque chiffre : mesuré, estimé, tiré d'un prototype ;
- ne pas **survendre** l'IA. Un jury expérimenté se méfie des promesses trop belles, et il a raison. « Le pilote a détecté 96 % des défauts sur deux mois de production de la ligne 2 » est plus crédible que « l'IA détecte tous les défauts ».

## Répondre aux questions difficiles {#questions}
Les questions sont le vrai moment de vérité. Quelques réflexes :

1. **écouter** la question jusqu'au bout, sans préparer sa réponse pendant ce temps ;
2. **reformuler** si elle est floue : « si je comprends bien, tu demandes ce qui se passe si le réseau tombe ? » ;
3. répondre **brièvement** et **directement**, puis s'arrêter ;
4. s'appuyer sur ton travail : « nous avons comparé trois options, c'est notre ADR-007 » ;
5. savoir dire **« je ne sais pas »** : « je n'ai pas ce chiffre, je le vérifie et je vous le transmets demain ». C'est infiniment plus crédible qu'une réponse inventée... ce que tu sais maintenant être une hallucination.

Le meilleur moyen de bien répondre est de **préparer** : liste les vingt questions les plus probables (le coût, la sécurité, les emplois, la panne, les données, les délais), et prépare une réponse courte pour chacune.

:::archi
Un jour, un membre du jury m'a demandé le coût exact du stockage des images sur cinq ans. Je ne l'avais pas. J'ai répondu : « je ne l'ai pas en tête, je vous l'envoie ce soir ». Je l'ai envoyé le soir même. Le projet a été accepté, et ce juré est devenu mon meilleur allié. Les gens se souviennent qu'on a tenu parole.
:::

## Assumer les limites {#limites}
Présente toi-même les **risques** et les **limites** de ton projet, avant qu'on ne te les fasse remarquer : « le maillon faible est la caméra unique ; voici le mode dégradé prévu, et le coût du doublement si vous le jugez nécessaire ». Un architecte qui montre qu'il a vu les faiblesses de sa solution inspire confiance ; un architecte qui prétend n'en avoir aucune inquiète.

C'est aussi le moment de montrer les **compromis** : ce que tu as choisi de ne pas faire, et pourquoi (les « Won't » du cadrage, les options écartées dans les ADR).

## S'entraîner {#entrainement}
Une bonne soutenance se prépare comme un match :

- **répète à voix haute**, en entier, plusieurs fois. Ce qui semble clair dans ta tête ne l'est pas forcément à l'oral ;
- **chronomètre** : on déborde toujours, alors prévois une marge, et sache quelles diapositives sauter si le temps manque ;
- fais une **répétition** devant un collègue qui joue le jury difficile ;
- prépare un **plan B** technique : présentation enregistrée sur ton ordinateur, démonstration en vidéo plutôt qu'en direct si le réseau est incertain. La démonstration en direct qui plante est un classique de toutes les soutenances.

## Dans l'usine Atlas : la soutenance du projet {#usine}
La soutenance du projet d'usine autonome dure 20 minutes, suivies de 10 minutes de questions, devant la direction, un représentant du personnel, la responsable informatique et le responsable qualité.

L'architecte ouvre par la conclusion : « Nous proposons de lancer les fondations et deux pilotes, pour 180 k€, avec une décision de poursuivre dans sept mois sur des critères mesurés. » Puis le fil conducteur, schémas à l'appui. Quelques questions, préparées à l'avance :

- le représentant du personnel : « L'IA va-t-elle évaluer les salariés ? » — « Non, c'est exclu par le cadrage, et c'est écrit dans nos principes : aucune mesure de performance individuelle. »
- la responsable informatique : « Qui exploitera tout ça la nuit ? » — « Une astreinte formée, avec un guide d'exploitation, et chaque brique a un mode dégradé qui ne demande pas d'expert. »
- le directeur : « Et si les gains ne sont pas au rendez-vous ? » — « Chaque phase a un critère de passage ; si le pilote n'atteint pas ses objectifs, nous arrêtons avant d'avoir engagé le reste du budget. »

## En résumé {#resume}
- Une soutenance fait comprendre, montre la maîtrise des choix, et obtient une **décision**.
- On adapte le discours à son **public** : direction, ingénieurs, utilisateurs, spécialistes ; on chasse le jargon.
- **La conclusion d'abord**, puis un fil conducteur : problème, objectifs, solution, architecture, risques, coûts, feuille de route, décision.
- Des **schémas** simples, une idée par diapositive, des titres qui disent le message.
- Des **chiffres honnêtes** : situation de départ, fourchettes, sources, sans survendre l'IA.
- Aux questions : écouter, reformuler, répondre court, s'appuyer sur ses ADR, savoir dire « je ne sais pas ».
- Présenter soi-même ses limites ; s'entraîner, chronométrer, prévoir un plan B.

Félicitations : tu as parcouru tout le chemin, de l'ordinateur au métier d'architecte IA. Il te reste le Boss final, et ta propre soutenance.
