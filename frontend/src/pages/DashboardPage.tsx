import { Icon } from '../components/Icon';
import { SignalChart } from '../components/SignalChart';
import { getScenario, scenarios } from '../app/simulation';
import type { DemoAction, DemoState, ScenarioId } from '../app/simulation';

const signalKinds = ['acceleration', 'angular', 'support', 'inclination', 'movement'] as const;
const stageNames = ['Veille', 'Événement détecté', 'Analyse locale', 'Compte à rebours', 'Alerte envoyée'];

function getActiveStage(state: DemoState) {
  if (state.alertStatus === 'sent') return 4;
  if (state.countdown !== null) return 3;
  if (state.selectedScenarioId === 'normal' && state.alertStatus === 'idle') return 0;
  return 2;
}

function ChainItem({
  icon,
  name,
  detail,
  active,
}: {
  icon: string;
  name: string;
  detail: string;
  active: boolean;
}) {
  return (
    <li className="chain-item">
      <span className={`chain-icon ${active ? 'chain-icon-active' : ''}`}><Icon name={icon} size={16} /></span>
      <span className="chain-copy"><strong>{name}</strong><small>{detail}</small></span>
      <span className={`chain-dot ${active ? 'dot-active' : ''}`} aria-hidden="true" />
    </li>
  );
}

export default function DashboardPage({ state, dispatch }: { state: DemoState; dispatch: (action: DemoAction) => void }) {
  const selected = getScenario(state.selectedScenarioId);
  const activeStage = getActiveStage(state);
  const riskColor = selected.tone === 'green' ? '#2e9d65' : selected.tone === 'red' ? '#d93025' : '#f2a900';
  const riskStyle = { background: `conic-gradient(${riskColor} ${selected.risk * 3.6}deg, #eef0f2 0deg)` };

  function chooseScenario(scenarioId: ScenarioId) {
    dispatch({ type: 'selectScenario', scenarioId });
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar" aria-label="Scénarios et contrôles">
          <section className="panel scenario-panel">
            <div className="panel-heading">
              <span className="panel-symbol"><Icon name="activity" /></span>
              <div><p className="eyebrow">SIMULATION</p><h1>Scénarios simulés</h1></div>
              <span className="scenario-count">{scenarios.length}<small>scénarios</small></span>
            </div>
            <p className="panel-intro">Sélectionnez une situation pour adapter tous les signaux.</p>
            <div className="scenario-list">
              {scenarios.map((scenario) => (
                <button
                  type="button"
                  key={scenario.id}
                  className={`scenario-option ${state.selectedScenarioId === scenario.id ? 'scenario-option-selected' : ''}`}
                  onClick={() => chooseScenario(scenario.id)}
                  aria-pressed={state.selectedScenarioId === scenario.id}
                >
                  <span className={`scenario-number tone-${scenario.tone}`}>{scenario.number}</span>
                  <span className={`scenario-icon tone-${scenario.tone}`}>
                    <Icon name={scenario.id === 'fall' || scenario.id === 'faint' ? 'alert' : scenario.id === 'cane' ? 'caneOutline' : 'walk'} size={15} />
                  </span>
                  <span className="scenario-option-copy"><strong>{scenario.title}</strong><small>{scenario.description}</small></span>
                  <Icon name="chevron" size={16} className="scenario-chevron" />
                </button>
              ))}
            </div>
          </section>

          <section className="panel demo-controls">
            <h2><Icon name="refresh" size={16} />Contrôles de démo</h2>
            <button type="button" className="outline-button" onClick={() => chooseScenario(state.selectedScenarioId)}>
              <Icon name="refresh" size={15} />Rejouer le scénario
            </button>
            <button type="button" className="outline-button" onClick={() => dispatch({ type: 'reset' })}>
              Réinitialiser la démonstration
            </button>
            <p>Capteurs simulés localement; notifications ntfy facultatives.</p>
          </section>
        </aside>

        <section className="dashboard-center" aria-label="Données de simulation">
          <article className="panel current-scenario">
            <div className="current-scenario-top">
              <div>
                <p className="eyebrow">SCÉNARIO EN COURS · {selected.number}</p>
                <h2>{selected.title}</h2>
                <span className={`status-pill tone-${selected.tone}`}><i />{selected.status}</span>
              </div>
              <div className="risk-ring" style={riskStyle} aria-label={`Score indicatif ${selected.risk} sur 100`}>
                <div><strong>{selected.risk}</strong><small>/100</small></div>
              </div>
            </div>
            <p className="scenario-advice"><Icon name="shield" size={16} />{selected.advice}</p>
            <div className="risk-caption">Score de risque indicatif · simulation uniquement</div>
            <div className="kpi-grid">
              {[
                ['Cadence', selected.metrics[0], 'pas/min'],
                ['Inclinaison moyenne', selected.metrics[1], 'orientation'],
                ['RMS dynamique', selected.metrics[2], 'accélération'],
                ['Jerk moyen', selected.metrics[3], 'variation'],
                ['Force d’appui moyenne', selected.metrics[4], 'pression'],
                ['Variabilité d’appui', selected.metrics[5], 'coefficient'],
              ].map(([label, value, unit]) => (
                <div className="kpi-card" key={label}>
                  <span>{label}</span><strong>{value}</strong><small>{unit}</small>
                </div>
              ))}
            </div>
          </article>

          <section className="panel signals-panel" aria-labelledby="signals-title">
            <div className="signals-heading">
              <div className="panel-symbol"><Icon name="activity" /></div>
              <div><p className="eyebrow">FLUX CAPTEURS</p><h2 id="signals-title">Signaux en temps réel</h2></div>
              <span className="acquisition"><i />Acquisition · 20 Hz</span>
            </div>
            <div className="signals-grid">
              {signalKinds.map((kind, index) => (
                <SignalChart key={kind} kind={kind} scenario={selected} wide={index === 4} />
              ))}
            </div>
          </section>
        </section>

        <aside className="dashboard-right" aria-label="Connectivité et alertes">
          <section className="panel iot-panel">
            <div className="panel-heading compact-panel-heading">
              <span className="panel-symbol"><Icon name="wifi" /></span>
              <div><p className="eyebrow">CONNECTIVITÉ</p><h2>Chaîne IoT</h2></div>
            </div>
            <ol className="chain-list">
              <ChainItem icon="cane" name="Canne" detail={state.bluetoothConnected ? 'Connectée · simulation' : 'Simulée'} active={state.bluetoothConnected} />
              <ChainItem icon="bluetooth" name="Liaison BLE" detail={state.bluetoothConnected ? 'Connectée' : 'En attente'} active={state.bluetoothConnected} />
              <ChainItem icon="mobile" name="Smartphone" detail="Application active" active />
              <ChainItem icon="wifi" name="Serveur" detail="Simulation locale" active />
              <ChainItem
                icon="person"
                name="Aidant"
                detail={state.notification && state.contact ? 'Notification simulée' : state.contact ? 'Contact enregistré' : 'Aucun aidant enregistré'}
                active={Boolean(state.notification && state.contact)}
              />
            </ol>
            <button type="button" className="yellow-button connect-button" onClick={() => dispatch({ type: 'toggleBluetooth' })}>
              <Icon name="bluetooth" size={16} />{state.bluetoothConnected ? 'Déconnecter la canne' : 'Connecter une canne Bluetooth'}
            </button>
          </section>

          <section className="panel state-panel">
            <div className="panel-heading compact-panel-heading">
              <span className="panel-symbol"><Icon name="shield" /></span>
              <div><p className="eyebrow">SÉCURITÉ</p><h2>Machine à états</h2></div>
            </div>
            <ol className="state-list">
              {stageNames.map((name, index) => (
                <li key={name} className={index === activeStage ? 'state-active' : index < activeStage ? 'state-complete' : ''}>
                  <span>{index < activeStage ? <Icon name="check" size={13} /> : index + 1}</span>
                  <strong>{name}</strong>
                  {index === activeStage && <small>État actuel</small>}
                </li>
              ))}
            </ol>
            {state.countdown !== null && (
              <div className="countdown-box" role="status" aria-live="polite">
                <span>Vérification en cours</span><strong>{state.countdown} s</strong>
              </div>
            )}
            {state.alertMessage && <p className={`alert-feedback ${state.alertStatus}`} role="status">{state.alertMessage}</p>}
            <div className="alert-actions">
              <button type="button" className="outline-button" onClick={() => dispatch({ type: 'cancelCountdown' })} disabled={state.countdown === null}>
                <Icon name="check" size={15} />Je vais bien
              </button>
              <button type="button" className="sos-button" onClick={() => dispatch({ type: 'sendSos' })}>
                <Icon name="mobile" size={15} />SOS
              </button>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
