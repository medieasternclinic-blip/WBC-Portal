import { useCallback, useEffect, useState } from 'react';

export type MicPermissionState =
  | 'granted'
  | 'denied'
  | 'prompt'
  | 'unsupported'
  | 'unknown';

export type MicPermissionErrorKind =
  | 'denied'
  | 'not-found'
  | 'frame-blocked'
  | 'unsupported'
  | 'other';

export interface MicPermissionResult {
  granted: boolean;
  state: MicPermissionState;
  errorKind?: MicPermissionErrorKind;
  errorMessage?: string;
}

const SYNC_EVENT = 'wbc:mic-permission-changed';

interface SyncDetail {
  state: MicPermissionState;
  errorKind?: MicPermissionErrorKind;
}

function broadcastPermissionChange(detail: SyncDetail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<SyncDetail>(SYNC_EVENT, { detail }));
}

export function isEmbeddedFrame(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isMicApiSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function')
  );
}

/**
 * Queries current browser microphone permission state without opening any prompt.
 */
export async function queryMicPermission(): Promise<MicPermissionState> {
  if (!isMicApiSupported()) {
    return 'unsupported';
  }
  if (typeof navigator.permissions?.query !== 'function') {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    });
    if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
      return status.state;
    }
    return 'unknown';
  } catch {
    // Safari and some embedded browsers reject querying 'microphone'
    return 'unknown';
  }
}

/**
 * Triggers the native browser microphone permission dialog via getUserMedia,
 * then immediately stops temporary tracks so the mic indicator turns off.
 */
export async function requestMicPermission(): Promise<MicPermissionResult> {
  if (!isMicApiSupported()) {
    const res: MicPermissionResult = {
      granted: false,
      state: 'unsupported',
      errorKind: 'unsupported',
      errorMessage: 'Microphone access is not supported in this browser.',
    };
    broadcastPermissionChange({ state: res.state, errorKind: res.errorKind });
    return res;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    const res: MicPermissionResult = { granted: true, state: 'granted' };
    broadcastPermissionChange({ state: 'granted' });
    return res;
  } catch (err) {
    const name = err instanceof DOMException || err instanceof Error ? err.name : '';
    const msg = err instanceof Error ? err.message : '';
    const embedded = isEmbeddedFrame();

    let state: MicPermissionState = 'denied';
    let errorKind: MicPermissionErrorKind = 'denied';
    let errorMessage =
      'Microphone permission is blocked. Please allow microphone access in your browser.';

    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      state = 'unknown';
      errorKind = 'not-found';
      errorMessage = 'No microphone was found on this device.';
    } else if (
      name === 'SecurityError' ||
      /permissions? policy|feature policy|disallowed by/i.test(msg)
    ) {
      state = 'denied';
      errorKind = 'frame-blocked';
      errorMessage = 'Microphone access is restricted in this embedded view. Open the app in a new tab.';
    } else if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      state = 'denied';
      errorKind = embedded ? 'frame-blocked' : 'denied';
      errorMessage = embedded
        ? 'Microphone permission was blocked. Allow it in your browser settings or open the app in a new tab.'
        : 'Microphone permission was denied. Please allow microphone access in your browser settings.';
    } else {
      state = 'unknown';
      errorKind = 'other';
      errorMessage = msg || 'Could not access the microphone. Please check your device settings.';
    }

    broadcastPermissionChange({ state, errorKind });
    return { granted: false, state, errorKind, errorMessage };
  }
}

/**
 * Shared React hook keeping all voice buttons and recorders in sync when
 * microphone permission is granted, denied, or reset in browser settings.
 */
export function useMicPermission() {
  const [state, setState] = useState<MicPermissionState>(() =>
    isMicApiSupported() ? 'unknown' : 'unsupported'
  );
  const [errorKind, setErrorKind] = useState<MicPermissionErrorKind | undefined>(undefined);
  const [isChecking, setIsChecking] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  const markState = useCallback((next: MicPermissionState, nextErrorKind?: MicPermissionErrorKind) => {
    setState(next);
    setErrorKind(next === 'granted' ? undefined : nextErrorKind);
    broadcastPermissionChange({
      state: next,
      errorKind: next === 'granted' ? undefined : nextErrorKind,
    });
  }, []);

  const refresh = useCallback(async () => {
    setIsChecking(true);
    try {
      const next = await queryMicPermission();
      if (next !== 'unknown') {
        setState(next);
        if (next === 'granted') {
          setErrorKind(undefined);
        }
        broadcastPermissionChange({ state: next });
      }
      return next;
    } finally {
      setIsChecking(false);
    }
  }, []);

  const request = useCallback(async () => {
    setIsRequesting(true);
    try {
      const result = await requestMicPermission();
      setState(result.state);
      setErrorKind(result.errorKind);
      return result;
    } finally {
      setIsRequesting(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let statusObj: PermissionStatus | null = null;
    let handleChange: (() => void) | null = null;

    if (!isMicApiSupported()) {
      setState('unsupported');
      return;
    }

    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<SyncDetail>;
      if (!active || !custom.detail) return;
      setState(custom.detail.state);
      if (custom.detail.state === 'granted') {
        setErrorKind(undefined);
      } else if (custom.detail.errorKind) {
        setErrorKind(custom.detail.errorKind);
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);

    if (typeof navigator.permissions?.query === 'function') {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          if (!active) return;
          statusObj = status;
          const mapped: MicPermissionState =
            status.state === 'granted' || status.state === 'denied' || status.state === 'prompt'
              ? status.state
              : 'unknown';
          setState(mapped);
          handleChange = () => {
            if (!active) return;
            const next: MicPermissionState =
              status.state === 'granted' || status.state === 'denied' || status.state === 'prompt'
                ? status.state
                : 'unknown';
            setState(next);
            if (next === 'granted') setErrorKind(undefined);
            broadcastPermissionChange({ state: next });
          };
          status.addEventListener('change', handleChange);
        })
        .catch(() => {
          if (active) setState('unknown');
        });
    }

    return () => {
      active = false;
      window.removeEventListener(SYNC_EVENT, handleSync);
      if (statusObj && handleChange) {
        statusObj.removeEventListener('change', handleChange);
      }
    };
  }, []);

  return {
    state,
    errorKind,
    isChecking,
    isRequesting,
    request,
    refresh,
    markState,
  };
}
