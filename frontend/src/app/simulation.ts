export type ScenarioId =
  | 'normal'
  | 'fast'
  | 'unstable'
  | 'hypoglycemia'
  | 'low-pressure'
  | 'faint'
  | 'fall'
  | 'cane';

export type Scenario = {
  id: ScenarioId;
  number: string;
  title: string;
  description: string;
  advice: string;
  status: string;
  tone: 'green' | 'orange' | 'red';
  risk: number;
  metrics: [string, string, string, string, string, string];
};

export const scenarios: Scenario[] = [
  {
    id: 'normal',
    number: '01',
    title: 'Marche normale',
    description: 'Déplacement régulier et stable',
    advice: 'Marche stable. Poursuivez à votre rythme.',
    status: 'Marche stable',
    tone: 'green',
    risk: 12,
    metrics: ['108', '8 ± 2,8°', '0,09 g', '1,7 g/s', '30 N', '0,03 CV'],
  },
  {
    id: 'fast',
    number: '02',
    title: 'Cadence élevée',
    description: 'Rythme de marche soutenu',
    advice: 'Votre cadence est élevée. Pensez à ralentir.',
    status: 'Cadence élevée',
    tone: 'orange',
    risk: 38,
    metrics: ['142', '10 ± 3,4°', '0,14 g', '2,2 g/s', '33 N', '0,05 CV'],
  },
  {
    id: 'unstable',
    number: '03',
    title: 'Démarche instable',
    description: 'Variations d’appui détectées',
    advice: 'Votre démarche semble instable. Soyez prudent et faites une pause si nécessaire.',
    status: 'Vigilance',
    tone: 'orange',
    risk: 59,
    metrics: ['84', '16 ± 8,6°', '0,21 g', '4,8 g/s', '24 N', '0,18 CV'],
  },
  {
    id: 'hypoglycemia',
    number: '04',
    title: 'Hypoglycémie fictive',
    description: 'Événement pédagogique simulé',
    advice: 'Simulation d’un événement. Contrôlez votre glycémie avec un appareil adapté.',
    status: 'Simulation',
    tone: 'orange',
    risk: 51,
    metrics: ['76', '13 ± 5,2°', '0,16 g', '3,1 g/s', '22 N', '0,12 CV'],
  },
  {
    id: 'low-pressure',
    number: '05',
    title: 'Tension basse fictive',
    description: 'Événement pédagogique simulé',
    advice: 'Simulation d’un événement. Vérifiez votre tension avec un appareil adapté.',
    status: 'Simulation',
    tone: 'orange',
    risk: 55,
    metrics: ['71', '14 ± 6,1°', '0,18 g', '3,6 g/s', '20 N', '0,14 CV'],
  },
  {
    id: 'faint',
    number: '06',
    title: 'Malaise avec chute',
    description: 'Anomalie suivie d’un impact',
    advice: 'Une situation anormale est détectée. Demandez de l’aide si nécessaire.',
    status: 'Alerte simulée',
    tone: 'red',
    risk: 91,
    metrics: ['0', '29 ± 14°', '1,24 g', '9,8 g/s', '18 N', '0,22 CV'],
  },
  {
    id: 'fall',
    number: '07',
    title: 'Chute simulée',
    description: 'Impact + bascule + compte à rebours',
    advice: 'Chute potentielle détectée. Confirmez que vous allez bien pour annuler l’alerte.',
    status: 'Chute simulée',
    tone: 'red',
    risk: 96,
    metrics: ['0', '38 ± 28°', '2,80 g', '14,0 g/s', '0 N', '0,46 CV'],
  },
  {
    id: 'cane',
    number: '08',
    title: 'Canne lâchée',
    description: 'Impact isolé, utilisateur debout',
    advice: 'La canne semble avoir été lâchée. Vérifiez qu’elle est à portée de main.',
    status: 'Canne lâchée',
    tone: 'orange',
    risk: 66,
    metrics: ['0', '4 ± 1,2°', '0,68 g', '6,2 g/s', '0 N', '0,31 CV'],
  },
];

export type Contact = { name: string; phone: string };
export type LocationPermission = 'allowed' | 'denied' | null;
export type AlertStatus = 'idle' | 'countdown' | 'sent' | 'cancelled';
export type NtfyEventType = 'fall-warning' | 'fall-confirmed' | 'fall-cancelled' | 'help-request';
export type NtfyEvent = { id: number; type: NtfyEventType };

export type DemoState = {
  selectedScenarioId: ScenarioId;
  countdown: number | null;
  alertStatus: AlertStatus;
  alertMessage: string | null;
  notification: string | null;
  contact: Contact | null;
  locationPermission: LocationPermission;
  bluetoothConnected: boolean;
  localAnalysis: boolean;
  retainSession: boolean;
  ntfyEventSequence: number;
  ntfyEvent: NtfyEvent | null;
};

export type DemoAction =
  | { type: 'selectScenario'; scenarioId: ScenarioId }
  | { type: 'countdownTick' }
  | { type: 'cancelCountdown' }
  | { type: 'sendSos' }
  | { type: 'saveContact'; contact: Contact }
  | { type: 'setLocation'; permission: Exclude<LocationPermission, null> }
  | { type: 'toggleBluetooth' }
  | { type: 'toggleLocalAnalysis' }
  | { type: 'toggleRetainSession' }
  | { type: 'reset' };

export function createInitialState(): DemoState {
  return {
    selectedScenarioId: 'normal',
    countdown: null,
    alertStatus: 'idle',
    alertMessage: null,
    notification: null,
    contact: null,
    locationPermission: null,
    bluetoothConnected: false,
    localAnalysis: true,
    retainSession: false,
    ntfyEventSequence: 0,
    ntfyEvent: null,
  };
}

export function getScenario(scenarioId: ScenarioId) {
  return scenarios.find((scenario) => scenario.id === scenarioId) ?? scenarios[0];
}

function createCaregiverNotification(state: DemoState) {
  if (!state.contact) {
    return 'Alerte simulée. Aucun contact aidant n’est enregistré.';
  }

  const position = state.locationPermission === 'allowed'
    ? 'La position GPS simulée est jointe.'
    : 'Aucune position GPS n’est jointe.';
  return `Notification simulée à ${state.contact.name}. ${position}`;
}

function addNtfyEvent(state: DemoState, type: NtfyEventType): DemoState {
  const id = state.ntfyEventSequence + 1;
  return {
    ...state,
    ntfyEventSequence: id,
    ntfyEvent: { id, type },
  };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'selectScenario': {
      const needsCountdown = action.scenarioId === 'fall' || action.scenarioId === 'faint';
      const nextState: DemoState = {
        ...state,
        selectedScenarioId: action.scenarioId,
        countdown: needsCountdown ? 15 : null,
        alertStatus: needsCountdown ? 'countdown' : 'idle',
        alertMessage: needsCountdown
          ? 'Une alerte sera simulée à la fin du compte à rebours.'
          : null,
        notification: null,
        ntfyEvent: null,
      };

      if (action.scenarioId === 'cane') {
        nextState.notification = createCaregiverNotification(nextState);
        nextState.alertMessage = 'Impact isolé détecté : l’utilisateur est supposé debout.';
      }

      return needsCountdown ? addNtfyEvent(nextState, 'fall-warning') : nextState;
    }
    case 'countdownTick':
      if (state.countdown === null) return state;
      if (state.countdown <= 1) {
        return addNtfyEvent({
          ...state,
          countdown: null,
          alertStatus: 'sent',
          alertMessage: 'Alerte de chute simulée déclenchée. Une notification ntfy peut être envoyée si un canal est configuré.',
          notification: createCaregiverNotification(state),
        }, 'fall-confirmed');
      }
      return { ...state, countdown: state.countdown - 1 };
    case 'cancelCountdown':
      if (state.countdown === null) return state;
      return addNtfyEvent({
        ...state,
        countdown: null,
        alertStatus: 'cancelled',
        alertMessage: 'Vous avez confirmé que tout va bien. Le compte à rebours a été annulé.',
        notification: null,
      }, 'fall-cancelled');
    case 'sendSos':
      return addNtfyEvent({
        ...state,
        countdown: null,
        alertStatus: 'sent',
        alertMessage: 'SOS simulé envoyé immédiatement.',
        notification: createCaregiverNotification(state),
      }, 'help-request');
    case 'saveContact':
      return { ...state, contact: action.contact };
    case 'setLocation':
      return { ...state, locationPermission: action.permission };
    case 'toggleBluetooth':
      return { ...state, bluetoothConnected: !state.bluetoothConnected };
    case 'toggleLocalAnalysis':
      return { ...state, localAnalysis: !state.localAnalysis };
    case 'toggleRetainSession':
      return { ...state, retainSession: !state.retainSession };
    case 'reset':
      return { ...createInitialState(), ntfyEventSequence: state.ntfyEventSequence };
    default:
      return state;
  }
}
