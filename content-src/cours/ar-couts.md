## Où part l'argent ? {#postes}
Un système d'IA peut être brillant techniquement et désastreux financièrement. Le jour où la facture du cloud dépasse le gain apporté, le projet s'arrête, si bon soit-il. Un architecte conçoit donc avec un œil sur le coût, dès le premier schéma.

Les grands postes de dépense d'un système d'IA :

- le **calcul**, surtout les **GPU** : pour entraîner, et plus encore pour servir les modèles, des heures durant ;
- les **tokens** des API de modèles, facturés à l'usage ;
- le **stockage** : jeux de données, images, journaux, modèles, sauvegardes ;
- le **réseau** : en particulier les données qui **sortent** du cloud (l'*egress*), souvent facturées ;
- et les **personnes** : le temps de l'équipe pour construire, exploiter et améliorer le système, souvent le premier poste de tous.

L'ensemble, sur toute la durée de vie du système, s'appelle le **coût total de possession** (*TCO*, *total cost of ownership*).

## Estimer avant de construire {#estimer}
Le bon réflexe : raisonner en **coût unitaire**. Combien coûte **une** inspection de pièce ? **Une** réponse de l'assistant ? **Un** utilisateur par mois ? Ce chiffre se compare directement à la valeur créée.

```python
boitier = 3000 / 36          # un boîtier de calcul de 3 000 €, amorti sur 36 mois
electricite = 15             # € par mois
inspections = 200_000        # pièces inspectées par mois
cout_unitaire = (boitier + electricite) / inspections
print(round(cout_unitaire * 100, 3), "centime par inspection")   # 0.049 centime par inspection
```

Moins d'un vingtième de centime par pièce, face à une pièce défectueuse qui coûte 50 € si elle part chez le client : le calcul est vite fait. À l'inverse, un assistant qui coûterait 2 € par question, pour des questions dont la réponse se trouve en trente secondes dans un classeur, ne se justifierait pas.

## Mesurer : étiqueter et attribuer {#mesurer}
Une estimation ne remplace pas une mesure. En production, on suit les coûts **réels**, et on les **attribue** :

- chaque ressource du cloud porte des **étiquettes** (*tags*) : le projet, l'équipe, l'environnement. On sait ainsi que le prédicteur de pannes coûte 340 € par mois, et l'assistant 1 200 € ;
- les consommations de tokens sont enregistrées par service et par fonctionnalité ;
- un **tableau de bord des coûts** affiche les tendances, et des **alertes budgétaires** préviennent avant le dépassement.

Cette discipline porte un nom : le **FinOps**, la rencontre de la finance et des opérations. L'idée centrale : chaque équipe voit ce que coûtent ses choix, et devient responsable de ses dépenses.

## Le prix des GPU {#gpu}
Les GPU sont la ressource la plus chère, et la plus souvent gaspillée. Le cloud propose plusieurs façons de les payer :

- **à la demande** : à l'heure, sans engagement. Le plus souple, le plus cher ;
- **réservés** : on s'engage pour un ou trois ans, contre une forte réduction. Idéal pour une charge permanente ;
- **préemptibles** (*spot*) : des GPU inutilisés, vendus à prix cassé, mais que le fournisseur peut **reprendre** à tout moment avec un court préavis. Parfaits pour les entraînements qui savent reprendre là où ils en étaient grâce à des sauvegardes régulières ; à proscrire pour un service qui doit toujours répondre.

```python
heures = 40                                  # heures d'entraînement par mois
for formule, prix in [("à la demande", 2.0), ("réservé", 1.2), ("préemptible", 0.6)]:
    print(formule, heures * prix, "€")
# à la demande 80.0 € / réservé 48.0 € / préemptible 24.0 €
```

Et le gaspillage le plus courant reste le plus bête : un **GPU allumé qui ne fait rien**. Une machine de développement oubliée un week-end, un serveur d'inférence dimensionné pour le pic et qui tourne à 5 % la nuit. L'autoscaling, l'arrêt automatique des machines inactives et le suivi du taux d'utilisation des GPU font souvent économiser plus que n'importe quelle optimisation savante.

## Réduire la facture de tokens {#tokens}
Pour les systèmes qui appellent des modèles de langage, les leviers sont connus :

- **le bon modèle pour chaque tâche** : router les questions simples vers un petit modèle, comme au monde précédent, coûte souvent dix fois moins cher ;
- le **cache** des réponses et des embeddings, et la mise en cache de la partie fixe des prompts proposée par certains fournisseurs ;
- des **prompts plus courts** : moins d'exemples inutiles, moins d'historique renvoyé, des passages de RAG bien choisis ;
- des **sorties limitées** : un nombre maximal de tokens adapté, et des formats concis ;
- les **traitements par lots** différés, que certains fournisseurs facturent moitié prix quand la réponse peut attendre quelques heures.

## Construire ou acheter ? {#build-buy}
Faut-il payer une API de modèle, ou héberger soi-même un modèle ouvert sur ses propres GPU ? Le raisonnement est un **seuil de rentabilité** : l'API coûte un peu à chaque requête ; l'hébergement coûte cher en fixe (les GPU, l'exploitation), mais peu par requête.

```python
cout_api = 0.0135        # € par requête, via l'API
fixe_maison = 2500       # € par mois : serveur GPU et temps d'exploitation
variable_maison = 0.001  # € par requête : électricité, usure
seuil = fixe_maison / (cout_api - variable_maison)
print(round(seuil), "requêtes par mois")   # 200000 : au-delà, héberger soi-même revient moins cher
```

Le calcul ne dit pas tout : la qualité du modèle, la confidentialité des données, les compétences de l'équipe et la vitesse de mise sur le marché comptent aussi. Mais il évite les décisions prises à l'intuition, dans un sens comme dans l'autre.

## Coût, qualité, latence : choisir {#arbitrages}
Tout système d'IA arbitre entre trois exigences qui tirent en sens contraires : la **qualité** des réponses, la **latence**, et le **coût**. Le plus gros modèle est souvent le meilleur, mais aussi le plus lent et le plus cher.

L'architecte cherche le **suffisant** : la qualité dont le métier a réellement besoin, mesurée par le jeu d'évaluation, au coût le plus bas. Un modèle qui obtient 97 % au lieu de 98 %, pour cinq fois moins cher, est souvent le bon choix, si le métier le confirme. Et il compare toujours le coût au **retour sur investissement** : les pannes évitées, les heures gagnées, les défauts qui ne partent plus chez les clients.

:::archi
Un jour, on m'a demandé d'utiliser le plus gros modèle du marché pour classer des e-mails en « urgent » ou « pas urgent ». J'ai fait le calcul : 40 000 € par an. Un petit modèle faisait aussi bien pour 400 €. Le plus gros modèle, je l'ai gardé pour les questions difficiles. Et pour me vanter, un peu.
:::

## Dans l'usine Atlas {#usine}
L'équipe d'Atlas tient un budget mensuel de son système d'IA, suivi dans la tour de contrôle :

- chaque ressource est étiquetée par projet, et chaque projet connaît son coût unitaire : 0,05 centime par inspection, 1,4 centime par réponse de l'assistant ;
- les réentraînements utilisent des **GPU préemptibles**, avec des sauvegardes toutes les quinze minutes ;
- le **routage** des questions simples vers un petit modèle a réduit de 60 % la facture de l'assistant ;
- les GPU d'inférence s'éteignent la nuit, quand l'usine tourne au ralenti ;
- au-delà de 200 000 questions par mois, l'équipe a prévu de passer d'une API à un modèle hébergé sur site : le calcul est fait, et le seuil surveillé.

## En résumé {#resume}
- Postes de coût : calcul et **GPU**, tokens, stockage, réseau sortant, et personnes ; ensemble, le coût total de possession.
- On raisonne en **coût unitaire** (par inspection, par réponse), comparé à la valeur créée.
- On mesure et on attribue avec des étiquettes : c'est le **FinOps**.
- GPU à la demande, réservés ou **préemptibles** ; le premier gaspillage est le GPU allumé qui ne fait rien.
- Facture de tokens : bon modèle par tâche, cache, prompts courts, sorties limitées, lots différés.
- Construire ou acheter : un **seuil de rentabilité** = coût fixe ÷ (coût unitaire de l'API − coût unitaire maison).
- On arbitre qualité, latence et coût, en visant le suffisant mesuré.

Prochain chapitre : la sécurité des systèmes d'IA.
