import { useEffect, useReducer, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import DashboardPage from '../pages/DashboardPage';
import MobilePage from '../pages/MobilePage';
import PrivacyPage from '../pages/PrivacyPage';
import { createInitialState, demoReducer } from './simulation';
import type { NtfyEvent } from './simulation';
import { isValidNtfyTopic, sendNtfyNotification } from '../services/ntfyService';

type View = 'dashboard' | 'mobile' | 'privacy';
type NtfyFeedback = { message: string; tone: 'info' | 'success' | 'error' };

function getNtfyMessage(event: NtfyEvent) {
  switch (event.type) {
    case 'fall-warning':
      return {
        title: 'Chute possible détectée · simulation',
        message: 'Une chute possible est simulée. Vérification en cours avant l’alerte.',
        priority: 'high' as const,
        tags: ['warning'],
      };
    case 'fall-confirmed':
      return {
        title: 'Alerte chute · simulation',
        message: 'Le compte à rebours de chute simulée est terminé.',
        priority: 'urgent' as const,
        tags: ['rotating_light'],
      };
    case 'fall-cancelled':
      return {
        title: 'Alerte annulée · simulation',
        message: 'Le compte à rebours a été annulé : l’utilisateur a confirmé aller bien.',
        priority: 'default' as const,
        tags: ['white_check_mark'],
      };
    case 'help-request':
      return {
        title: 'Demande d’aide · simulation',
        message: 'Une demande SOS simulée a été déclenchée depuis le démonstrateur.',
        priority: 'urgent' as const,
        tags: ['sos'],
      };
  }
}

const navigation: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: 'grid' },
  { id: 'mobile', label: 'Application mobile', icon: 'mobile' },
  { id: 'privacy', label: 'RGPD & Gouvernance IA', icon: 'shield' },
];

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [state, dispatch] = useReducer(demoReducer, undefined, createInitialState);
  const [ntfyTopic, setNtfyTopic] = useState('');
  const [ntfyReady, setNtfyReady] = useState(false);
  const [ntfyFeedback, setNtfyFeedback] = useState<NtfyFeedback | null>(null);
  const handledNtfyEventId = useRef(0);

  useEffect(() => {
    try {
      const savedTopic = window.localStorage.getItem('canne-connectee-ntfy-topic');
      if (savedTopic && isValidNtfyTopic(savedTopic)) {
        setNtfyTopic(savedTopic);
      } else if (savedTopic) {
        setNtfyFeedback({ message: 'Le canal ntfy enregistré est invalide. Saisissez-en un nouveau.', tone: 'error' });
      }
    } catch {
      setNtfyFeedback({ message: 'Impossible de lire le canal ntfy enregistré dans ce navigateur.', tone: 'error' });
    } finally {
      setNtfyReady(true);
    }
  }, []);

  useEffect(() => {
    if (state.countdown === null) return undefined;
    const timer = window.setTimeout(() => dispatch({ type: 'countdownTick' }), 1000);
    return () => window.clearTimeout(timer);
  }, [state.countdown]);

  useEffect(() => {
    const event = state.ntfyEvent;
    if (!ntfyReady || !event || event.id <= handledNtfyEventId.current) return;
    handledNtfyEventId.current = event.id;

    if (!ntfyTopic) {
      setNtfyFeedback({ message: 'Aucun canal ntfy enregistré : aucune notification externe n’a été envoyée.', tone: 'error' });
      return;
    }

    const notification = getNtfyMessage(event);
    setNtfyFeedback({ message: 'Envoi de la notification ntfy…', tone: 'info' });
    void sendNtfyNotification(
      ntfyTopic,
      notification.title,
      notification.message,
      notification.priority,
      notification.tags,
    ).then(() => {
      setNtfyFeedback({ message: 'Notification ntfy envoyée.', tone: 'success' });
    }).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : 'Erreur inconnue lors de l’envoi ntfy.';
      setNtfyFeedback({ message: `Échec de l’envoi ntfy : ${message}`, tone: 'error' });
    });
  }, [ntfyReady, ntfyTopic, state.ntfyEvent]);

  function saveNtfyTopic(value: string) {
    const topic = value.trim();
    if (!isValidNtfyTopic(topic)) {
      setNtfyFeedback({ message: 'Canal invalide : utilisez 1 à 64 lettres, chiffres, tirets ou tirets bas.', tone: 'error' });
      return false;
    }

    try {
      window.localStorage.setItem('canne-connectee-ntfy-topic', topic);
      setNtfyTopic(topic);
      setNtfyFeedback({ message: 'Canal ntfy enregistré dans ce navigateur.', tone: 'success' });
      return true;
    } catch {
      setNtfyFeedback({ message: 'Impossible d’enregistrer le canal ntfy dans ce navigateur.', tone: 'error' });
      return false;
    }
  }

  async function sendNtfyTest() {
    if (!ntfyTopic) {
      setNtfyFeedback({ message: 'Enregistrez d’abord un canal ntfy.', tone: 'error' });
      return;
    }

    setNtfyFeedback({ message: 'Envoi du test ntfy…', tone: 'info' });
    try {
      await sendNtfyNotification(
        ntfyTopic,
        'Test de notification · démonstration',
        'Ceci est un message de test de la canne connectée simulée.',
        'default',
        ['white_check_mark'],
      );
      setNtfyFeedback({ message: 'Notification de test envoyée.', tone: 'success' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur inconnue lors de l’envoi ntfy.';
      setNtfyFeedback({ message: `Échec de l’envoi du test : ${message}`, tone: 'error' });
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="app-brand" href="#home" onClick={(event) => { event.preventDefault(); setView('dashboard'); }} aria-label="Canne connectée, accueil">
          <span className="brand-icon"><img src="/logo-canne.png" alt="" /></span>
          <span><strong>CANNE CONNECTÉE</strong><small>Démonstrateur intelligent de mobilité et de sécurité</small></span>
        </a>
        <div className="header-right">
          <span className="simulation-badge">Mode simulation</span>
          <span className="system-status"><i />Système opérationnel</span>
        </div>
      </header>

      <div className="disclaimer">
        <Icon name="alert" size={13} />
        <p><strong>Démonstrateur pédagogique</strong> — capteurs, données et alertes simulés. Les notifications ntfy sont de démonstration et ne constituent pas un service de secours.</p>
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

      {ntfyFeedback && (
        <p className={`ntfy-feedback ntfy-feedback-${ntfyFeedback.tone}`} role={ntfyFeedback.tone === 'error' ? 'alert' : 'status'}>
          {ntfyFeedback.message}
        </p>
      )}

      {view === 'dashboard' && <DashboardPage state={state} dispatch={dispatch} />}
      {view === 'mobile' && (
        <MobilePage
          state={state}
          dispatch={dispatch}
          ntfyTopic={ntfyTopic}
          onSaveNtfyTopic={saveNtfyTopic}
          onSendNtfyTest={() => { void sendNtfyTest(); }}
        />
      )}
      {view === 'privacy' && <PrivacyPage state={state} dispatch={dispatch} />}

      <footer className="app-footer">
        <span>CANNE CONNECTÉE · DÉMONSTRATEUR V1.0</span>
        <span>Expérience simulée · notifications ntfy facultatives</span>
      </footer>
    </div>
  );
}
