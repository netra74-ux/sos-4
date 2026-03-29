import { NavLink } from 'react-router';
import { Shield, Users, Clock, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './app-shell.module.css';

interface AppShellProps {
  children: ReactNode;
}

const navItems = [
  { to: '/', label: 'SOS', icon: Shield, end: true },
  { to: '/contacts', label: 'Contacts', icon: Users, end: false },
  { to: '/history', label: 'History', icon: Clock, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export function AppShell({ children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <main className={styles.main}>{children}</main>
      <nav className={styles.nav}>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => [styles.navItem, isActive ? styles.active : ''].join(' ')}>
            <Icon size={20} />
            <span className={styles.navLabel}>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
