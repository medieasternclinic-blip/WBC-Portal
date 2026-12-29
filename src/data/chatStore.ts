import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytesResumable,
  type UploadTask,
} from 'firebase/storage';
import { auth, db, googleProvider, handleFirestoreError, OperationType, storage } from '../firebase';
import {
  ALLOWED_FILE_EXTENSIONS,
  BOOTSTRAPPED_ADMIN_EMAILS,
  extractSafeExtension,
  FILE_CHUNK_CHARS,
  getSafeMimeType,
  GLOBAL_CHAT_ROOMS,
  isSafeInlinePreviewMime,
  MAX_CHAT_FILE_BYTES,
  MAX_LARGE_FILE_BYTES,
  sanitizeFileName,
  type AccountStatus,
  type AdminRegistryRecord,
  type AvailabilityStatus,
  type ChatFileRecord,
  type ChatMessageRecord,
  type ChatNotificationRecord,
  type ChatPlatformStats,
  type ChatReadStateRecord,
  type ChatReportRecord,
  type ChatRoomCategory,
  type ChatUserPrivate,
  type ChatUserPublic,
  type ConversationRecord,
  type GlobalChatRoomId,
  type GlobalRoomMessageRecord,
  type GlobalRoomReactionKey,
  type NotificationType,
  type ReportStatus,
  type ReportTargetType,
} from './chatTypes';

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
}

function makeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return sanitizeId(`${prefix}_${Date.now().toString(36)}_${rand}`);
}

export function getDirectConversationId(uidA: string, uidB: string): string {
  const sorted = [uidA, uidB].sort();
  return sanitizeId(`dm_${sorted[0]}_${sorted[1]}`);
}

export function isBootstrappedAdminEmail(email: string | null | undefined, verified?: boolean): boolean {
  if (!verified || !email) return false;
  return BOOTSTRAPPED_ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function signInWithGoogleForChat(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromChat(): Promise<void> {
  const current = auth.currentUser;
  if (current) {
    try {
      await updateDoc(doc(db, 'chatUsers', current.uid), {
        availability: 'offline',
        lastSeenAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Ignore offline/missing profile update on logout
    }
  }
  await signOut(auth);
}

export async function checkIsChatAdmin(user: User): Promise<boolean> {
  if (isBootstrappedAdminEmail(user.email, user.emailVerified)) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureUserChatProfile(user: User): Promise<{
  publicProfile: ChatUserPublic;
  privateProfile: ChatUserPrivate;
}> {
  const pubRef = doc(db, 'chatUsers', user.uid);
  const privRef = doc(db, 'chatUsers', user.uid, 'private', 'account');

  let publicProfile: ChatUserPublic;
  try {
    const pubSnap = await getDoc(pubRef);
    if (!pubSnap.exists()) {
      const payload = {
        uid: user.uid,
        displayName: (user.displayName || user.email?.split('@')[0] || 'WBC Member').slice(0, 120),
        photoUrl: user.photoURL && /^https?:\/\//i.test(user.photoURL) ? user.photoURL.slice(0, 1000) : '',
        country: 'Pakistan',
        companyName: '',
        designation: 'WBC Member',
        about: 'Available on WBC International Chat.',
        availability: 'online' as AvailabilityStatus,
        lastSeenAt: serverTimestamp(),
        status: 'active' as AccountStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(pubRef, payload);
      const fresh = await getDoc(pubRef);
      publicProfile = fresh.exists()
        ? (fresh.data() as ChatUserPublic)
        : ({
            ...payload,
            lastSeenAt: null,
            createdAt: null,
            updatedAt: null,
          } as ChatUserPublic);
    } else {
      publicProfile = pubSnap.data() as ChatUserPublic;
      // Set online on session entry without disturbing suspended status
      if (publicProfile.status === 'active') {
        await updateDoc(pubRef, {
          availability: publicProfile.availability === 'offline' ? 'online' : publicProfile.availability,
          lastSeenAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `chatUsers/${user.uid}`);
  }

  let privateProfile: ChatUserPrivate;
  try {
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      const privPayload = {
        email: (user.email || 'member@wbcintl.com').slice(0, 140),
        notifyInApp: true,
        notifySound: true,
        notifyPreview: true,
        showReadReceipts: true,
        showOnlineStatus: true,
        updatedAt: serverTimestamp(),
      };
      await setDoc(privRef, privPayload);
      const freshPriv = await getDoc(privRef);
      privateProfile = freshPriv.exists()
        ? (freshPriv.data() as ChatUserPrivate)
        : ({ ...privPayload, updatedAt: null } as ChatUserPrivate);
    } else {
      privateProfile = privSnap.data() as ChatUserPrivate;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `chatUsers/${user.uid}/private/account`);
  }

  return { publicProfile, privateProfile };
}

export async function updateMyPublicProfile(
  uid: string,
  updates: Partial<Pick<ChatUserPublic, 'displayName' | 'photoUrl' | 'country' | 'companyName' | 'designation' | 'about' | 'availability'>>
): Promise<void> {
  try {
    const cleanUpdates: Record<string, unknown> = {
      ...updates,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (typeof cleanUpdates.photoUrl === 'string') {
      const trimmed = cleanUpdates.photoUrl.trim();
      cleanUpdates.photoUrl = /^https?:\/\//i.test(trimmed) ? trimmed.slice(0, 1000) : '';
    }
    if (typeof cleanUpdates.displayName === 'string') {
      cleanUpdates.displayName = cleanUpdates.displayName.trim().slice(0, 120) || 'WBC Member';
    }
    await updateDoc(doc(db, 'chatUsers', uid), cleanUpdates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatUsers/${uid}`);
  }
}

export async function updateMyPresence(uid: string, availability: AvailabilityStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatUsers', uid), {
      availability,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Presence update skipped:', err);
  }
}

export async function updateMyPrivateAccount(
  uid: string,
  updates: Pick<ChatUserPrivate, 'email' | 'notifyInApp' | 'notifySound' | 'notifyPreview' | 'showReadReceipts' | 'showOnlineStatus'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'chatUsers', uid, 'private', 'account'), {
      email: updates.email.trim().slice(0, 140),
      notifyInApp: Boolean(updates.notifyInApp),
      notifySound: Boolean(updates.notifySound),
      notifyPreview: Boolean(updates.notifyPreview),
      showReadReceipts: Boolean(updates.showReadReceipts),
      showOnlineStatus: Boolean(updates.showOnlineStatus),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `chatUsers/${uid}/private/account`);
  }
}

// --- Real-time Subscriptions ---

export function subscribeDirectoryUsers(
  onData: (users: ChatUserPublic[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(collection(db, 'chatUsers'), orderBy('displayName', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as ChatUserPublic));
    },
    (err) => {
      console.error('Directory listener error:', err);
      onError('Unable to load member directory right now.');
    }
  );
}

export function subscribeMyConversations(
  uid: string,
  onData: (convs: ConversationRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations'),
    where('memberUids', 'array-contains', uid),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as ConversationRecord);
      items.sort((a, b) => {
        const at = a.lastMessageAt?.toMillis() ?? 0;
        const bt = b.lastMessageAt?.toMillis() ?? 0;
        return bt - at;
      });
      onData(items);
    },
    (err) => {
      console.error('Conversations listener error:', err);
      onError('Unable to load conversations.');
    }
  );
}

export function subscribeConversationMessages(
  convId: string,
  onData: (msgs: ChatMessageRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'conversations', convId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ ...(d.data() as Omit<ChatMessageRecord, 'id'>), id: d.id })));
    },
    (err) => {
      console.error('Messages listener error:', err);
      onError('Unable to load messages for this conversation.');
    }
  );
}

export function subscribeReadStates(
  convId: string,
  onData: (states: Record<string, ChatReadStateRecord>) => void
): Unsubscribe {
  const q = query(collection(db, 'conversations', convId, 'readState'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, ChatReadStateRecord> = {};
      snap.docs.forEach((d) => {
        map[d.id] = d.data() as ChatReadStateRecord;
      });
      onData(map);
    },
    () => {
      // Non-blocking readState failure
    }
  );
}

export function subscribeMyFiles(
  uid: string,
  onData: (files: ChatFileRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'chatFiles'),
    where('allowedUids', 'array-contains', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as ChatFileRecord)
        .filter((f) => !f.isDeleted);
      items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onData(items);
    },
    (err) => {
      console.error('Files listener error:', err);
      onError('Unable to load shared files.');
    }
  );
}

export function subscribeMyNotifications(
  uid: string,
  onData: (items: ChatNotificationRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'chatNotifications'),
    where('recipientUid', '==', uid),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        ...(d.data() as Omit<ChatNotificationRecord, 'id'>),
        id: d.id,
      }));
      items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onData(items);
    },
    (err) => {
      console.error('Notifications listener error:', err);
      onError('Unable to load notifications.');
    }
  );
}

// --- Live Global Community Chat Rooms ---

export function subscribeGlobalRoomMessages(
  roomId: GlobalChatRoomId,
  onData: (msgs: GlobalRoomMessageRecord[]) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'chatRooms', roomId, 'messages'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({
          ...(d.data() as Omit<GlobalRoomMessageRecord, 'id'>),
          id: d.id,
        }))
        .reverse();
      onData(items);
    },
    (err) => {
      console.error('Global room listener error:', err);
      onError(
        err instanceof Error && err.message.toLowerCase().includes('permission')
          ? 'Access denied for this room. Please verify your Google account email is verified.'
          : 'Unable to load live room messages right now.'
      );
    }
  );
}

export interface RoomUnreadInfo {
  roomId: GlobalChatRoomId;
  unreadCount: number;
  uniqueSenderUids: string[];
  uniqueSenderNames: string[];
  latestMsgId: string;
  latestSenderName: string;
  latestText: string;
  latestAtMs: number;
}

export type RoomUnreadMap = Partial<Record<GlobalChatRoomId, RoomUnreadInfo>>;

/**
 * Lightweight real-time unread message watcher across all 18 global rooms.
 * Intended strictly for verified administrators so incoming messages trigger
 * live bubbling light alerts and exact message/contact counts.
 */
export function subscribeAllGlobalRoomUnread(
  viewerUid: string,
  onUpdate: (map: RoomUnreadMap) => void,
  onNewMessage?: (info: RoomUnreadInfo) => void
): Unsubscribe {
  const state: RoomUnreadMap = {};
  const initializedRooms = new Set<GlobalChatRoomId>();
  const lastSeenByRoom = new Map<GlobalChatRoomId, string>();
  const unsubs: Unsubscribe[] = [];

  for (const room of GLOBAL_CHAT_ROOMS) {
    const q = query(
      collection(db, 'chatRooms', room.id, 'messages'),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          ...(d.data() as Omit<GlobalRoomMessageRecord, 'id'>),
          id: d.id,
        }));
        const unreadDocs = docs.filter((m) => {
          if (m.isDeleted || m.senderUid === viewerUid) return false;
          const seen = Array.isArray(m.readByUids) ? m.readByUids : [];
          return !seen.includes(viewerUid);
        });
        const senderUidSet = new Set<string>();
        const senderNameSet = new Set<string>();
        for (const m of unreadDocs) {
          if (m.senderUid) senderUidSet.add(m.senderUid);
          if (m.senderName) senderNameSet.add(m.senderName);
        }
        const newestUnread = unreadDocs[0];
        const info: RoomUnreadInfo = {
          roomId: room.id,
          unreadCount: unreadDocs.length,
          uniqueSenderUids: Array.from(senderUidSet),
          uniqueSenderNames: Array.from(senderNameSet),
          latestMsgId: newestUnread?.id ?? '',
          latestSenderName: newestUnread?.senderName ?? '',
          latestText: newestUnread?.text ?? '',
          latestAtMs: newestUnread?.createdAt?.toMillis() ?? 0,
        };
        state[room.id] = info;
        onUpdate({ ...state });

        if (!initializedRooms.has(room.id)) {
          initializedRooms.add(room.id);
          lastSeenByRoom.set(room.id, info.latestMsgId);
          return;
        }
        if (info.latestMsgId && info.latestMsgId !== lastSeenByRoom.get(room.id)) {
          lastSeenByRoom.set(room.id, info.latestMsgId);
          onNewMessage?.(info);
        }
      },
      (err) => {
        console.warn(`Room unread watcher skipped for ${room.id}:`, err);
      }
    );
    unsubs.push(unsub);
  }

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

export interface GlobalRoomSearchHit {
  roomId: GlobalChatRoomId;
  roomName: string;
  message: GlobalRoomMessageRecord;
}

export async function searchAcrossGlobalRooms(
  rawQuery: string,
  options?: { category?: ChatRoomCategory | 'all'; limitPerRoom?: number }
): Promise<GlobalRoomSearchHit[]> {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const category = options?.category ?? 'all';
  const limitPerRoom = Math.min(Math.max(options?.limitPerRoom ?? 45, 10), 80);

  const targetRooms =
    category === 'all'
      ? GLOBAL_CHAT_ROOMS
      : GLOBAL_CHAT_ROOMS.filter((r) => r.category === category);

  const settled = await Promise.allSettled(
    targetRooms.map(async (room) => {
      const qRef = query(
        collection(db, 'chatRooms', room.id, 'messages'),
        orderBy('createdAt', 'desc'),
        limit(limitPerRoom)
      );
      const snap = await getDocs(qRef);
      const hits: GlobalRoomSearchHit[] = [];
      snap.docs.forEach((d) => {
        const data = {
          ...(d.data() as Omit<GlobalRoomMessageRecord, 'id'>),
          id: d.id,
        };
        if (data.isDeleted) return;
        const match =
          data.text.toLowerCase().includes(q) ||
          data.senderName.toLowerCase().includes(q) ||
          data.senderCountry.toLowerCase().includes(q);
        if (match) {
          hits.push({ roomId: room.id, roomName: room.name, message: data });
        }
      });
      return hits;
    })
  );

  const allHits: GlobalRoomSearchHit[] = [];
  settled.forEach((res) => {
    if (res.status === 'fulfilled') {
      allHits.push(...res.value);
    }
  });
  allHits.sort((a, b) => (b.message.createdAt?.toMillis() ?? 0) - (a.message.createdAt?.toMillis() ?? 0));
  return allHits.slice(0, 80);
}

export async function sendGlobalRoomMessage(
  roomId: GlobalChatRoomId,
  sender: ChatUserPublic,
  rawText: string,
  replyTo?: { id: string; senderName: string; text: string } | null
): Promise<void> {
  const text = rawText.trim().slice(0, 2000);
  if (!text) return;
  const msgId = makeDocId('rm');
  const safePhoto =
    sender.photoUrl && /^https?:\/\//i.test(sender.photoUrl)
      ? sender.photoUrl.slice(0, 1000)
      : '';
  try {
    await setDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), {
      roomId,
      senderUid: sender.uid,
      senderName: (sender.displayName || 'WBC Member').slice(0, 120),
      senderPhotoUrl: safePhoto,
      senderCountry: (sender.country || '').slice(0, 80),
      senderDesignation: (sender.designation || '').slice(0, 120),
      text,
      isDeleted: false,
      readByUids: [sender.uid],
      reactions: {},
      replyToId: replyTo ? sanitizeId(replyTo.id) : '',
      replyToSender: replyTo ? replyTo.senderName.slice(0, 120) : '',
      replyToText: replyTo ? replyTo.text.slice(0, 240) : '',
      isPinned: false,
      isEdited: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chatRooms/${roomId}/messages/${msgId}`);
  }
}

export async function markGlobalRoomMessagesRead(
  roomId: GlobalChatRoomId,
  viewerUid: string,
  messages: GlobalRoomMessageRecord[]
): Promise<void> {
  const unread = messages
    .filter((m) => {
      if (m.senderUid === viewerUid || m.isDeleted) return false;
      const seen = Array.isArray(m.readByUids) ? m.readByUids : [];
      if (seen.length >= 50) return false;
      return !seen.includes(viewerUid);
    })
    .slice(-20);
  if (unread.length === 0) return;

  await Promise.allSettled(
    unread.map((m) =>
      updateDoc(doc(db, 'chatRooms', roomId, 'messages', m.id), {
        readByUids: arrayUnion(viewerUid),
        updatedAt: serverTimestamp(),
      })
    )
  );
}

export async function toggleGlobalRoomReaction(
  roomId: GlobalChatRoomId,
  msg: GlobalRoomMessageRecord,
  actorUid: string,
  key: GlobalRoomReactionKey
): Promise<void> {
  const nextReactions: Partial<Record<GlobalRoomReactionKey, string[]>> = {
    ...(msg.reactions || {}),
  };
  const currentList = Array.isArray(nextReactions[key]) ? [...nextReactions[key]!] : [];
  const exists = currentList.includes(actorUid);
  const updatedList = exists
    ? currentList.filter((u) => u !== actorUid)
    : [...currentList, actorUid].slice(0, 50);

  if (updatedList.length === 0) {
    delete nextReactions[key];
  } else {
    nextReactions[key] = updatedList;
  }

  try {
    await updateDoc(doc(db, 'chatRooms', roomId, 'messages', msg.id), {
      reactions: nextReactions,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatRooms/${roomId}/messages/${msg.id}`);
  }
}

export async function editGlobalRoomMessage(
  roomId: GlobalChatRoomId,
  msgId: string,
  rawText: string
): Promise<void> {
  const text = rawText.trim().slice(0, 2000);
  if (!text) return;
  try {
    await updateDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), {
      text,
      isEdited: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatRooms/${roomId}/messages/${msgId}`);
  }
}

export async function pinGlobalRoomMessage(
  roomId: GlobalChatRoomId,
  msgId: string,
  isPinned: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), {
      isPinned,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatRooms/${roomId}/messages/${msgId}`);
  }
}

export async function sendGlobalRoomVoiceMessage(
  roomId: GlobalChatRoomId,
  sender: ChatUserPublic,
  note: { blob: Blob; mimeType: string; durationSec: number },
  replyTo?: { id: string; senderName: string; text: string } | null
): Promise<void> {
  const allowedMimes = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg'];
  const mimeType = allowedMimes.includes(note.mimeType) ? note.mimeType : 'audio/webm';
  if (note.blob.size <= 0 || note.blob.size > 500_000) {
    throw new Error('Voice note must be between 1 byte and 500 KB on the free tier.');
  }
  const durationSec = Math.max(1, Math.min(95, Math.round(note.durationSec || 1)));
  const voiceId = makeDocId('vc');
  const msgId = makeDocId('rm');
  const buffer = await note.blob.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const chunks: string[] = [];
  for (let i = 0; i < base64.length; i += FILE_CHUNK_CHARS) {
    chunks.push(base64.slice(i, i + FILE_CHUNK_CHARS));
  }
  if (chunks.length > 4) {
    throw new Error('Voice note is too large. Please record a shorter clip.');
  }
  const safePhoto =
    sender.photoUrl && /^https?:\/\//i.test(sender.photoUrl)
      ? sender.photoUrl.slice(0, 1000)
      : '';

  try {
    await setDoc(doc(db, 'roomVoiceNotes', voiceId), {
      id: voiceId,
      roomId,
      uploaderUid: sender.uid,
      uploaderName: (sender.displayName || 'WBC Member').slice(0, 120),
      mimeType,
      durationSec,
      sizeBytes: note.blob.size,
      chunkCount: chunks.length,
      isDeleted: false,
      createdAt: serverTimestamp(),
    });

    for (let i = 0; i < chunks.length; i += 1) {
      await setDoc(doc(db, 'roomVoiceNotes', voiceId, 'chunks', `chunk_${i}`), {
        index: i,
        data: chunks[i],
        uploaderUid: sender.uid,
        createdAt: serverTimestamp(),
      });
    }

    await setDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), {
      roomId,
      senderUid: sender.uid,
      senderName: (sender.displayName || 'WBC Member').slice(0, 120),
      senderPhotoUrl: safePhoto,
      senderCountry: (sender.country || '').slice(0, 80),
      senderDesignation: (sender.designation || '').slice(0, 120),
      text: '',
      voiceNoteId: voiceId,
      voiceMime: mimeType,
      voiceDurationSec: durationSec,
      voiceSizeBytes: note.blob.size,
      isDeleted: false,
      readByUids: [sender.uid],
      reactions: {},
      replyToId: replyTo ? sanitizeId(replyTo.id) : '',
      replyToSender: replyTo ? replyTo.senderName.slice(0, 120) : '',
      replyToText: replyTo ? (replyTo.text || 'Voice message').slice(0, 240) : '',
      isPinned: false,
      isEdited: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `roomVoiceNotes/${voiceId}`);
  }
}

export async function fetchRoomVoiceNoteBlob(
  voiceNoteId: string,
  mimeType: string
): Promise<Blob> {
  try {
    const q = query(
      collection(db, 'roomVoiceNotes', voiceNoteId, 'chunks'),
      orderBy('index', 'asc'),
      limit(6)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      throw new Error('Voice note audio is unavailable or was removed.');
    }
    const base64 = snap.docs.map((d) => String(d.data().data || '')).join('');
    return base64ToBlob(base64, mimeType || 'audio/webm');
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `roomVoiceNotes/${voiceNoteId}/chunks`);
  }
}

export interface FileUploadControl {
  cancel: () => void;
}

function buildStorageObjectName(fileId: string, safeName: string): string {
  const cleaned = safeName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 100);
  return `${fileId}_${cleaned || 'file'}`;
}

function formatStorageFailureMessage(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code || '') : '';
  if (code === 'storage/canceled') {
    return 'Upload cancelled.';
  }
  if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
    return 'Firebase Storage upload permission denied. Verify your email is signed in and publish storage.rules in Firebase Console (vigilant-totality-1c43l).';
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
    return 'Firebase Storage bucket is not activated yet. Enable Storage in Firebase Console (vigilant-totality-1c43l) to upload files larger than 700 KB (up to 100 MB).';
  }
  if (code === 'storage/quota-exceeded') {
    return 'Firebase Storage quota exceeded. Please check storage capacity in Firebase Console.';
  }
  if (code === 'storage/retry-limit-exceeded' || code === 'storage/network-request-failed') {
    return 'Storage upload timed out or network failed. Check your connection and confirm Firebase Storage is enabled for this project.';
  }
  return err instanceof Error && err.message
    ? err.message
    : 'Cloud upload failed. Please enable Firebase Storage and publish storage.rules to upload large files up to 100 MB.';
}

function isStorageSetupError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code || '') : '';
  return [
    'storage/unauthorized',
    'storage/bucket-not-found',
    'storage/project-not-found',
    'storage/retry-limit-exceeded',
    'storage/unknown',
  ].includes(code);
}

function uploadFileToFirebaseStorage(
  storagePath: string,
  file: File,
  safeName: string,
  mimeType: string,
  uploaderUid: string,
  onProgress?: (pct: number) => void,
  onCancelReady?: (ctrl: FileUploadControl) => void
): Promise<{ downloadUrl: string; storagePath: string }> {
  return new Promise((resolve, reject) => {
    const fileRef = storageRef(storage, storagePath);
    const asciiSafeName = safeName.replace(/["\\\r\n]/g, '_');
    const isSafePreview = isSafeInlinePreviewMime(mimeType);

    const task: UploadTask = uploadBytesResumable(fileRef, file, {
      contentType: mimeType,
      // Force browser download for non-safe types (HTML, SVG, JS, ZIP, APK, etc.) to prevent XSS.
      contentDisposition: `${isSafePreview ? 'inline' : 'attachment'}; filename="${asciiSafeName}"`,
      customMetadata: {
        uploaderUid,
        originalName: asciiSafeName.slice(0, 120),
      },
    });

    let settled = false;
    let sawProgress = false;

    const stallTimer = window.setTimeout(() => {
      if (!settled && !sawProgress) {
        settled = true;
        task.cancel();
        const err = new Error(
          'Firebase Storage did not respond. Please enable Storage and publish storage.rules in Firebase Console to upload files up to 100 MB.'
        ) as Error & { code?: string };
        err.code = 'storage/retry-limit-exceeded';
        reject(err);
      }
    }, 15_000);

    onCancelReady?.({
      cancel: () => {
        if (!settled) {
          window.clearTimeout(stallTimer);
          task.cancel();
        }
      },
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.bytesTransferred > 0) {
          sawProgress = true;
          window.clearTimeout(stallTimer);
        }
        if (snapshot.totalBytes > 0) {
          const pct = Math.min(92, Math.max(2, Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 90)));
          onProgress?.(pct);
        }
      },
      (err) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(stallTimer);
        reject(err);
      },
      () => {
        if (settled) return;
        window.clearTimeout(stallTimer);
        getDownloadURL(task.snapshot.ref)
          .then((downloadUrl) => {
            if (settled) return;
            settled = true;
            resolve({ downloadUrl, storagePath });
          })
          .catch((err) => {
            if (settled) return;
            settled = true;
            reject(err);
          });
      }
    );
  });
}

function validateAnyLargeFile(file: File): {
  safeName: string;
  ext: string;
  mimeType: string;
  isLegacyFirestoreEligible: boolean;
} {
  if (!file || file.size <= 0) {
    throw new Error('Selected file is empty.');
  }
  if (file.size > MAX_LARGE_FILE_BYTES) {
    throw new Error('Maximum file size is 100 MB per file. / زیادہ سے زیادہ فائل سائز 100 MB ہے۔');
  }
  const safeName = sanitizeFileName(file.name, 'attachment');
  const ext = extractSafeExtension(safeName);
  const mimeType = getSafeMimeType(file, ext);
  const isLegacyFirestoreEligible =
    file.size <= MAX_CHAT_FILE_BYTES && Boolean(ALLOWED_FILE_EXTENSIONS[ext]);
  return { safeName, ext, mimeType, isLegacyFirestoreEligible };
}

function triggerDirectUrlDownload(url: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || 'wbc-file';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function sendGlobalRoomFileMessage(
  roomId: GlobalChatRoomId,
  sender: ChatUserPublic,
  file: File,
  caption: string,
  replyTo?: { id: string; senderName: string; text: string } | null,
  onProgress?: (pct: number) => void,
  onCancelReady?: (ctrl: FileUploadControl) => void
): Promise<void> {
  const { safeName, ext, mimeType, isLegacyFirestoreEligible } = validateAnyLargeFile(file);
  const fileId = makeDocId('rf');
  const msgId = makeDocId('rm');
  const safePhoto =
    sender.photoUrl && /^https?:\/\//i.test(sender.photoUrl)
      ? sender.photoUrl.slice(0, 1000)
      : '';
  const sizeBytes = Math.round(file.size);

  onProgress?.(3);

  // Primary path: Firebase Storage (supports ANY file type up to 100 MB)
  let storageResult: { downloadUrl: string; storagePath: string } | null = null;
  let storageError: unknown = null;

  try {
    const path = `chat_uploads/rooms/${roomId}/${buildStorageObjectName(fileId, safeName)}`;
    storageResult = await uploadFileToFirebaseStorage(
      path,
      file,
      safeName,
      mimeType,
      sender.uid,
      onProgress,
      onCancelReady
    );
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code || '') : '';
    if (code === 'storage/canceled') {
      throw new Error('Upload cancelled.');
    }
    storageError = err;
  }

  if (storageResult) {
    try {
      onProgress?.(94);
      await setDoc(doc(db, 'roomFiles', fileId), {
        id: fileId,
        roomId,
        uploaderUid: sender.uid,
        uploaderName: (sender.displayName || 'WBC Member').slice(0, 120),
        fileName: safeName,
        mimeType,
        ext,
        sizeBytes,
        chunkCount: 0,
        fileUrl: storageResult.downloadUrl,
        storagePath: storageResult.storagePath,
        fileProvider: 'storage',
        isDeleted: false,
        createdAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), {
        roomId,
        senderUid: sender.uid,
        senderName: (sender.displayName || 'WBC Member').slice(0, 120),
        senderPhotoUrl: safePhoto,
        senderCountry: (sender.country || '').slice(0, 80),
        senderDesignation: (sender.designation || '').slice(0, 120),
        text: caption.trim().slice(0, 2000),
        fileId,
        fileName: safeName,
        fileMime: mimeType,
        fileSize: sizeBytes,
        fileUrl: storageResult.downloadUrl,
        fileStoragePath: storageResult.storagePath,
        fileProvider: 'storage',
        isDeleted: false,
        readByUids: [sender.uid],
        reactions: {},
        replyToId: replyTo ? sanitizeId(replyTo.id) : '',
        replyToSender: replyTo ? replyTo.senderName.slice(0, 120) : '',
        replyToText: replyTo ? (replyTo.text || 'Attachment').slice(0, 240) : '',
        isPinned: false,
        isEdited: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      onProgress?.(100);
      return;
    } catch (err) {
      await deleteObject(storageRef(storage, storageResult.storagePath)).catch(() => {});
      handleFirestoreError(err, OperationType.CREATE, `roomFiles/${fileId}`);
    }
  }

  // Graceful fallback for small approved files (<= 700 KB) if Storage is not enabled/configured yet
  if (isLegacyFirestoreEligible && isStorageSetupError(storageError)) {
    const legacyMime = ALLOWED_FILE_EXTENSIONS[ext];
    const buffer = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    const chunks: string[] = [];
    for (let i = 0; i < base64.length; i += FILE_CHUNK_CHARS) {
      chunks.push(base64.slice(i, i + FILE_CHUNK_CHARS));
    }
    if (chunks.length > 6) {
      throw new Error(formatStorageFailureMessage(storageError));
    }

    try {
      onProgress?.(15);
      await setDoc(doc(db, 'roomFiles', fileId), {
        id: fileId,
        roomId,
        uploaderUid: sender.uid,
        uploaderName: (sender.displayName || 'WBC Member').slice(0, 120),
        fileName: safeName,
        mimeType: legacyMime,
        ext,
        sizeBytes,
        chunkCount: chunks.length,
        fileProvider: 'firestore',
        isDeleted: false,
        createdAt: serverTimestamp(),
      });

      for (let i = 0; i < chunks.length; i += 1) {
        await setDoc(doc(db, 'roomFiles', fileId, 'chunks', `chunk_${i}`), {
          index: i,
          data: chunks[i],
          uploaderUid: sender.uid,
          createdAt: serverTimestamp(),
        });
        onProgress?.(Math.min(85, Math.round(20 + ((i + 1) / chunks.length) * 65)));
      }

      await setDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), {
        roomId,
        senderUid: sender.uid,
        senderName: (sender.displayName || 'WBC Member').slice(0, 120),
        senderPhotoUrl: safePhoto,
        senderCountry: (sender.country || '').slice(0, 80),
        senderDesignation: (sender.designation || '').slice(0, 120),
        text: caption.trim().slice(0, 2000),
        fileId,
        fileName: safeName,
        fileMime: legacyMime,
        fileSize: sizeBytes,
        fileProvider: 'firestore',
        isDeleted: false,
        readByUids: [sender.uid],
        reactions: {},
        replyToId: replyTo ? sanitizeId(replyTo.id) : '',
        replyToSender: replyTo ? replyTo.senderName.slice(0, 120) : '',
        replyToText: replyTo ? (replyTo.text || 'Attachment').slice(0, 240) : '',
        isPinned: false,
        isEdited: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      onProgress?.(100);
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `roomFiles/${fileId}`);
    }
  }

  throw new Error(formatStorageFailureMessage(storageError));
}

export async function fetchRoomFileBlob(fileRecord: {
  id: string;
  mimeType: string;
  fileUrl?: string;
}): Promise<Blob> {
  if (fileRecord.fileUrl) {
    const res = await fetch(fileRecord.fileUrl);
    if (!res.ok) {
      throw new Error('Unable to fetch cloud attachment.');
    }
    return await res.blob();
  }
  try {
    const q = query(
      collection(db, 'roomFiles', fileRecord.id, 'chunks'),
      orderBy('index', 'asc'),
      limit(10)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      throw new Error('File content is unavailable or was removed.');
    }
    const base64 = snap.docs.map((d) => String(d.data().data || '')).join('');
    return base64ToBlob(base64, fileRecord.mimeType);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `roomFiles/${fileRecord.id}/chunks`);
  }
}

export async function triggerRoomFileDownload(fileRecord: {
  id: string;
  fileName: string;
  mimeType: string;
  fileUrl?: string;
}): Promise<void> {
  if (fileRecord.fileUrl) {
    triggerDirectUrlDownload(fileRecord.fileUrl, fileRecord.fileName || 'wbc-room-file');
    return;
  }
  const blob = await fetchRoomFileBlob(fileRecord);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileRecord.fileName || 'wbc-room-file';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function softDeleteGlobalRoomMessage(
  roomId: GlobalChatRoomId,
  msgId: string,
  voiceNoteId?: string,
  fileId?: string,
  fileStoragePath?: string
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      isDeleted: true,
      text: '',
      isPinned: false,
      updatedAt: serverTimestamp(),
    };
    if (voiceNoteId) {
      payload.voiceNoteId = '';
    }
    if (fileId) {
      payload.fileId = '';
    }
    if (fileStoragePath) {
      payload.fileUrl = '';
      payload.fileStoragePath = '';
    }
    await updateDoc(doc(db, 'chatRooms', roomId, 'messages', msgId), payload);
    if (voiceNoteId) {
      await updateDoc(doc(db, 'roomVoiceNotes', voiceNoteId), {
        isDeleted: true,
      }).catch(() => {});
    }
    if (fileId) {
      await updateDoc(doc(db, 'roomFiles', fileId), {
        isDeleted: true,
      }).catch(() => {});
    }
    if (fileStoragePath) {
      await deleteObject(storageRef(storage, fileStoragePath)).catch(() => {});
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatRooms/${roomId}/messages/${msgId}`);
  }
}

// --- Conversation & Group Operations ---

export async function startOrOpenDirectChat(
  myUid: string,
  otherUid: string
): Promise<string> {
  const convId = getDirectConversationId(myUid, otherUid);
  const convRef = doc(db, 'conversations', convId);
  try {
    const snap = await getDoc(convRef);
    if (!snap.exists()) {
      await setDoc(convRef, {
        id: convId,
        type: 'direct',
        name: '',
        description: '',
        createdByUid: myUid,
        memberUids: [myUid, otherUid],
        adminUids: [myUid, otherUid],
        lastMessageText: 'Conversation started',
        lastMessageAt: serverTimestamp(),
        lastMessageSenderUid: myUid,
        lastMessageType: 'text',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `conversations/${convId}`);
  }
}

export async function createGroupConversation(
  creator: ChatUserPublic,
  name: string,
  description: string,
  participantUids: string[]
): Promise<string> {
  const convId = makeDocId('grp');
  const uniqueMembers = Array.from(new Set([creator.uid, ...participantUids])).slice(0, 50);
  if (uniqueMembers.length < 2) {
    throw new Error('Select at least one other member to create a group.');
  }
  const cleanName = name.trim().slice(0, 120);
  if (cleanName.length < 2) {
    throw new Error('Group name must be at least 2 characters.');
  }
  try {
    await setDoc(doc(db, 'conversations', convId), {
      id: convId,
      type: 'group',
      name: cleanName,
      description: description.trim().slice(0, 300),
      createdByUid: creator.uid,
      memberUids: uniqueMembers,
      adminUids: [creator.uid],
      lastMessageText: `${creator.displayName} created the group`,
      lastMessageAt: serverTimestamp(),
      lastMessageSenderUid: creator.uid,
      lastMessageType: 'text',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Notify invited members
    for (const memberUid of uniqueMembers) {
      if (memberUid === creator.uid) continue;
      await createNotification(
        memberUid,
        creator.uid,
        creator.displayName,
        convId,
        'group_add',
        `Added to ${cleanName}`,
        `${creator.displayName} added you to a WBC International Chat group.`
      );
    }
    return convId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `conversations/${convId}`);
  }
}

export async function addParticipantsToGroup(
  conv: ConversationRecord,
  actor: ChatUserPublic,
  newUids: string[]
): Promise<void> {
  if (conv.type !== 'group') return;
  const merged = Array.from(new Set([...conv.memberUids, ...newUids])).slice(0, 50);
  const actuallyAdded = newUids.filter((u) => !conv.memberUids.includes(u));
  if (actuallyAdded.length === 0) return;

  try {
    await updateDoc(doc(db, 'conversations', conv.id), {
      memberUids: merged,
      lastMessageText: `${actor.displayName} added ${actuallyAdded.length} member(s)`,
      lastMessageAt: serverTimestamp(),
      lastMessageSenderUid: actor.uid,
      lastMessageType: 'text',
      updatedAt: serverTimestamp(),
    });
    for (const targetUid of actuallyAdded) {
      await createNotification(
        targetUid,
        actor.uid,
        actor.displayName,
        conv.id,
        'group_add',
        `Added to ${conv.name}`,
        `${actor.displayName} added you to the group "${conv.name}".`
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `conversations/${conv.id}`);
  }
}

// --- Messaging ---

export async function sendTextMessage(
  conv: ConversationRecord,
  sender: ChatUserPublic,
  rawText: string
): Promise<void> {
  const text = rawText.trim().slice(0, 4000);
  if (!text) return;
  const msgId = makeDocId('msg');
  try {
    await setDoc(doc(db, 'conversations', conv.id, 'messages', msgId), {
      senderUid: sender.uid,
      senderName: sender.displayName.slice(0, 120),
      type: 'text',
      text,
      fileId: '',
      fileName: '',
      fileMime: '',
      fileSize: 0,
      status: 'sent',
      readByUids: [sender.uid],
      isDeleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'conversations', conv.id), {
      lastMessageText: text.slice(0, 200),
      lastMessageAt: serverTimestamp(),
      lastMessageSenderUid: sender.uid,
      lastMessageType: 'text',
      updatedAt: serverTimestamp(),
    });
    // Best-effort notifications to other members
    const title = conv.type === 'group' ? `${sender.displayName} · ${conv.name}` : sender.displayName;
    for (const uid of conv.memberUids) {
      if (uid === sender.uid) continue;
      void createNotification(uid, sender.uid, sender.displayName, conv.id, 'message', title, text.slice(0, 180));
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `conversations/${conv.id}/messages/${msgId}`);
  }
}

export async function markConversationRead(
  convId: string,
  uid: string,
  messages: ChatMessageRecord[],
  sendReadReceipt: boolean
): Promise<void> {
  try {
    await setDoc(doc(db, 'conversations', convId, 'readState', uid), {
      uid,
      lastReadAt: serverTimestamp(),
    });
    if (!sendReadReceipt) return;
    const unread = messages
      .filter((m) => m.senderUid !== uid && !m.readByUids.includes(uid) && !m.isDeleted)
      .slice(-15);
    for (const msg of unread) {
      await updateDoc(doc(db, 'conversations', convId, 'messages', msg.id), {
        status: 'read',
        readByUids: arrayUnion(uid),
        updatedAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-blocking read receipt sync
  }
}

export async function softDeleteMessage(convId: string, msgId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'conversations', convId, 'messages', msgId), {
      isDeleted: true,
      text: '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `conversations/${convId}/messages/${msgId}`);
  }
}

// --- Free-Tier Access-Controlled File Sharing ---

export function validateChatFile(file: File): { ext: string; mimeType: string } {
  const parts = file.name.toLowerCase().split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1] : '';
  const canonicalMime = ALLOWED_FILE_EXTENSIONS[ext];
  if (!canonicalMime) {
    throw new Error(
      'Unsupported file type. Allowed: PDF, Word (DOC/DOCX), Excel (XLS/XLSX), PowerPoint (PPT/PPTX), JPG, PNG, WebP, GIF.'
    );
  }
  if (file.size <= 0) {
    throw new Error('Selected file is empty.');
  }
  if (file.size > MAX_CHAT_FILE_BYTES) {
    throw new Error(
      'Free-tier in-app upload limit is 700 KB per file (no paid Firebase Storage upgrade required). Please compress the file or share a smaller version.'
    );
  }
  return { ext, mimeType: canonicalMime };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function uploadAndSendChatFile(
  conv: ConversationRecord,
  sender: ChatUserPublic,
  file: File,
  caption: string,
  onProgress?: (pct: number) => void,
  onCancelReady?: (ctrl: FileUploadControl) => void
): Promise<ChatFileRecord> {
  const { safeName, ext, mimeType, isLegacyFirestoreEligible } = validateAnyLargeFile(file);
  const fileId = makeDocId('file');
  const msgId = makeDocId('msg');
  const allowedUids = Array.from(new Set([...conv.memberUids, sender.uid])).slice(0, 50);
  const sizeBytes = Math.round(file.size);

  onProgress?.(3);

  let storageResult: { downloadUrl: string; storagePath: string } | null = null;
  let storageError: unknown = null;

  try {
    const path = `chat_uploads/conversations/${conv.id}/${buildStorageObjectName(fileId, safeName)}`;
    storageResult = await uploadFileToFirebaseStorage(
      path,
      file,
      safeName,
      mimeType,
      sender.uid,
      onProgress,
      onCancelReady
    );
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code || '') : '';
    if (code === 'storage/canceled') {
      throw new Error('Upload cancelled.');
    }
    storageError = err;
  }

  if (storageResult) {
    try {
      onProgress?.(94);
      await setDoc(doc(db, 'chatFiles', fileId), {
        id: fileId,
        conversationId: conv.id,
        uploaderUid: sender.uid,
        uploaderName: sender.displayName.slice(0, 120),
        allowedUids,
        fileName: safeName,
        mimeType,
        ext,
        sizeBytes,
        chunkCount: 0,
        fileUrl: storageResult.downloadUrl,
        storagePath: storageResult.storagePath,
        fileProvider: 'storage',
        isDeleted: false,
        createdAt: serverTimestamp(),
      });

      const cleanCaption = caption.trim().slice(0, 4000);
      await setDoc(doc(db, 'conversations', conv.id, 'messages', msgId), {
        senderUid: sender.uid,
        senderName: sender.displayName.slice(0, 120),
        type: 'file',
        text: cleanCaption,
        fileId,
        fileName: safeName,
        fileMime: mimeType,
        fileSize: sizeBytes,
        fileUrl: storageResult.downloadUrl,
        fileStoragePath: storageResult.storagePath,
        fileProvider: 'storage',
        status: 'sent',
        readByUids: [sender.uid],
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'conversations', conv.id), {
        lastMessageText: `File: ${safeName}`.slice(0, 200),
        lastMessageAt: serverTimestamp(),
        lastMessageSenderUid: sender.uid,
        lastMessageType: 'file',
        updatedAt: serverTimestamp(),
      });

      const title = conv.type === 'group' ? `${sender.displayName} · ${conv.name}` : sender.displayName;
      for (const uid of conv.memberUids) {
        if (uid === sender.uid) continue;
        void createNotification(uid, sender.uid, sender.displayName, conv.id, 'file', title, `Shared file: ${safeName}`);
      }

      onProgress?.(100);
      const snap = await getDoc(doc(db, 'chatFiles', fileId));
      return snap.data() as ChatFileRecord;
    } catch (err) {
      await deleteObject(storageRef(storage, storageResult.storagePath)).catch(() => {});
      handleFirestoreError(err, OperationType.CREATE, `chatFiles/${fileId}`);
    }
  }

  // Fallback to Firestore chunked storage for <= 700 KB approved types if Storage isn't enabled yet
  if (isLegacyFirestoreEligible && isStorageSetupError(storageError)) {
    const legacyMime = ALLOWED_FILE_EXTENSIONS[ext];
    const buffer = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    const chunks: string[] = [];
    for (let i = 0; i < base64.length; i += FILE_CHUNK_CHARS) {
      chunks.push(base64.slice(i, i + FILE_CHUNK_CHARS));
    }

    try {
      onProgress?.(15);
      await setDoc(doc(db, 'chatFiles', fileId), {
        id: fileId,
        conversationId: conv.id,
        uploaderUid: sender.uid,
        uploaderName: sender.displayName.slice(0, 120),
        allowedUids,
        fileName: safeName,
        mimeType: legacyMime,
        ext,
        sizeBytes,
        chunkCount: chunks.length,
        fileProvider: 'firestore',
        isDeleted: false,
        createdAt: serverTimestamp(),
      });

      for (let i = 0; i < chunks.length; i += 1) {
        await setDoc(doc(db, 'chatFiles', fileId, 'chunks', `chunk_${i}`), {
          index: i,
          data: chunks[i],
          uploaderUid: sender.uid,
          createdAt: serverTimestamp(),
        });
        onProgress?.(Math.min(85, Math.round(20 + ((i + 1) / chunks.length) * 65)));
      }

      const cleanCaption = caption.trim().slice(0, 4000);
      await setDoc(doc(db, 'conversations', conv.id, 'messages', msgId), {
        senderUid: sender.uid,
        senderName: sender.displayName.slice(0, 120),
        type: 'file',
        text: cleanCaption,
        fileId,
        fileName: safeName,
        fileMime: legacyMime,
        fileSize: sizeBytes,
        fileProvider: 'firestore',
        status: 'sent',
        readByUids: [sender.uid],
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'conversations', conv.id), {
        lastMessageText: `File: ${safeName}`.slice(0, 200),
        lastMessageAt: serverTimestamp(),
        lastMessageSenderUid: sender.uid,
        lastMessageType: 'file',
        updatedAt: serverTimestamp(),
      });

      const title = conv.type === 'group' ? `${sender.displayName} · ${conv.name}` : sender.displayName;
      for (const uid of conv.memberUids) {
        if (uid === sender.uid) continue;
        void createNotification(uid, sender.uid, sender.displayName, conv.id, 'file', title, `Shared file: ${safeName}`);
      }

      onProgress?.(100);
      const snap = await getDoc(doc(db, 'chatFiles', fileId));
      return snap.data() as ChatFileRecord;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `chatFiles/${fileId}`);
    }
  }

  throw new Error(formatStorageFailureMessage(storageError));
}

export async function fetchChatFileBlob(fileRecord: {
  id: string;
  mimeType: string;
  fileUrl?: string;
}): Promise<Blob> {
  if (fileRecord.fileUrl) {
    const res = await fetch(fileRecord.fileUrl);
    if (!res.ok) {
      throw new Error('Unable to fetch cloud attachment.');
    }
    return await res.blob();
  }
  try {
    const q = query(
      collection(db, 'chatFiles', fileRecord.id, 'chunks'),
      orderBy('index', 'asc'),
      limit(10)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      throw new Error('File content is unavailable or was removed.');
    }
    const base64 = snap.docs.map((d) => String(d.data().data || '')).join('');
    return base64ToBlob(base64, fileRecord.mimeType);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `chatFiles/${fileRecord.id}/chunks`);
  }
}

export async function triggerChatFileDownload(fileRecord: {
  id: string;
  fileName: string;
  mimeType: string;
  fileUrl?: string;
}): Promise<void> {
  if (fileRecord.fileUrl) {
    triggerDirectUrlDownload(fileRecord.fileUrl, fileRecord.fileName || 'wbc-file');
    return;
  }
  const blob = await fetchChatFileBlob(fileRecord);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileRecord.fileName || 'wbc-file';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function softDeleteChatFile(fileId: string, storagePath?: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatFiles', fileId), {
      isDeleted: true,
    });
    if (storagePath) {
      await deleteObject(storageRef(storage, storagePath)).catch(() => {});
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatFiles/${fileId}`);
  }
}

// --- Notifications ---

async function createNotification(
  recipientUid: string,
  senderUid: string,
  senderName: string,
  conversationId: string,
  type: NotificationType,
  title: string,
  body: string
): Promise<void> {
  try {
    const notifId = makeDocId('ntf');
    await setDoc(doc(db, 'chatNotifications', notifId), {
      recipientUid,
      senderUid,
      senderName: senderName.slice(0, 120),
      conversationId: conversationId.slice(0, 128),
      type,
      title: title.slice(0, 140),
      body: body.slice(0, 300),
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Notifications are best-effort so messaging never stalls
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatNotifications', notifId), { isRead: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatNotifications/${notifId}`);
  }
}

export async function markAllNotificationsRead(items: ChatNotificationRecord[]): Promise<void> {
  const unread = items.filter((n) => !n.isRead).slice(0, 30);
  await Promise.all(unread.map((n) => markNotificationRead(n.id)));
}

export async function markNotificationsReadForConversation(
  items: ChatNotificationRecord[],
  convId: string
): Promise<void> {
  const unread = items
    .filter((n) => !n.isRead && n.conversationId === convId)
    .slice(0, 25);
  if (unread.length === 0) return;
  await Promise.allSettled(unread.map((n) => markNotificationRead(n.id)));
}

export async function deleteNotification(notifId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'chatNotifications', notifId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `chatNotifications/${notifId}`);
  }
}

// --- Reporting ---

export async function submitChatReport(
  reporter: ChatUserPublic,
  targetType: ReportTargetType,
  targetId: string,
  conversationId: string,
  reason: string,
  details: string
): Promise<void> {
  const reportId = makeDocId('rpt');
  try {
    await setDoc(doc(db, 'chatReports', reportId), {
      reporterUid: reporter.uid,
      reporterName: reporter.displayName.slice(0, 120),
      targetType,
      targetId: sanitizeId(targetId),
      conversationId: conversationId ? sanitizeId(conversationId) : '',
      reason: reason.trim().slice(0, 120) || 'Policy violation',
      details: details.trim().slice(0, 1000),
      status: 'open',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chatReports/${reportId}`);
  }
}

// --- Admin Operations ---

export async function fetchChatPlatformStats(): Promise<ChatPlatformStats> {
  try {
    const [usersSnap, activeSnap, suspendedSnap, convSnap, fileSnap, openRptSnap] = await Promise.all([
      getCountFromServer(collection(db, 'chatUsers')),
      getCountFromServer(query(collection(db, 'chatUsers'), where('status', '==', 'active'))),
      getCountFromServer(query(collection(db, 'chatUsers'), where('status', '==', 'suspended'))),
      getCountFromServer(collection(db, 'conversations')),
      getCountFromServer(query(collection(db, 'chatFiles'), where('isDeleted', '==', false))),
      getCountFromServer(query(collection(db, 'chatReports'), where('status', '==', 'open'))),
    ]);
    return {
      totalUsers: usersSnap.data().count,
      activeUsers: activeSnap.data().count,
      suspendedUsers: suspendedSnap.data().count,
      totalConversations: convSnap.data().count,
      totalFiles: fileSnap.data().count,
      openReports: openRptSnap.data().count,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'chatStats');
  }
}

export async function adminListAllChatUsers(): Promise<ChatUserPublic[]> {
  try {
    const q = query(collection(db, 'chatUsers'), orderBy('displayName', 'asc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ChatUserPublic);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'chatUsers');
  }
}

export async function adminSetUserStatus(targetUid: string, status: AccountStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatUsers', targetUid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatUsers/${targetUid}`);
  }
}

export async function adminListReports(): Promise<ChatReportRecord[]> {
  try {
    const q = query(collection(db, 'chatReports'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ChatReportRecord, 'id'>),
      id: d.id,
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'chatReports');
  }
}

export async function adminUpdateReportStatus(
  reportId: string,
  status: ReportStatus,
  adminNote: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'chatReports', reportId), {
      status,
      adminNote: adminNote.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `chatReports/${reportId}`);
  }
}

export async function adminListAuthorizedAdmins(): Promise<AdminRegistryRecord[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminRegistryRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admins');
  }
}

export async function adminGrantAdminAccess(
  targetUid: string,
  displayName: string,
  grantedByUid: string
): Promise<void> {
  const cleanUid = sanitizeId(targetUid.trim());
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      displayName: displayName.trim().slice(0, 120) || 'WBC Admin',
      role: 'admin',
      grantedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function adminRevokeAdminAccess(targetUid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admins/${targetUid}`);
  }
}
