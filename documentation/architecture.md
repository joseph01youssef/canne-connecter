# Architecture du projet

## Vue d’ensemble

Le dépôt contient deux applications distinctes :

1. **Le frontend**, une démonstration React exécutée dans le navigateur. C’est
   l’application principale ; elle simule les scénarios localement.
2. **Le backend**, une API Express indépendante qui simule les mêmes domaines
   fonctionnels en mémoire. Le frontend actuel ne l’appelle pas.

```text
Navigateur
└── Frontend React / TypeScript (Vite)
    ├── App : navigation, état partagé et compte à rebours
    ├── Pages : tableau de bord, application mobile, confidentialité
    ├── Simulation locale : scénarios, capteurs, alertes
    └── Service ntfy facultatif ──HTTPS──> ntfy.sh

Backend Express / TypeScript (démarré séparément)
└── Routes /api
    └── Contrôleurs → validation Zod → simulation en mémoire
```

Le dossier [`api.md`](api.md) décrit les routes HTTP du backend.

## Frontend

### Technologies et organisation

- React 18 et TypeScript, construits et servis par Vite.
- `src/main.tsx` monte l’application.
- `src/app/App.tsx` compose l’interface, gère la navigation entre les vues,
  l’état global avec `useReducer` et les notifications ntfy facultatives.
- `src/app/simulation.ts` définit les huit scénarios et le reducer qui gère les
  transitions, le compte à rebours et les alertes simulées.
- `src/pages/` contient le tableau de bord, l’aperçu mobile et la page
  « RGPD & Gouvernance IA ».
- `src/components/` regroupe les composants d’interface réutilisés, dont les
  icônes et les graphiques SVG.
- `src/services/ntfyService.ts` valide le nom du canal et envoie les
  notifications facultatives. Les autres intégrations matérielles affichées
  dans l’interface ne sont pas connectées à du matériel réel.
- `src/styles/index.css` contient les styles et les adaptations responsive.

### Fonctionnement

L’état des scénarios, du contact de confiance, du choix GPS, de la connexion
Bluetooth simulée et des alertes est conservé dans l’état React, en mémoire
dans l’onglet. La navigation entre les vues partage cet état. Un rechargement
réinitialise la session.

Le nom du canal ntfy est l’unique valeur applicative enregistrée durablement :
il est stocké dans le `localStorage` du navigateur sous la clé
`canne-connectee-ntfy-topic`. Les demandes SOS, les événements de chute et le
bouton d’envoi de test peuvent déclencher un POST vers ntfy.sh si un canal est
configuré. Les messages sont génériques et ne contiennent ni le contact ni une
position.

Les graphiques, mesures, scénarios, alertes, état Bluetooth et choix de partage
GPS sont des simulations. Aucun accès aux API Bluetooth ou de géolocalisation
du navigateur n’est réalisé.

## Backend indépendant

Le backend est écrit en TypeScript avec Express. `src/server.ts` démarre le
serveur (port `3000` par défaut), `src/app.ts` configure Express, les routes et
le middleware CORS. Les contrôleurs valident les paramètres et le corps des
requêtes à l’aide de schémas Zod, puis délèguent la simulation à
`src/services/simulationService.ts`.

Le service maintient les scénarios, l’activité, le contact, le partage de
position et le compte à rebours dans des variables en mémoire du processus. Il
n’y a ni base de données ni persistance après redémarrage. Le numéro complet du
contact est conservé en mémoire par ce service ; les réponses du tableau de
bord ne fournissent qu’un numéro masqué.

Le middleware CORS autorise par défaut les origines locales Vite
(`localhost:5173` et `127.0.0.1:5173`). La variable `CORS_ORIGINS` permet de
configurer d’autres origines. CORS ne remplace pas une authentification ni une
protection réseau.

## Commandes de développement

Frontend, depuis `frontend/` :

```powershell
npm install
npm run dev
npm run build
```

Backend indépendant, depuis `backend/` :

```powershell
npm install
npm run dev
npm run build
```

Le frontend peut être exécuté et construit sans démarrer le backend. Pour
utiliser le backend, il faut le démarrer séparément ; le frontend ne lui envoie
pas de requêtes dans la version actuelle.