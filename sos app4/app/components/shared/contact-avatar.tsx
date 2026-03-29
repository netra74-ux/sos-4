import styles from './contact-avatar.module.css';

interface ContactAvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  priority?: number;
}

export function ContactAvatar({ initials, size = 'md', priority }: ContactAvatarProps) {
  return (
    <div className={[styles.avatar, styles[size]].join(' ')}>
      <span>{initials}</span>
      {priority !== undefined && (
        <span className={styles.priority}>{priority}</span>
      )}
    </div>
  );
}
