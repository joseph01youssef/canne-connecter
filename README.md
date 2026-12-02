# 🦯 Canne Connectée Intelligente

## Présentation
Projet de prototype d'application de supervision et de simulation d'une canne connectée, visant à améliorer la sécurité et l'autonomie des utilisateurs.

## Fonctionnalités
- Tableau de bord avec huit scénarios et indicateurs de risque simulés
- Cinq graphiques SVG animés pour les signaux des capteurs
- Compte à rebours de chute, annulation et SOS simulés
- État simulé de la chaîne IoT et de la liaison Bluetooth
- Vue d’application mobile synchronisée, contact aidant et choix GPS
- Onglet RGPD et gouvernance IA

## Architecture

```text
canne-connectee/
├── README.md
├── .gitignore
├── .env.example
├── frontend/
│   ├── package.json
│   └── src/
│       ├── main.tsx
│       ├── app/          # Initialisation et composition de l'application
│       ├── components/   # Composants d'interface réutilisables
│       ├── pages/        # Pages affichées par l'application
│       ├── features/     # Fonctionnalités métier regroupées par domaine
│       ├── services/     # Intégrations de services, si nécessaires
│       ├── hooks/        # Hooks React partagés
│       ├── types/        # Types TypeScript partagés
│       ├── utils/        # Fonctions utilitaires
│       └── styles/       # Styles globaux
├── backend/
│   ├── package.json
│   └── src/
│       ├── server.ts     # Démarrage du serveur HTTP
│       ├── app.ts        # Configuration de l'application Express
│       ├── routes/       # Déclaration des routes HTTP
│       ├── controllers/  # Traitement des requêtes et réponses
│       ├── services/     # Logique métier côté serveur
│       ├── middleware/   # Middleware Express
│       ├── validators/   # Validation des entrées
│       └── types/        # Types TypeScript du backend
└── documentation/
    ├── architecture.md
    ├── api.md
    └── confidentialite.md
```

L'interface est une démonstration autonome et ne nécessite pas de backend. Les
scénarios restent simulés dans le navigateur. Si un canal ntfy est configuré
dans l'onglet « Application mobile », des notifications génériques sont envoyées
à `ntfy.sh` lors d'une demande SOS ou d'un scénario de chute; le canal est
enregistré dans le stockage local du navigateur. Ces notifications fonctionnent
uniquement lorsque la page est ouverte et ne constituent pas un service de
secours. Les messages ne contiennent ni coordonnées GPS ni informations de
contact. Un canal ntfy n'est pas privé : toute personne connaissant son nom peut
le consulter. Le dossier `backend/` contient un serveur de simulation HTTP
indépendant, documenté dans [documentation/api.md](documentation/api.md), mais
l'interface ne l'appelle pas.

## Lancer l'application

```powershell
cd frontend
npm install
npm run dev
```

Ouvrez l'adresse Vite indiquée dans le terminal (par défaut
`http://localhost:5173`). Les données et préférences sont réinitialisées lorsque
la page est rechargée.

## Déploiement frontend sur Netlify

Le fichier `netlify.toml` configure le frontend Vite : Netlify utilise `frontend`
comme répertoire de base, exécute `npm run build` et publie `dist`. Pour connecter
le dépôt, créez un site depuis l'intégration Git de Netlify et sélectionnez ce
dépôt. Aucun service backend ni variable d'API n'est requis pour cette version.
