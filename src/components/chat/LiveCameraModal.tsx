import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  CameraOff,
  ExternalLink,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
  SwitchCamera,
  X,
} from 'lucide-react';
import { MAX_CHAT_FILE_BYTES, formatFileSize } from '../../data/chatTypes';
import { isEmbeddedFrame } from '../voice/useMicPermission';

interface LiveCameraModalProps {
  open: boolean;
  onClose: () => void;
  onSendPhoto: (file: File, caption: string) => Promise<void>;
}

async function compressCanvasToJpeg(canvas: HTMLCanvasElement): Promise<File> {
  const attempts: { maxDim: number; quality: number }[] = [
    { maxDim: 1280, quality: 0.78 },
    { maxDim: 1024, quality: 0.65 },
    { maxDim: 840, quality: 0.55 },
    { maxDim: 680, quality: 0.45 },
  ];

  for (const { maxDim, quality } of attempts) {
    const scale = Math.min(1, maxDim / Math.max(canvas.width, canvas.height));
    const target = document.createElement('canvas');
    target.width = Math.max(1, Math.round(canvas.width * scale));
    target.height = Math.max(1, Math.round(canvas.height * scale));
    const ctx = target.getContext('2d');
    if (!ctx) continue;
    ctx.drawImage(canvas, 0, 0, target.width, target.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      target.toBlob((b) => resolve(b), 'image/jpeg', quality)
    );
    if (blob && blob.size > 0 && blob.size <= MAX_CHAT_FILE_BYTES - 10_000) {
      return new File([blob], `wbc-camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
    }
  }

  throw new Error('Captured photo is too large for the 700 KB free-tier limit. Try again.');
}

/**
 * Free-tier live camera modal for WBC International Chat.
 * Captures frames via getUserMedia, compresses to JPEG under 700 KB,
 * and sends via the existing chunked Firestore attachment flow.
 */
export function LiveCameraModal({ open, onClose, onSendPhoto }: LiveCameraModalProps) {
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [streamReady, setStreamReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [frameBlocked, setFrameBlocked] = useState(false);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [sending, setSending] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamReady(false);
  }, []);

  const clearCaptured = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setCapturedFile(null);
  }, [previewUrl]);

  const startCamera = useCallback(
    async (mode: 'user' | 'environment') => {
      stopStream();
      setErrorMsg(null);
      setFrameBlocked(false);

      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMsg('Camera is not supported in this browser. Please use Chrome, Edge, or Safari.');
        return;
      }

      setStarting(true);
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
          });
        } catch {
          // Desktop webcams may reject facingMode: 'environment'
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStreamReady(true);
      } catch (err) {
        const name = err instanceof DOMException || err instanceof Error ? err.name : '';
        const embedded = isEmbeddedFrame();
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setErrorMsg('No camera was found on this device.');
        } else if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          setFrameBlocked(embedded);
          setErrorMsg(
            embedded
              ? 'Camera permission was blocked in this embedded view. Allow camera in browser settings or open the app in a new tab.'
              : 'Camera permission was denied. Please allow camera access in your browser settings.'
          );
        } else {
          setErrorMsg('Could not open camera. Close other apps using the camera and try again.');
        }
      } finally {
        setStarting(false);
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!open) {
      stopStream();
      clearCaptured();
      setCaption('');
      setErrorMsg(null);
      setFrameBlocked(false);
      return;
    }
    void startCamera(facingMode);
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facingMode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sending) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, sending, onClose]);

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const file = await compressCanvasToJpeg(canvas);
      const url = URL.createObjectURL(file);
      stopStream();
      setCapturedFile(file);
      setPreviewUrl(url);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not capture photo.');
    }
  };

  const handleRetake = () => {
    clearCaptured();
    void startCamera(facingMode);
  };

  const handleSend = async () => {
    if (!capturedFile || sending) return;
    setSending(true);
    setErrorMsg(null);
    try {
      await onSendPhoto(capturedFile, caption);
      clearCaptured();
      setCaption('');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send photo.');
    } finally {
      setSending(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;
  const appUrl = typeof window !== 'undefined' ? window.location.href : '';

  return createPortal(
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center bg-[#050f1e]/85 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Live Camera"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#0a1b34] border border-[#c59b38]/55 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-[#ebd189]">
            <Camera className="w-4 h-4" />
            <div>
              <h3 className="text-sm font-bold leading-tight">Live Camera</h3>
              <p dir="rtl" className="text-[10px] text-slate-300 leading-tight">
                لائیو کیمرہ — تصویر کھینچیں اور بھیجیں
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={sending}
            onClick={onClose}
            aria-label="Close camera"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera / Preview Viewport */}
        <div className="relative bg-black flex-1 min-h-[280px] sm:min-h-[340px] flex items-center justify-center overflow-hidden">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Captured photo preview"
              className="w-full h-full max-h-[58vh] object-contain"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full max-h-[58vh] object-cover ${
                facingMode === 'user' ? 'scale-x-[-1]' : ''
              } ${streamReady ? 'opacity-100' : 'opacity-0'}`}
            />
          )}

          {!previewUrl && starting && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#ebd189] text-xs bg-black/70">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Opening camera...</span>
            </div>
          )}

          {!previewUrl && errorMsg && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#071529]/95">
              <CameraOff className="w-10 h-10 text-rose-400" />
              <p className="text-xs text-slate-200 max-w-xs leading-relaxed">{errorMsg}</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void startCamera(facingMode)}
                  className="px-3.5 py-2 rounded-lg bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Try Again</span>
                </button>
                {frameBlocked && appUrl && (
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#ebd189] text-xs font-semibold inline-flex items-center gap-1.5 border border-[#c59b38]/40"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in New Tab</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {capturedFile && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-semibold text-[#ebd189]">
              {formatFileSize(capturedFile.size)} · Ready
            </span>
          )}
        </div>

        {/* Footer Controls */}
        <div className="p-3.5 bg-[#071529] border-t border-white/10 shrink-0">
          {previewUrl ? (
            <div className="space-y-2.5">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={500}
                placeholder="Add a caption (optional)..."
                className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[#c59b38]"
              />
              {errorMsg && <p className="text-[11px] text-rose-300">{errorMsg}</p>}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={sending}
                  onClick={handleRetake}
                  className="px-4 py-2 rounded-xl border border-white/25 text-slate-200 hover:bg-white/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSend()}
                  className="px-5 py-2 rounded-xl bg-[#c59b38] hover:bg-[#ebd189] disabled:opacity-60 text-[#050f1e] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{sending ? 'Sending...' : 'Send Photo'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
                disabled={starting}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                title="Switch front / back camera"
              >
                <SwitchCamera className="w-4 h-4" />
                <span className="hidden sm:inline">Flip</span>
              </button>

              <button
                type="button"
                disabled={!streamReady || starting}
                onClick={() => void handleCapture()}
                aria-label="Capture photo"
                className="w-14 h-14 rounded-full bg-[#c59b38] hover:bg-[#ebd189] disabled:opacity-40 border-4 border-white shadow-lg flex items-center justify-center text-[#050f1e] cursor-pointer transition-transform active:scale-95"
              >
                <Camera className="w-6 h-6" />
              </button>

              <span className="text-[10px] text-slate-400 text-right leading-tight max-w-[90px]">
                Auto-compressed
                <br />
                under 700 KB
              </span>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
