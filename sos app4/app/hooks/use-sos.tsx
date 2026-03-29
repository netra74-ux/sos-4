import { useState, useEffect, useRef, useCallback } from 'react';
import { store } from '~/data/app-store';
import type { IncidentLog } from '~/data/app-store';
import type { TriggerSource } from './use-smart-triggers';

export type SosStatus = 'safe' | 'alerting' | 'stopping';

export interface GeoPosition {
  lat: number;
  lng: number;
  label: string;
}

export interface SosState {
  status: SosStatus;
  startTime: string | null;
  elapsed: number; // seconds
  position: GeoPosition | null;
  breadcrumbs: Array<{ lat: number; lng: number; time: string }>;
  alertsSent: number;
  triggerSource: TriggerSource | null;
}

const LOCATION_UPDATE_INTERVAL = 8000; // ms
const ALERT_REPEAT_INTERVAL = 15000; // ms

const SIMULATED_POSITIONS: GeoPosition[] = [
  { lat: 40.7128, lng: -74.006, label: '5th Ave & 42nd St, New York, NY' },
  { lat: 40.713, lng: -74.0058, label: '5th Ave & 43rd St, New York, NY' },
  { lat: 40.7133, lng: -74.0056, label: '5th Ave & 44th St, New York, NY' },
  { lat: 40.7135, lng: -74.0055, label: '5th Ave & 45th St, New York, NY' },
  { lat: 40.7137, lng: -74.0053, label: '5th Ave & 46th St, New York, NY' },
];

function simulateGeoPosition(): GeoPosition {
  const idx = Math.floor(Math.random() * SIMULATED_POSITIONS.length);
  return SIMULATED_POSITIONS[idx];
}

export function useSos() {
  const [state, setState] = useState<SosState>({
    status: 'safe',
    startTime: null,
    elapsed: 0,
    position: null,
    breadcrumbs: [],
    alertsSent: 0,
    triggerSource: null,
  });

  const locationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const alertTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<string | null>(null);
  const startPositionRef = useRef<GeoPosition | null>(null);

  const clearTimers = useCallback(() => {
    if (locationTimerRef.current) clearInterval(locationTimerRef.current);
    if (alertTimerRef.current) clearInterval(alertTimerRef.current);
    if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    locationTimerRef.current = null;
    alertTimerRef.current = null;
    elapsedTimerRef.current = null;
  }, []);

  const triggerSos = useCallback((source: TriggerSource = 'manual') => {
    const now = new Date().toISOString();
    const initialPos = simulateGeoPosition();
    startTimeRef.current = now;
    startPositionRef.current = initialPos;

    setState({
      status: 'alerting',
      startTime: now,
      elapsed: 0,
      position: initialPos,
      breadcrumbs: [{ lat: initialPos.lat, lng: initialPos.lng, time: now }],
      alertsSent: 1,
      triggerSource: source,
    });

    // Location tracking
    locationTimerRef.current = setInterval(() => {
      const newPos = simulateGeoPosition();
      setState((prev) => ({
        ...prev,
        position: newPos,
        breadcrumbs: [...prev.breadcrumbs, { lat: newPos.lat, lng: newPos.lng, time: new Date().toISOString() }],
      }));
    }, LOCATION_UPDATE_INTERVAL);

    // Alert repeats
    alertTimerRef.current = setInterval(() => {
      setState((prev) => ({ ...prev, alertsSent: prev.alertsSent + 1 }));
    }, ALERT_REPEAT_INTERVAL);

    // Elapsed timer
    elapsedTimerRef.current = setInterval(() => {
      setState((prev) => ({ ...prev, elapsed: prev.elapsed + 1 }));
    }, 1000);
  }, []);

  const stopSos = useCallback(() => {
    const endTime = new Date().toISOString();

    setState((prev) => {
      if (prev.status !== 'alerting') return prev;

      const startTime = prev.startTime!;
      const durationMs = new Date(endTime).getTime() - new Date(startTime).getTime();
      const durationSec = Math.round(durationMs / 1000);
      const lastPos = prev.position;

      const newIncident: IncidentLog = {
        id: Date.now().toString(),
        startTime,
        endTime,
        duration: durationSec,
        locationStart: startPositionRef.current!
          ? { ...startPositionRef.current }
          : { lat: 0, lng: 0, label: 'Unknown' },
        locationEnd: lastPos ? { ...lastPos } : null,
        breadcrumbs: prev.breadcrumbs,
        status: 'resolved',
        contactsAlerted: prev.alertsSent,
      };

      const existing = store.getIncidents();
      store.saveIncidents([newIncident, ...existing]);

      return {
        status: 'safe',
        startTime: null,
        elapsed: 0,
        position: null,
        breadcrumbs: [],
        alertsSent: 0,
        triggerSource: null,
      };
    });

    clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return { state, triggerSos, stopSos };
}
