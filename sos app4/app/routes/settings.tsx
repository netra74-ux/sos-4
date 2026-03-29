import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Lock, Bell, Moon, Sun, CheckCircle, Edit2, Save, X } from 'lucide-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { AppShell } from '~/components/layout/app-shell';
import { store } from '~/data/app-store';
import type { UserProfile } from '~/data/app-store';
import styles from './settings.module.css';

function ProfileSection() {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [user, setUser] = useState<UserProfile>(() => store.getUser());

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserProfile>({
    defaultValues: user,
  });

  const onSubmit = (data: UserProfile) => {
    const updated = { ...user, ...data };
    store.saveUser(updated);
    setUser(updated);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitle}>
          <User size={16} />
          Personal Profile
        </div>
        {!editing && (
          <button className={styles.editBtn} onClick={() => setEditing(true)}>
            <Edit2 size={14} /> Edit
          </button>
        )}
        {editing && (
          <button className={styles.cancelBtn} onClick={() => { setEditing(false); reset(user); }}>
            <X size={14} /> Cancel
          </button>
        )}
      </div>

      {saved && (
        <div className={styles.savedBanner}>
          <CheckCircle size={14} /> Profile saved!
        </div>
      )}

      {!editing ? (
        <div className={styles.profileView}>
          <div className={styles.avatarLg}>{user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
          <div className={styles.profileFields}>
            <div className={styles.profileRow}>
              <span className={styles.fieldLabel}>Name</span>
              <span className={styles.fieldValue}>{user.name}</span>
            </div>
            <div className={styles.profileRow}>
              <span className={styles.fieldLabel}>Email</span>
              <span className={styles.fieldValue}>{user.email}</span>
            </div>
            <div className={styles.profileRow}>
              <span className={styles.fieldLabel}>Phone</span>
              <span className={styles.fieldValue}>{user.phone}</span>
            </div>
            <div className={styles.profileRow}>
              <span className={styles.fieldLabel}>Blood Type</span>
              <span className={[styles.fieldValue, styles.bloodType].join(' ')}>{user.bloodType}</span>
            </div>
            <div className={styles.profileRow}>
              <span className={styles.fieldLabel}>Medical Notes</span>
              <span className={styles.fieldValue}>{user.medicalNotes}</span>
            </div>
          </div>
        </div>
      ) : (
        <form className={styles.editForm} onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.field}>
            <label className={styles.label}>Full Name</label>
            <input className={styles.input} {...register('name', { required: 'Required' })} />
            {errors.name && <span className={styles.err}>{errors.name.message}</span>}
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input className={styles.input} type="email" {...register('email')} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Phone</label>
            <input className={styles.input} type="tel" {...register('phone')} />
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Blood Type</label>
              <select className={styles.input} {...register('bloodType')}>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Medical Notes</label>
            <textarea className={[styles.input, styles.textarea].join(' ')} rows={3} {...register('medicalNotes')} />
          </div>
          <button type="submit" className={styles.saveBtn}>
            <Save size={16} /> Save Profile
          </button>
        </form>
      )}
    </div>
  );
}

function SecuritySection() {
  const [changing, setChanging] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = () => {
    const storedPin = store.getPin();
    if (currentPin !== storedPin) { setError('Current PIN is incorrect.'); return; }
    if (newPin.length !== 4) { setError('New PIN must be 4 digits.'); return; }
    if (newPin !== confirmPin) { setError('PINs do not match.'); return; }
    store.savePin(newPin);
    setChanging(false);
    setCurrentPin(''); setNewPin(''); setConfirmPin(''); setError('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitle}>
          <Lock size={16} />
          Security
        </div>
      </div>

      {success && (
        <div className={styles.savedBanner}>
          <CheckCircle size={14} /> PIN updated successfully!
        </div>
      )}

      <div className={styles.securityRow}>
        <div>
          <p className={styles.secLabel}>SOS Cancellation PIN</p>
          <p className={styles.secDesc}>Required to stop an active SOS alert</p>
        </div>
        <button className={styles.changePinBtn} onClick={() => { setChanging(!changing); setError(''); }}>
          {changing ? 'Cancel' : 'Change PIN'}
        </button>
      </div>

      {changing && (
        <div className={styles.pinForm}>
          <input
            className={styles.input}
            placeholder="Current PIN"
            type="password"
            maxLength={4}
            inputMode="numeric"
            value={currentPin}
            onChange={e => { setCurrentPin(e.target.value); setError(''); }}
          />
          <input
            className={styles.input}
            placeholder="New PIN (4 digits)"
            type="password"
            maxLength={4}
            inputMode="numeric"
            value={newPin}
            onChange={e => { setNewPin(e.target.value); setError(''); }}
          />
          <input
            className={styles.input}
            placeholder="Confirm New PIN"
            type="password"
            maxLength={4}
            inputMode="numeric"
            value={confirmPin}
            onChange={e => { setConfirmPin(e.target.value); setError(''); }}
          />
          {error && <span className={styles.err}>{error}</span>}
          <button className={styles.saveBtn} onClick={handleChange}>
            <Save size={14} /> Update PIN
          </button>
        </div>
      )}
    </div>
  );
}

function AppPreferencesSection() {
  const { configScheme, setColorScheme, isLight } = useColorScheme();

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitle}>
          <Bell size={16} />
          App Preferences
        </div>
      </div>

      <div className={styles.prefRow}>
        <div>
          <p className={styles.secLabel}>Theme</p>
          <p className={styles.secDesc}>Choose your preferred display mode</p>
        </div>
        <div className={styles.themeToggle}>
          <button
            className={[styles.themeBtn, isLight ? styles.themeActive : ''].join(' ')}
            onClick={() => setColorScheme('light')}
          >
            <Sun size={14} /> Light
          </button>
          <button
            className={[styles.themeBtn, !isLight ? styles.themeActive : ''].join(' ')}
            onClick={() => setColorScheme('dark')}
          >
            <Moon size={14} /> Dark
          </button>
          <button
            className={[styles.themeBtn, configScheme === 'system' ? styles.themeActive : ''].join(' ')}
            onClick={() => setColorScheme('system')}
          >
            Auto
          </button>
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.prefRow}>
        <div>
          <p className={styles.secLabel}>Notifications</p>
          <p className={styles.secDesc}>Allow alerts when app is in background</p>
        </div>
        <div className={styles.toggle}>
          <div className={[styles.toggleTrack, styles.toggleOn].join(' ')}>
            <div className={styles.toggleThumb} />
          </div>
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.prefRow}>
        <div>
          <p className={styles.secLabel}>Location Access</p>
          <p className={styles.secDesc}>Precise GPS tracking during SOS</p>
        </div>
        <div className={styles.toggle}>
          <div className={[styles.toggleTrack, styles.toggleOn].join(' ')}>
            <div className={styles.toggleThumb} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.subtitle}>Configure your safety profile and preferences.</p>
        </header>

        <ProfileSection />
        <SecuritySection />
        <AppPreferencesSection />

        <div className={styles.footer}>
          <p className={styles.version}>GuardianSOS v1.0.0</p>
          <p className={styles.footerNote}>Your data is stored locally and never shared.</p>
        </div>
      </div>
    </AppShell>
  );
}
