import { Shield, MapPin, Navigation, AlertTriangle, Clock } from 'lucide-react';
import type { SafetyIntelState, SafeZone, SafeRoute, SafetyLevel } from '~/hooks/use-safety-intel';
import styles from './safety-intel-panel.module.css';

const ZONE_ICONS: Record<SafeZone['type'], string> = {
  police: '🚔',
  hospital: '🏥',
  fire: '🚒',
  shelter: '🏠',
  public: '🏛',
};

const LEVEL_CONFIG: Record<SafetyLevel, { label: string; className: string }> = {
  safe: { label: 'Safe Area', className: 'levelSafe' },
  moderate: { label: 'Moderate Risk', className: 'levelModerate' },
  caution: { label: 'Use Caution', className: 'levelCaution' },
  danger: { label: 'Danger Zone', className: 'levelDanger' },
};

interface SafetyIntelPanelProps {
  intelState: SafetyIntelState;
  onAnalyze: () => void;
}

function SafeZoneRow({ zone }: { zone: SafeZone }) {
  return (
    <div className={styles.zoneRow}>
      <span className={styles.zoneEmoji}>{ZONE_ICONS[zone.type]}</span>
      <div className={styles.zoneInfo}>
        <span className={styles.zoneName}>{zone.name}</span>
        <span className={styles.zoneAddr}>
          <MapPin size={9} /> {zone.address}
        </span>
      </div>
      <div className={styles.zoneRight}>
        <span className={styles.zoneDist}>{zone.distance}</span>
        <div className={styles.zoneScore}>
          <div
            className={styles.zoneScoreFill}
            style={{ width: `${zone.safetyScore}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function RouteRow({ route }: { route: SafeRoute }) {
  const scoreClass =
    route.safetyScore >= 85 ? styles.routeScoreSafe
      : route.safetyScore >= 70 ? styles.routeScoreOk
      : styles.routeScoreCaution;

  return (
    <div className={styles.routeRow}>
      <Navigation size={13} className={styles.routeIcon} />
      <div className={styles.routeInfo}>
        <span className={styles.routeLabel}>{route.label}</span>
        <div className={styles.routeTags}>
          {route.lit && <span className={styles.routeTag}>💡 Well-lit</span>}
          {route.crowded && <span className={styles.routeTag}>👥 Busy</span>}
        </div>
      </div>
      <div className={styles.routeRight}>
        <span className={[styles.routeScore, scoreClass].join(' ')}>{route.safetyScore}</span>
        <span className={styles.routeEta}><Clock size={9} /> {route.eta}</span>
      </div>
    </div>
  );
}

export function SafetyIntelPanel({ intelState, onAnalyze }: SafetyIntelPanelProps) {
  const { overallSafetyLevel, safetyScore, nearbyZones, suggestedRoutes, areaAlerts, isAnalyzing, lastUpdated } = intelState;
  const levelCfg = LEVEL_CONFIG[overallSafetyLevel];

  return (
    <div className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Shield size={14} />
          <span>Safety Intelligence</span>
        </div>
        <button className={styles.refreshBtn} onClick={onAnalyze} disabled={isAnalyzing}>
          {isAnalyzing ? 'Analyzing…' : 'Refresh'}
        </button>
      </div>

      {/* Overall score */}
      <div className={styles.scoreCard}>
        <div className={[styles.levelBadge, styles[levelCfg.className]].join(' ')}>
          {levelCfg.label}
        </div>
        <div className={styles.scoreGauge}>
          <svg viewBox="0 0 100 50" className={styles.gaugeSvg}>
            <path d="M5,50 A45,45 0 0,1 95,50" fill="none" stroke="var(--color-border-strong)" strokeWidth="8" strokeLinecap="round" />
            <path
              d="M5,50 A45,45 0 0,1 95,50"
              fill="none"
              stroke={
                overallSafetyLevel === 'safe' ? 'var(--color-safe)'
                : overallSafetyLevel === 'moderate' ? 'var(--color-warning)'
                : 'var(--color-primary)'
              }
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${safetyScore * 1.41} 141`}
            />
          </svg>
          <span className={styles.gaugeScore}>{safetyScore}</span>
          <span className={styles.gaugeLabel}>Safety Score</span>
        </div>
        {lastUpdated && (
          <p className={styles.lastUpdated}><Clock size={9} /> Updated {new Date(lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
        )}
      </div>

      {/* Area alerts */}
      {areaAlerts.length > 0 && (
        <div className={styles.alerts}>
          {areaAlerts.map((alert) => (
            <div key={alert.id} className={[styles.alertRow, styles[`alert_${alert.severity}`]].join(' ')}>
              <AlertTriangle size={12} />
              <div className={styles.alertText}>
                <span>{alert.message}</span>
                <span className={styles.alertTime}>{alert.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Safe zones */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Nearby Safe Zones</h4>
        {nearbyZones.map((zone) => (
          <SafeZoneRow key={zone.id} zone={zone} />
        ))}
      </div>

      {/* Suggested routes */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Safer Routes</h4>
        {suggestedRoutes.map((route) => (
          <RouteRow key={route.id} route={route} />
        ))}
      </div>
    </div>
  );
}
