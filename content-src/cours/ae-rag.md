## Le principe : chercher, puis répondre {#principe}
Un LLM ne connaît pas les manuels de l'usine, ses connaissances s'arrêtent à une date, et il lui arrive d'inventer. Le **RAG** (*Retrieval-Augmented Generation*), la **génération augmentée par la recherche**, règle ces trois problèmes d'un coup, avec une idée simple :

1. **chercher** les passages de tes documents qui parlent de la question, avec la recherche sémantique du chapitre précédent ;
2. **donner** ces passages au modèle, dans le prompt ;
3. lui demander de **répondre à partir de ces passages**, et seulement d'eux, en citant ses sources.

:::exemple
C'est la différence entre un examen à livre fermé et un examen à livre ouvert. À livre fermé, l'étudiant répond de mémoire, et invente parfois quand il ne sait plus. À livre ouvert, il cherche la bonne page, lit, et répond en citant le paragraphe. Le RAG, c'est l'examen à livre ouvert, avec un bibliothécaire qui apporte les bonnes pages.
:::

Les avantages sont considérables : le modèle utilise des **données privées** qu'il n'a jamais vues à l'entraînement, des informations **à jour** (il suffit de mettre à jour les documents, sans réentraîner quoi que ce soit), et ses réponses deviennent **vérifiables**, grâce aux sources. C'est aujourd'hui l'architecture la plus répandue des assistants d'entreprise.

## Préparer les documents : l'indexation {#indexation}
Avant de pouvoir chercher, il faut préparer les documents. Cette étape, l'**indexation** (*indexing*), se fait à l'avance, puis à chaque mise à jour des documents :

1. **extraire le texte** des documents : PDF, pages web, documents de traitement de texte, parfois des tableaux ou des images (avec de la reconnaissance de caractères) ;
2. **nettoyer** : retirer les en-têtes et pieds de page répétés, corriger l'encodage ;
3. **découper** chaque document en morceaux ;
4. **calculer l'embedding** de chaque morceau ;
5. **ranger** chaque morceau dans la base vectorielle, avec son vecteur et ses métadonnées : le document d'origine, la page, la date, les droits d'accès.

La qualité d'un RAG se joue en grande partie ici. Un tableau mal extrait, un document scanné illisible, une vieille version d'un manuel restée dans la base : le meilleur modèle du monde ne pourra pas répondre correctement à partir de morceaux de mauvaise qualité.

## Découper en morceaux {#decoupage}
Pourquoi découper ? Parce qu'un vecteur résume **un** sens : un chapitre entier de vingt pages donnerait un vecteur flou, moyenne de vingt sujets. Et on ne peut pas mettre tous les documents dans le prompt. On découpe donc en **morceaux** (*chunks*) de quelques centaines de mots.

Le choix de la taille est un compromis :

- des morceaux **trop petits** perdent leur contexte : « Serrer à 40 N·m » ne dit pas quelle vis, sur quelle machine ;
- des morceaux **trop grands** diluent leur sens, et coûtent des tokens.

Deux bonnes pratiques : découper en suivant la **structure** du document (titres, paragraphes, étapes d'une procédure) plutôt qu'au mot près ; et faire **chevaucher** légèrement les morceaux, pour qu'une idée coupée à la frontière se retrouve entière dans l'un d'eux.

```python
def decouper(mots, taille, chevauchement):
    morceaux, pas, i = [], taille - chevauchement, 0
    while i < len(mots):
        morceaux.append(mots[i:i + taille])
        if i + taille >= len(mots):
            break
        i += pas
    return morceaux

texte = "Avant toute intervention couper l'alimentation puis purger le circuit hydraulique et vérifier la pression résiduelle"
for m in decouper(texte.split(), 6, 2):
    print(" ".join(m))
```

Chaque morceau reprend les deux derniers mots du précédent. On ajoute aussi souvent en tête de chaque morceau le titre du document et de la section, pour qu'il garde son contexte : « Manuel presse M3, chapitre 7, consignation : ... ».

## Retrouver les bons passages {#recuperation}
À chaque question, l'étape de **récupération** (*retrieval*) applique tout le chapitre précédent :

1. calculer l'embedding de la question ;
2. chercher les k morceaux les plus proches, souvent entre 3 et 10 ;
3. filtrer avec les **métadonnées** : la bonne machine, la version en vigueur, et les **droits** de l'utilisateur ;
4. éventuellement combiner avec une recherche par mots-clés (recherche hybride) et **reclasser** les candidats.

Si cette étape échoue, tout le reste échoue : le modèle ne peut pas citer un passage qu'on ne lui a pas donné.

## Assembler le prompt {#generation}
Vient ensuite la **génération**. Le programme assemble un prompt qui contient des **instructions** strictes, les **passages** trouvés, chacun avec un identifiant, et la **question** :

```python
CONSIGNE = ("Tu es l'assistant de maintenance de l'usine Atlas. Réponds uniquement à partir des sources "
            "ci-dessous, et cite l'identifiant de chaque source utilisée entre crochets. "
            "Si les sources ne permettent pas de répondre, dis-le simplement.")

passages = [("M3-p12", "Serrer les vis du moule à 40 N·m, en croix."),
            ("M3-p13", "Vérifier le joint du vérin à chaque changement de moule.")]
question = "Quel couple de serrage pour les vis du moule ?"

prompt = CONSIGNE + "\n" + "\n".join(f"[{i}] {t}" for i, t in passages) + "\nQuestion : " + question
print(prompt)
```

Trois consignes font toute la différence :

- répondre **uniquement** à partir des sources ;
- **citer** les sources utilisées ;
- **dire « je ne sais pas »** quand les sources ne contiennent pas la réponse. Un assistant qui avoue son ignorance vaut infiniment mieux qu'un assistant qui invente une procédure de sécurité.

On règle aussi la température au plus bas : on veut de la fidélité, pas de la créativité.

## Citer ses sources {#citations}
La **citation des sources** est ce qui rend un RAG digne de confiance. Chaque affirmation de la réponse est suivie de l'identifiant du passage qui la justifie : « Serrer à 40 N·m, en croix [M3-p12]. » L'interface transforme ces identifiants en liens vers le document et la page exacts. Le technicien peut vérifier en un clic, et il **doit** pouvoir le faire avant toute intervention sur une machine.

Le programme vérifie aussi les citations : un identifiant qui ne correspond à aucun passage fourni est une citation **inventée**, signe que le modèle s'est écarté de ses sources. On peut alors rejeter la réponse, ou la signaler.

## Pourquoi un RAG se trompe {#echecs}
Quand une réponse est fausse, il faut chercher **où** le système a échoué, car les remèdes sont différents :

- **la récupération** : les bons passages n'ont pas été trouvés. Morceaux mal découpés, mauvais modèle d'embedding, filtres trop stricts, document absent de la base. On le voit en regardant les passages fournis : ils ne parlent pas du sujet ;
- **la génération** : les bons passages étaient là, mais le modèle les a mal lus, en a ignoré un, ou a complété avec ses propres connaissances. On renforce les consignes, on change de modèle ;
- **les documents eux-mêmes** : une vieille version, deux documents contradictoires. Aucun modèle ne réparera une base documentaire mal tenue.

Pour savoir lequel, on enregistre, pour chaque question, les passages récupérés et la réponse : ce sont les **traces**, qu'on retrouvera dans le chapitre sur l'évaluation.

## Dans l'usine Atlas : l'assistant de maintenance {#usine}
L'assistant de maintenance de l'usine est un RAG complet, entièrement hébergé sur les serveurs de l'usine :

- **indexation** : 2 000 pages de manuels et 38 000 rapports d'intervention, découpés en suivant les titres, avec le nom du manuel et du chapitre en tête de chaque morceau. Les documents périmés sont retirés automatiquement quand une nouvelle version arrive ;
- **récupération** : recherche hybride dans PostgreSQL avec pgvector, filtrée sur le modèle de machine et sur les droits du technicien, puis reclassement des 30 meilleurs candidats ;
- **génération** : un modèle à poids ouverts, température 0, consignes strictes, réponse avec citations vérifiées ;
- **interface** : chaque citation est un lien vers la page du manuel.

Quand l'assistant répond « les sources ne permettent pas de répondre », la question est enregistrée : c'est souvent le signe qu'une procédure manque dans les manuels, et l'équipe méthodes la rédige.

## En résumé {#resume}
- Le **RAG**, la **génération augmentée par la recherche** : chercher les passages pertinents, les donner au modèle, lui faire répondre à partir d'eux.
- Il apporte des données privées et à jour, et des réponses vérifiables.
- **Indexation** : extraire, nettoyer, découper en **morceaux**, calculer les embeddings, ranger avec les métadonnées.
- Des morceaux ni trop petits ni trop grands, découpés selon la structure, avec un léger chevauchement.
- **Récupération** : top k, filtres de métadonnées et de droits, recherche hybride, reclassement.
- **Génération** : répondre uniquement à partir des sources, les citer, dire « je ne sais pas » sinon ; la **citation des sources** se vérifie.
- Un RAG échoue à la récupération, à la génération ou dans les documents eux-mêmes : on diagnostique avec les traces.

Prochain chapitre : les agents, des modèles qui agissent en boucle avec des outils.
