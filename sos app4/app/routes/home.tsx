import { useState, useEffect, useCallback } from 'react';
import { Bell, ChevronRight, Mic, Smartphone, Activity } from 'lucide-react';
import { Link } from 'react-router';
import { AppShell } from '~/components/layout/app-shell';
import { SosButton } from '~/components/sos/sos-button';
import { StopSosModal } from '~/components/sos/stop-sos-modal';
import { MockMap } from '~/components/map/mock-map';
import { StatusBadge } from '~/components/shared/status-badge';
import { ContactAvatar } from '~/components/shared/contact-avatar';
import { SmartTriggerPanel } from '~/components/smart-triggers/smart-trigger-panel';
import { EvidencePanel } from '~/components/evidence/evidence-panel';
import { SafetyIntelPanel } from '~/components/safety-intel/safety-intel-panel';
import { SystemStatusBar } from '~/components/system-status/system-status-bar';
import { useSos } from '~/hooks/use-sos';
import { useContacts } from '~/hooks/use-contacts';
import { useSmartTriggers } from '~/hooks/use-smart-triggers';
import { useEvidence } from '~/hooks/use-evidence';
import { useSafetyIntel } from '~/hooks/use-safety-intel';
import { useBattery } from '~/hooks/use-battery';
import { useOffline } from '~/hooks/use-offline';
import { mockUser } from '~/data/mock-data';
import styles from './home.module.css';

const TRIGGER_SOURCE_LABELS = {
  voice: { icon: Mic, label: 'Voice keyword detected' },
  shake: { icon: Smartphone, label: 'Shake motion detected' },
  fall: { icon: Activity, label: 'Fall pattern detected' },
  manual: { icon: Bell, label: 'Manually activated' },
};

export default function HomePage() {
  const { state, triggerSos, stopSos } = useSos();
  const { contacts } = useContacts();
  const [showStopModal, setShowStopModal] = useState(false);
  const [autoTriggerBanner, setAutoTriggerBanner] = useState<string | null>(null);

  const battery = useBattery();
  const { offlineState, queueOfflineAlert } = useOffline();

  const isActive = state.status === 'alerting';

  // Smart trigger callback
  const handleSmartTrigger = useCallback((source: import('~/hooks/use-smart-triggers').TriggerSource) => {
    if (isActive) return; // Already active
    const cfg = TRIGGER_SOURCE_LABELS[source];
    setAutoTriggerBanner(cfg.label);
    setTimeout(() => setAutoTriggerBanner(null), 4000);
    triggerSos(source);
  }, [isActive, triggerSos]);

  const { state: triggerState, updateSettings, simulateTrigger } = useSmartTriggers(handleSmartTrigger);
  const { state: evidenceState, startRecording, stopRecording, deleteClip } = useEvidence();
  const { intelState, analyzeArea } = useSafetyIntel(state.position);

  // Auto-start evidence recording when SOS activates
  useEffect(() => {
    if (isActive && !evidenceState.isRecording) {
      const loc = state.position?.label ?? 'Unknown Location';
      startRecording('audio', loc);
    }
    if (!isActive && evidenceState.isRecording) {
      stopRecording();
    }
  }, [isActive]); // eslint-disable-line react-hooks/exhaustive-deps

  // Queue offline alerts when offline and SOS is active
  useEffect(() => {
    if (isActive && !offlineState.isOnline) {
      queueOfflineAlert(1);
    }
  }, [isActive, offlineState.isOnline]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentLocation = state.position?.label ?? 'Unknown Location';

  return (
    <AppShell>
      <div className={[styles.page, isActive ? styles.pageActive : ''].join(' ')}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>🛡️</span>
            <span className={styles.brandName}>GuardianSOS</span>
          </div>
          <div className={styles.headerRight}>
            <StatusBadge isActive={isActive} elapsed={state.elapsed} />
          </div>
        </header>

        {/* System status bar */}
        <SystemStatusBar battery={battery} offline={offlineState} />

        {/* Auto-trigger notification banner */}
        {autoTriggerBanner && (
          <div className={styles.autoTriggerBanner}>
            <Activity size={13} />
            <span>Auto-triggered: {autoTriggerBanner}</span>
          </div>
        )}

        {/* Alert banner */}
        {isActive && (
          <div className={styles.alertBanner}>
            <Bell size={14} />
            <span>
              Emergency alert sent to {contacts.length} contacts · {state.alertsSent} update{state.alertsSent !== 1 ? 's' : ''} sent
              {state.triggerSource && state.triggerSource !== 'manual' && (
                <> · via {state.triggerSource}</>
              )}
            </span>
          </div>
        )}

        {/* SOS Control Center */}
        <section className={styles.sosSection}>
          <div className={styles.userGreeting}>
            <p className={styles.greeting}>Hello, {mockUser.name.split(' ')[0]}</p>
            <p className={styles.subGreeting}>
              {isActive
                ? 'Your emergency contacts have been alerted.'
                : 'You are protected. Tap SOS if you need help.'}
            </p>
          </div>

          <SosButton isActive={isActive} onTrigger={() => triggerSos('manual')} />

          {isActive && (
            <button className={styles.stopBtn} onClick={() => setShowStopModal(true)}>
              Stop SOS Alert
            </button>
          )}
        </section>

        {/* Smart Trigger System */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Smart Trigger System</h2>
          </div>
          <SmartTriggerPanel
            state={triggerState}
            onUpdateSettings={updateSettings}
            onSimulate={simulateTrigger}
            isEmergencyActive={isActive}
          />
        </section>

        {/* Map */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Live Location</h2>
            {isActive && <span className={styles.liveChip}>● LIVE</span>}
          </div>
          <MockMap position={state.position} isActive={isActive} />
        </section>

        {/* Safety Intelligence */}
        <section className={styles.section}>
          <SafetyIntelPanel intelState={intelState} onAnalyze={analyzeArea} />
        </section>

        {/* Evidence Recorder */}
        <section className={styles.section}>
          <EvidencePanel
            state={evidenceState}
            location={currentLocation}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
            onDeleteClip={deleteClip}
            isEmergencyActive={isActive}
          />
        </section>

        {/* Quick Contact Preview */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Alert Contacts</h2>
            <Link to="/contacts" className={styles.seeAll}>
              Manage <ChevronRight size={14} />
            </Link>
          </div>
          <div className={styles.contactsList}>
            {contacts.slice(0, 3).map((c) => (
              <div key={c.id} className={[styles.contactRow, isActive ? styles.contactActive : ''].join(' ')}>
                <ContactAvatar initials={c.avatar} size="sm" priority={c.priority} />
                <div className={styles.contactInfo}>
                  <span className={styles.contactName}>{c.name}</span>
                  <span className={styles.contactRelation}>{c.relation}</span>
                </div>
                {isActive && <span className={styles.alertedBadge}>Alerted</span>}
              </div>
            ))}
            {contacts.length === 0 && (
              <Link to="/contacts" className={styles.addContactCta}>
                + Add emergency contacts
              </Link>
            )}
          </div>
        </section>
      </div>

      {showStopModal && (
        <StopSosModal
          onConfirm={() => { stopSos(); setShowStopModal(false); }}
          onCancel={() => setShowStopModal(false)}
        />
      )}
    </AppShell>
  );
}
