import { useState, useCallback } from 'react';
import { store } from '~/data/app-store';
import type { EmergencyContact } from '~/data/app-store';

export type { EmergencyContact };

export function useContacts() {
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => store.getContacts());

  const addContact = useCallback((contact: Omit<EmergencyContact, 'id' | 'priority' | 'avatar'>) => {
    const initials = contact.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const newContact: EmergencyContact = {
      ...contact,
      id: Date.now().toString(),
      priority: contacts.length + 1,
      avatar: initials,
    };

    const updated = [...contacts, newContact];
    setContacts(updated);
    store.saveContacts(updated);
    return newContact;
  }, [contacts]);

  const removeContact = useCallback((id: string) => {
    const updated = contacts
      .filter((c) => c.id !== id)
      .map((c, i) => ({ ...c, priority: i + 1 }));
    setContacts(updated);
    store.saveContacts(updated);
  }, [contacts]);

  const updateContact = useCallback((id: string, updates: Partial<EmergencyContact>) => {
    const updated = contacts.map((c) => (c.id === id ? { ...c, ...updates } : c));
    setContacts(updated);
    store.saveContacts(updated);
  }, [contacts]);

  const movePriority = useCallback((id: string, direction: 'up' | 'down') => {
    const idx = contacts.findIndex((c) => c.id === id);
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === contacts.length - 1) return;

    const newContacts = [...contacts];
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    [newContacts[idx], newContacts[swapIdx]] = [newContacts[swapIdx], newContacts[idx]];
    const reordered = newContacts.map((c, i) => ({ ...c, priority: i + 1 }));
    setContacts(reordered);
    store.saveContacts(reordered);
  }, [contacts]);

  return { contacts, addContact, removeContact, updateContact, movePriority };
}
