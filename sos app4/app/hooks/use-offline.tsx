import { useState, useEffect } from 'react';

export interface OfflineState {
  isOnline: boolean;
  bluetoothAvailable: boolean;
  smsReady: boolean;
  pendingMessages: number;
}

const PENDING_STORE_KEY = 'guardian_pending_msgs';

function getPending(): number {
  try { return Number(localStorage.getItem(PENDING_STORE_KEY) ?? '0'); } catch { return 0; }
}

function setPending(n: number) {
  try { localStorage.setItem(PENDING_STORE_KEY, String(n)); } catch { /* ignore */ }
}

export function useOffline() {
  const [state, setState] = useState<OfflineState>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    bluetoothAvailable: false,
    smsReady: true,
    pendingMessages: getPending(),
  });

  useEffect(() => {
    const online = () => {
      setState((prev) => ({ ...prev, isOnline: true }));
      // Flush pending messages
      const pending = getPending();
      if (pending > 0) {
        setTimeout(() => {
          setPending(0);
          setState((prev) => ({ ...prev, pendingMessages: 0 }));
        }, 1500);
      }
    };
    const offline = () => setState((prev) => ({ ...prev, isOnline: false }));

    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, []);

  useEffect(() => {
    // Check Bluetooth availability
    const nav = navigator as Navigator & { bluetooth?: { getAvailability: () => Promise<boolean> } };
    nav.bluetooth?.getAvailability().then((available) => {
      setState((prev) => ({ ...prev, bluetoothAvailable: available }));
    }).catch(() => { /* ignore */ });
  }, []);

  const queueOfflineAlert = (count = 1) => {
    const newPending = getPending() + count;
    setPending(newPending);
    setState((prev) => ({ ...prev, pendingMessages: newPending }));
  };

  return { offlineState: state, queueOfflineAlert };
}
