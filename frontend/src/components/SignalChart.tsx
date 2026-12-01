import { useEffect, useMemo, useState } from 'react';
import type { Scenario } from '../app/simulation';

type SignalKind = 'acceleration' | 'angular' | 'support' | 'inclination' | 'movement';

const signalSettings: Record<SignalKind, { title: string; unit: string; color: string; threshold: string }> = {
  acceleration: { title: 'Accélération de la canne', unit: 'g', color: '#333333', threshold: 'Seuil indicatif' },
  angular: { title: 'Vitesse angulaire', unit: '°/s', color: '#9b8500', threshold: 'Seuil indicatif' },
  support: { title: 'Force d’appui', unit: 'N', color: '#43ad7b', threshold: 'Seuil indicatif' },
  inclination: { title: 'Inclinaison', unit: 'degrés', color: '#eca800', threshold: 'Seuil indicatif' },
  movement: { title: 'Signal de mouvement', unit: 'intensité', color: '#4d79bd', threshold: 'Seuil indicatif' },
};

function makeSignal(scenario: Scenario, kind: SignalKind, phase: number) {
  const settings = signalSettings[kind];
  const baseAmplitude = kind === 'support' ? 13 : kind === 'movement' ? 15 : 12;

  return Array.from({ length: 42 }, (_, index) => {
    const position = index / 41;
    const time = index * 0.48 + phase * 0.43;
    let value = Math.sin(time) * baseAmplitude + Math.sin(time * 0.48 + 1.2) * 5;

    if (scenario.id === 'fast') value = Math.sin(time * 1.5) * baseAmplitude + Math.sin(time * 0.72) * 4;
    if (scenario.id === 'unstable') value = Math.sin(time * 0.72) * baseAmplitude + Math.sin(time * 1.9 + phase) * 8;
    if (scenario.id === 'hypoglycemia' || scenario.id === 'low-pressure') {
      value = Math.sin(time * 0.7) * (baseAmplitude + 5) + Math.sin(time * 1.45) * 7;
    }

    if (scenario.id === 'fall' || scenario.id === 'faint') {
      const impact = Math.max(0, 1 - Math.abs(position - (0.82 - (phase % 3) * 0.015)) / 0.1);
      value += impact * (kind === 'support' ? -33 : 38);
    }

    if (scenario.id === 'cane') {
      if (kind === 'support') value = position < 0.72 ? Math.sin(time) * 9 + 12 : 2 + Math.sin(time * 0.3);
      else if (kind === 'movement') value = position < 0.72 ? Math.sin(time) * 12 : Math.sin(time * 0.25) * 1.5;
    }

    const y = Math.max(12, Math.min(87, 50 - value));
    return `${8 + position * 284},${y}`;
  }).join(' ');
}

export function SignalChart({ scenario, kind, wide = false }: { scenario: Scenario; kind: SignalKind; wide?: boolean }) {
  const [phase, setPhase] = useState(0);
  const settings = signalSettings[kind];

  useEffect(() => {
    setPhase(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setPhase((value) => value + 1), 650);
    return () => window.clearInterval(timer);
  }, [scenario.id]);

  const points = useMemo(() => makeSignal(scenario, kind, phase), [scenario, kind, phase]);
  const areaPoints = `8,96 ${points} 292,96`;

  return (
    <article className={`signal-card ${wide ? 'signal-card-wide' : ''}`} aria-label={`${settings.title}, signal simulé`}>
      <div className="signal-card-heading">
        <div>
          <h3>{settings.title}</h3>
          <span>{settings.unit}</span>
        </div>
        <span className="signal-live"><i />LIVE</span>
      </div>
      <svg className="signal-svg" viewBox="0 0 300 108" role="img" aria-label={`${settings.title} sur les six dernières secondes`}>
        <defs>
          <linearGradient id={`fill-${kind}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={settings.color} stopOpacity=".16" />
            <stop offset="100%" stopColor={settings.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="signal-gridline" d="M8 20H292M8 48H292M8 76H292" />
        <path className="signal-threshold" d="M8 35H292" />
        <polygon points={areaPoints} fill={`url(#fill-${kind})`} />
        <polyline points={points} fill="none" stroke={settings.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="signal-axis"><span>−6 s</span><span>−3 s</span><span>maintenant</span></div>
      <div className="signal-legend"><span><i style={{ backgroundColor: settings.color }} />Signal simulé</span><span><i className="legend-threshold" />{settings.threshold}</span></div>
    </article>
  );
}
