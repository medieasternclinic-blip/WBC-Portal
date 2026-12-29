import { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, Volume2 } from 'lucide-react';
import { formatVoiceDuration } from './VoiceMessageRecorder';

interface VoiceMessagePlayerProps {
  voiceNoteId: string;
  mimeType: string;
  durationSec: number;
  /** True when rendered inside sender's dark navy bubble. */
  isMine: boolean;
  /** Lazy chunk loader (keeps Firestore read quota low). */
  loadBlob: (voiceNoteId: string, mimeType: string) => Promise<Blob>;
}

const SPEED_OPTIONS = [1, 1.5, 2] as const;

export function VoiceMessagePlayer({
  voiceNoteId,
  mimeType,
  durationSec,
  isMine,
  loadBlob,
}: VoiceMessagePlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(durationSec || 0);
  const [speedIdx, setSpeedIdx] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const ensureLoaded = async (): Promise<string | null> => {
    if (audioUrl) return audioUrl;
    setLoading(true);
    setError(null);
    try {
      const blob = await loadBlob(voiceNoteId, mimeType || 'audio/webm');
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      setAudioUrl(url);
      return url;
    } catch {
      setError('Audio unavailable');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (playing && audio) {
      audio.pause();
      setPlaying(false);
      return;
    }
    const url = await ensureLoaded();
    if (!url || !audioRef.current) return;
    if (audioRef.current.src !== url) {
      audioRef.current.src = url;
    }
    audioRef.current.playbackRate = SPEED_OPTIONS[speedIdx];
    try {
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setError('Could not play audio');
    }
  };

  const handleCycleSpeed = () => {
    const next = (speedIdx + 1) % SPEED_OPTIONS.length;
    setSpeedIdx(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEED_OPTIONS[next];
    }
  };

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
      audioRef.current.currentTime = val;
    }
  };

  const maxDur = Math.max(totalDuration || durationSec || 1, 1);

  return (
    <div
      className={`min-w-[210px] sm:min-w-[245px] max-w-full rounded-xl px-2.5 py-2 flex items-center gap-2.5 border ${
        isMine
          ? 'bg-white/10 border-white/20 text-white'
          : 'bg-slate-50 border-slate-200 text-[#0a1b34]'
      }`}
    >
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setTotalDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
      />

      <button
        type="button"
        disabled={loading}
        onClick={() => void handleTogglePlay()}
        aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors disabled:opacity-60 ${
          isMine
            ? 'bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e]'
            : 'bg-[#0a1b34] hover:bg-[#142c52] text-[#fccd6f]'
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : playing ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-1.5">
          <Volume2 className={`w-3 h-3 shrink-0 ${isMine ? 'text-[#fccd6f]' : 'text-[#9f791e]'}`} />
          <input
            type="range"
            min={0}
            max={maxDur}
            step={0.1}
            value={Math.min(currentTime, maxDur)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Seek voice message"
            className="w-full h-1.5 accent-[#c59b38] cursor-pointer"
          />
        </div>
        <div
          className={`flex items-center justify-between text-[10px] font-semibold tabular-nums ${
            isMine ? 'text-slate-200' : 'text-slate-500'
          }`}
        >
          <span>
            {error
              ? error
              : `${formatVoiceDuration(playing || currentTime > 0 ? currentTime : 0)} / ${formatVoiceDuration(totalDuration || durationSec)}`}
          </span>
          <span className="uppercase text-[9px] opacity-80">Voice</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCycleSpeed}
        title="Playback speed"
        className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 cursor-pointer border ${
          isMine
            ? 'border-white/25 bg-white/10 text-[#fccd6f] hover:bg-white/20'
            : 'border-slate-300 bg-white text-[#0a1b34] hover:border-[#c59b38]'
        }`}
      >
        {SPEED_OPTIONS[speedIdx]}x
      </button>
    </div>
  );
}
