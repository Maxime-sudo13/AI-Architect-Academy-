## Penser comme un attaquant {#menaces}
La sécurité d'un système d'IA ne se rajoute pas à la fin, comme une serrure posée sur une porte déjà montée. Elle se conçoit dès le premier schéma. La méthode des architectes s'appelle la **modélisation des menaces** (*threat modeling*) : avant de construire, on se pose quatre questions.

1. **Que protège-t-on ?** Les données de production, les secrets industriels, les modèles entraînés, la disponibilité des lignes, la sécurité des personnes.
2. **Qu'est-ce qui peut mal tourner ?** Une aide-mémoire classique, **STRIDE**, liste six familles de menaces : l'usurpation d'identité, la falsification de données, la contestation d'une action (« ce n'est pas moi »), la divulgation d'informations, le déni de service, et l'élévation de privilèges.
3. **Que fait-on contre ?** Une défense pour chaque menace importante.
4. **L'a-t-on bien fait ?** On vérifie, on teste, on recommence à chaque évolution.

La **surface d'attaque** est l'ensemble des points d'entrée d'un système : chaque API, chaque port ouvert, chaque fichier importé, chaque utilisateur. Moins il y en a, mieux on dort.

## Identités et accès {#identites}
La plupart des attaques réussies commencent par un **compte volé**. Deux notions à ne pas confondre :

- l'**authentification** répond à « qui es-tu ? ». Un mot de passe seul ne suffit plus : on ajoute un second facteur (un code sur le téléphone, une clé physique), c'est l'**authentification multifacteur** (MFA) ;
- l'**autorisation** répond à « qu'as-tu le droit de faire ? ». Le **contrôle d'accès par rôles** (RBAC) attribue des droits à des rôles (technicien, chef d'équipe, administrateur), puis des rôles aux personnes.

Les programmes aussi ont des identités : les **comptes de service**, avec leurs propres droits, toujours minimaux. Et l'approche moderne, dite **zéro confiance** (*zero trust*), ne fait confiance à rien par défaut, même à l'intérieur du réseau de l'entreprise : chaque requête est authentifiée et autorisée.

```python
ROLES = {
    "technicien": {"lire_mesures", "creer_brouillon_ticket"},
    "chef_equipe": {"lire_mesures", "creer_brouillon_ticket", "valider_ticket", "arreter_ligne"},
}

def autorise(role, action):
    return action in ROLES.get(role, set())

print(autorise("technicien", "arreter_ligne"), autorise("chef_equipe", "arreter_ligne"))   # False True
```

## Les secrets {#secrets}
Tu connais les règles depuis le monde 3 : mots de passe et clés dans un **gestionnaire de secrets** (un coffre-fort numérique), jamais dans le code, les images, les prompts ou les journaux. Deux pratiques complètent le tableau :

- la **rotation** : les secrets sont changés régulièrement, et immédiatement en cas de doute. Un secret volé qui expire vite fait moins de dégâts ;
- la **détection** : des outils analysent automatiquement chaque commit à la recherche de clés oubliées, et bloquent la fusion.

## Le réseau et le chiffrement {#reseau}
Les données se protègent dans leurs deux états :

- **en transit** : tout échange passe par du **TLS** (le cadenas du HTTPS), y compris entre services internes ;
- **au repos** : les disques, bases et stockages objet sont **chiffrés**, avec des clés gérées à part.

Le réseau, lui, est **segmenté**. Dans l'industrie, on sépare strictement le réseau des machines de production (l'OT, *operational technology*) de celui des bureaux (l'IT) : un poste de bureau infecté ne doit jamais pouvoir atteindre un robot. Entre les zones, des pare-feux n'ouvrent que les flux nécessaires, dans le sens nécessaire. C'est le principe du moindre privilège, appliqué aux câbles.

## La chaîne d'approvisionnement {#chaine}
Un système d'IA moderne est construit avec des centaines de bibliothèques, des images de base et des modèles téléchargés sur Internet. Chacun est une porte d'entrée possible : c'est la sécurité de la **chaîne d'approvisionnement** (*supply chain*).

- les versions des dépendances sont **figées** (le `requirements.txt` du monde 2) et **analysées** contre les bases de vulnérabilités connues ;
- les images de conteneurs sont construites à partir de bases officielles, analysées et **signées** ;
- les **modèles** téléchargés méritent la même méfiance que du code. L'ancien format de sauvegarde de Python, **pickle**, peut **exécuter du code** au moment du chargement : charger un modèle pickle d'origine inconnue revient à exécuter un programme inconnu. On préfère le format **safetensors**, qui ne contient que des nombres.

## Les attaques propres aux modèles {#attaques-ml}
Les modèles d'IA ont aussi leurs vulnérabilités spécifiques :

- les **exemples adverses** (*adversarial examples*) : de petites perturbations, souvent invisibles pour un humain, qui trompent le modèle. Un autocollant bien choisi sur une pièce peut faire classer un défaut comme « conforme » ;
- l'**empoisonnement des données** (*data poisoning*) : des exemples piégés glissés dans les données d'entraînement, pour que le modèle apprenne un comportement voulu par l'attaquant ;
- le **vol de modèle** : en interrogeant massivement une API, un attaquant peut reconstituer un modèle qui l'imite ;
- l'**inférence d'appartenance** : deviner si une donnée précise faisait partie de l'entraînement, ce qui peut trahir des informations personnelles ;
- et l'**injection de prompt**, vue au monde précédent, pour les systèmes de langage.

Les défenses combinent des techniques du métier : surveiller l'origine et la qualité des données d'entraînement, limiter le débit des API, tester la robustesse du modèle face à des perturbations, et toujours garder une vérification humaine ou des règles indépendantes pour les décisions critiques.

## Protéger les données {#donnees}
Les données méritent une protection proportionnée à leur sensibilité. Quelques principes :

- les **classer** : publiques, internes, confidentielles, personnelles ;
- les **minimiser** : ne collecter et ne garder que ce qui sert vraiment, aussi longtemps que nécessaire ;
- les **pseudonymiser** : remplacer les identifiants des personnes par des codes stables, pour analyser sans savoir qui est qui. Une **fonction de hachage** comme SHA-256 transforme un texte en une empreinte qu'on ne peut pas inverser ; avec un **sel** secret, on obtient des pseudonymes stables ;
- les **anonymiser** quand c'est possible : supprimer pour de bon tout lien avec une personne. C'est plus difficile qu'il n'y paraît, car le croisement de plusieurs informations anodines suffit souvent à réidentifier quelqu'un.

```python
import hashlib

def pseudonyme(nom, sel="atlas-2026"):
    return "op-" + hashlib.sha256((sel + nom).encode("utf-8")).hexdigest()[:8]

print(pseudonyme("Jeanne Martin"), pseudonyme("Jeanne Martin"), pseudonyme("Karim Benali"))
# op-1b7e2c20 op-1b7e2c20 op-29e27930 : stable pour la même personne, sans révéler le nom
```

`encode("utf-8")` transforme le texte en octets (souviens-toi du chapitre sur le binaire), et `hexdigest()` donne l'empreinte en hexadécimal. Le sel doit rester secret, sinon un attaquant pourrait calculer les empreintes de tous les noms possibles.

## Préparer les incidents {#incidents}
Malgré tout, un incident finira par arriver. La différence se fait dans la préparation :

- des **journaux** complets et protégés, pour savoir ce qui s'est passé ;
- une **détection** : des alertes sur les comportements anormaux (connexions inhabituelles, volumes de téléchargement suspects) ;
- un **plan de réponse** écrit : qui prévenir, comment isoler, comment révoquer des accès, comment communiquer ;
- des **sauvegardes** régulières, isolées, et dont on a **testé** la restauration ;
- des **exercices** : une simulation d'attaque par an vaut mieux qu'un plan jamais lu.

:::archi
Une sauvegarde dont on n'a jamais testé la restauration, c'est un parachute qu'on n'a jamais déplié. On le découvre le jour où l'on saute. Je teste mes parachutes un vendredi par mois. Sans sauter, rassure-toi.
:::

## Dans l'usine Atlas {#usine}
La modélisation des menaces du système d'IA d'Atlas a conduit à plusieurs décisions :

- réseau des machines séparé de celui des bureaux ; les boîtiers de vision ne parlent qu'au service de contrôle, dans un seul sens ;
- MFA pour tous, rôles stricts : seuls les chefs d'équipe peuvent valider un arrêt de ligne ;
- modèles stockés en safetensors, images signées, dépendances analysées à chaque build ;
- contre les exemples adverses, une vérification indépendante : un échantillon de pièces passe toujours au contrôle humain, et une chute soudaine du taux de rejet déclenche une alerte ;
- identités des opérateurs pseudonymisées dans les données d'analyse ;
- un exercice de réponse à incident chaque année, avec restauration réelle des sauvegardes.

## En résumé {#resume}
- La sécurité se conçoit dès le départ : **modélisation des menaces** (quoi protéger, quelles menaces avec STRIDE, quelles défenses, vérification).
- **Authentification multifacteur** et autorisation par rôles (RBAC) ; comptes de service minimaux ; zéro confiance.
- Secrets dans un coffre, avec rotation et détection automatique.
- Chiffrement **en transit** (TLS) et **au repos** ; segmentation du réseau, OT séparée de l'IT.
- Chaîne d'approvisionnement : versions figées et analysées, images signées, modèles en safetensors plutôt qu'en pickle.
- Attaques propres aux modèles : **exemples adverses**, **empoisonnement des données**, vol de modèle, inférence d'appartenance, injection de prompt.
- Données classées, minimisées, pseudonymisées ; incidents préparés, sauvegardes testées.

Prochain chapitre : la gouvernance de l'IA et l'AI Act européen.
