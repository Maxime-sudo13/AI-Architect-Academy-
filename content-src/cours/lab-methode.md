## Une méthode en sept étapes {#vue}
Face à un besoin bien cadré, comment passer au système ? Il n'existe pas de recette magique, mais les architectes expérimentés suivent tous, peu ou prou, le même chemin. Le voici en sept étapes, qui rassemblent tout ce que tu as appris :

1. **comprendre le besoin** : le cadrage du chapitre précédent ;
2. **explorer les données** : ce qui existe vraiment, et ce que ça vaut ;
3. **choisir l'approche la plus simple** qui peut marcher ;
4. **dessiner l'architecture** : les composants, les flux, les contrats ;
5. **concevoir l'exploitation** : surveillance, réentraînement, fiabilité, coûts ;
6. **traiter les risques** : sécurité, conformité, humains ;
7. **livrer par étapes**, en mesurant à chaque fois.

Ces étapes ne sont pas une cascade où l'on ne revient jamais en arrière. L'exploration des données remet souvent en cause le cadrage ; un prototype révèle un risque oublié. On les parcourt plusieurs fois, de plus en plus en détail.

## Explorer les données d'abord {#donnees}
« Nous avons plein de données » est la phrase la plus optimiste de l'informatique. Avant de dessiner quoi que ce soit, l'architecte va **voir** les données, avec les réflexes du monde 4 :

- **lesquelles** existent, où elles sont, sous quelle forme, et qui en est responsable ;
- leur **quantité** et leur **historique** : six mois de mesures suffisent-ils pour voir des pannes saisonnières ?
- leur **qualité** : trous, erreurs, incohérences, changements de format au fil des années ;
- les **étiquettes** : pour apprendre à prédire des pannes, il faut savoir quand elles ont eu lieu. Les rapports d'intervention sont-ils fiables, datés, reliés aux machines ?
- les **droits** : a-t-on le droit de les utiliser pour cet usage ?

C'est souvent ici que le projet se joue. Une équipe qui découvre au troisième mois que les dates de panne sont saisies à la main, une fois par semaine, approximativement, aurait gagné à regarder dès la première semaine.

## Choisir l'approche la plus simple qui marche {#approche}
Le réflexe de l'architecte : monter l'**échelle de complexité** une marche à la fois, et s'arrêter dès que ça suffit.

| Si... | Alors commencer par... |
|---|---|
| la règle est connue et stable | des **règles** écrites à la main |
| on a des données en tableau et des étiquettes | du **machine learning classique** (arbres, boosting) |
| les données sont des images, du son, des signaux complexes | du **deep learning**, souvent par transfert d'apprentissage |
| la tâche porte sur du texte libre, des documents, des échanges | un **LLM**, avec des consignes, du RAG ou des outils |
| les étapes elles-mêmes sont imprévisibles | un **agent**, avec des garde-fous |

Et quelle que soit l'approche, on commence par une **référence** simple, comme au monde 5 : ce que fait la règle actuelle, ou un modèle naïf. Tout le reste devra la battre nettement pour justifier sa complexité.

## Dessiner l'architecture {#architecture}
Vient ensuite le dessin, avec les outils du monde 3 et du monde 8 :

- les **composants** : quels services, quels modèles, quelles bases, et **où** ils tournent (en périphérie, sur site, dans le cloud) ;
- les **flux de données** : d'où viennent les données, par où elles passent, où elles sont stockées ;
- les **contrats** entre composants : les API et les événements, avec leurs formats ;
- les **modes de communication** : appels synchrones là où il faut une réponse immédiate, événements pour découpler.

On dessine à plusieurs niveaux de zoom (le contexte, les conteneurs, les composants, comme dans le modèle C4) et l'on vérifie le dessin avec les exigences : chaque exigence non fonctionnelle (latence, disponibilité, confidentialité) doit trouver sa réponse dans l'architecture.

## Concevoir pour l'exploitation {#exploitation}
Un système d'IA passe 5 % de sa vie à être construit, et 95 % à être exploité. L'exploitation se conçoit donc **dès le départ**, pas la veille de la mise en production :

- comment le **surveiller** : signaux techniques, dérive, performance réelle ;
- comment le **réentraîner** et le mettre à jour sans risque ;
- quels **SLO**, quels modes dégradés, quelle astreinte ;
- combien il **coûtera** chaque mois, et comment on le mesurera.

Les questions « que se passe-t-il quand ce composant tombe ? » et « comment saura-t-on que le modèle se dégrade ? » se posent pour chaque élément du schéma.

## Traiter les risques {#risques}
Les risques se recensent dans un **registre des risques** : pour chacun, sa **probabilité**, son **impact**, et la mesure qui le réduit. On les classe par **criticité**, le produit des deux, pour traiter d'abord les plus graves.

```python
risques = [
    ("le modèle de vision rate un nouveau type de défaut", 3, 4),   # (risque, probabilité 1-5, impact 1-5)
    ("fuite des manuels confidentiels", 2, 5),
    ("le réseau de l'atelier tombe", 4, 2),
    ("les techniciens n'adoptent pas l'assistant", 3, 3),
]
for nom, p, i in sorted(risques, key=lambda r: r[1] * r[2], reverse=True):
    print(p * i, nom)
# 12 le modèle de vision... / 10 fuite... / 9 les techniciens... / 8 le réseau...
```

Ce registre rassemble tout ce que tu as vu : la modélisation des menaces, le niveau de risque au sens de l'AI Act, les données personnelles, la supervision humaine. Et il n'oublie pas les risques **humains** : un système que personne n'adopte a échoué, aussi parfait soit-il. Former, accompagner et impliquer les utilisateurs fait partie de l'architecture.

## Livrer par étapes {#iteratif}
Le dernier principe est peut-être le plus important : ne jamais tout livrer d'un coup. On avance par **étapes**, chacune avec ses critères de passage à la suivante (on parle de jalons de décision, *go / no go*) :

1. la **preuve de concept** : quelques semaines, des données réelles, une question simple. L'idée marche-t-elle ?
2. le **pilote** : un vrai système, en conditions réelles, mais sur un périmètre restreint (une ligne, une équipe). Les utilisateurs l'adoptent-ils ? Les métriques métier bougent-elles ?
3. le **déploiement** progressif : ligne après ligne, site après site, avec la surveillance en place.

Chaque étape coûte peu par rapport à la suivante, et peut arrêter le projet à temps. Le grand déploiement « en une fois », après deux ans de développement à l'écart des utilisateurs, est la recette la plus sûre de l'échec.

:::archi
J'ai connu un projet qui a passé deux ans à construire le système parfait, sans le montrer à personne. Le jour du lancement, les opérateurs ont découvert qu'il fallait trois clics de plus que l'ancien système. Ils ne l'ont jamais utilisé. Un pilote de deux semaines l'aurait révélé.
:::

## Dans l'usine Atlas {#usine}
Appliquons la méthode à un objectif du projet final : « diviser par trois les défauts découverts par les clients ».

1. **Besoin** : les défauts passent le contrôle visuel humain, fatigué en fin de poste ; coût moyen d'un défaut chez le client : 50 € et beaucoup de réputation.
2. **Données** : 3 ans de photos de pièces, mais seulement 400 défauts étiquetés, et des éclairages différents selon les lignes.
3. **Approche** : du deep learning (des images), par transfert d'apprentissage, avec une référence : le taux de détection actuel des contrôleurs.
4. **Architecture** : une caméra et un boîtier de calcul par ligne, des événements vers le service qualité, une interface de revue humaine pour les cas douteux.
5. **Exploitation** : SLO de 200 ms, mode dégradé en contrôle manuel, surveillance de la dérive (éclairage, nouvelles pièces).
6. **Risques** : défauts rares mal appris, adoption par les contrôleurs, exemples adverses.
7. **Étapes** : preuve de concept sur des photos existantes, pilote sur la ligne 2 pendant deux mois, puis généralisation.

## En résumé {#resume}
- Sept étapes : besoin, données, approche, architecture, exploitation, risques, livraison par étapes ; on les parcourt plusieurs fois.
- On **explore les données** tôt : existence, quantité, qualité, étiquettes, droits.
- On monte l'**échelle de complexité** (règles, ML classique, deep learning, LLM, agent) en s'arrêtant dès que ça suffit, toujours face à une référence.
- L'architecture décrit composants, emplacements, flux, contrats et modes de communication, et répond à chaque exigence.
- L'exploitation se conçoit dès le départ ; un **registre des risques** classe les risques par probabilité × impact, y compris les risques humains.
- On livre par étapes : **preuve de concept**, **pilote**, déploiement progressif, avec des jalons de décision.

Prochain chapitre : décider et documenter ses choix d'architecture.
