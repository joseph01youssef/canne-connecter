import { Icon } from '../components/Icon';
import type { DemoAction, DemoState } from '../app/simulation';

const principles = [
  {
    title: 'Transparence',
    text: 'Les scénarios, signaux et notifications de cette démonstration sont fictifs. L’interface indique clairement lorsqu’une information est simulée.',
  },
  {
    title: 'Contrôle utilisateur',
    text: 'L’utilisateur peut choisir ses scénarios, contrôler le partage de position, annuler un compte à rebours et réinitialiser la démonstration.',
  },
  {
    title: 'Minimisation des données',
    text: 'Le canal ntfy est enregistré dans le stockage local du navigateur. Les notifications ne contiennent ni nom, ni téléphone, ni position GPS.',
  },
  {
    title: 'Supervision humaine',
    text: 'Les résultats simulés ne prennent aucune décision médicale. Toute situation réelle nécessite une appréciation humaine appropriée.',
  },
  {
    title: 'Traitement local',
    text: 'Les scénarios restent simulés localement. Si un canal est configuré, seuls des messages génériques sont envoyés à ntfy.sh. L’envoi nécessite que cette page soit ouverte.',
  },
];

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="privacy-toggle-row">
      <span><strong>{title}</strong><small>{description}</small></span>
      <button
        type="button"
        className={`switch ${checked ? 'switch-on' : ''}`}
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
      ><span /></button>
    </div>
  );
}

export default function PrivacyPage({ state, dispatch }: { state: DemoState; dispatch: (action: DemoAction) => void }) {
  return (
    <main className="privacy-page">
      <section className="privacy-intro">
        <span className="privacy-hero-icon"><Icon name="shield" size={25} /></span>
        <p className="eyebrow">CONFIANCE &amp; RESPONSABILITÉ</p>
        <h1>RGPD &amp; Gouvernance IA</h1>
        <p>Les principes de protection et de transparence appliqués à cette démonstration.</p>
      </section>

      <div className="privacy-grid">
        <section className="panel privacy-principles">
          <div className="panel-heading">
            <span className="panel-symbol"><Icon name="shield" /></span>
            <div><p className="eyebrow">NOS ENGAGEMENTS</p><h2>Principes de gouvernance</h2></div>
          </div>
          <div className="accordion-list">
            {principles.map((principle, index) => (
              <details key={principle.title} open={index === 0}>
                <summary><span className="accordion-check"><Icon name="check" size={14} /></span>{principle.title}<span className="accordion-chevron"><Icon name="chevron" size={16} /></span></summary>
                <p>{principle.text}</p>
              </details>
            ))}
          </div>
        </section>

        <aside className="privacy-side">
          <section className="panel privacy-controls">
            <div className="panel-heading">
              <span className="panel-symbol"><Icon name="user" /></span>
              <div><p className="eyebrow">VOS PRÉFÉRENCES</p><h2>Contrôles de démonstration</h2></div>
            </div>
            <ToggleRow
              title="Analyse locale des signaux"
              description="Traitement simulé dans cette page"
              checked={state.localAnalysis}
              onChange={() => dispatch({ type: 'toggleLocalAnalysis' })}
            />
            <ToggleRow
              title="Conservation de la session"
              description="En mémoire uniquement, jusqu’au rechargement"
              checked={state.retainSession}
              onChange={() => dispatch({ type: 'toggleRetainSession' })}
            />
          </section>

          <section className="panel privacy-summary">
            <p className="eyebrow">RÉSUMÉ DE LA SESSION</p>
            <dl>
              <div><dt>Traitement</dt><dd>{state.localAnalysis ? '100 % local' : 'Analyse locale désactivée'}</dd></div>
              <div><dt>Conservation</dt><dd>{state.retainSession ? 'Session active · mémoire' : 'Aucune'}</dd></div>
              <div><dt>Données médicales</dt><dd>Non collectées</dd></div>
            </dl>
          </section>
        </aside>
      </div>

      <section className="medical-warning" role="note">
        <Icon name="alert" size={20} />
        <p><strong>Information importante</strong>Ce produit ne constitue ni un dispositif médical, ni un service de télésurveillance. Il ne remplace jamais l’avis d’un professionnel de santé ou les services d’urgence.</p>
      </section>
      <p className="privacy-footnote">Toutes les informations de cette page décrivent le fonctionnement du démonstrateur uniquement.</p>
    </main>
  );
}