import { Mic, Smartphone, Activity, ToggleLeft, ToggleRight, Zap } from 'lucide-react';
import type { SmartTriggerState, SmartTriggerSettings, TriggerSource } from '~/hooks/use-smart-triggers';
import styles from './smart-trigger-panel.module.css';

interface SmartTriggerPanelProps {
  state: SmartTriggerState;
  onUpdateSettings: (updates: Partial<SmartTriggerSettings>) => void;
  onSimulate: (source: TriggerSource) => void;
  isEmergencyActive: boolean;
}

interface TriggerRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
  status?: React.ReactNode;
}

function TriggerRow({ icon, label, description, enabled, onToggle, status }: TriggerRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.rowLeft}>
        <div className={[styles.rowIcon, enabled ? styles.rowIconActive : ''].join(' ')}>{icon}</div>
        <div className={styles.rowText}>
          <span className={styles.rowLabel}>{label}</span>
          <span className={styles.rowDesc}>{description}</span>
        </div>
      </div>
      <div className={styles.rowRight}>
        {status && <span className={styles.rowStatus}>{status}</span>}
        <button
          className={styles.toggle}
          onClick={onToggle}
          aria-label={`${enabled ? 'Disable' : 'Enable'} ${label}`}
        >
          {enabled
            ? <ToggleRight size={28} color="var(--color-safe)" />
            : <ToggleLeft size={28} color="var(--color-text-muted)" />}
        </button>
      </div>
    </div>
  );
}

export function SmartTriggerPanel({ state, onUpdateSettings, onSimulate, isEmergencyActive }: SmartTriggerPanelProps) {
  const { settings, isListening, motionIntensity, lastEvent } = state;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <Zap size={15} />
        <span>Smart Trigger System</span>
        {lastEvent && (
          <span className={styles.lastEvent}>
            Last: {lastEvent.source} ({Math.round(lastEvent.confidence * 100)}%)
          </span>
        )}
      </div>

      <TriggerRow
        icon={<Mic size={15} />}
        label="Voice Detection"
        description='Detects keywords: "help", "SOS", "emergency"'
        enabled={settings.voiceEnabled}
        onToggle={() => onUpdateSettings({ voiceEnabled: !settings.voiceEnabled })}
        status={settings.voiceEnabled && isListening ? (
          <span className={styles.listening}>● Listening</span>
        ) : null}
      />

      <div className={styles.divider} />

      <TriggerRow
        icon={<Smartphone size={15} />}
        label="Shake Detection"
        description="Shake phone 4+ times rapidly to trigger SOS"
        enabled={settings.shakeEnabled}
        onToggle={() => onUpdateSettings({ shakeEnabled: !settings.shakeEnabled })}
        status={settings.shakeEnabled ? (
          <span className={styles.shakeCount}>{state.shakeCount > 0 ? `${state.shakeCount}x` : ''}</span>
        ) : null}
      />

      <div className={styles.divider} />

      <TriggerRow
        icon={<Activity size={15} />}
        label="Fall / Motion Detection"
        description="Detects sudden falls or struggle patterns"
        enabled={settings.fallEnabled}
        onToggle={() => onUpdateSettings({ fallEnabled: !settings.fallEnabled })}
        status={settings.fallEnabled ? (
          <div className={styles.motionBar}>
            <div className={styles.motionFill} style={{ width: `${motionIntensity * 100}%` }} />
          </div>
        ) : null}
      />

      {/* Demo triggers — only show when not in active emergency */}
      {!isEmergencyActive && (
        <div className={styles.demoRow}>
          <span className={styles.demoLabel}>Test triggers:</span>
          <button className={styles.demoBtn} onClick={() => onSimulate('shake')}>Shake</button>
          <button className={styles.demoBtn} onClick={() => onSimulate('voice')}>Voice</button>
          <button className={styles.demoBtn} onClick={() => onSimulate('fall')}>Fall</button>
        </div>
      )}
    </div>
  );
}
