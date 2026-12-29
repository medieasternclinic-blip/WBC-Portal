import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  isEmbeddedFrame,
  type MicPermissionErrorKind,
  type MicPermissionResult,
  type MicPermissionState,
} from './useMicPermission';

interface MicPermissionModalProps {
  open: boolean;
  onClose: () => void;
  state: MicPermissionState;
  errorKind?: MicPermissionErrorKind;
  isRequesting: boolean;
  isChecking: boolean;
  onRequest: () => Promise<MicPermissionResult>;
  onRefresh: () => Promise<MicPermissionState>;
  onGranted?: () => void;
}

/**
 * Portal modal giving users a one-click microphone permission prompt button,
 * clear bilingual (EN/UR) unblock instructions, and a safe new-tab link if embedded.
 */
export function MicPermissionModal({
  open,
  onClose,
  state,
  errorKind,
  isRequesting,
  isChecking,
  onRequest,
  onRefresh,
  onGranted,
}: MicPermissionModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const embedded = isEmbeddedFrame();
  const isGranted = state === 'granted';
  const isBlocked = state === 'denied' || errorKind === 'denied' || errorKind === 'frame-blocked';
  const isNotFound = errorKind === 'not-found';
  const isUnsupported = state === 'unsupported' || errorKind === 'unsupported';

  const handleRequestClick = async () => {
    const result = await onRequest();
    if (result.granted) {
      onClose();
      onGranted?.();
    }
  };

  const handleRefreshClick = async () => {
    const next = await onRefresh();
    if (next === 'granted') {
      onClose();
      onGranted?.();
    }
  };

  const appUrl = typeof window !== 'undefined' ? window.location.href : '';

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#050f1e]/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wbc-mic-perm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#0a1b34] border border-[#c59b38]/55 shadow-2xl text-white overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close microphone permission dialog"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6">
          <div className="flex items-center gap-3 mb-4 pr-8">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                isGranted
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                  : isBlocked || isNotFound || isUnsupported
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                  : 'bg-[#c59b38]/20 border-[#c59b38]/60 text-[#ebd189]'
              }`}
            >
              {isGranted ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : isUnsupported || isNotFound ? (
                <MicOff className="w-6 h-6" />
              ) : isBlocked ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <Mic className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 id="wbc-mic-perm-title" className="text-base font-bold text-[#ebd189]">
                {isGranted
                  ? 'Microphone Enabled'
                  : isUnsupported
                  ? 'Browser Not Supported'
                  : isNotFound
                  ? 'No Microphone Found'
                  : isBlocked
                  ? 'Microphone Permission Blocked'
                  : 'Allow Microphone Access'}
              </h2>
              <p dir="rtl" className="text-xs text-slate-300 mt-0.5 font-medium">
                {isGranted
                  ? 'مائیکروفون کی اجازت فعال ہے'
                  : isUnsupported
                  ? 'یہ براؤزر وائس سپورٹ نہیں کرتا'
                  : isNotFound
                  ? 'کوئی مائیکروفون نہیں ملا'
                  : isBlocked
                  ? 'مائیکروفون کی اجازت بلاک ہے'
                  : 'مائیکروفون کی اجازت دیں'}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs leading-relaxed text-slate-200">
            {isGranted && (
              <>
                <p>Your microphone is ready for voice-to-text typing and voice messages.</p>
                <p dir="rtl" className="text-slate-300">
                  آپ کا مائیکروفون وائس ٹائپنگ اور وائس میسج ریکارڈنگ کے لیے تیار ہے۔
                </p>
              </>
            )}

            {!isGranted && !isBlocked && !isNotFound && !isUnsupported && (
              <>
                <p>
                  Click the button below to open your browser&apos;s microphone permission popup so
                  you can speak messages in Chat, Community, and AI Agents.
                </p>
                <p dir="rtl" className="text-slate-300">
                  نیچے دیے گئے بٹن پر کلک کریں تاکہ براؤزر کا مائیکروفون پرمیشن باکس کھل جائے اور آپ
                  بول کر پیغام لکھ یا ریکارڈ کر سکیں۔
                </p>
              </>
            )}

            {isBlocked && (
              <>
                <p>
                  {errorKind === 'frame-blocked' || embedded
                    ? 'The browser blocked the microphone popup here. Either allow it in your browser site settings or open the portal in a new browser tab.'
                    : 'Your browser has previously blocked microphone access for this site.'}
                </p>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#ebd189]">
                    How to allow (اجازت دینے کا طریقہ):
                  </div>
                  <ol className="list-decimal list-inside text-[11px] text-slate-200 space-y-1">
                    <li>Click the Lock / Settings icon next to the browser address bar.</li>
                    <li>
                      Set <strong className="text-white">Microphone</strong> to{' '}
                      <strong className="text-emerald-300">Allow</strong>.
                    </li>
                    <li>Click &ldquo;Check Again&rdquo; below to start speaking.</li>
                  </ol>
                  <p dir="rtl" className="text-[11px] text-slate-300 pt-1 border-t border-white/10">
                    ایڈریس بار کے ساتھ لاک/سیٹنگ آئیکن پر کلک کریں، Microphone کو Allow پر سیٹ کریں،
                    اور پھر نیچے &ldquo;دوبارہ چیک کریں&rdquo; پر کلک کریں۔
                  </p>
                </div>
              </>
            )}

            {isNotFound && (
              <>
                <p>No microphone was detected. Connect a mic or headset and try again.</p>
                <p dir="rtl" className="text-slate-300">
                  کوئی مائیکروفون نہیں ملا۔ برائے مہربانی مائیک یا ہیڈسیٹ لگا کر دوبارہ کوشش کریں۔
                </p>
              </>
            )}

            {isUnsupported && (
              <>
                <p>
                  Voice typing and recording work best in the latest Chrome, Edge, or Safari
                  browsers over HTTPS.
                </p>
                <p dir="rtl" className="text-slate-300">
                  وائس ٹائپنگ اور ریکارڈنگ کے لیے Chrome، Edge یا Safari براؤزر استعمال کریں۔
                </p>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2">
            {!isGranted && !isUnsupported && (
              <button
                type="button"
                disabled={isRequesting}
                onClick={() => void handleRequestClick()}
                className="w-full h-11 rounded-xl bg-[#c59b38] hover:bg-[#ebd189] disabled:opacity-60 text-[#050f1e] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isRequesting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
                <span>
                  {isBlocked
                    ? 'Try Permission Popup Again / دوبارہ کوشش'
                    : 'Allow Microphone / مائیک کی اجازت کھولیں'}
                </span>
              </button>
            )}

            {isBlocked && (
              <button
                type="button"
                disabled={isChecking}
                onClick={() => void handleRefreshClick()}
                className="w-full h-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isChecking ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>Check Again / دوبارہ چیک کریں</span>
              </button>
            )}

            {(errorKind === 'frame-blocked' || (isBlocked && embedded)) && appUrl && (
              <a
                href={appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-xl bg-[#132c52] hover:bg-[#1a3a6b] border border-[#c59b38]/40 text-[#ebd189] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in New Tab / نئے ٹیب میں کھولیں</span>
              </a>
            )}

            {isGranted && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGranted?.();
                }}
                className="w-full h-10 rounded-xl bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Continue / جاری رکھیں</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              Close / بند کریں
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
