import { useState, useRef, useCallback } from 'react';
import { Lock, X } from 'lucide-react';
import { store } from '~/data/app-store';
import styles from './stop-sos-modal.module.css';

interface StopSosModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

const LONG_PRESS_DURATION = 3000; // 3s

export function StopSosModal({ onConfirm, onCancel }: StopSosModalProps) {
  const [mode, setMode] = useState<'choose' | 'pin' | 'hold'>('choose');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const animFrameRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  const submitPin = () => {
    const correct = store.getPin();
    if (pin === correct) {
      onConfirm();
    } else {
      setError('Incorrect PIN. Try again.');
      setPin('');
    }
  };

  const startHold = useCallback(() => {
    setIsHolding(true);
    startRef.current = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      const progress = Math.min(elapsed / LONG_PRESS_DURATION, 1);
      setHoldProgress(progress);
      if (progress >= 1) {
        setIsHolding(false);
        setHoldProgress(0);
        onConfirm();
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };
    animFrameRef.current = requestAnimationFrame(tick);
  }, [onConfirm]);

  const cancelHold = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsHolding(false);
    setHoldProgress(0);
  }, []);

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onCancel} aria-label="Cancel">
          <X size={20} />
        </button>

        <div className={styles.icon}>
          <Lock size={28} />
        </div>
        <h2 className={styles.title}>Stop SOS Alert?</h2>
        <p className={styles.desc}>Verify your identity to deactivate the emergency alert.</p>

        {mode === 'choose' && (
          <div className={styles.options}>
            <button className={styles.optBtn} onClick={() => setMode('pin')}>Enter PIN</button>
            <button className={styles.optBtn} onClick={() => setMode('hold')}>Long Press</button>
          </div>
        )}

        {mode === 'pin' && (
          <div className={styles.pinSection}>
            <p className={styles.pinLabel}>Enter your 4-digit security PIN</p>
            <div className={styles.pinDots}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={[styles.dot, pin.length > i ? styles.dotFilled : ''].join(' ')} />
              ))}
            </div>
            <div className={styles.keypad}>
              {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, i) => (
                <button
                  key={i}
                  className={[styles.key, k === '' ? styles.keyEmpty : ''].join(' ')}
                  disabled={k === ''}
                  onClick={() => {
                    if (k === '⌫') { setPin((p) => p.slice(0, -1)); setError(''); }
                    else if (pin.length < 4) { setPin((p) => p + k); setError(''); }
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
            {error && <p className={styles.error}>{error}</p>}
            <button className={styles.confirmBtn} onClick={submitPin} disabled={pin.length !== 4}>
              Confirm Stop
            </button>
            <button className={styles.backBtn} onClick={() => { setMode('choose'); setPin(''); setError(''); }}>
              Back
            </button>
          </div>
        )}

        {mode === 'hold' && (
          <div className={styles.holdSection}>
            <p className={styles.pinLabel}>Hold the button for 3 seconds to stop</p>
            <div className={styles.holdContainer}>
              <svg className={styles.holdRing} viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-border-strong)" strokeWidth="6" />
                <circle
                  cx="60" cy="60" r="52"
                  fill="none"
                  stroke="var(--color-safe)"
                  strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - holdProgress)}
                  strokeLinecap="round"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'none' }}
                />
              </svg>
              <button
                className={[styles.holdBtn, isHolding ? styles.holding : ''].join(' ')}
                onMouseDown={startHold}
                onMouseUp={cancelHold}
                onMouseLeave={cancelHold}
                onTouchStart={startHold}
                onTouchEnd={cancelHold}
                touch-action="none"
              >
                {isHolding ? `${Math.round(holdProgress * 100)}%` : 'HOLD'}
              </button>
            </div>
            <button className={styles.backBtn} onClick={() => setMode('choose')}>Back</button>
          </div>
        )}
      </div>
    </div>
  );
}
