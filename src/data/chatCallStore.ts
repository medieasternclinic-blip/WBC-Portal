import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  ChatCallMode,
  ChatCallRecord,
  ChatCallStatus,
  ChatUserPublic,
} from './chatTypes';

function makeCallDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 16);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function isCallRecent(call: ChatCallRecord, maxAgeMs = 120_000): boolean {
  if (!call.createdAt || typeof call.createdAt.toMillis !== 'function') return true;
  return Date.now() - call.createdAt.toMillis() <= maxAgeMs;
}

export async function createChatCall(params: {
  conversationId: string;
  caller: ChatUserPublic;
  callee: ChatUserPublic;
  mode: ChatCallMode;
  offer: RTCSessionDescriptionInit;
}): Promise<string> {
  const callId = makeCallDocId('call');
  const offerJson = JSON.stringify(params.offer);
  if (offerJson.length > 24000) {
    throw new Error('Call negotiation payload too large.');
  }
  const safePhoto =
    params.caller.photoUrl && /^https?:\/\//i.test(params.caller.photoUrl)
      ? params.caller.photoUrl.slice(0, 1000)
      : '';

  try {
    await setDoc(doc(db, 'chatCalls', callId), {
      id: callId,
      conversationId: params.conversationId,
      callerUid: params.caller.uid,
      callerName: params.caller.displayName.trim().slice(0, 120) || 'WBC Member',
      callerPhotoUrl: safePhoto,
      calleeUid: params.callee.uid,
      calleeName: params.callee.displayName.trim().slice(0, 120) || 'WBC Member',
      participantUids: [params.caller.uid, params.callee.uid],
      mode: params.mode,
      status: 'ringing',
      offer: offerJson,
      answer: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return callId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chatCalls/${callId}`);
  }
}

export async function answerChatCall(
  callId: string,
  answer: RTCSessionDescriptionInit
): Promise<void> {
  const answerJson = JSON.stringify(answer);
  if (answerJson.length > 24000) {
    throw new Error('Call answer payload too large.');
  }
  try {
    await updateDoc(doc(db, 'chatCalls', callId), {
      status: 'answered',
      answer: answerJson,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatCalls/${callId}`);
  }
}

export async function updateChatCallStatus(
  callId: string,
  status: ChatCallStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatCalls', callId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Call doc may already be removed or finalized
  }
}

export async function addCallIceCandidate(
  callId: string,
  role: 'caller' | 'callee',
  senderUid: string,
  candidate: RTCIceCandidateInit
): Promise<void> {
  const candJson = JSON.stringify(candidate);
  if (!candJson || candJson.length > 4000) return;
  const candId = makeCallDocId('ice');
  try {
    await setDoc(doc(db, 'chatCalls', callId, 'candidates', candId), {
      role,
      senderUid,
      candidate: candJson,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Best-effort ICE candidate delivery
  }
}

export function subscribeChatCall(
  callId: string,
  onUpdate: (call: ChatCallRecord | null) => void,
  onError?: (err: string) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'chatCalls', callId),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(snap.data() as ChatCallRecord);
    },
    (err) => {
      onError?.(err.message);
    }
  );
}

export function subscribeRemoteIceCandidates(
  callId: string,
  remoteRole: 'caller' | 'callee',
  onCandidate: (cand: RTCIceCandidateInit, id: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'chatCalls', callId, 'candidates'),
    where('role', '==', remoteRole),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      snap.docChanges().forEach((change) => {
        if (change.type !== 'added') return;
        try {
          const parsed = JSON.parse(String(change.doc.data().candidate || '')) as RTCIceCandidateInit;
          if (parsed && typeof parsed === 'object') {
            onCandidate(parsed, change.doc.id);
          }
        } catch {
          // Ignore malformed candidate
        }
      });
    },
    () => {
      // Ignore candidate stream teardown errors
    }
  );
}

/**
 * Listens for fresh incoming ringing calls addressed to the current user.
 * Uses single-field equality (calleeUid == myUid) so no composite index is required.
 */
export function subscribeIncomingCalls(
  myUid: string,
  onIncoming: (call: ChatCallRecord | null) => void
): Unsubscribe {
  const q = query(collection(db, 'chatCalls'), where('calleeUid', '==', myUid), limit(8));
  return onSnapshot(
    q,
    (snap) => {
      const ringing = snap.docs
        .map((d) => d.data() as ChatCallRecord)
        .filter((c) => c.status === 'ringing' && isCallRecent(c, 90_000))
        .sort((a, b) => {
          const am = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
          const bm = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
          return bm - am;
        });
      onIncoming(ringing[0] ?? null);
    },
    () => {
      // Non-blocking incoming call listener
    }
  );
}

/**
 * Best-effort cleanup of own ICE candidate documents after a call ends.
 */
export async function cleanupCallCandidates(callId: string, myUid: string): Promise<void> {
  try {
    const q = query(
      collection(db, 'chatCalls', callId, 'candidates'),
      where('senderUid', '==', myUid),
      limit(60)
    );
    const snap = await getDocs(q);
    await Promise.allSettled(snap.docs.map((d) => deleteDoc(d.ref)));
  } catch {
    // Ignore cleanup errors
  }
}
