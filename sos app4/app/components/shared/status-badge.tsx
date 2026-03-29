import { Shield, AlertTriangle } from 'lucide-react';
import styles from './status-badge.module.css';

interface StatusBadgeProps {
  isActive: boolean;
  elapsed?: number;
}

function formatElapsed(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

export function StatusBadge({ isActive, elapsed = 0 }: StatusBadgeProps) {
  return (
    <div className={[styles.badge, isActive ? styles.alerting : styles.safe].join(' ')}>
      {isActive ? <AlertTriangle size={16} /> : <Shield size={16} />}
      <span className={styles.label}>{isActive ? 'ALERTING' : 'SAFE'}</span>
      {isActive && <span className={styles.timer}>{formatElapsed(elapsed)}</span>}
    </div>
  );
}
