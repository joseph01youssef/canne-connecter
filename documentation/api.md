# API HTTP de simulation

Cette API est un serveur de démonstration indépendant. L'interface frontend
actuelle utilise une simulation locale dans le navigateur et n'appelle pas ces
routes.

Le backend Express expose les routes sous `/api`. Il simule les capteurs, les
alertes et l'état de la canne en mémoire ; aucune donnée n'est conservée après
un redémarrage du processus.

## Routes

| Méthode | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Vérifie que le backend répond. |
| `GET` | `/api/dashboard` | Renvoie les scénarios, les mesures courantes, les alertes, le contact, la localisation et l'état de la canne. |
| `POST` | `/api/scenarios/:scenarioId` | Sélectionne un scénario et actualise les mesures. IDs : `normal`, `fast`, `unstable`, `hypoglycemia`, `low-pressure`, `faint`, `fall`, `cane`. |
| `PUT` | `/api/contact` | Enregistre le contact de confiance. |
| `DELETE` | `/api/contact` | Supprime le contact de confiance. |
| `PATCH` | `/api/location` | Active ou désactive le partage GPS simulé. |
| `POST` | `/api/alerts` | Simule l'envoi immédiat d'une alerte SOS. |
| `POST` | `/api/alerts/cancel` | Annule le compte à rebours d'une chute. |
| `POST` | `/api/alerts/dismiss` | Efface le message d'alerte terminé. |

Exemple d'enregistrement d'un contact :

```http
PUT /api/contact
Content-Type: application/json

{
  "name": "Camille Laurent",
  "phone": "0612345678"
}
```

Le backend valide les données avec Zod et ne renvoie au frontend qu'un numéro
masqué. Les erreurs de validation ont le statut HTTP `400`.

## Lancement du serveur indépendant

Dans le dossier `backend`, installez les dépendances puis démarrez le serveur :

```powershell
npm install
npm run dev
```

Le contrôle de santé répond sur `http://localhost:3000/api/health`. Pour les
requêtes émises depuis un autre site, définissez `CORS_ORIGINS` sur le backend
avec les origines autorisées séparées par des virgules. Ce serveur ne fait pas
partie de l’application frontend autonome actuelle.