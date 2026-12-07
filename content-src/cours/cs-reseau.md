## Un réseau, c'est quoi ? {#reseau}
Un **réseau** (*network*), ce sont des machines reliées entre elles pour échanger des messages. Les liens peuvent être des câbles, des ondes Wi-Fi ou des fibres optiques : peu importe le tuyau, l'important est que les messages passent.

Chez toi, l'ordinateur, le téléphone, la télévision et la box forment un **réseau local** (*LAN*, *Local Area Network*). Dans l'usine Atlas, c'est pareil, en plus grand : caméras, capteurs, robot, serveur d'analyse et postes des opérateurs sont reliés au même réseau local.

Et **Internet** ? C'est un réseau de réseaux : des millions de réseaux locaux, reliés entre eux par les opérateurs, des câbles sous-marins et des centres de données. Ton message part de ton réseau, saute de réseau en réseau, et arrive à destination à l'autre bout du monde en une fraction de seconde.

## L'adresse IP {#adresse-ip}
Pour envoyer un message, il faut savoir où l'envoyer. Chaque machine d'un réseau a donc une adresse : l'**adresse IP** (*IP address*, pour *Internet Protocol*).

Une adresse IP classique (en version 4) s'écrit avec quatre nombres séparés par des points, par exemple **192.168.1.20**. Chaque nombre va de 0 à 255 : tu reconnais la plage d'un **octet**, vu dans le chapitre sur le binaire. Une adresse IP tient donc sur 4 octets, soit 32 bits.

Les adresses qui commencent par **192.168** sont des **adresses privées** : elles ne servent qu'à l'intérieur d'un réseau local. Ta box, elle, possède aussi une **adresse publique**, visible depuis Internet. Une adresse spéciale mérite d'être connue : **127.0.0.1**, surnommée **localhost**, désigne toujours ta propre machine.

:::essaie
Sous Windows, tape `ipconfig` dans un terminal : la ligne « Adresse IPv4 » donne l'adresse de ton ordinateur sur ton réseau local.
:::

:::astuce
Les 4 milliards d'adresses de la version 4 ne suffisent plus pour toutes les machines du monde. La version 6 (IPv6), beaucoup plus longue, prend le relais petit à petit. Le principe reste le même : une adresse par machine.
:::

## La passerelle : la porte vers Internet {#passerelle}
Dans un réseau local, les machines se parlent directement. Mais pour joindre une machine **hors** du réseau, sur Internet, un message doit passer par une machine spéciale : la **passerelle** (*gateway*). C'est le rôle du **routeur** : chez toi, c'est la box.

Dans l'usine, le routeur a l'adresse 192.168.1.1. Quand le serveur d'analyse envoie un rapport vers le cloud, le paquet passe par lui ; sans lui, impossible de sortir du réseau de l'usine.

## Le DNS : l'annuaire d'Internet {#dns}
Les adresses IP, c'est pratique pour les machines, mais pas pour les humains : qui retient 203.0.113.7 ? Nous préférons les **noms de domaine**, comme `atlas-cloud.fr`.

Le **DNS** (*Domain Name System*, le système des noms de domaine) fait la traduction : on demande un nom à un **serveur de noms**, il répond par l'adresse IP correspondante. C'est l'**annuaire** d'Internet, comme le répertoire de ton téléphone : tu touches « Maman », le téléphone compose le numéro.

Avant de joindre un site, ton ordinateur fait donc deux choses :

1. il demande au DNS l'adresse IP du nom ;
2. il contacte cette adresse.

Quand le DNS tombe en panne, des sites parfaitement en état de marche deviennent injoignables : plus personne ne trouve leur adresse.

## Les ports : le bon service sur la bonne machine {#ports}
L'adresse IP désigne une **machine**. Mais sur une même machine tournent souvent plusieurs services : un site web, une base de données, un accès à distance... Comment le message trouve-t-il le bon ?

Grâce au **port** (*port*) : un numéro, de 0 à 65 535, qui désigne le programme qui attend les messages sur la machine. On dit que ce programme **écoute** sur ce port.

| Port | Service habituel |
|---|---|
| 80 | HTTP, le web non chiffré |
| 443 | HTTPS, le web chiffré |
| 22 | SSH, l'administration à distance |
| 5432 | PostgreSQL, une base de données |
| 8000 | une application en développement (souvent) |

:::exemple
L'adresse IP est l'adresse d'un immeuble ; le port est le numéro de l'appartement. Le facteur a besoin des deux. Écrire `192.168.1.10:8000`, c'est viser la machine 192.168.1.10, appartement 8000.
:::

:::archi
D'ailleurs, cette académie tourne sur ta machine (localhost) sur le port 8000, et le professeur IA Gemma écoute sur le port 11434. Tu vois : tu fais déjà des réseaux sans le savoir.
:::

Par sécurité, un **pare-feu** (*firewall*) bloque tous les ports, sauf ceux qu'on ouvre volontairement. La règle d'or : n'ouvrir que les ports strictement nécessaires.

## Client et serveur {#client-serveur}
La plupart des échanges suivent le modèle **client-serveur** (*client-server*) :

- le **serveur** est un programme qui attend, en écoutant sur un port ;
- le **client** est celui qui prend l'initiative : il envoie une **requête** ;
- le serveur traite la requête et renvoie une **réponse**.

C'est toujours le client qui parle en premier. Ton navigateur est un client ; le site que tu visites est un serveur. Dans l'usine, la caméra (cliente) envoie ses images au serveur d'analyse, qui répond « bien reçu ».

## Les paquets et TCP {#paquets}
Un gros fichier ne voyage pas d'un seul bloc. Il est découpé en petits morceaux, les **paquets**, qui contiennent chacun l'adresse de l'expéditeur, celle du destinataire, et un bout des données. Chaque paquet trouve son chemin dans le réseau, parfois par des routes différentes, et le destinataire les rassemble.

Mais un paquet peut se perdre, ou arriver après le suivant. Le protocole **TCP** (*Transmission Control Protocol*) règle le problème : il numérote les paquets, le destinataire accuse réception, et tout paquet perdu est renvoyé. TCP garantit ainsi que les données arrivent **complètes et dans l'ordre**. C'est lui qui transporte les pages web, les e-mails et les fichiers.

Pour les appels vidéo ou les jeux en ligne, on préfère parfois **UDP**, plus rapide mais sans garantie : mieux vaut perdre une image de la vidéo que de tout figer pour l'attendre.

## Latence et débit {#latence}
Deux mesures décrivent la qualité d'une connexion, et on les confond souvent :

- la **latence** (*latency*) est le temps d'un aller-retour, en millisecondes (ms). La commande `ping` la mesure ;
- le **débit** (*throughput*) est la quantité de données transportée par seconde, en mégabits par seconde (Mb/s).

:::exemple
Imagine une autoroute. Le débit, c'est le nombre de voies : plus il y en a, plus de voitures passent en même temps. La latence, c'est la durée du trajet : ajouter des voies ne raccourcit pas la distance !
:::

Même la lumière met du temps à voyager : dans une fibre optique, elle parcourt environ 200 kilomètres par milliseconde. Un aller-retour vers un serveur situé à 800 km prend donc au moins 8 ms, et en pratique souvent 20 à 50 ms, avec les détours du réseau et les équipements traversés.

## Dans l'usine Atlas : sur place ou dans le cloud ? {#usine}
L'architecte doit décider où placer chaque calcul.

- **Sur place**, dans l'usine (on parle d'*edge computing*) : la latence est très faible, et tout continue de fonctionner même si Internet est coupé. C'est indispensable pour ce qui doit réagir vite ou ne jamais s'arrêter : analyser les images de la caméra, commander l'arrêt du robot.
- **Dans le cloud**, des centres de données distants : une puissance quasi illimitée, mais une latence plus forte et une dépendance à Internet. C'est idéal pour stocker l'historique, faire des analyses ou entraîner de nouveaux modèles.

Et pour la sécurité, le réseau des machines de production est séparé de celui des bureaux, et seuls les ports nécessaires sont ouverts.

:::essaie
Dans le labo de la salle des machines, la station « Le réseau de l'usine » te fait acheminer de vrais paquets entre la caméra, le serveur et Internet : adresses IP, DNS, passerelle et ports.
:::

## En résumé {#resume}
- Chaque machine a une **adresse IP**, comme 192.168.1.20 ; 127.0.0.1 (localhost) désigne ta propre machine.
- La **passerelle** (le routeur) relie le réseau local à Internet.
- Le **DNS** traduit un nom de domaine en adresse IP.
- Le **port** désigne le service sur la machine : 443 pour HTTPS, 22 pour SSH, 5432 pour PostgreSQL, 80 pour HTTP.
- Dans le modèle **client-serveur**, le client envoie la requête et le serveur répond.
- **TCP** garantit que les paquets arrivent complets et dans l'ordre.
- La **latence** est un temps, le **débit** une quantité par seconde.

Prochain chapitre : le web et HTTP, le langage que parlent les navigateurs et les API.
