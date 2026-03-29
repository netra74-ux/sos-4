import { useState, useRef, useCallback } from 'react';
import styles from './sos-button.module.css';

interface SosButtonProps {
  isActive: boolean;
  onTrigger: () => void;
}

const HOLD_DURATION = 1200; // ms to hold for trigger

export function SosButton({ isActive, onTrigger }: SosButtonProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number>(0);
  const animFrameRef = useRef<number>(0);

  const startHold = useCallback(() => {
    if (isActive) return;
    setIsHolding(true);
    startRef.current = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const progress = Math.min(elapsed / HOLD_DURATION, 1);
      setHoldProgress(progress);

      if (progress >= 1) {
        setIsHolding(false);
        setHoldProgress(0);
        onTrigger();
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  }, [isActive, onTrigger]);

  const cancelHold = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    setIsHolding(false);
    setHoldProgress(0);
  }, []);

  const circumference = 2 * Math.PI * 80;
  const dashOffset = circumference * (1 - holdProgress);

  return (
    <div className={styles.wrapper}>
      {!isActive && (
        <div className={styles.hint}>
          {isHolding ? 'Keep holding…' : 'Hold to activate'}
        </div>
      )}
      <div className={[styles.buttonContainer, isActive ? styles.activeContainer : ''].join(' ')}>
        {/* Pulsing rings */}
        {isActive && (
          <>
            <div className={[styles.ring, styles.ring1].join(' ')} />
            <div className={[styles.ring, styles.ring2].join(' ')} />
            <div className={[styles.ring, styles.ring3].join(' ')} />
          </>
        )}

        {/* Hold progress ring */}
        {isHolding && (
          <svg className={styles.progressRing} viewBox="0 0 180 180">
            <circle
              cx="90" cy="90" r="80"
              fill="none"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="4"
            />
            <circle
              cx="90" cy="90" r="80"
              fill="none"
              stroke="white"
              strokeWidth="4"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'none' }}
            />
          </svg>
        )}

        <button
          className={[styles.button, isActive ? styles.active : ''].join(' ')}
          onMouseDown={startHold}
          onMouseUp={cancelHold}
          onMouseLeave={cancelHold}
          onTouchStart={startHold}
          onTouchEnd={cancelHold}
          aria-label={isActive ? 'SOS Active' : 'Activate SOS'}
          aria-pressed={isActive}
        >
          <span className={styles.label}>{isActive ? 'SOS' : 'SOS'}</span>
          {isActive && <span className={styles.sublabel}>ACTIVE</span>}
        </button>
      </div>
    </div>
  );
}
