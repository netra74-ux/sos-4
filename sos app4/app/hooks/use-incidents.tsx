import { useState, useCallback } from 'react';
import { store } from '~/data/app-store';
import type { IncidentLog } from '~/data/app-store';

export type { IncidentLog };

export function useIncidents() {
  const [incidents, setIncidents] = useState<IncidentLog[]>(() => store.getIncidents());

  const refresh = useCallback(() => {
    setIncidents(store.getIncidents());
  }, []);

  return { incidents, refresh };
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
