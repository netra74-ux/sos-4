import { useState, useEffect, useCallback } from 'react';

export interface BatteryState {
  level: number; // 0-1
  charging: boolean;
  lowPower: boolean; // true when <= 0.15
  criticalPower: boolean; // true when <= 0.05
}

const SIMULATED_BATTERY: BatteryState = {
  level: 0.72,
  charging: false,
  lowPower: false,
  criticalPower: false,
};

export function useBattery() {
  const [battery, setBattery] = useState<BatteryState>(SIMULATED_BATTERY);

  const updateFromApi = useCallback((bat: BatteryManager) => {
    const level = bat.level;
    setBattery({
      level,
      charging: bat.charging,
      lowPower: level <= 0.15,
      criticalPower: level <= 0.05,
    });
  }, []);

  useEffect(() => {
    // Battery Status API
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    if (nav.getBattery) {
      nav.getBattery().then((bat) => {
        updateFromApi(bat);
        const handler = () => updateFromApi(bat);
        bat.addEventListener('levelchange', handler);
        bat.addEventListener('chargingchange', handler);
        return () => {
          bat.removeEventListener('levelchange', handler);
          bat.removeEventListener('chargingchange', handler);
        };
      }).catch(() => {
        // Fallback to simulated
      });
    }
  }, [updateFromApi]);

  return battery;
}

// Dummy BatteryManager type for TypeScript
interface BatteryManager extends EventTarget {
  level: number;
  charging: boolean;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
}
