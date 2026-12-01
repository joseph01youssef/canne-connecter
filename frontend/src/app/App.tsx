import { useEffect, useReducer, useState } from 'react';
import { Icon } from '../components/Icon';
import DashboardPage from '../pages/DashboardPage';
import MobilePage from '../pages/MobilePage';
import PrivacyPage from '../pages/PrivacyPage';
import { createInitialState, demoReducer } from './simulation';

type View = 'dashboard' | 'mobile' | 'privacy';

const navigation: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: 'grid' },
  { id: 'mobile', label: 'Application mobile', icon: 'mobile' },
  { id: 'privacy', label: 'RGPD & Gouvernance IA', icon: 'shield' },
];

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [state, dispatch] = useReducer(demoReducer, undefined, createInitialState);

  useEffect(() => {
    if (state.countdown === null) return undefined;
    const timer = window.setTimeout(() => dispatch({ type: 'countdownTick' }), 1000);
    return () => window.clearTimeout(timer);
  }, [state.countdown]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="app-brand" href="#home" onClick={(event) => { event.preventDefault(); setView('dashboard'); }} aria-label="Canne connectée, accueil">
          <span className="brand-icon"><Icon name="cane" size={22} /></span>
          <span><strong>CANNE CONNECTÉE</strong><small>Démonstrateur intelligent de mobilité et de sécurité</small></span>
        </a>
        <div className="header-right">
          <span className="simulation-badge">Mode simulation</span>
          <span className="system-status"><i />Système opérationnel</span>
        </div>
      </header>

      <div className="disclaimer">
        <Icon name="alert" size={13} />
        <p><strong>Démonstrateur pédagogique</strong> — capteurs, données et alertes simulés. Ne constitue pas un dispositif médical ni un service de télésurveillance.</p>
      </div>

      <nav className="main-nav" aria-label="Navigation principale">
        {navigation.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`nav-tab ${view === item.id ? 'active' : ''}`}
            onClick={() => setView(item.id)}
            aria-current={view === item.id ? 'page' : undefined}
          >
            <Icon name={item.icon} size={16} />{item.label}
          </button>
        ))}
      </nav>

      {view === 'dashboard' && <DashboardPage state={state} dispatch={dispatch} />}
      {view === 'mobile' && <MobilePage state={state} dispatch={dispatch} />}
      {view === 'privacy' && <PrivacyPage state={state} dispatch={dispatch} />}

      <footer className="app-footer">
        <span>CANNE CONNECTÉE · DÉMONSTRATEUR V1.0</span>
        <span>Expérience intégralement simulée · aucune donnée transmise</span>
      </footer>
    </div>
  );
}
