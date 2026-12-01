import type {
  Activity,
  DashboardState,
  DeviceStatus,
  Scenario,
  ScenarioId,
  TrustedContact,
} from '../types/dashboard.js';

const scenarios: Record<ScenarioId, Scenario> = {
  normal: {
    id: 'normal',
    title: 'Marche normale',
    description: 'Poursuivre à son rythme',
    icon: 'walk',
    cadence: 72,
    stability: 94,
    impact: 12,
    advice: 'Tous les indicateurs sont dans la norme.',
    kind: 'normal',
  },
  fast: {
    id: 'fast',
    title: 'Cadence élevée',
    description: 'Ralentir légèrement',
    icon: 'speed',
    cadence: 96,
    stability: 79,
    impact: 32,
    advice: 'Une cadence élevée a été détectée. Pensez à ralentir.',
    kind: 'advice',
  },
  unstable: {
    id: 'unstable',
    title: 'Démarche instable',
    description: 'Prudence et faire une pause',
    icon: 'balance',
    cadence: 58,
    stability: 61,
    impact: 24,
    advice: 'Stabilité réduite. Il peut être utile de faire une pause.',
    kind: 'advice',
  },
  hypoglycemia: {
    id: 'hypoglycemia',
    title: 'Hypoglycémie fictive',
    description: 'Contrôler sa glycémie avec un lecteur',
    icon: 'pulse',
    cadence: 67,
    stability: 75,
    impact: 18,
    advice: 'Scénario fictif : utilisez un lecteur adapté pour vérifier.',
    kind: 'advice',
  },
  'low-pressure': {
    id: 'low-pressure',
    title: 'Tension basse fictive',
    description: 'Utiliser un appareil de mesure adapté',
    icon: 'pressure',
    cadence: 61,
    stability: 70,
    impact: 21,
    advice: 'Scénario fictif : utilisez un appareil de mesure adapté.',
    kind: 'advice',
  },
  faint: {
    id: 'faint',
    title: 'Malaise avec chute',
    description: 'Alerte immédiate simulée',
    icon: 'alert',
    cadence: 0,
    stability: 23,
    impact: 92,
    advice: 'Alerte simulée — une situation inhabituelle a été détectée.',
    kind: 'emergency',
  },
  fall: {
    id: 'fall',
    title: 'Chute simulée',
    description: 'Impact et bascule détectés',
    icon: 'fall',
    cadence: 0,
    stability: 18,
    impact: 88,
    advice: 'Chute simulée — vérifiez que tout va bien.',
    kind: 'fall',
  },
  cane: {
    id: 'cane',
    title: 'Canne lâchée',
    description: 'Impact sans chute de l’utilisateur',
    icon: 'cane',
    cadence: 72,
    stability: 87,
    impact: 67,
    advice: 'Impact isolé détecté, sans chute associée.',
    kind: 'cane',
  },
};

const initialActivity: Activity[] = [
  {
    id: 1,
    title: 'Test de connexion réussi',
    detail: 'Canne synchronisée avec l’application mobile',
    status: 'Résolu',
    tone: 'green',
  },
  {
    id: 2,
    title: 'Canne momentanément lâchée',
    detail: 'Impact isolé, aucune chute associée',
    status: 'Information',
    tone: 'blue',
  },
  {
    id: 3,
    title: 'Cadence élevée détectée',
    detail: 'Recommandation de ralentissement affichée',
    status: 'Conseil',
    tone: 'orange',
  },
];

const device: DeviceStatus = {
  batteryPercent: 82,
  bluetoothSignal: 'Excellent',
  iotTransmission: 'Active',
  lastSync: 'à l’instant',
};

let selectedScenarioId: ScenarioId = 'normal';
let activity = [...initialActivity];
let savedContact: (TrustedContact & { phone: string }) | null = null;
let locationAllowed = false;
let alertMessage = '';
let countdownDeadline: number | null = null;
let countdownTimer: ReturnType<typeof setTimeout> | undefined;
let nextActivityId = initialActivity.length + 1;

function getMaskedPhone(phone: string) {
  return `+•• •• •• •• ${phone.slice(-4)}`;
}

function appendActivity(title: string, detail: string, status: string, tone: Activity['tone']) {
  activity = [
    { id: nextActivityId++, title, detail, status, tone },
    ...activity,
  ].slice(0, 25);
}

function clearCountdown() {
  if (countdownTimer) clearTimeout(countdownTimer);
  countdownTimer = undefined;
  countdownDeadline = null;
}

function alertContext() {
  const contactText = savedContact
    ? `Contact : ${savedContact.name} (${savedContact.phoneMasked}).`
    : 'Aucun aidant enregistré : ajoutez une personne de confiance pour simuler l’envoi.';
  const locationText = locationAllowed
    ? 'Position GPS simulée disponible.'
    : 'Le partage de position n’est pas activé.';
  return `${contactText} ${locationText}`;
}

function sendAlert(title: string, detail: string) {
  alertMessage = `${detail} ${alertContext()}`;
  appendActivity(title, detail, 'Envoi simulé', 'red');
}

function startFallCountdown() {
  clearCountdown();
  countdownDeadline = Date.now() + 15_000;
  alertMessage = 'Chute simulée — vérifiez la situation. L’alerte sera envoyée à la fin du compte à rebours.';
  appendActivity('Chute détectée', 'Impact et bascule détectés dans la simulation.', 'À vérifier', 'orange');
  countdownTimer = setTimeout(() => {
    countdownTimer = undefined;
    countdownDeadline = null;
    sendAlert('Alerte simulée envoyée', 'Le compte à rebours de chute est terminé.');
  }, 15_000);
}

export function getDashboardState(): DashboardState {
  return {
    scenarios: Object.values(scenarios),
    selectedScenarioId,
    activity: activity.map((item) => ({ ...item })),
    contact: savedContact
      ? { name: savedContact.name, phoneMasked: savedContact.phoneMasked }
      : null,
    locationAllowed,
    countdown: countdownDeadline === null
      ? null
      : Math.max(0, Math.ceil((countdownDeadline - Date.now()) / 1000)),
    alertMessage,
    device: { ...device },
  };
}

export function simulateScenario(scenarioId: ScenarioId) {
  const scenario = scenarios[scenarioId];
  selectedScenarioId = scenarioId;
  clearCountdown();
  alertMessage = '';

  if (scenario.kind === 'emergency') {
    sendAlert(scenario.title, 'Une alerte immédiate a été simulée.');
  } else if (scenario.kind === 'fall') {
    startFallCountdown();
  } else if (scenario.kind === 'cane') {
    appendActivity('Canne momentanément lâchée', scenario.advice, 'Information', 'blue');
  } else if (scenario.kind === 'advice') {
    appendActivity(scenario.title, scenario.advice, 'Conseil', 'orange');
  }

  return getDashboardState();
}

export function saveTrustedContact(name: string, phone: string) {
  savedContact = { name, phone, phoneMasked: getMaskedPhone(phone) };
  return getDashboardState();
}

export function removeTrustedContact() {
  savedContact = null;
  return getDashboardState();
}

export function setLocationPermission(enabled: boolean) {
  locationAllowed = enabled;
  return getDashboardState();
}

export function sendImmediateAlert() {
  clearCountdown();
  sendAlert('Alerte SOS envoyée', 'Une alerte SOS a été simulée.');
  return getDashboardState();
}

export function cancelFallCountdown() {
  clearCountdown();
  alertMessage = 'Alerte annulée — aucun envoi n’a été effectué.';
  return getDashboardState();
}

export function dismissAlertMessage() {
  if (countdownDeadline === null) alertMessage = '';
  return getDashboardState();
}
