import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Trash2, ChevronUp, ChevronDown, Plus, Phone, UserCheck, X } from 'lucide-react';
import { AppShell } from '~/components/layout/app-shell';
import { ContactAvatar } from '~/components/shared/contact-avatar';
import { useContacts } from '~/hooks/use-contacts';
import styles from './contacts.module.css';

interface ContactForm {
  name: string;
  phone: string;
  relation: string;
}

function validatePhone(value: string): boolean {
  return /^[+]?[\d\s\-().]{7,15}$/.test(value.trim());
}

export default function ContactsPage() {
  const { contacts, addContact, removeContact, movePriority } = useContacts();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactForm>();

  const onSubmit = (data: ContactForm) => {
    addContact(data);
    reset();
    setShowForm(false);
  };

  const confirmDelete = (id: string) => setDeleteId(id);
  const doDelete = () => { if (deleteId) removeContact(deleteId); setDeleteId(null); };

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Emergency Contacts</h1>
            <p className={styles.subtitle}>These people will be alerted instantly when SOS is triggered.</p>
          </div>
          <button className={styles.addBtn} onClick={() => setShowForm(true)} aria-label="Add contact">
            <Plus size={18} />
          </button>
        </header>

        {/* Add Contact Form */}
        {showForm && (
          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.formHeader}>
              <h3 className={styles.formTitle}>Add New Contact</h3>
              <button type="button" className={styles.closeFormBtn} onClick={() => { setShowForm(false); reset(); }}>
                <X size={18} />
              </button>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Full Name *</label>
              <input
                className={[styles.input, errors.name ? styles.inputError : ''].join(' ')}
                placeholder="e.g. Sarah Morgan"
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })}
              />
              {errors.name && <span className={styles.fieldError}>{errors.name.message}</span>}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Phone Number *</label>
              <input
                className={[styles.input, errors.phone ? styles.inputError : ''].join(' ')}
                placeholder="e.g. +1 (555) 234-5678"
                type="tel"
                {...register('phone', {
                  required: 'Phone is required',
                  validate: (v) => validatePhone(v) || 'Invalid phone number format',
                })}
              />
              {errors.phone && <span className={styles.fieldError}>{errors.phone.message}</span>}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Relation</label>
              <select className={styles.input} {...register('relation')}>
                <option value="Family">Family</option>
                <option value="Spouse">Spouse</option>
                <option value="Friend">Friend</option>
                <option value="Colleague">Colleague</option>
                <option value="Physician">Physician</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <button type="submit" className={styles.submitBtn}>
              <UserCheck size={16} /> Save Contact
            </button>
          </form>
        )}

        {/* Contact List */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Saved Contacts</h2>
            <span className={styles.count}>{contacts.length} total</span>
          </div>

          {contacts.length === 0 ? (
            <div className={styles.empty}>
              <Phone size={32} className={styles.emptyIcon} />
              <p>No contacts yet.</p>
              <button className={styles.emptyBtn} onClick={() => setShowForm(true)}>Add your first contact</button>
            </div>
          ) : (
            <div className={styles.contactList}>
              {contacts.map((c) => (
                <div key={c.id} className={styles.contactCard}>
                  <div className={styles.cardLeft}>
                    <ContactAvatar initials={c.avatar} size="md" priority={c.priority} />
                    <div className={styles.cardInfo}>
                      <span className={styles.cardName}>{c.name}</span>
                      <span className={styles.cardPhone}>{c.phone}</span>
                      <span className={styles.cardRelation}>{c.relation}</span>
                    </div>
                  </div>
                  <div className={styles.cardActions}>
                    <div className={styles.priorityBtns}>
                      <button
                        className={styles.iconBtn}
                        onClick={() => movePriority(c.id, 'up')}
                        disabled={c.priority === 1}
                        aria-label="Move up"
                      >
                        <ChevronUp size={16} />
                      </button>
                      <button
                        className={styles.iconBtn}
                        onClick={() => movePriority(c.id, 'down')}
                        disabled={c.priority === contacts.length}
                        aria-label="Move down"
                      >
                        <ChevronDown size={16} />
                      </button>
                    </div>
                    <button
                      className={[styles.iconBtn, styles.deleteBtn].join(' ')}
                      onClick={() => confirmDelete(c.id)}
                      aria-label="Delete contact"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Priority Info */}
        {contacts.length > 0 && (
          <div className={styles.infoBox}>
            <p className={styles.infoText}>
              💡 Contacts are alerted in priority order. Use the arrows to reorder.
              Priority #1 is notified first.
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className={styles.confirmOverlay}>
          <div className={styles.confirmModal}>
            <h3>Remove Contact?</h3>
            <p>This contact will no longer receive emergency alerts.</p>
            <div className={styles.confirmBtns}>
              <button className={styles.cancelBtn} onClick={() => setDeleteId(null)}>Cancel</button>
              <button className={styles.deleteConfirmBtn} onClick={doDelete}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
