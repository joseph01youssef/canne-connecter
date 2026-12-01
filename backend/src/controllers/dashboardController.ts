import type { Request, Response } from 'express';
import {
  cancelFallCountdown,
  dismissAlertMessage,
  getDashboardState,
  removeTrustedContact,
  saveTrustedContact,
  sendImmediateAlert,
  setLocationPermission,
  simulateScenario,
} from '../services/simulationService.js';
import {
  contactSchema,
  locationPermissionSchema,
  scenarioIdSchema,
} from '../validators/dashboardValidators.js';

export function getDashboard(_req: Request, res: Response) {
  res.json(getDashboardState());
}

export function simulateScenarioRequest(req: Request, res: Response) {
  const parsed = scenarioIdSchema.safeParse(req.params.scenarioId);
  if (!parsed.success) {
    res.status(400).json({ error: 'Scénario inconnu.' });
    return;
  }

  res.json(simulateScenario(parsed.data));
}

export function saveContactRequest(req: Request, res: Response) {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Nom ou numéro de téléphone invalide.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  res.json(saveTrustedContact(parsed.data.name, parsed.data.phone));
}

export function removeContactRequest(_req: Request, res: Response) {
  res.json(removeTrustedContact());
}

export function setLocationRequest(req: Request, res: Response) {
  const parsed = locationPermissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Le champ enabled doit être un booléen.' });
    return;
  }

  res.json(setLocationPermission(parsed.data.enabled));
}

export function sendAlertRequest(_req: Request, res: Response) {
  res.json(sendImmediateAlert());
}

export function cancelAlertRequest(_req: Request, res: Response) {
  res.json(cancelFallCountdown());
}

export function dismissAlertRequest(_req: Request, res: Response) {
  res.json(dismissAlertMessage());
}
