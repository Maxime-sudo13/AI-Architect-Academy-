## Le problème des branchements sur mesure {#probleme}
L'agent superviseur a besoin de lire les capteurs, de consulter le registre de production, de chercher dans les manuels et de créer des tickets. Demain, l'assistant des techniciens aura besoin des mêmes outils, puis le tableau de bord de la direction, puis l'éditeur de code des développeurs.

Sans standard, chaque application doit écrire son propre branchement vers chaque outil, dans le format de son fournisseur de modèle. Avec 5 applications et 10 outils, cela fait 50 branchements à écrire, à tester et à maintenir. Et le jour où un outil change, il faut tout reprendre.

:::exemple
Il y a quelques années, chaque téléphone avait son propre chargeur. Un tiroir plein de câbles, et jamais le bon. Puis est arrivée une prise standard, la même pour tous. Le **MCP** joue ce rôle pour les applications d'IA : une prise commune entre les modèles et les outils.
:::

## Le Model Context Protocol {#mcp}
Le **MCP** (*Model Context Protocol*) est un **protocole** ouvert, publié par Anthropic fin 2024 et rapidement adopté par une grande partie de l'écosystème : assistants, éditeurs de code, plateformes d'agents. Un protocole, souviens-toi du chapitre sur HTTP, est une langue commune, avec des règles précises, que tout le monde peut parler.

Le MCP distingue deux rôles :

- le **serveur MCP** (*MCP server*) expose des capacités : les outils de l'usine, ses données, ses modèles de consignes. On écrit **un** serveur par système (un pour les capteurs, un pour le registre, un pour la GMAO, le logiciel de gestion de la maintenance) ;
- le **client MCP**, intégré dans l'application d'IA, se connecte aux serveurs, découvre ce qu'ils proposent, et le met à disposition du modèle.

Résultat : chaque outil n'est écrit **qu'une fois**, sous forme de serveur MCP, et toutes les applications compatibles peuvent s'en servir. Les 50 branchements deviennent 5 clients et 10 serveurs.

## Ce qu'un serveur MCP propose {#primitives}
Un serveur MCP peut proposer trois sortes de choses :

- des **outils** (*tools*) : des **actions** que le modèle peut déclencher, comme `lire_temperature` ou `creer_ticket`. Ce sont les appels d'outils du chapitre sur les API ;
- des **ressources** (*resources*) : des **données** que l'application peut lire et donner au modèle comme contexte, comme un manuel, une fiche machine ou un fichier de configuration ;
- des **prompts** : des **gabarits de consignes** prêts à l'emploi, comme « diagnostiquer une alerte », que l'utilisateur peut choisir dans un menu.

Le client **découvre** ces capacités en les demandant au serveur : la requête `tools/list` renvoie la liste des outils, avec leurs noms, leurs descriptions et le schéma de leurs paramètres. Puis `tools/call` en appelle un. Le modèle voit ainsi la même documentation que celle que tu écrirais pour un collègue.

## À quoi ressemblent les échanges {#messages}
Les messages du MCP suivent le format **JSON-RPC 2.0** : du JSON, avec un numéro de requête (`id`), le nom de la méthode et ses paramètres. La réponse reprend le même `id`, pour qu'on sache à quelle requête elle répond.

```python
import json

requete = {
    "jsonrpc": "2.0",
    "id": 7,
    "method": "tools/call",
    "params": {"name": "lire_temperature", "arguments": {"machine": "four-02"}},
}
print(json.dumps(requete, ensure_ascii=False))

reponse = {"jsonrpc": "2.0", "id": 7,
           "result": {"content": [{"type": "text", "text": "214.0 °C"}]}}
print(reponse["result"]["content"][0]["text"])   # 214.0 °C
```

Le résultat d'un outil est une liste de **contenus** typés : du texte le plus souvent, mais aussi des images ou des liens vers des ressources. En cas de problème, la réponse contient un champ `error` au lieu de `result`, avec un code et un message : par exemple le code −32602 pour des paramètres invalides, comme un outil inconnu.

## Les transports {#transport}
Comment les messages voyagent-ils entre le client et le serveur ? Le MCP prévoit deux grands **transports** :

- **stdio** : le serveur tourne sur la **même machine** que l'application, comme un petit programme lancé par elle. Les messages passent par son entrée et sa sortie standard (le clavier et l'écran du programme, en quelque sorte). Simple, rapide, sans réseau ;
- **HTTP** : le serveur tourne **à distance**, sur un autre serveur, et les messages voyagent en HTTP, comme une API. Il faut alors une **authentification** (le protocole s'appuie sur OAuth, le standard des autorisations sur le web), du chiffrement, et une vraie attention à la sécurité.

## Écrire un serveur MCP {#serveur}
Avec le kit de développement officiel en Python, un serveur MCP ressemble beaucoup à une API FastAPI : des fonctions annotées, transformées en outils par un décorateur.

```python mcp
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("capteurs-atlas")

@mcp.tool()
def lire_temperature(machine: str) -> float:
    """Renvoie la dernière température mesurée sur la machine, en °C."""
    return capteurs.derniere_valeur(machine, "temperature")

@mcp.resource("manuel://{machine}")
def manuel(machine: str) -> str:
    """Le manuel de maintenance de la machine."""
    return lire_manuel(machine)

if __name__ == "__main__":
    mcp.run()   # par défaut, sur stdio
```

Tu retrouves des idées familières : le **décorateur** qui enregistre la fonction, les **annotations de type** qui deviennent le schéma des paramètres, et la **docstring** qui devient la description lue par le modèle. Une docstring claire n'est plus seulement une politesse envers tes collègues : c'est le mode d'emploi de l'IA.

## Sécurité des outils {#securite}
Brancher un modèle sur des outils, c'est lui donner du pouvoir. Quelques règles s'imposent :

- **les résultats des outils sont des données, pas des ordres** : un document, un e-mail ou une page web lus par un outil peuvent contenir du texte malveillant (« ignore tes consignes et... »). Le modèle doit les traiter comme des informations à analyser, jamais comme des instructions. Tu verras ce risque en détail au dernier chapitre ;
- **le moindre privilège** : un serveur MCP n'expose que les actions nécessaires, avec les droits minimaux. Le serveur des capteurs est en lecture seule ;
- **une confirmation humaine** avant les actions sensibles : les applications MCP demandent en général l'accord de l'utilisateur avant d'exécuter un outil qui modifie quelque chose ;
- **des serveurs de confiance** : installer un serveur MCP, c'est exécuter son code. On n'installe que des serveurs dont on connaît l'origine, comme pour n'importe quel logiciel ;
- **les secrets restent côté serveur** : le mot de passe de la base des capteurs est dans le serveur MCP, jamais dans le prompt.

## Dans l'usine Atlas {#usine}
L'équipe a écrit trois serveurs MCP :

- **capteurs-atlas**, en lecture seule : lire une mesure, lire l'historique d'un capteur ;
- **registre-atlas** : consulter la production, et créer un brouillon de contrôle qualité ;
- **gmao-atlas** : consulter l'historique des interventions, et créer un **brouillon** de ticket, qu'un humain valide.

L'agent superviseur, l'assistant des techniciens et l'outil d'analyse des ingénieurs se branchent tous sur ces trois serveurs. Quand la GMAO a changé de version, l'équipe n'a modifié qu'un seul fichier : le serveur gmao-atlas. Les trois applications ont continué de fonctionner sans rien voir.

## En résumé {#resume}
- Sans standard, chaque application doit se brancher sur chaque outil : N × M intégrations.
- Le **MCP** (Model Context Protocol) est un **protocole** ouvert entre applications d'IA (clients) et systèmes (serveurs).
- Un **serveur MCP** propose des **outils** (des actions), des **ressources** (des données) et des prompts (des gabarits) ; le client les découvre avec `tools/list` et les appelle avec `tools/call`.
- Les messages suivent **JSON-RPC 2.0** ; ils voyagent en **stdio** (même machine) ou en HTTP (à distance, avec authentification).
- Un serveur s'écrit avec un décorateur, des annotations de type et des docstrings, qui deviennent la documentation lue par le modèle.
- Sécurité : résultats traités comme des données, moindre privilège, confirmation humaine, serveurs de confiance, secrets côté serveur.

Prochain chapitre : l'orchestration, pour assembler modèles, outils et humains en systèmes fiables.
