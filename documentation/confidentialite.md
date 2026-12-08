# Confidentialité et traitement des données

## Périmètre et limites

Cette application est un démonstrateur pédagogique. Elle ne constitue ni un
dispositif médical, ni un service de télésurveillance ou de secours. Les
indicateurs et alertes sont fictifs : ne l’utilisez pas pour une situation
réelle et n’y saisissez pas de données réelles de santé ou de contact.

Ce document décrit le comportement du code de cette version. Il ne constitue
pas une certification de conformité juridique. Un déploiement réel, notamment
avec de vrais capteurs, utilisateurs ou services d’hébergement, nécessite une
analyse complémentaire des traitements et des prestataires concernés.

## Traitements effectués par le frontend

| Information | Utilisation | Conservation dans l’application |
| --- | --- | --- |
| Scénario, mesures et alertes simulés | Mise à jour du tableau de bord et de l’aperçu mobile | Mémoire de l’onglet ; réinitialisés au rechargement |
| Nom et téléphone du contact saisis dans l’aperçu mobile | Affichage et composition d’un état de notification simulée | État React en mémoire ; non enregistrés par le frontend |
| Choix d’autorisation GPS et état Bluetooth | Mise à jour de l’interface de démonstration | Mémoire de l’onglet ; aucune position réelle n’est lue |
| Nom du canal ntfy | Permettre l’envoi facultatif des notifications | `localStorage` du navigateur, sous `canne-connectee-ntfy-topic`, jusqu’à suppression du stockage du site |

Le code du frontend n’intègre pas de base de données, de compte utilisateur,
de cookie applicatif ou d’outil d’analytique. Les signaux, la position affichée
et l’état Bluetooth ne proviennent pas d’un capteur, du GPS ou d’une canne
connectée : ils sont simulés localement.

Les commandes « Analyse locale des signaux » et « Conservation de la session »
de la page de gouvernance sont des contrôles de démonstration. La session reste
en mémoire dans tous les cas et n’est pas sauvegardée après le rechargement.

## Notifications facultatives via ntfy

L’utilisateur peut saisir et enregistrer un nom de canal ntfy, puis demander
un test. Si ce canal est configuré, le frontend peut aussi envoyer des messages
génériques lors d’un SOS ou d’événements associés à une chute. L’envoi requiert
que la page soit ouverte et une connexion Internet.

Les requêtes sont envoyées par HTTPS à `ntfy.sh`. Elles comprennent le nom du
canal dans l’URL, ainsi qu’un titre, une priorité, des tags éventuels et un
message de démonstration. Le code n’ajoute à ces messages ni le nom ou le
téléphone du contact, ni des coordonnées GPS. Le choix GPS affiché est fictif.

Le nom d’un canal ntfy n’est pas un mécanisme d’authentification : toute
personne qui le connaît peut potentiellement s’y abonner. Ne choisissez pas un
canal contenant une information personnelle et ne le traitez pas comme un
secret. ntfy.sh est un service tiers ; ses propres traitements, journaux et
durées de conservation dépendent de ses règles. Consultez ses informations de
confidentialité avant de l’utiliser.

Le nom du canal reste dans le stockage local du navigateur jusqu’à ce qu’il
soit supprimé. Pour l’effacer, supprimez les données de site de l’application
dans les paramètres du navigateur.

## Backend de simulation

Le backend est séparé du frontend et n’est pas appelé par celui-ci dans la
version actuelle. Si vous l’utilisez directement, l’API conserve ses données
uniquement en mémoire jusqu’au redémarrage du processus. Elle reçoit le nom et
le numéro du contact ; le numéro complet est conservé en mémoire par le
service, bien que l’état du tableau de bord ne renvoie qu’une version masquée.
Le backend ne possède pas de base de données et n’envoie pas de notification
ntfy.

Le backend n’implémente pas d’authentification. Sa configuration CORS limite
les origines autorisées, mais CORS n’empêche pas à lui seul les accès non
autorisés. Gardez cette API sur un environnement de développement ou un réseau
de confiance ; ne l’exposez pas publiquement avec de vraies données.

## Conservation et suppression

- **État du frontend** : recharger ou fermer l’onglet réinitialise les valeurs
  en mémoire, notamment le contact saisi et les scénarios.
- **Canal ntfy** : effacez les données de site de l’application dans le
  navigateur pour supprimer la valeur conservée dans `localStorage`.
- **État du backend** : redémarrer le processus efface le contact et les autres
  valeurs de simulation conservés en mémoire.
- **Notifications ntfy déjà envoyées** : leur traitement ou suppression relève
  du service ntfy et des abonnements au canal, pas de l’application.

## Utilisation responsable

N’utilisez pas cette démonstration pour prendre une décision médicale ou
remplacer un professionnel de santé ou les services d’urgence. Avant toute
évolution vers un produit réel, il faudra notamment définir les finalités,
les données réellement nécessaires, les responsabilités, les mesures de
sécurité, les durées de conservation, l’information des personnes et les
conditions d’utilisation des prestataires externes.