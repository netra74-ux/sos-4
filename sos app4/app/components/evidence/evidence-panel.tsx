import { Mic, Video, Square, Upload, Trash2, Clock, Wifi, WifiOff } from 'lucide-react';
import type { EvidenceState, EvidenceClip } from '~/hooks/use-evidence';
import styles from './evidence-panel.module.css';

interface EvidencePanelProps {
  state: EvidenceState;
  location: string;
  onStartRecording: (type: 'audio' | 'video', location: string) => void;
  onStopRecording: () => void;
  onDeleteClip: (id: string) => void;
  isEmergencyActive: boolean;
}

function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function ClipRow({ clip, onDelete }: { clip: EvidenceClip; onDelete: () => void }) {
  return (
    <div className={styles.clip}>
      <div className={[styles.clipIcon, clip.type === 'video' ? styles.clipVideo : styles.clipAudio].join(' ')}>
        {clip.type === 'video' ? <Video size={13} /> : <Mic size={13} />}
      </div>
      <div className={styles.clipInfo}>
        <span className={styles.clipTime}>
          <Clock size={10} /> {formatTime(clip.startTime)}
        </span>
        <span className={styles.clipMeta}>{formatDuration(clip.durationMs)} · {clip.sizeKB} KB</span>
      </div>
      <div className={styles.clipActions}>
        {clip.uploaded
          ? <span className={styles.uploadedBadge}><Wifi size={10} /> Synced</span>
          : <span className={styles.pendingBadge}><WifiOff size={10} /> Local</span>}
        <button className={styles.deleteBtn} onClick={onDelete} aria-label="Delete clip">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

export function EvidencePanel({
  state, location, onStartRecording, onStopRecording, onDeleteClip, isEmergencyActive
}: EvidencePanelProps) {
  const { isRecording, recordingType, clips, pendingUpload, hasPermission } = state;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={[styles.recIndicator, isRecording ? styles.recActive : ''].join(' ')} />
          <span className={styles.title}>Evidence Recorder</span>
        </div>
        {pendingUpload > 0 && (
          <span className={styles.pendingBadge}>
            <Upload size={10} /> {pendingUpload} pending
          </span>
        )}
      </div>

      <div className={styles.controls}>
        {!isRecording ? (
          <>
            <button
              className={[styles.recBtn, styles.audioBtn].join(' ')}
              onClick={() => onStartRecording('audio', location)}
              disabled={!isEmergencyActive}
            >
              <Mic size={14} /> Record Audio
            </button>
            <button
              className={[styles.recBtn, styles.videoBtn].join(' ')}
              onClick={() => onStartRecording('video', location)}
              disabled={!isEmergencyActive}
            >
              <Video size={14} /> Record Video
            </button>
          </>
        ) : (
          <button className={[styles.recBtn, styles.stopBtn].join(' ')} onClick={onStopRecording}>
            <Square size={14} /> Stop {recordingType === 'video' ? 'Video' : 'Audio'}
          </button>
        )}
      </div>

      {!hasPermission && (
        <p className={styles.permNote}>⚠ Microphone/camera permission required for recording</p>
      )}

      {!isEmergencyActive && (
        <p className={styles.inactiveNote}>Recording activates automatically during SOS</p>
      )}

      {clips.length > 0 && (
        <div className={styles.clipList}>
          <span className={styles.clipListLabel}>Stored Evidence ({clips.length})</span>
          {clips.slice(0, 4).map((clip) => (
            <ClipRow key={clip.id} clip={clip} onDelete={() => onDeleteClip(clip.id)} />
          ))}
          {clips.length > 4 && (
            <span className={styles.moreClips}>+{clips.length - 4} more stored locally</span>
          )}
        </div>
      )}
    </div>
  );
}
