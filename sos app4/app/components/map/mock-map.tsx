import { MapPin, Navigation } from 'lucide-react';
import type { GeoPosition } from '~/hooks/use-sos';
import styles from './mock-map.module.css';

interface MockMapProps {
  position: GeoPosition | null;
  isActive?: boolean;
}

export function MockMap({ position, isActive }: MockMapProps) {
  return (
    <div className={[styles.map, isActive ? styles.mapActive : ''].join(' ')}>
      <div className={styles.mapBg}>
        {/* Grid lines simulating map */}
        <svg className={styles.grid} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
          {/* Horizontal roads */}
          {[40, 80, 120, 160, 200].map((y) => (
            <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="var(--color-border)" strokeWidth="1" />
          ))}
          {/* Vertical roads */}
          {[50, 100, 150, 200, 250, 300, 350].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="240" stroke="var(--color-border)" strokeWidth="1" />
          ))}
          {/* Main roads */}
          <line x1="0" y1="120" x2="400" y2="120" stroke="var(--color-border-strong)" strokeWidth="3" />
          <line x1="200" y1="0" x2="200" y2="240" stroke="var(--color-border-strong)" strokeWidth="3" />
          {/* Blocks */}
          <rect x="55" y="45" width="40" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="110" y="45" width="35" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="55" y="85" width="40" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="210" y="45" width="40" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="260" y="45" width="35" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="210" y="85" width="40" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="55" y="130" width="40" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="110" y="130" width="35" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="210" y="130" width="40" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="260" y="130" width="55" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="55" y="170" width="90" height="30" fill="var(--color-bg-elevated)" rx="2" />
          <rect x="260" y="170" width="55" height="30" fill="var(--color-bg-elevated)" rx="2" />
        </svg>

        {/* Accuracy circle */}
        {position && (
          <div className={[styles.accuracyCircle, isActive ? styles.accuracyActive : ''].join(' ')} />
        )}

        {/* Marker */}
        <div className={styles.markerWrapper}>
          <div className={[styles.markerDot, isActive ? styles.markerDotActive : ''].join(' ')} />
          <div className={styles.markerIcon}>
            <MapPin size={24} fill={isActive ? 'var(--color-primary)' : 'var(--color-safe)'} color="white" />
          </div>
        </div>
      </div>

      {position ? (
        <div className={styles.coords}>
          <Navigation size={12} />
          <span className={styles.coordText}>
            {position.lat.toFixed(4)}°N, {Math.abs(position.lng).toFixed(4)}°W
          </span>
          <span className={styles.gpsLabel}>GPS</span>
        </div>
      ) : (
        <div className={styles.coords}>
          <span className={styles.coordText}>Acquiring location&hellip;</span>
        </div>
      )}

      {position && (
        <div className={styles.locationLabel}>
          <span>{position.label}</span>
        </div>
      )}
    </div>
  );
}
