## Le cas : une pièce toutes les deux secondes {#contexte}
Deuxième étude de cas, au cœur de l'usine : le **contrôle qualité par vision**. Sur la ligne 2, une pièce sort de la presse toutes les deux secondes, jour et nuit : plus de 40 000 pièces par jour. Environ 2 % présentent un défaut (rayure, bosse, fissure). Aujourd'hui, deux contrôleurs les inspectent à l'œil. En fin de poste, la fatigue aidant, ils laissent passer près d'un défaut sur cinq, que les clients découvrent à leur place.

Les coûts, établis avec le service qualité, guideront toutes les décisions :

- un **défaut manqué**, envoyé chez le client : 50 € (retour, remplacement, réputation) ;
- un **faux rejet**, une bonne pièce mise au rebut ou recontrôlée : 3 € ;
- une **revue humaine** d'une image douteuse : 0,50 € (quelques secondes d'un contrôleur).

C'est le projet de l'œil de l'usine, vu au monde 6, cette fois de bout en bout et avec le regard de l'architecte.

## Les exigences {#exigences}
Le cadrage a produit des exigences précises :

- **latence** : décision en moins de 200 ms par pièce, de la photo au signal envoyé à l'éjecteur, pour ne pas ralentir la ligne ;
- **qualité** : au moins 98 % des défauts arrêtés avant l'expédition (en comptant la revue humaine), et moins de 1 % de faux rejets ;
- **autonomie** : le contrôle continue même si le réseau ou le cloud tombent ;
- **traçabilité** : chaque image et chaque décision sont conservées un an, pour les réclamations clients ;
- **revue humaine** : les cas douteux sont montrés à un contrôleur, sans dépasser 5 % des pièces, sinon il ne suit plus ;
- **mode dégradé** : en cas de panne du système, retour au contrôle manuel renforcé, selon une procédure écrite.

## Les données : le défi des défauts rares {#donnees}
L'usine a trois ans de photos... mais seulement **400 défauts étiquetés**, la plupart des rayures. Les fissures, les plus graves, se comptent sur les doigts des deux mains. C'est la situation classique de l'industrie : ce qu'on cherche est rare.

Le plan de l'équipe :

- d'abord, **le matériel** : une caméra fixe, un éclairage en dôme qui supprime les reflets, un fond uniforme. La meilleure IA commence par une bonne photo, et un éclairage stable évite une grande partie des futurs problèmes de dérive ;
- une **campagne d'étiquetage** avec les contrôleurs, guidée par une fiche de défauts illustrée, pour que tout le monde étiquette de la même façon ;
- des photos prises sur **plusieurs mois**, plusieurs équipes et plusieurs lots de matière, et un découpage entraînement / validation / test **par période et par lot**, pour éviter la fuite de données du monde 5 ;
- une **augmentation** réaliste : légères rotations, variations de luminosité, mais jamais de transformation qui effacerait le défaut.

## Le modèle : transfert et embarqué {#modele}
Deux approches complémentaires sont testées :

- un **classifieur** par transfert d'apprentissage (un réseau convolutif préentraîné, comme au monde 6), qui apprend les défauts connus ;
- un **détecteur d'anomalies**, entraîné uniquement sur des pièces **conformes**, qui signale tout ce qui ne ressemble pas à une bonne pièce. Précieux pour les défauts rares ou jamais vus.

Le modèle tourne sur un **boîtier de calcul en périphérie**, à côté de la caméra, **quantifié en int8** pour tenir la cadence. Le budget de latence est vérifié étape par étape :

```python
etapes = {"prise de vue": 30, "prétraitement": 20, "modèle": 40, "décision et signal": 10}   # en ms
total = sum(etapes.values())
print(total, "ms sur 200 :", 200 - total, "ms de marge")   # 100 ms sur 200 : 100 ms de marge
```

La marge n'est pas du luxe : elle absorbe les pics, et l'on mesure la latence au **p99**, pas en moyenne.

## Deux seuils et une zone de revue {#seuils}
Un seul seuil oblige à choisir entre deux maux : trop bas, des faux rejets en masse ; trop haut, des défauts manqués. Avec une revue humaine, on peut faire mieux : **deux seuils**.

- probabilité de défaut sous le **seuil bas** : la pièce est **acceptée** automatiquement ;
- au-dessus du **seuil haut** : elle est **rejetée** automatiquement ;
- entre les deux : la **zone de revue**, où un contrôleur tranche.

```python
def decision(p, bas=0.2, haut=0.8):
    if p < bas:
        return "accepter"
    if p >= haut:
        return "rejeter"
    return "revue"

print([decision(p) for p in [0.05, 0.5, 0.95]])   # ['accepter', 'revue', 'rejeter']
```

Comment choisir les seuils ? Avec les coûts ! Sur le jeu de validation, on compte, pour chaque paire de seuils, les défauts manqués, les faux rejets et les revues, et l'on calcule le coût total :

```python
def cout_pour_1000(manques, faux_rejets, revues, c_manque=50, c_faux=3, c_revue=0.5):
    return manques * c_manque + faux_rejets * c_faux + revues * c_revue

print(cout_pour_1000(manques=2, faux_rejets=12, revues=0))   # un seul seuil à 0,5 : 136.0 €
print(cout_pour_1000(manques=0, faux_rejets=5, revues=38))   # deux seuils et revue : 34.0 €
```

Pour 1 000 pièces, la zone de revue divise le coût par quatre, au prix de 38 images à regarder (moins de 4 % des pièces : l'exigence est tenue). C'est l'espérance du monde 4 et les métriques du monde 5, au service d'une décision concrète.

## La revue humaine, et ce qu'elle apprend au modèle {#revue}
L'interface de revue est conçue pour un contrôleur pressé : l'image agrandie, une **carte de chaleur** qui montre où le modèle a « regardé » (une explication locale, comme au monde 8), et deux gros boutons, conforme ou défaut. Trois secondes par image.

Chaque décision du contrôleur devient une **nouvelle étiquette**, sur exactement les cas où le modèle hésitait. C'est de l'**apprentissage actif** (*active learning*) : les humains étiquettent en priorité les exemples les plus instructifs. Au fil des réentraînements mensuels, le modèle s'améliore, la zone de revue se rétrécit, et la charge des contrôleurs baisse.

## Exploitation : lumière, poussière et dérive {#exploitation}
En production, la vision industrielle a ses ennemis : une lentille qui s'encrasse, un éclairage qui vieillit, un nouveau fournisseur de tôle à l'aspect légèrement différent. Les parades, tirées du monde 8 :

- surveiller le **taux de rejet** et la **distribution des scores** (avec un PSI quotidien) : une dérive se voit avant que les défauts ne passent ;
- faire passer chaque matin des **pièces étalons** (*golden samples*), conformes et défectueuses connues : si le système ne les reconnaît plus, on arrête tout de suite ;
- détecter les **images anormales** : trop sombres, floues, caméra masquée. Une image noire ne doit jamais donner « conforme » ;
- **réentraîner** chaque mois avec les nouvelles étiquettes de la revue, après un déploiement fantôme ;
- prévoir le **mode dégradé** : panne des deux boîtiers, retour au contrôle manuel renforcé, avec alerte à l'astreinte.

## Sûreté et sécurité {#securite}
Le contrôle qualité n'est pas une fonction de **sécurité des personnes** : au sens de l'AI Act, il relève a priori du risque minimal, à confirmer avec les juristes. Mais ses erreurs coûtent cher, et quelques précautions s'imposent :

- le boîtier de vision **n'envoie qu'une décision** à l'automate de la ligne, dans un seul sens, sur un réseau séparé ;
- le mécanisme d'éjection et les protections des opérateurs restent gérés par l'automate et ses sécurités propres, **indépendamment** de l'IA ;
- un **échantillon** de pièces acceptées est recontrôlé chaque jour par un humain : c'est la vérification indépendante qui protège contre un modèle silencieusement dégradé.

## Le bilan du pilote {#resultats}
Après deux mois de pilote sur la ligne 2, avec la procédure de déploiement par étapes :

- défauts découverts par les clients : **divisés par quatre** ;
- faux rejets : 0,6 % des pièces ;
- revue humaine : 3,8 % des pièces, soit environ trois secondes de travail par minute pour un contrôleur ;
- coût des erreurs : environ 34 € pour 1 000 pièces, contre environ 200 € avec le seul contrôle à l'œil (4 défauts manqués sur 20, à 50 € chacun), pour un système qui coûte environ 0,05 centime par pièce.

Les contrôleurs, d'abord méfiants, sont devenus les meilleurs alliés du projet : ils ne passent plus la journée à regarder des pièces conformes, mais à trancher les cas intéressants, et chacune de leurs décisions améliore le système.

:::archi
Au début, les contrôleurs appelaient le modèle « le petit nouveau ». Au bout de deux mois, ils lui ont trouvé un vrai surnom. Je ne peux pas le répéter ici, mais c'était affectueux. Enfin, je crois.
:::

## En résumé {#resume}
- Un contrôle qualité par vision se conçoit à partir des **coûts** : défaut manqué, faux rejet, revue humaine.
- Exigences mesurables : latence de 200 ms, taux de défauts arrêtés, faux rejets, autonomie, traçabilité, charge de revue.
- Les défauts sont **rares** : bon éclairage, étiquetage rigoureux, découpage par période et par lot, augmentation réaliste.
- Classifieur par transfert et détecteur d'anomalies, quantifiés sur un boîtier en périphérie, avec un budget de latence vérifié.
- **Deux seuils** et une **zone de revue** humaine, choisis en minimisant le coût total sur la validation.
- La revue nourrit l'**apprentissage actif** ; pièces étalons, PSI et images anormales surveillent la dérive.
- L'IA ne remplace pas les sécurités de la ligne ; un échantillon recontrôlé fournit une vérification indépendante.

Prochain chapitre : troisième étude de cas, décider en temps réel à grande échelle.
