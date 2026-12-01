export type ScenarioId =
  | 'normal'
  | 'fast'
  | 'unstable'
  | 'hypoglycemia'
  | 'low-pressure'
  | 'faint'
  | 'fall'
  | 'cane';

export type ScenarioKind = 'normal' | 'advice' | 'fall' | 'emergency' | 'cane';
export type ActivityTone = 'green' | 'blue' | 'orange' | 'red';

export type Scenario = {
  id: ScenarioId;
  title: string;
  description: string;
  icon: string;
  cadence: number;
  stability: number;
  impact: number;
  advice: string;
  kind: ScenarioKind;
};

export type Activity = {
  id: number;
  title: string;
  detail: string;
  status: string;
  tone: ActivityTone;
};

export type TrustedContact = {
  name: string;
  phoneMasked: string;
};

export type DeviceStatus = {
  batteryPercent: number;
  bluetoothSignal: string;
  iotTransmission: string;
  lastSync: string;
};

export type DashboardState = {
  scenarios: Scenario[];
  selectedScenarioId: ScenarioId;
  activity: Activity[];
  contact: TrustedContact | null;
  locationAllowed: boolean;
  countdown: number | null;
  alertMessage: string;
  device: DeviceStatus;
};
