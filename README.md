# 🦯 Canne Connectée Intelligente

## Présentation
Projet de prototype d'application de supervision et de simulation d'une canne connectée, visant à améliorer la sécurité et l'autonomie des utilisateurs.

## Fonctionnalités prévues
- Tableau de bord
- Simulation des capteurs
- Simulation de chute et de canne lâchée
- Gestion des alertes SOS et compte à rebours
- Personne de confiance
- Localisation GPS simulée
- Historique des événements
- Export JSON
- Préparation Bluetooth BLE / ESP32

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
│       ├── services/     # Accès aux capteurs, au GPS, au Bluetooth et à l'API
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

Le frontend présente l'interface et communique avec le backend via l'API HTTP.
Les services frontend isolent les accès aux fonctionnalités du navigateur ou au
backend. Côté serveur, les routes délèguent le traitement aux contrôleurs, qui
utilisent les services métier; les données reçues sont validées avant traitement.
La simulation et les fonctionnalités décrites ici restent celles d'un prototype.

## Avertissement
Prototype pédagogique. Il ne constitue pas un dispositif médical ni un système d'urgence validé.
