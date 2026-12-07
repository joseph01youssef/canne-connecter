import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../components/Icon';
import { getScenario } from '../app/simulation';
import type { DemoAction, DemoState } from '../app/simulation';

export default function MobilePage({
  state,
  dispatch,
  ntfyTopic,
  onSaveNtfyTopic,
  onSendNtfyTest,
}: {
  state: DemoState;
  dispatch: (action: DemoAction) => void;
  ntfyTopic: string;
  onSaveNtfyTopic: (topic: string) => boolean;
  onSendNtfyTest: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneVisible, setPhoneVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [ntfyInput, setNtfyInput] = useState(ntfyTopic);
  const scenario = getScenario(state.selectedScenarioId);

  useEffect(() => {
    setNtfyInput(ntfyTopic);
  }, [ntfyTopic]);

  function startEditing() {
    setName(state.contact?.name ?? '');
    setPhone(state.contact?.phone ?? '');
    setPhoneVisible(false);
    setEditing(true);
  }

  function saveContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedPhone = phone.trim();
    if (!name.trim() || !/^[0-9+().\s-]{6,24}$/.test(trimmedPhone) || trimmedPhone.replace(/\D/g, '').length < 6) {
      setFormError('Saisissez un nom et un numéro valide d’au moins six chiffres.');
      return;
    }
    dispatch({ type: 'saveContact', contact: { name: name.trim(), phone: trimmedPhone } });
    setEditing(false);
    setName('');
    setPhone('');
    setPhoneVisible(false);
    setFormError('');
  }

  function listenToAdvice() {
    if (!('speechSynthesis' in window)) {
      setVoiceMessage('La lecture vocale n’est pas disponible sur ce navigateur.');
      return;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(scenario.advice));
    setVoiceMessage('Lecture du conseil en cours.');
  }

  return (
    <main className="mobile-page">
      <section className="mobile-pitch">
        <p className="eyebrow">COMPAGNON MOBILE</p>
        <h1>La sécurité,<br />toujours à portée de main.</h1>
        <p className="mobile-pitch-copy">Cette application simulée reçoit en direct les informations de la canne et permet à l’utilisateur de garder le contrôle.</p>
        <ul className="mobile-benefits">
          <li><span><Icon name="activity" /></span><div><strong>Suivi synchronisé</strong><small>Le scénario actif est partagé avec le tableau de bord.</small></div></li>
          <li><span><Icon name="shield" /></span><div><strong>Alerte maîtrisée</strong><small>15 secondes pour annuler une alerte détectée.</small></div></li>
          <li><span><Icon name="person" /></span><div><strong>Contact de confiance</strong><small>Notifications de démonstration via ntfy, si un canal est configuré.</small></div></li>
        </ul>
      </section>

      <section className="phone-column" aria-label="Aperçu de l’application mobile">
        <div className="phone-frame">
          <div className="phone-notch" aria-hidden="true" />
          <div className="phone-statusbar"><span>9:41</span><span>● 5G&nbsp; ▰</span></div>
          <div className="phone-appbar">
            <span className="phone-brand-mark"><img src="/logo-canne.png" alt="" /></span>
            <span><strong>Ma canne</strong><small><i />Connectée · Simulation</small></span>
            <button type="button" className="phone-profile" aria-label="Profil"><Icon name="user" size={18} /></button>
          </div>
          <div className="phone-content">
            <section className={`phone-current tone-${scenario.tone}`}>
              <span>ÉTAT ACTUEL · {scenario.number}</span>
              <strong>{scenario.title}</strong>
              <small>{scenario.advice}</small>
              {state.countdown !== null && <b className="phone-countdown">{state.countdown} secondes</b>}
            </section>
            <button type="button" className="phone-yellow-button" onClick={listenToAdvice}>
              <Icon name="speaker" size={16} />Écouter le conseil
            </button>
            {voiceMessage && <p className="phone-feedback" role="status">{voiceMessage}</p>}
            <button
              type="button"
              className="phone-cancel-button"
              onClick={() => dispatch({ type: 'cancelCountdown' })}
              disabled={state.countdown === null}
            >
              <Icon name="check" size={15} />Je vais bien / Annuler
            </button>
            <button type="button" className="phone-sos-button" onClick={() => dispatch({ type: 'sendSos' })}>
              <Icon name="mobile" size={16} />Demander de l’aide
            </button>

            {state.notification && (
              <section className="phone-notification" role="status" aria-live="polite">
                <span className="notification-icon"><Icon name="alert" size={16} /></span>
                <div><strong>{state.contact ? 'Notification simulée' : 'Alerte simulée'}</strong><p>{state.notification}</p></div>
              </section>
            )}

            <section className="phone-card">
              <div className="phone-card-heading">
                <span className="phone-card-icon"><Icon name="person" size={16} /></span>
                <div><strong>Personne aidante</strong><small>Contact en cas d’alerte</small></div>
                {state.contact && <span className="saved-badge">Enregistré</span>}
              </div>
              {state.contact && !editing ? (
                <div className="phone-saved-contact">
                  <strong>{state.contact.name}</strong>
                  <span>{state.contact.phone}</span>
                  <button type="button" className="phone-link-button" onClick={startEditing}>Modifier le contact</button>
                </div>
              ) : (
                <form className="phone-form" onSubmit={saveContact}>
                  <label htmlFor="caregiver-name">Prénom et nom</label>
                  <input id="caregiver-name" value={name} onChange={(event) => { setName(event.target.value); setFormError(''); }} placeholder="Ex. Marie Dupont" autoComplete="name" required maxLength={80} />
                  <label htmlFor="caregiver-phone">Numéro de téléphone</label>
                  <div className="phone-input-wrap">
                    <input
                      id="caregiver-phone"
                      value={phone}
                      onChange={(event) => { setPhone(event.target.value); setFormError(''); }}
                      placeholder="06 12 34 56 78"
                      type={phoneVisible ? 'tel' : 'password'}
                      inputMode="tel"
                      autoComplete="tel"
                      minLength={6}
                      maxLength={24}
                      required
                    />
                    <button
                      type="button"
                      className="phone-visibility-button"
                      onClick={() => setPhoneVisible((visible) => !visible)}
                      aria-label={phoneVisible ? 'Masquer le numéro' : 'Afficher le numéro'}
                      aria-pressed={phoneVisible}
                    >
                      <Icon name={phoneVisible ? 'eyeOff' : 'eye'} size={15} />
                    </button>
                  </div>
                  {formError && <p className="form-error" role="alert">{formError}</p>}
                  <button type="submit" className="phone-yellow-button">Enregistrer la personne aidante</button>
                  {state.contact && <button type="button" className="phone-link-button" onClick={() => setEditing(false)}>Annuler la modification</button>}
                </form>
              )}
            </section>

            <section className="phone-card">
              <div className="phone-card-heading">
                <span className="phone-card-icon"><Icon name="location" size={16} /></span>
                <div><strong>Position GPS</strong><small>Partage contrôlé par l’utilisateur</small></div>
              </div>
              <p className="phone-location-copy">Autoriser l’ajout d’une position simulée aux alertes envoyées à votre aidant ?</p>
              <div className="phone-location-actions">
                <button
                  type="button"
                  className={state.locationPermission === 'allowed' ? 'phone-permission-selected' : ''}
                  onClick={() => dispatch({ type: 'setLocation', permission: 'allowed' })}
                  aria-pressed={state.locationPermission === 'allowed'}
                ><Icon name="check" size={14} />Autoriser</button>
                <button
                  type="button"
                  className={state.locationPermission === 'denied' ? 'phone-permission-selected' : ''}
                  onClick={() => dispatch({ type: 'setLocation', permission: 'denied' })}
                  aria-pressed={state.locationPermission === 'denied'}
                >Refuser</button>
              </div>
              <p className={`location-state ${state.locationPermission === 'allowed' ? 'location-allowed' : ''}`}>
                {state.locationPermission === 'allowed'
                  ? 'Localisation autorisée pour les alertes'
                  : state.locationPermission === 'denied'
                    ? 'Localisation désactivée'
                    : 'Aucune autorisation choisie'}
              </p>
              <small className="simulated-location-note">La position affichée est fictive, elle ne provient pas de la canne.</small>
            </section>

            <section className="phone-card">
              <div className="phone-card-heading">
                <span className="phone-card-icon"><Icon name="wifi" size={16} /></span>
                <div><strong>Notifications ntfy</strong><small>Canal de notification de l’aidant</small></div>
                {ntfyTopic && <span className="saved-badge">Enregistré</span>}
              </div>
              <div className="phone-form">
                <label htmlFor="ntfy-topic">Canal ntfy de l’aidant</label>
                <input
                  id="ntfy-topic"
                  value={ntfyInput}
                  onChange={(event) => setNtfyInput(event.target.value)}
                  placeholder="ex. mon-canal-prive"
                  autoComplete="off"
                  maxLength={64}
                  aria-describedby="ntfy-topic-note"
                />
                <div className="phone-location-actions">
                  <button type="button" onClick={() => onSaveNtfyTopic(ntfyInput)}>Enregistrer</button>
                  <button
                    type="button"
                    onClick={onSendNtfyTest}
                    disabled={!ntfyTopic || ntfyInput.trim() !== ntfyTopic}
                  >Envoyer un test</button>
                </div>
                <p id="ntfy-topic-note" className="ntfy-topic-note">
                  Les messages sont des simulations génériques, sans nom, téléphone ni position GPS.
                  Un canal ntfy n’est pas privé : toute personne connaissant son nom peut le consulter.
                  L’envoi fonctionne uniquement quand cette page est ouverte.
                </p>
              </div>
            </section>
          </div>
          <div className="phone-home-indicator" aria-hidden="true"><span /></div>
        </div>
        <p className="phone-caption">APERÇU INTERACTIF · DONNÉES SIMULÉES</p>
      </section>
    </main>
  );
}