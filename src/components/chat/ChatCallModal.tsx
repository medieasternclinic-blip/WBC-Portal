import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  addCallIceCandidate,
  answerChatCall,
  cleanupCallCandidates,
  createChatCall,
  subscribeChatCall,
  subscribeRemoteIceCandidates,
  updateChatCallStatus,
} from '../../data/chatCallStore';
import type { ChatCallMode, ChatCallRecord, ChatUserPublic } from '../../data/chatTypes';
import { isEmbeddedFrame } from '../voice/useMicPermission';

const FREE_RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function formatCallTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export interface OutgoingCallTarget {
  conversationId: string;
  callee: ChatUserPublic;
  mode: ChatCallMode;
}

interface ChatCallModalProps {
  me: ChatUserPublic;
  outgoing: OutgoingCallTarget | null;
  incoming: ChatCallRecord | null;
  onFinished: () => void;
}

/**
 * 100% Free-tier peer-to-peer WebRTC Voice & Video Call modal.
 * Uses public Google STUN servers + Firestore signaling (no paid call SDKs).
 */
export function ChatCallModal({ me, outgoing, incoming, onFinished }: ChatCallModalProps) {
  const open = Boolean(outgoing || incoming);
  const mode: ChatCallMode = outgoing?.mode || incoming?.mode || 'audio';
  const peerName = outgoing?.callee.displayName || incoming?.callerName || 'WBC Member';
  const peerPhoto = outgoing?.callee.photoUrl || incoming?.callerPhotoUrl || '';

  const [phase, setPhase] = useState<
    'ringing_in' | 'calling' | 'connecting' | 'connected' | 'ended' | 'error'
  >(incoming ? 'ringing_in' : 'calling');
  const [statusNote, setStatusNote] = useState('');
  const [durationSec, setDurationSec] = useState(0);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [camOff, setCamOff] = useState(mode !== 'video');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [remoteHasVideo, setRemoteHasVideo] = useState(false);
  const [showNewTabLink, setShowNewTabLink] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeCallIdRef = useRef<string | null>(null);
  const unsubsRef = useRef<(() => void)[]>([]);
  const addedCandidatesRef = useRef<Set<string>>(new Set());
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteDescSetRef = useRef(false);
  const finalizedRef = useRef(false);
  const ringTimerRef = useRef<number | null>(null);
  const callTimerRef = useRef<number | null>(null);
  const ringAudioCtxRef = useRef<AudioContext | null>(null);
  const ringBeepTimerRef = useRef<number | null>(null);

  const stopRingtone = useCallback(() => {
    if (ringBeepTimerRef.current !== null) {
      window.clearInterval(ringBeepTimerRef.current);
      ringBeepTimerRef.current = null;
    }
    if (ringAudioCtxRef.current) {
      void ringAudioCtxRef.current.close().catch(() => {});
      ringAudioCtxRef.current = null;
    }
  }, []);

  const startRingtone = useCallback(() => {
    stopRingtone();
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      ringAudioCtxRef.current = ctx;

      const beep = () => {
        if (ctx.state === 'closed') return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 520;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.48);
      };
      beep();
      ringBeepTimerRef.current = window.setInterval(beep, 2200);
    } catch {
      // Autoplay policies may block ringing until user clicks
    }
  }, [stopRingtone]);

  const teardownMediaAndPeer = useCallback(() => {
    stopRingtone();
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (callTimerRef.current !== null) {
      window.clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
    unsubsRef.current.forEach((fn) => fn());
    unsubsRef.current = [];

    if (pcRef.current) {
      pcRef.current.ontrack = null;
      pcRef.current.onicecandidate = null;
      pcRef.current.onconnectionstatechange = null;
      try {
        pcRef.current.close();
      } catch {
        // Ignore
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
    remoteStreamRef.current = null;
    addedCandidatesRef.current.clear();
    pendingIceRef.current = [];
    remoteDescSetRef.current = false;
  }, [stopRingtone]);

  const finishCall = useCallback(
    async (newStatus: 'ended' | 'declined' | 'missed', note: string) => {
      if (finalizedRef.current) return;
      finalizedRef.current = true;
      const callId = activeCallIdRef.current || incoming?.id || null;
      teardownMediaAndPeer();
      setPhase('ended');
      setStatusNote(note);

      if (callId) {
        await updateChatCallStatus(callId, newStatus);
        void cleanupCallCandidates(callId, me.uid);
      }
      window.setTimeout(() => {
        onFinished();
      }, 900);
    },
    [incoming?.id, me.uid, onFinished, teardownMediaAndPeer]
  );

  const flushPendingIce = useCallback(async () => {
    const pc = pcRef.current;
    if (!pc || !remoteDescSetRef.current) return;
    while (pendingIceRef.current.length > 0) {
      const cand = pendingIceRef.current.shift();
      if (!cand) continue;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch {
        // Ignore late candidates
      }
    }
  }, []);

  const setupPeerConnection = useCallback(
    async (callId: string, myRole: 'caller' | 'callee', callMode: ChatCallMode) => {
      if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') {
        throw new Error('Calling requires Chrome, Edge, or Safari with microphone/camera access.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callMode === 'video' ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } : false,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        await localVideoRef.current.play().catch(() => {});
      }

      const pc = new RTCPeerConnection(FREE_RTC_CONFIG);
      pcRef.current = pc;

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
      if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream;

      pc.ontrack = (event) => {
        event.streams[0]?.getTracks().forEach((t) => {
          remoteStream.addTrack(t);
          if (t.kind === 'video') setRemoteHasVideo(true);
        });
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
          void remoteVideoRef.current.play().catch(() => {});
        }
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = remoteStream;
          void remoteAudioRef.current.play().catch(() => {});
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          void addCallIceCandidate(callId, myRole, me.uid, event.candidate.toJSON());
        }
      };

      pc.onconnectionstatechange = () => {
        const st = pc.connectionState;
        if (st === 'connected') {
          setPhase('connected');
          setStatusNote('Connected');
          stopRingtone();
          if (ringTimerRef.current !== null) {
            window.clearTimeout(ringTimerRef.current);
            ringTimerRef.current = null;
          }
          if (callTimerRef.current === null) {
            callTimerRef.current = window.setInterval(() => {
              setDurationSec((s) => s + 1);
            }, 1000);
          }
        } else if (st === 'failed' || st === 'disconnected') {
          setStatusNote('Connection lost. Free P2P calls work best on standard Wi-Fi/mobile networks.');
        }
      };

      const remoteRole: 'caller' | 'callee' = myRole === 'caller' ? 'callee' : 'caller';
      const unsubIce = subscribeRemoteIceCandidates(callId, remoteRole, (cand, id) => {
        if (addedCandidatesRef.current.has(id)) return;
        addedCandidatesRef.current.add(id);
        if (remoteDescSetRef.current && pcRef.current) {
          void pcRef.current.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
        } else {
          pendingIceRef.current.push(cand);
        }
      });
      unsubsRef.current.push(unsubIce);

      return pc;
    },
    [me.uid, stopRingtone]
  );

  // Start outgoing call
  useEffect(() => {
    if (!outgoing) return;
    finalizedRef.current = false;
    setPhase('calling');
    setStatusNote(`Ringing ${outgoing.callee.displayName}...`);
    setDurationSec(0);
    setCamOff(outgoing.mode !== 'video');
    setRemoteHasVideo(false);
    setShowNewTabLink(false);

    let cancelled = false;
    (async () => {
      try {
        // Reserve local stream & peer first so ICE candidates flow immediately
        if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') {
          throw new Error('Calling requires Chrome, Edge, or Safari.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video:
            outgoing.mode === 'video'
              ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
              : false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          await localVideoRef.current.play().catch(() => {});
        }

        const pc = new RTCPeerConnection(FREE_RTC_CONFIG);
        pcRef.current = pc;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));

        const remoteStream = new MediaStream();
        remoteStreamRef.current = remoteStream;
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
        if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream;

        pc.ontrack = (event) => {
          event.streams[0]?.getTracks().forEach((t) => {
            remoteStream.addTrack(t);
            if (t.kind === 'video') setRemoteHasVideo(true);
          });
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
            void remoteVideoRef.current.play().catch(() => {});
          }
          if (remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = remoteStream;
            void remoteAudioRef.current.play().catch(() => {});
          }
        };

        pc.onconnectionstatechange = () => {
          const st = pc.connectionState;
          if (st === 'connected') {
            setPhase('connected');
            setStatusNote('Connected');
            stopRingtone();
            if (ringTimerRef.current !== null) {
              window.clearTimeout(ringTimerRef.current);
              ringTimerRef.current = null;
            }
            if (callTimerRef.current === null) {
              callTimerRef.current = window.setInterval(() => setDurationSec((s) => s + 1), 1000);
            }
          } else if (st === 'failed') {
            setStatusNote('Could not connect peer-to-peer. Network firewall may block direct calls.');
          }
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        const callId = await createChatCall({
          conversationId: outgoing.conversationId,
          caller: me,
          callee: outgoing.callee,
          mode: outgoing.mode,
          offer,
        });
        if (cancelled) {
          void updateChatCallStatus(callId, 'ended');
          return;
        }
        activeCallIdRef.current = callId;

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            void addCallIceCandidate(callId, 'caller', me.uid, event.candidate.toJSON());
          }
        };

        const unsubIce = subscribeRemoteIceCandidates(callId, 'callee', (cand, id) => {
          if (addedCandidatesRef.current.has(id)) return;
          addedCandidatesRef.current.add(id);
          if (remoteDescSetRef.current && pcRef.current) {
            void pcRef.current.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          } else {
            pendingIceRef.current.push(cand);
          }
        });
        unsubsRef.current.push(unsubIce);

        const unsubDoc = subscribeChatCall(callId, async (callDoc) => {
          if (!callDoc || finalizedRef.current) return;
          if (callDoc.status === 'declined') {
            void finishCall('declined', `${outgoing.callee.displayName} declined the call.`);
            return;
          }
          if (callDoc.status === 'ended' || callDoc.status === 'missed') {
            void finishCall('ended', 'Call ended.');
            return;
          }
          if (callDoc.status === 'answered' && callDoc.answer && !remoteDescSetRef.current && pcRef.current) {
            setPhase('connecting');
            setStatusNote('Connecting audio/video...');
            try {
              const ans = JSON.parse(callDoc.answer) as RTCSessionDescriptionInit;
              await pcRef.current.setRemoteDescription(new RTCSessionDescription(ans));
              remoteDescSetRef.current = true;
              await flushPendingIce();
            } catch {
              setPhase('error');
              setStatusNote('Failed to negotiate call connection.');
            }
          }
        });
        unsubsRef.current.push(unsubDoc);

        ringTimerRef.current = window.setTimeout(() => {
          if (!finalizedRef.current) {
            void finishCall('missed', 'No answer.');
          }
        }, 45_000);
      } catch (err) {
        const name = err instanceof DOMException || err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          setShowNewTabLink(isEmbeddedFrame());
          setStatusNote(
            isEmbeddedFrame()
              ? 'Camera/microphone permission is blocked here. Allow it in browser settings or open in a new tab.'
              : 'Microphone/camera permission denied. Please allow access and try again.'
          );
        } else {
          setStatusNote(err instanceof Error ? err.message : 'Could not start call.');
        }
        setPhase('error');
        teardownMediaAndPeer();
      }
    })();

    return () => {
      cancelled = true;
      if (!finalizedRef.current && activeCallIdRef.current) {
        void updateChatCallStatus(activeCallIdRef.current, 'ended');
      }
      teardownMediaAndPeer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outgoing?.conversationId, outgoing?.callee.uid, outgoing?.mode]);

  // Listen for incoming call cancellation while ringing
  useEffect(() => {
    if (!incoming || outgoing) return;
    finalizedRef.current = false;
    activeCallIdRef.current = incoming.id;
    setPhase('ringing_in');
    setStatusNote(incoming.mode === 'video' ? 'Incoming Video Call' : 'Incoming Voice Call');
    setDurationSec(0);
    setCamOff(incoming.mode !== 'video');
    setRemoteHasVideo(false);
    setShowNewTabLink(false);
    startRingtone();

    const unsubDoc = subscribeChatCall(incoming.id, (callDoc) => {
      if (finalizedRef.current) return;
      if (!callDoc || callDoc.status === 'ended' || callDoc.status === 'missed' || callDoc.status === 'declined') {
        finalizedRef.current = true;
        teardownMediaAndPeer();
        setPhase('ended');
        setStatusNote('Caller ended the call.');
        window.setTimeout(() => onFinished(), 800);
      }
    });
    unsubsRef.current.push(unsubDoc);

    return () => {
      unsubDoc();
      stopRingtone();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming?.id]);

  const handleAcceptIncoming = async () => {
    if (!incoming) return;
    stopRingtone();
    setPhase('connecting');
    setStatusNote('Connecting...');
    activeCallIdRef.current = incoming.id;
    try {
      const pc = await setupPeerConnection(incoming.id, 'callee', incoming.mode);
      const offer = JSON.parse(incoming.offer) as RTCSessionDescriptionInit;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      remoteDescSetRef.current = true;
      await flushPendingIce();

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await answerChatCall(incoming.id, answer);
    } catch (err) {
      const name = err instanceof DOMException || err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        setShowNewTabLink(isEmbeddedFrame());
        setStatusNote(
          isEmbeddedFrame()
            ? 'Microphone/camera blocked in this preview frame. Open in a new tab to answer.'
            : 'Please allow microphone/camera permission to answer the call.'
        );
      } else {
        setStatusNote(err instanceof Error ? err.message : 'Could not answer call.');
      }
      setPhase('error');
    }
  };

  const toggleMic = () => {
    const next = !micMuted;
    setMicMuted(next);
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  const toggleSpeaker = () => {
    const next = !speakerMuted;
    setSpeakerMuted(next);
    if (remoteAudioRef.current) remoteAudioRef.current.muted = next;
    if (remoteVideoRef.current) remoteVideoRef.current.muted = next;
  };

  const toggleCamera = () => {
    const next = !camOff;
    setCamOff(next);
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  const handleSwitchCamera = async () => {
    if (mode !== 'video' || !pcRef.current) return;
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing },
        audio: false,
      });
      const newVideoTrack = newStream.getVideoTracks()[0];
      if (!newVideoTrack) return;

      const sender = pcRef.current.getSenders().find((s) => s.track?.kind === 'video');
      if (sender) {
        await sender.replaceTrack(newVideoTrack);
      }
      const oldTracks = localStreamRef.current?.getVideoTracks() || [];
      oldTracks.forEach((t) => {
        t.stop();
        localStreamRef.current?.removeTrack(t);
      });
      localStreamRef.current?.addTrack(newVideoTrack);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setFacingMode(nextFacing);
    } catch {
      // Device may only have one camera
    }
  };

  if (!open || typeof document === 'undefined') return null;
  const appUrl = typeof window !== 'undefined' ? window.location.href : '';

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[#050f1e]/92 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="WBC Voice and Video Call"
    >
      {/* Hidden audio element ensures remote voice always plays loudly even in audio-only calls */}
      <audio ref={remoteAudioRef} autoPlay playsInline muted={speakerMuted} />

      <div className="relative w-full max-w-lg rounded-3xl bg-[#071529] border border-[#c59b38]/55 shadow-2xl overflow-hidden flex flex-col min-h-[420px] max-h-[90vh] text-white">
        {/* Remote Video Layer */}
        {mode === 'video' && (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            muted={speakerMuted}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity ${
              remoteHasVideo && phase === 'connected' ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        )}

        {/* Scrim when video active */}
        {mode === 'video' && remoteHasVideo && phase === 'connected' && (
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70 pointer-events-none" />
        )}

        {/* Local PiP preview for video calls */}
        {mode === 'video' && (phase === 'calling' || phase === 'connecting' || phase === 'connected') && (
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className={`absolute top-4 right-4 z-20 w-24 h-32 sm:w-28 sm:h-36 rounded-xl object-cover border-2 border-[#c59b38] shadow-xl bg-black ${
              facingMode === 'user' ? 'scale-x-[-1]' : ''
            } ${camOff ? 'opacity-30' : 'opacity-100'}`}
          />
        )}

        {/* Center Peer Card */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
          {(!remoteHasVideo || mode === 'audio' || phase !== 'connected') && (
            <div className="mb-4 relative">
              {(phase === 'calling' || phase === 'ringing_in') && (
                <span className="absolute inset-0 rounded-full bg-[#c59b38]/30 animate-ping" />
              )}
              {peerPhoto ? (
                <img
                  src={peerPhoto}
                  alt={peerName}
                  className="relative w-24 h-24 rounded-full object-cover border-2 border-[#c59b38] shadow-lg"
                />
              ) : (
                <div className="relative w-24 h-24 rounded-full bg-[#0a1b34] border-2 border-[#c59b38] text-[#fccd6f] flex items-center justify-center text-3xl font-bold shadow-lg">
                  {peerName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          )}

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 border border-[#c59b38]/40 text-[10px] font-bold text-[#ebd189] uppercase tracking-wider mb-2">
            {mode === 'video' ? <Video className="w-3 h-3" /> : <Phone className="w-3 h-3" />}
            <span>{mode === 'video' ? 'Free Video Call' : 'Free Voice Call'}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white drop-shadow">{peerName}</h2>

          <p className="mt-1 text-xs sm:text-sm text-[#ebd189] font-medium flex items-center gap-2">
            {phase === 'connecting' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {phase === 'connected' ? formatCallTimer(durationSec) : statusNote}
          </p>

          {phase === 'error' && showNewTabLink && appUrl && (
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 px-4 py-2 rounded-xl bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in New Tab / نئے ٹیب میں کھولیں</span>
            </a>
          )}
        </div>

        {/* Bottom Call Controls */}
        <div className="relative z-10 p-5 bg-black/45 backdrop-blur-sm border-t border-white/10 flex items-center justify-center gap-3 flex-wrap">
          {phase === 'ringing_in' ? (
            <>
              <button
                type="button"
                onClick={() => void finishCall('declined', 'Call declined.')}
                className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg cursor-pointer"
                title="Decline call"
                aria-label="Decline call"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => void handleAcceptIncoming()}
                className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg cursor-pointer animate-pulse"
                title="Answer call"
                aria-label="Answer call"
              >
                <PhoneIncoming className="w-6 h-6" />
              </button>
            </>
          ) : phase === 'error' || phase === 'ended' ? (
            <button
              type="button"
              onClick={() => {
                teardownMediaAndPeer();
                onFinished();
              }}
              className="px-6 py-2.5 rounded-full bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-xs font-bold cursor-pointer"
            >
              Close / بند کریں
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleMic}
                title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                  micMuted
                    ? 'bg-rose-600 border-rose-500 text-white'
                    : 'bg-white/15 hover:bg-white/25 border-white/20 text-white'
                }`}
              >
                {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={toggleSpeaker}
                title={speakerMuted ? 'Turn loudspeaker ON' : 'Mute loudspeaker'}
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                  speakerMuted
                    ? 'bg-amber-600 border-amber-500 text-white'
                    : 'bg-[#c59b38]/25 hover:bg-[#c59b38]/40 border-[#c59b38]/60 text-[#ebd189]'
                }`}
              >
                {speakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              {mode === 'video' && (
                <>
                  <button
                    type="button"
                    onClick={toggleCamera}
                    title={camOff ? 'Turn camera ON' : 'Turn camera OFF'}
                    className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      camOff
                        ? 'bg-rose-600 border-rose-500 text-white'
                        : 'bg-white/15 hover:bg-white/25 border-white/20 text-white'
                    }`}
                  >
                    {camOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSwitchCamera()}
                    title="Switch front/back camera"
                    className="w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <SwitchCamera className="w-5 h-5" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => void finishCall('ended', 'Call ended.')}
                title="End call"
                aria-label="End call"
                className="w-14 h-12 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <PhoneOff className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
