import { useCallback, useEffect, useState } from 'react';

const URDU_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

export function detectSpeechLang(text: string): 'ur-PK' | 'en-US' {
  return URDU_ARABIC_RE.test(text) ? 'ur-PK' : 'en-US';
}

function pickBestVoice(lang: 'ur-PK' | 'en-US'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (lang === 'ur-PK') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'ur-pk') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

/**
 * Free browser Text-to-Speech (Loudspeaker / Read Aloud) hook for chat messages.
 * Automatically picks Urdu or English voice based on message text script.
 */
export function useSpeechSpeaker() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const ok = typeof window !== 'undefined' && 'speechSynthesis' in window;
    setSupported(ok);
    if (!ok) return;

    // Preload voices in browsers that populate them asynchronously
    try {
      window.speechSynthesis.getVoices();
    } catch {
      // Ignore
    }

    return () => {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (id: string, rawText: string, onError?: (msg: string) => void) => {
      const text = rawText.trim();
      if (!text) return;

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onError?.('Loudspeaker read-aloud is not supported in this browser.');
        return;
      }

      if (speakingId === id) {
        stop();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const lang = detectSpeechLang(text);
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.rate = lang === 'ur-PK' ? 0.95 : 1.0;
        utter.volume = 1.0;

        const voice = pickBestVoice(lang);
        if (voice) utter.voice = voice;

        utter.onend = () => {
          setSpeakingId((prev) => (prev === id ? null : prev));
        };
        utter.onerror = () => {
          setSpeakingId((prev) => (prev === id ? null : prev));
        };

        setSpeakingId(id);
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeakingId(null);
        onError?.('Could not play message aloud. Please check device speaker volume.');
      }
    },
    [speakingId, stop]
  );

  return {
    supported,
    speakingId,
    isSpeaking: speakingId !== null,
    speak,
    stop,
  };
}
