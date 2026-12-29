import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioLines, Loader2, Mic, Send, Square, Trash2 } from 'lucide-react';
import { MicPermissionModal } from './MicPermissionModal';
import { isEmbeddedFrame, type MicPermissionErrorKind, useMicPermission } from './useMicPermission';

export interface RecordedVoiceNote {
  blob: Blob;
  mimeType: string;
  durationSec: number;
}

interface VoiceMessageRecorderProps {
  /** Called with the compressed audio blob when user confirms Send. */
  onSendVoiceNote: (note: RecordedVoiceNote) => Promise<void>;
  onError?: (message: string) => void;
  disabled?: boolean;
  maxDurationSec?: number;
  maxBytes?: number;
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function normalizeAudioMime(rawMime: string): string {
  const base = rawMime.split(';')[0].trim().toLowerCase();
  if (base === 'audio/mp4' || base === 'audio/x-m4a') return 'audio/mp4';
  if (base === 'audio/ogg') return 'audio/ogg';
  if (base === 'audio/mpeg' || base === 'audio/mp3') return 'audio/mpeg';
  return 'audio/webm';
}

export function formatVoiceDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Compact free-tier voice message recorder for WBC Community lounges.
 * Uses MediaRecorder with ~24 kbps compression so 90s stays safely below 512 KB.
 */
export function VoiceMessageRecorder({
  onSendVoiceNote,
  onError,
  disabled = false,
  maxDurationSec = 90,
  maxBytes = 500_000,
}: VoiceMessageRecorderProps) {
  const [phase, setPhase] = useState<'idle' | 'recording' | 'preview' | 'uploading'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recorded, setRecorded] = useState<RecordedVoiceNote | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [localErrorKind, setLocalErrorKind] = useState<MicPermissionErrorKind | undefined>(
    undefined
  );
  const micPerm = useMicPermission();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const releaseStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearPreview = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setRecorded(null);
    setElapsedSec(0);
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      releaseStream();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopRecording = useCallback(() => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
  }, []);

  const startRecording = async () => {
    if (disabled || phase !== 'idle') return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setLocalErrorKind('unsupported');
      setPermModalOpen(true);
      onError?.('Voice recording is not supported in this browser.');
      return;
    }

    if (micPerm.state === 'denied') {
      setLocalErrorKind(micPerm.errorKind || (isEmbeddedFrame() ? 'frame-blocked' : 'denied'));
      setPermModalOpen(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setLocalErrorKind(undefined);
      micPerm.markState('granted');
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeCandidate = pickSupportedAudioMime();
      const options: MediaRecorderOptions = {
        audioBitsPerSecond: 24000,
        ...(mimeCandidate ? { mimeType: mimeCandidate } : {}),
      };
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setElapsedSec(0);
      setPhase('recording');

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const dur = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        const finalMime = normalizeAudioMime(recorder.mimeType || mimeCandidate || 'audio/webm');
        const blob = new Blob(chunksRef.current, { type: finalMime });
        releaseStream();
        mediaRecorderRef.current = null;

        if (blob.size < 200) {
          onError?.('Recording was too short. Please try again.');
          setPhase('idle');
          return;
        }
        if (blob.size > maxBytes) {
          onError?.(
            `Voice note exceeds the ${Math.round(maxBytes / 1024)} KB free-tier limit. Please record a shorter message.`
          );
          setPhase('idle');
          return;
        }

        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        setRecorded({ blob, mimeType: finalMime, durationSec: Math.min(dur, maxDurationSec) });
        setElapsedSec(Math.min(dur, maxDurationSec));
        setPhase('preview');
      };

      recorder.start(250);
      timerRef.current = window.setInterval(() => {
        const sec = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsedSec(sec);
        if (sec >= maxDurationSec) {
          stopRecording();
        }
      }, 250);
    } catch (err) {
      releaseStream();
      setPhase('idle');
      const name = err instanceof DOMException || err instanceof Error ? err.name : '';
      const msg = err instanceof Error ? err.message : '';
      let kind: MicPermissionErrorKind = 'denied';
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        kind = 'not-found';
      } else if (
        name === 'SecurityError' ||
        /permissions? policy|feature policy|disallowed by/i.test(msg)
      ) {
        kind = 'frame-blocked';
      } else if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        kind = isEmbeddedFrame() ? 'frame-blocked' : 'denied';
      } else {
        kind = 'other';
      }
      setLocalErrorKind(kind);
      micPerm.markState(kind === 'not-found' || kind === 'other' ? 'unknown' : 'denied', kind);
      setPermModalOpen(true);
      onError?.('Microphone access is required to record a voice message.');
    }
  };

  const handleCancel = () => {
    if (phase === 'recording') {
      const rec = mediaRecorderRef.current;
      if (rec) {
        rec.onstop = null;
        try {
          rec.stop();
        } catch {
          // Ignore stop errors
        }
      }
      mediaRecorderRef.current = null;
      releaseStream();
    }
    clearPreview();
    setPhase('idle');
  };

  const handleSend = async () => {
    if (!recorded || phase !== 'preview') return;
    setPhase('uploading');
    try {
      await onSendVoiceNote(recorded);
      clearPreview();
      setPhase('idle');
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Could not send voice message.');
      setPhase('preview');
    }
  };

  if (phase === 'idle') {
    return (
      <>
        <button
          type="button"
          disabled={disabled}
          onClick={() => void startRecording()}
          title={
            micPerm.state === 'denied'
              ? 'Microphone blocked — click to allow permission'
              : 'Record voice message (max 90s · free tier)'
          }
          aria-label="Record voice message"
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0 disabled:opacity-40 ${
            micPerm.state === 'denied'
              ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300'
              : 'bg-[#0a1b34]/10 hover:bg-[#0a1b34] text-[#0a1b34] hover:text-[#fccd6f] border-[#0a1b34]/20'
          }`}
        >
          <AudioLines className="w-4 h-4" />
        </button>
        <MicPermissionModal
          open={permModalOpen}
          onClose={() => setPermModalOpen(false)}
          state={micPerm.state}
          errorKind={localErrorKind || micPerm.errorKind}
          isRequesting={micPerm.isRequesting}
          isChecking={micPerm.isChecking}
          onRequest={micPerm.request}
          onRefresh={micPerm.refresh}
          onGranted={() => {
            setLocalErrorKind(undefined);
            void startRecording();
          }}
        />
      </>
    );
  }

  if (phase === 'recording') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-300 text-rose-700 shrink-0">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
        <span className="text-xs font-bold tabular-nums">{formatVoiceDuration(elapsedSec)}</span>
        <span className="hidden sm:inline text-[10px] font-semibold">Recording...</span>
        <button
          type="button"
          onClick={handleCancel}
          title="Discard recording"
          className="p-1 rounded-full hover:bg-rose-200/70 text-rose-700 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={stopRecording}
          title="Stop & preview"
          className="w-7 h-7 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer"
        >
          <Square className="w-3 h-3 fill-current" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#0a1b34]/5 border border-[#c59b38]/60 max-w-full shrink-0">
      <Mic className="w-3.5 h-3.5 text-[#9f791e] shrink-0 hidden sm:inline" />
      {previewUrl && (
        <audio controls src={previewUrl} className="h-7 w-36 sm:w-44" preload="metadata" />
      )}
      <span className="text-[10px] font-bold text-[#0a1b34] tabular-nums shrink-0">
        {formatVoiceDuration(elapsedSec)}
      </span>
      <button
        type="button"
        disabled={phase === 'uploading'}
        onClick={handleCancel}
        title="Discard voice message"
        className="p-1 rounded-full hover:bg-rose-100 text-rose-600 cursor-pointer shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        disabled={phase === 'uploading'}
        onClick={() => void handleSend()}
        title="Send voice message"
        className="px-2.5 h-7 rounded-full bg-[#0a1b34] hover:bg-[#132c52] text-[#fccd6f] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
      >
        {phase === 'uploading' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Send className="w-3 h-3" />
        )}
        <span>Send</span>
      </button>
    </div>
  );
}
