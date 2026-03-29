import { useState, useEffect, useRef, useCallback } from 'react';

export type TriggerSource = 'voice' | 'shake' | 'fall' | 'manual';

export interface SmartTriggerSettings {
  voiceEnabled: boolean;
  shakeEnabled: boolean;
  fallEnabled: boolean;
}

export interface TriggerEvent {
  source: TriggerSource;
  timestamp: string;
  confidence: number; // 0-1
}

export interface SmartTriggerState {
  settings: SmartTriggerSettings;
  lastEvent: TriggerEvent | null;
  isListening: boolean;
  shakeCount: number;
  motionIntensity: number; // 0-1
}

const VOICE_KEYWORDS = ['help', 'save me', 'emergency', 'danger', 'sos', 'call police', 'stop'];
const SHAKE_THRESHOLD = 18; // m/s²
const SHAKE_REQUIRED_COUNT = 4;
const FALL_THRESHOLD = 2.5; // sudden near-zero g
const SHAKE_WINDOW_MS = 2500;

const STORE_KEY = 'guardian_smart_trigger_settings';

function loadSettings(): SmartTriggerSettings {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw) as SmartTriggerSettings;
  } catch { /* ignore */ }
  return { voiceEnabled: true, shakeEnabled: true, fallEnabled: true };
}

function saveSettings(s: SmartTriggerSettings) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

export function useSmartTriggers(onTrigger: (source: TriggerSource) => void) {
  const [state, setState] = useState<SmartTriggerState>({
    settings: loadSettings(),
    lastEvent: null,
    isListening: false,
    shakeCount: 0,
    motionIntensity: 0,
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  const shakeTimes = useRef<number[]>([]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const motionRef = useRef<number>(0);
  const lastAccelRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const triggeredRef = useRef(false);

  const fireEvent = useCallback((source: TriggerSource, confidence: number) => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    const event: TriggerEvent = { source, timestamp: new Date().toISOString(), confidence };
    setState((prev) => ({ ...prev, lastEvent: event }));
    onTrigger(source);
    setTimeout(() => { triggeredRef.current = false; }, 5000);
  }, [onTrigger]);

  // Shake / fall detection via DeviceMotion
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handler = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      // Motion intensity
      motionRef.current = Math.min(magnitude / 20, 1);
      setState((prev) => ({ ...prev, motionIntensity: motionRef.current }));

      const settings = stateRef.current.settings;

      // Fall detection: sudden low magnitude then impact
      if (settings.fallEnabled && lastAccelRef.current) {
        const lastMag = Math.sqrt(
          lastAccelRef.current.x ** 2 +
          lastAccelRef.current.y ** 2 +
          lastAccelRef.current.z ** 2
        );
        if (lastMag < FALL_THRESHOLD && magnitude > 20) {
          fireEvent('fall', 0.8);
        }
      }

      lastAccelRef.current = { x, y, z };

      // Shake detection
      if (settings.shakeEnabled && magnitude > SHAKE_THRESHOLD) {
        const now = Date.now();
        shakeTimes.current.push(now);
        // Remove old entries outside window
        shakeTimes.current = shakeTimes.current.filter((t) => now - t < SHAKE_WINDOW_MS);
        const count = shakeTimes.current.length;
        setState((prev) => ({ ...prev, shakeCount: count }));
        if (count >= SHAKE_REQUIRED_COUNT) {
          shakeTimes.current = [];
          fireEvent('shake', 0.9);
        }
      }
    };

    window.addEventListener('devicemotion', handler);
    return () => window.removeEventListener('devicemotion', handler);
  }, [fireEvent]);

  // Voice keyword detection via Web Speech API
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!stateRef.current.settings.voiceEnabled) return;

    type AnySpeechRecognition = {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onresult: ((event: any) => void) | null;
      onerror: (() => void) | null;
      start: () => void;
      stop: () => void;
    };

    type SpeechRecognitionCtor = new () => AnySpeechRecognition;

    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };

    const SpeechRecognitionCls = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRecognitionCls) return;

    const recognition = new SpeechRecognitionCls();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const results: unknown[] = Array.from(event.results as Iterable<unknown>);
      const transcript = results
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((r: any) => (r[0]?.transcript ?? '').toLowerCase())
        .join(' ');

      const matched = VOICE_KEYWORDS.some((kw) => transcript.includes(kw));
      if (matched) fireEvent('voice', 0.85);
    };

    recognition.onerror = () => {
      // Silently fail — browser may not support or permission denied
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setState((prev) => ({ ...prev, isListening: true }));
    } catch {
      // Permission denied or unsupported
    }

    return () => {
      recognition.stop();
      setState((prev) => ({ ...prev, isListening: false }));
    };
  }, [fireEvent, state.settings.voiceEnabled]);

  const updateSettings = useCallback((updates: Partial<SmartTriggerSettings>) => {
    setState((prev) => {
      const newSettings = { ...prev.settings, ...updates };
      saveSettings(newSettings);
      return { ...prev, settings: newSettings };
    });
  }, []);

  // Simulate a demo trigger (for testing in non-sensor environments)
  const simulateTrigger = useCallback((source: TriggerSource) => {
    fireEvent(source, 0.95);
  }, [fireEvent]);

  return { state, updateSettings, simulateTrigger };
}
