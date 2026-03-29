import { useState, useEffect, useCallback } from 'react';
import type { GeoPosition } from './use-sos';

export type SafetyLevel = 'safe' | 'moderate' | 'caution' | 'danger';

export interface SafeZone {
  id: string;
  name: string;
  type: 'police' | 'hospital' | 'fire' | 'shelter' | 'public';
  distance: string;
  address: string;
  isOpen: boolean;
  safetyScore: number; // 0-100
}

export interface SafeRoute {
  id: string;
  label: string;
  eta: string;
  safetyScore: number;
  crowded: boolean;
  lit: boolean;
}

export interface AreaAlert {
  id: string;
  type: 'crime' | 'incident' | 'hazard';
  message: string;
  severity: 'low' | 'medium' | 'high';
  time: string;
}

export interface SafetyIntelState {
  overallSafetyLevel: SafetyLevel;
  safetyScore: number;
  nearbyZones: SafeZone[];
  suggestedRoutes: SafeRoute[];
  areaAlerts: AreaAlert[];
  isAnalyzing: boolean;
  lastUpdated: string | null;
}

const MOCK_ZONES: SafeZone[] = [
  { id: '1', name: 'NYPD 18th Precinct', type: 'police', distance: '0.3 mi', address: '306 W 54th St', isOpen: true, safetyScore: 98 },
  { id: '2', name: 'Mount Sinai Hospital', type: 'hospital', distance: '0.7 mi', address: '1000 10th Ave', isOpen: true, safetyScore: 95 },
  { id: '3', name: 'FDNY Engine Co. 54', type: 'fire', distance: '0.4 mi', address: '782 8th Ave', isOpen: true, safetyScore: 97 },
  { id: '4', name: 'Bryant Park (24hr)', type: 'public', distance: '0.5 mi', address: '42nd & 6th Ave', isOpen: true, safetyScore: 78 },
  { id: '5', name: 'Grand Central Terminal', type: 'public', distance: '0.8 mi', address: '89 E 42nd St', isOpen: true, safetyScore: 82 },
];

const MOCK_ROUTES: SafeRoute[] = [
  { id: '1', label: 'Via 5th Ave (Safest)', eta: '4 min', safetyScore: 93, crowded: true, lit: true },
  { id: '2', label: 'Via 6th Ave (Fastest)', eta: '2 min', safetyScore: 80, crowded: true, lit: true },
  { id: '3', label: 'Via 7th Ave', eta: '6 min', safetyScore: 72, crowded: false, lit: true },
];

const MOCK_ALERTS: AreaAlert[] = [
  { id: '1', type: 'incident', message: 'Minor traffic incident nearby — 8th Ave', severity: 'low', time: '12 min ago' },
  { id: '2', type: 'crime', message: 'Pickpocket report filed — Times Square area', severity: 'medium', time: '34 min ago' },
];

export function useSafetyIntel(position: GeoPosition | null) {
  const [intelState, setIntelState] = useState<SafetyIntelState>({
    overallSafetyLevel: 'safe',
    safetyScore: 85,
    nearbyZones: MOCK_ZONES,
    suggestedRoutes: MOCK_ROUTES,
    areaAlerts: MOCK_ALERTS,
    isAnalyzing: false,
    lastUpdated: null,
  });

  const analyzeArea = useCallback(() => {
    setIntelState((prev) => ({ ...prev, isAnalyzing: true }));
    // Simulate analysis delay
    setTimeout(() => {
      const score = 75 + Math.floor(Math.random() * 20);
      const level: SafetyLevel = score >= 85 ? 'safe' : score >= 70 ? 'moderate' : score >= 50 ? 'caution' : 'danger';
      setIntelState((prev) => ({
        ...prev,
        overallSafetyLevel: level,
        safetyScore: score,
        isAnalyzing: false,
        lastUpdated: new Date().toISOString(),
      }));
    }, 1200);
  }, []);

  // Re-analyze when position changes
  useEffect(() => {
    if (position) analyzeArea();
  }, [position, analyzeArea]);

  return { intelState, analyzeArea };
}
