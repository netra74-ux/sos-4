import { useState } from 'react';
import { Clock, MapPin, Users, ChevronRight, X, ArrowLeft } from 'lucide-react';
import { AppShell } from '~/components/layout/app-shell';
import { useIncidents, formatDuration, formatDateTime, formatDate, formatTime } from '~/hooks/use-incidents';
import type { IncidentLog } from '~/hooks/use-incidents';
import styles from './history.module.css';

function IncidentDetail({ incident, onClose }: { incident: IncidentLog; onClose: () => void }) {
  const duration = incident.duration ? formatDuration(incident.duration) : 'Unknown';

  return (
    <div className={styles.detailPage}>
      <button className={styles.backBtn} onClick={onClose}>
        <ArrowLeft size={18} /> Back to History
      </button>

      <div className={styles.detailHeader}>
        <div className={styles.detailBadge}>Incident #{incident.id}</div>
        <div className={[styles.statusTag, incident.status === 'resolved' ? styles.resolved : styles.activeTag].join(' ')}>
          {incident.status === 'resolved' ? 'Resolved' : 'Active'}
        </div>
      </div>

      <h2 className={styles.detailTime}>{formatDateTime(incident.startTime)}</h2>

      <div className={styles.detailStats}>
        <div className={styles.stat}>
          <Clock size={16} className={styles.statIcon} />
          <div>
            <span className={styles.statLabel}>Duration</span>
            <span className={styles.statValue}>{duration}</span>
          </div>
        </div>
        <div className={styles.stat}>
          <Users size={16} className={styles.statIcon} />
          <div>
            <span className={styles.statLabel}>Contacts Alerted</span>
            <span className={styles.statValue}>{incident.contactsAlerted}</span>
          </div>
        </div>
        <div className={styles.stat}>
          <MapPin size={16} className={styles.statIcon} />
          <div>
            <span className={styles.statLabel}>Location Points</span>
            <span className={styles.statValue}>{incident.breadcrumbs.length}</span>
          </div>
        </div>
      </div>

      <div className={styles.locationSection}>
        <h3 className={styles.locationTitle}>Location Path</h3>
        <div className={styles.locationStart}>
          <div className={styles.dotStart} />
          <div>
            <span className={styles.locLabel}>Start</span>
            <span className={styles.locAddress}>{incident.locationStart.label}</span>
            <span className={styles.locCoords}>{incident.locationStart.lat.toFixed(5)}°N, {Math.abs(incident.locationStart.lng).toFixed(5)}°W</span>
          </div>
        </div>
        {incident.breadcrumbs.slice(1, -1).map((crumb, i) => (
          <div key={i} className={styles.locationMid}>
            <div className={styles.dotMid} />
            <div>
              <span className={styles.locLabel}>Update {i + 1} · {formatTime(crumb.time)}</span>
              <span className={styles.locCoords}>{crumb.lat.toFixed(5)}°N, {Math.abs(crumb.lng).toFixed(5)}°W</span>
            </div>
          </div>
        ))}
        {incident.locationEnd && (
          <div className={styles.locationEnd}>
            <div className={styles.dotEnd} />
            <div>
              <span className={styles.locLabel}>End</span>
              <span className={styles.locAddress}>{incident.locationEnd.label}</span>
              <span className={styles.locCoords}>{incident.locationEnd.lat.toFixed(5)}°N, {Math.abs(incident.locationEnd.lng).toFixed(5)}°W</span>
            </div>
          </div>
        )}
      </div>

      <div className={styles.timeline}>
        <h3 className={styles.locationTitle}>Event Timeline</h3>
        {incident.breadcrumbs.map((crumb, i) => (
          <div key={i} className={styles.timelineItem}>
            <span className={styles.timelineTime}>{formatTime(crumb.time)}</span>
            <div className={styles.timelineDot} />
            <span className={styles.timelineLabel}>
              {i === 0 ? 'SOS Triggered' : i === incident.breadcrumbs.length - 1 ? 'SOS Deactivated' : `Location Update ${i}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const { incidents } = useIncidents();
  const [selected, setSelected] = useState<IncidentLog | null>(null);

  if (selected) {
    return (
      <AppShell>
        <div className={styles.page}>
          <IncidentDetail incident={selected} onClose={() => setSelected(null)} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>Incident History</h1>
          <p className={styles.subtitle}>A log of all past SOS activations.</p>
        </header>

        {incidents.length === 0 ? (
          <div className={styles.empty}>
            <Clock size={40} className={styles.emptyIcon} />
            <p>No incidents recorded yet.</p>
            <span>Your emergency history will appear here.</span>
          </div>
        ) : (
          <div className={styles.list}>
            {incidents.map((incident) => (
              <button
                key={incident.id}
                className={styles.incidentCard}
                onClick={() => setSelected(incident)}
              >
                <div className={styles.cardLeft}>
                  <div className={styles.incidentIcon}>
                    <Clock size={16} />
                  </div>
                  <div className={styles.incidentInfo}>
                    <div className={styles.incidentDate}>{formatDate(incident.startTime)}</div>
                    <div className={styles.incidentTime}>{formatTime(incident.startTime)}</div>
                    <div className={styles.incidentMeta}>
                      {incident.duration && (
                        <span className={styles.metaChip}>{formatDuration(incident.duration)}</span>
                      )}
                      <span className={styles.metaChip}>{incident.contactsAlerted} alerted</span>
                    </div>
                  </div>
                </div>
                <div className={styles.cardRight}>
                  <div className={styles.locationSnippet}>
                    <MapPin size={12} />
                    <span>{incident.locationStart.label.split(',').slice(0, 2).join(',')}</span>
                  </div>
                  <div className={[styles.statusPill, styles.resolved].join(' ')}>Resolved</div>
                  <ChevronRight size={16} className={styles.chevron} />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
