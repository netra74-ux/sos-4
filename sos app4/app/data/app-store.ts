import { mockContacts, mockIncidents, mockUser } from './mock-data';
import type { EmergencyContact, IncidentLog, UserProfile } from './mock-data';

export type { EmergencyContact, IncidentLog, UserProfile };

// Simple in-memory store with localStorage persistence
const STORE_KEYS = {
  contacts: 'guardian_sos_contacts',
  incidents: 'guardian_sos_incidents',
  user: 'guardian_sos_user',
  pin: 'guardian_sos_pin',
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // silently fail
  }
}

export const store = {
  getContacts: (): EmergencyContact[] => load(STORE_KEYS.contacts, mockContacts),
  saveContacts: (contacts: EmergencyContact[]) => save(STORE_KEYS.contacts, contacts),

  getIncidents: (): IncidentLog[] => load(STORE_KEYS.incidents, mockIncidents),
  saveIncidents: (incidents: IncidentLog[]) => save(STORE_KEYS.incidents, incidents),

  getUser: (): UserProfile => load(STORE_KEYS.user, mockUser),
  saveUser: (user: UserProfile) => save(STORE_KEYS.user, user),

  getPin: (): string => load(STORE_KEYS.pin, '1234'),
  savePin: (pin: string) => save(STORE_KEYS.pin, pin),
};
