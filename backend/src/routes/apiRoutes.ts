import { Router } from 'express';
import {
  cancelAlertRequest,
  dismissAlertRequest,
  getDashboard,
  removeContactRequest,
  saveContactRequest,
  sendAlertRequest,
  setLocationRequest,
  simulateScenarioRequest,
} from '../controllers/dashboardController.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ statut: 'ok' });
});
router.get('/dashboard', getDashboard);
router.post('/scenarios/:scenarioId', simulateScenarioRequest);
router.put('/contact', saveContactRequest);
router.delete('/contact', removeContactRequest);
router.patch('/location', setLocationRequest);
router.post('/alerts', sendAlertRequest);
router.post('/alerts/cancel', cancelAlertRequest);
router.post('/alerts/dismiss', dismissAlertRequest);

export default router;
