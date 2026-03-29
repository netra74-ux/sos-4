import { useState, useRef, useCallback, useEffect } from 'react';

export interface EvidenceClip {
  id: string;
  type: 'audio' | 'video';
  startTime: string;
  durationMs: number;
  sizeKB: number;
  location: string;
  uploaded: boolean;
  blobUrl?: string;
}

export interface EvidenceState {
  clips: EvidenceClip[];
  isRecording: boolean;
  recordingType: 'audio' | 'video' | null;
  pendingUpload: number;
  hasPermission: boolean;
}

const STORE_KEY = 'guardian_evidence_clips';

function loadClips(): EvidenceClip[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as EvidenceClip[]) : [];
  } catch { return []; }
}

function saveClips(clips: EvidenceClip[]) {
  try {
    // Only save metadata, not blob URLs
    const meta = clips.map(({ blobUrl: _, ...c }) => c);
    localStorage.setItem(STORE_KEY, JSON.stringify(meta));
  } catch { /* ignore */ }
}

export function useEvidence() {
  const [state, setState] = useState<EvidenceState>({
    clips: loadClips(),
    isRecording: false,
    recordingType: null,
    pendingUpload: 0,
    hasPermission: false,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<string>('');
  const locationRef = useRef<string>('Unknown Location');

  // Check permissions on mount
  useEffect(() => {
    navigator.permissions
      ?.query({ name: 'microphone' as PermissionName })
      .then((result) => {
        setState((prev) => ({ ...prev, hasPermission: result.state === 'granted' }));
        result.onchange = () => {
          setState((prev) => ({ ...prev, hasPermission: result.state === 'granted' }));
        };
      })
      .catch(() => { /* ignore */ });
  }, []);

  const startRecording = useCallback(async (type: 'audio' | 'video', location: string) => {
    try {
      const constraints = type === 'video'
        ? { video: true, audio: true }
        : { audio: true };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      chunksRef.current = [];
      startTimeRef.current = new Date().toISOString();
      locationRef.current = location;

      const mimeType = type === 'video' ? 'video/webm' : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported(mimeType) ? mimeType : '' });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const blobUrl = URL.createObjectURL(blob);
        const durationMs = Date.now() - new Date(startTimeRef.current).getTime();
        const sizeKB = Math.round(blob.size / 1024);

        const clip: EvidenceClip = {
          id: Date.now().toString(),
          type,
          startTime: startTimeRef.current,
          durationMs,
          sizeKB,
          location: locationRef.current,
          uploaded: false,
          blobUrl,
        };

        setState((prev) => {
          const updated = [clip, ...prev.clips];
          saveClips(updated);
          return {
            ...prev,
            clips: updated,
            isRecording: false,
            recordingType: null,
            pendingUpload: updated.filter((c) => !c.uploaded).length,
          };
        });

        // Simulate upload when online
        if (navigator.onLine) {
          setTimeout(() => {
            setState((prev) => {
              const updated = prev.clips.map((c) => c.id === clip.id ? { ...c, uploaded: true } : c);
              saveClips(updated);
              return { ...prev, clips: updated, pendingUpload: updated.filter((c) => !c.uploaded).length };
            });
          }, 3000);
        }
      };

      recorder.start(1000); // Collect data every 1s
      mediaRecorderRef.current = recorder;

      setState((prev) => ({
        ...prev,
        isRecording: true,
        recordingType: type,
        hasPermission: true,
      }));
    } catch {
      // Permission denied or device unavailable — fail gracefully
      setState((prev) => ({ ...prev, hasPermission: false }));
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setState((prev) => ({ ...prev, isRecording: false, recordingType: null }));
  }, []);

  const deleteClip = useCallback((id: string) => {
    setState((prev) => {
      const clip = prev.clips.find((c) => c.id === id);
      if (clip?.blobUrl) URL.revokeObjectURL(clip.blobUrl);
      const updated = prev.clips.filter((c) => c.id !== id);
      saveClips(updated);
      return { ...prev, clips: updated, pendingUpload: updated.filter((c) => !c.uploaded).length };
    });
  }, []);

  // Auto-stop recording on unmount
  useEffect(() => {
    return () => { stopRecording(); };
  }, [stopRecording]);

  return { state, startRecording, stopRecording, deleteClip };
}
