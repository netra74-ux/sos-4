export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
  priority: number;
  avatar: string;
}

export interface IncidentLog {
  id: string;
  startTime: string;
  endTime: string | null;
  duration: number | null; // seconds
  locationStart: { lat: number; lng: number; label: string };
  locationEnd: { lat: number; lng: number; label: string } | null;
  breadcrumbs: Array<{ lat: number; lng: number; time: string }>;
  status: 'active' | 'resolved';
  contactsAlerted: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  medicalNotes: string;
  avatar: string;
}

export const mockUser: UserProfile = {
  id: '1',
  name: 'Alex Morgan',
  email: 'alex.morgan@email.com',
  phone: '+1 (555) 019-2847',
  bloodType: 'O+',
  medicalNotes: 'No known drug allergies. Carries EpiPen for bee stings.',
  avatar: 'AM',
};

export const mockContacts: EmergencyContact[] = [
  {
    id: '1',
    name: 'Sarah Morgan',
    phone: '+1 (555) 234-5678',
    relation: 'Spouse',
    priority: 1,
    avatar: 'SM',
  },
  {
    id: '2',
    name: 'James Wilson',
    phone: '+1 (555) 876-5432',
    relation: 'Brother',
    priority: 2,
    avatar: 'JW',
  },
  {
    id: '3',
    name: 'Dr. Priya Patel',
    phone: '+1 (555) 345-6789',
    relation: 'Physician',
    priority: 3,
    avatar: 'PP',
  },
];

export const mockIncidents: IncidentLog[] = [
  {
    id: '1',
    startTime: '2025-03-28T14:22:00Z',
    endTime: '2025-03-28T14:34:47Z',
    duration: 767,
    locationStart: { lat: 40.7128, lng: -74.006, label: '5th Ave & 42nd St, New York' },
    locationEnd: { lat: 40.7135, lng: -74.0055, label: '5th Ave & 43rd St, New York' },
    breadcrumbs: [
      { lat: 40.7128, lng: -74.006, time: '2025-03-28T14:22:00Z' },
      { lat: 40.713, lng: -74.0058, time: '2025-03-28T14:25:00Z' },
      { lat: 40.7133, lng: -74.0056, time: '2025-03-28T14:29:00Z' },
      { lat: 40.7135, lng: -74.0055, time: '2025-03-28T14:34:47Z' },
    ],
    status: 'resolved',
    contactsAlerted: 3,
  },
  {
    id: '2',
    startTime: '2025-03-15T21:05:00Z',
    endTime: '2025-03-15T21:09:12Z',
    duration: 252,
    locationStart: { lat: 40.7589, lng: -73.9851, label: 'Times Square, New York' },
    locationEnd: { lat: 40.7589, lng: -73.9851, label: 'Times Square, New York' },
    breadcrumbs: [
      { lat: 40.7589, lng: -73.9851, time: '2025-03-15T21:05:00Z' },
      { lat: 40.7589, lng: -73.9851, time: '2025-03-15T21:09:12Z' },
    ],
    status: 'resolved',
    contactsAlerted: 3,
  },
  {
    id: '3',
    startTime: '2025-02-20T08:47:00Z',
    endTime: '2025-02-20T08:52:33Z',
    duration: 333,
    locationStart: { lat: 40.6892, lng: -74.0445, label: 'Liberty Island, New York' },
    locationEnd: { lat: 40.6895, lng: -74.0442, label: 'Liberty Island, New York' },
    breadcrumbs: [
      { lat: 40.6892, lng: -74.0445, time: '2025-02-20T08:47:00Z' },
      { lat: 40.6893, lng: -74.0444, time: '2025-02-20T08:50:00Z' },
      { lat: 40.6895, lng: -74.0442, time: '2025-02-20T08:52:33Z' },
    ],
    status: 'resolved',
    contactsAlerted: 2,
  },
];
