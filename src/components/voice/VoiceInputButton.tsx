import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, ShieldAlert, Square } from 'lucide-react';
import { MicPermissionModal } from './MicPermissionModal';
import { isEmbeddedFrame, useMicPermission } from './useMicPermission';

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  0: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export type VoiceDictationLang = 'ur-PK' | 'en-US';

interface VoiceInputButtonProps {
  /** Called whenever finalized speech text is recognized. */
  onTranscript: (text: string) => void;
  /** Optional error callback so parent can show inline toast/banner. */
  onError?: (message: string) => void;
  /** Preferred initial language (falls back to user toggle). */
  preferredLang?: VoiceDictationLang;
  /** Visual variant for light inputs (Chat) vs dark Navy inputs (AI Agents). */
  theme?: 'light' | 'dark';
  /** Compact size for thread drawers. */
  size?: 'sm' | 'md';
  disabled?: boolean;
  showLangToggle?: boolean;
}

/**
 * Browser Speech-to-Text voice input (Urdu ur-PK & English en-US).
 * Includes a clickable microphone permission control that opens the browser prompt
 * or displays a clear bilingual unblock dialog when access is denied.
 */
export function VoiceInputButton({
  onTranscript,
  onError,
  preferredLang = 'ur-PK',
  theme = 'light',
  size = 'md',
  disabled = false,
  showLangToggle = true,
}: VoiceInputButtonProps) {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<VoiceDictationLang>(preferredLang);
  const [interim, setInterim] = useState('');
  const [permModalOpen, setPermModalOpen] = useState(false);
  const startAfterGrantRef = useRef(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);
  const micPerm = useMicPermission();

  onTranscriptRef.current = onTranscript;
  onErrorRef.current = onError;

  useEffect(() => {
    setSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    setLang(preferredLang);
  }, [preferredLang]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    recognitionRef.current = null;
    setListening(false);
    setInterim('');
  }, []);

  const startRecognition = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setPermModalOpen(true);
      onErrorRef.current?.(
        'Voice typing is not supported in this browser. Please use Chrome, Edge, or Safari.'
      );
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const chunk = result[0]?.transcript || '';
          if (result.isFinal) {
            finalText += chunk;
          } else {
            interimText += chunk;
          }
        }
        if (finalText.trim()) {
          onTranscriptRef.current(finalText.trim());
        }
        setInterim(interimText.trim());
      };

      recognition.onerror = (event) => {
        const code = event.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          startAfterGrantRef.current = true;
          micPerm.markState('denied', isEmbeddedFrame() ? 'frame-blocked' : 'denied');
          setPermModalOpen(true);
          onErrorRef.current?.(
            'Microphone permission denied. Click Allow Mic to enable voice typing.'
          );
        } else if (code === 'no-speech') {
          // Benign pause while dictating
        } else if (code !== 'aborted') {
          onErrorRef.current?.('Voice typing stopped. Please try again.');
        }
        setListening(false);
        setInterim('');
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setListening(false);
        setInterim('');
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      startAfterGrantRef.current = true;
      setPermModalOpen(true);
      onErrorRef.current?.('Could not start voice input. Please check microphone permissions.');
      setListening(false);
    }
  }, [lang, micPerm]);

  const toggleListening = useCallback(async () => {
    if (disabled) return;
    if (listening) {
      stopListening();
      return;
    }

    if (!getSpeechRecognitionCtor()) {
      setPermModalOpen(true);
      onErrorRef.current?.(
        'Voice typing is not supported in this browser. Please use Chrome, Edge, or Safari.'
      );
      return;
    }

    if (micPerm.state === 'denied' || micPerm.state === 'unsupported') {
      startAfterGrantRef.current = true;
      setPermModalOpen(true);
      return;
    }

    if (micPerm.state === 'prompt' || micPerm.state === 'unknown') {
      const result = await micPerm.request();
      if (!result.granted) {
        startAfterGrantRef.current = true;
        setPermModalOpen(true);
        if (result.errorMessage) onErrorRef.current?.(result.errorMessage);
        return;
      }
    }

    startRecognition();
  }, [disabled, listening, micPerm, startRecognition, stopListening]);

  const handlePermissionClick = useCallback(async () => {
    if (disabled) return;
    startAfterGrantRef.current = false;

    if (micPerm.state === 'denied' || micPerm.state === 'unsupported') {
      setPermModalOpen(true);
      return;
    }

    const result = await micPerm.request();
    if (!result.granted) {
      setPermModalOpen(true);
    }
  }, [disabled, micPerm]);

  const btnDim = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10';
  const iconDim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  const idleClass =
    theme === 'dark'
      ? 'bg-[#0a1b34] text-[#ebd189] border-white/20 hover:border-[#c59b38] hover:bg-[#142c52]'
      : 'bg-slate-100 text-[#0a1b34] border-slate-200 hover:bg-[#fccd6f]/25 hover:border-[#c59b38]';

  const langBtnClass =
    theme === 'dark'
      ? 'bg-[#0a1b34] text-[#ebd189] border-white/20 hover:border-[#c59b38]'
      : 'bg-slate-100 text-[#0a1b34] border-slate-200 hover:border-[#c59b38]';

  const permNeedsAttention = micPerm.state !== 'granted';
  const isDenied = micPerm.state === 'denied';
  const permBtnClass = isDenied
    ? theme === 'dark'
      ? 'bg-rose-500/20 text-rose-200 border-rose-400/50 hover:bg-rose-500/30'
      : 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
    : theme === 'dark'
    ? 'bg-[#c59b38]/20 text-[#ebd189] border-[#c59b38]/55 hover:bg-[#c59b38]/30'
    : 'bg-amber-50 text-[#7a5a12] border-amber-300 hover:bg-amber-100';

  const modalNode = (
    <MicPermissionModal
      open={permModalOpen}
      onClose={() => {
        setPermModalOpen(false);
        startAfterGrantRef.current = false;
      }}
      state={micPerm.state}
      errorKind={micPerm.errorKind}
      isRequesting={micPerm.isRequesting}
      isChecking={micPerm.isChecking}
      onRequest={micPerm.request}
      onRefresh={micPerm.refresh}
      onGranted={() => {
        if (startAfterGrantRef.current) {
          startAfterGrantRef.current = false;
          startRecognition();
        }
      }}
    />
  );

  if (!supported) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setPermModalOpen(true);
            onErrorRef.current?.(
              'Voice typing requires Chrome, Edge, or Safari with microphone support.'
            );
          }}
          title="Voice typing unavailable — click for details"
          className={`${btnDim} rounded-full flex items-center justify-center border opacity-60 hover:opacity-100 cursor-pointer shrink-0 ${idleClass}`}
        >
          <MicOff className={iconDim} />
        </button>
        {modalNode}
      </>
    );
  }

  return (
    <div className="relative inline-flex items-center gap-1 shrink-0">
      {permNeedsAttention && !listening && (
        <button
          type="button"
          disabled={disabled || micPerm.isRequesting}
          onClick={() => void handlePermissionClick()}
          title={
            isDenied
              ? 'Microphone permission blocked — click to open permission help'
              : 'Click to open microphone permission popup'
          }
          aria-label="Open microphone permission"
          className={`h-7 ${
            showLangToggle && size === 'md' ? 'px-1.5 sm:px-2' : 'w-7 justify-center'
          } rounded-full border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 shrink-0 ${permBtnClass}`}
        >
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          {showLangToggle && size === 'md' && (
            <span className="hidden sm:inline whitespace-nowrap">
              {isDenied ? 'Mic Blocked' : 'Allow Mic'}
            </span>
          )}
        </button>
      )}
      {showLangToggle && (
        <button
          type="button"
          disabled={listening || disabled}
          onClick={() => setLang((prev) => (prev === 'ur-PK' ? 'en-US' : 'ur-PK'))}
          title={`Voice dictation language: ${lang === 'ur-PK' ? 'Urdu (Pakistan)' : 'English (US)'}. Click to switch.`}
          className={`px-1.5 py-1 rounded-md border text-[9px] font-bold tracking-wide cursor-pointer disabled:opacity-50 transition-colors ${langBtnClass}`}
        >
          {lang === 'ur-PK' ? 'UR' : 'EN'}
        </button>
      )}
      <button
        type="button"
        disabled={disabled || micPerm.isRequesting}
        onClick={() => void toggleListening()}
        aria-label={listening ? 'Stop voice typing' : 'Start voice typing'}
        title={
          listening
            ? `Listening (${lang === 'ur-PK' ? 'Urdu' : 'English'})... Click to stop`
            : `Voice to Text (${lang === 'ur-PK' ? 'Urdu' : 'English'})`
        }
        className={`${btnDim} rounded-full flex items-center justify-center border transition-all cursor-pointer shrink-0 disabled:opacity-40 ${
          listening
            ? 'bg-rose-600 text-white border-rose-500 shadow-[0_0_0_4px_rgba(225,29,72,0.25)] animate-pulse'
            : idleClass
        }`}
      >
        {listening ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className={iconDim} />}
      </button>
      {listening && (
        <div
          dir={lang === 'ur-PK' ? 'rtl' : 'ltr'}
          className={`absolute bottom-full mb-2 right-0 z-30 max-w-[240px] px-3 py-1.5 rounded-lg text-[11px] font-medium shadow-lg border whitespace-nowrap truncate ${
            theme === 'dark'
              ? 'bg-[#0a1b34] text-[#ebd189] border-[#c59b38]/60'
              : 'bg-[#0a1b34] text-white border-[#c59b38]'
          }`}
        >
          <span className="inline-block w-2 h-2 rounded-full bg-rose-500 mr-1.5 animate-pulse" />
          {interim || (lang === 'ur-PK' ? 'سن رہا ہوں... بولیں' : 'Listening... speak now')}
        </div>
      )}
      {modalNode}
    </div>
  );
}
