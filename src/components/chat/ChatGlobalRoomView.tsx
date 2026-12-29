import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Ban,
  Camera,
  Check,
  CheckCheck,
  Copy,
  Download,
  Eye,
  Flag,
  Info,
  Loader2,
  MessageSquare,
  MessageSquareText,
  Paperclip,
  Pencil,
  Phone,
  Pin,
  PinOff,
  Reply,
  Search,
  Send,
  Smile,
  Trash2,
  UserCheck,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
import {
  adminSetUserStatus,
  editGlobalRoomMessage,
  fetchRoomVoiceNoteBlob,
  markGlobalRoomMessagesRead,
  pinGlobalRoomMessage,
  sendGlobalRoomFileMessage,
  sendGlobalRoomMessage,
  sendGlobalRoomVoiceMessage,
  softDeleteGlobalRoomMessage,
  startOrOpenDirectChat,
  subscribeGlobalRoomMessages,
  toggleGlobalRoomReaction,
  triggerRoomFileDownload,
  type FileUploadControl,
} from '../../data/chatStore';
import {
  formatFileSize,
  formatFullDateTime,
  formatRelativeTime,
  getQuickTemplatesForRoom,
  GLOBAL_CHAT_ROOMS,
  isSafeInlinePreviewMime,
  ROOM_EMOJI_PICKER,
  ROOM_REACTIONS,
  type ChatCallMode,
  type ChatUserPublic,
  type GlobalChatRoomId,
  type GlobalRoomMessageRecord,
  type GlobalRoomReactionKey,
  type ReportTargetType,
} from '../../data/chatTypes';
import {
  ChatRoomIcon,
  FileTypeBadgeIcon,
  getAvailabilityLabel,
  getFileCategoryLabel,
  UserAvatar,
} from './ChatUiHelpers';
import { LiveCameraModal } from './LiveCameraModal';
import { RoomCallPickerModal } from './RoomCallPickerModal';
import { RoomFilePreviewModal, type RoomFilePreviewTarget } from './RoomFilePreviewModal';
import { VoiceInputButton } from '../voice/VoiceInputButton';
import { VoiceMessageRecorder, type RecordedVoiceNote } from '../voice/VoiceMessageRecorder';
import { VoiceMessagePlayer } from '../voice/VoiceMessagePlayer';

interface ChatGlobalRoomViewProps {
  roomId: GlobalChatRoomId;
  me: ChatUserPublic;
  isAdmin: boolean;
  allUsers: ChatUserPublic[];
  initialJumpMsgId?: string | null;
  onClearJumpMsgId?: () => void;
  onOpenGlobalSearch?: () => void;
  onBackMobile: () => void;
  onOpenDirectChat: (convId: string) => void;
  onStartCall?: (target: {
    conversationId: string;
    callee: ChatUserPublic;
    mode: ChatCallMode;
  }) => void;
  onOpenReport: (
    targetType: ReportTargetType,
    targetId: string,
    convId: string,
    label: string
  ) => void;
}

export function ChatGlobalRoomView({
  roomId,
  me,
  isAdmin,
  allUsers,
  initialJumpMsgId,
  onClearJumpMsgId,
  onOpenGlobalSearch,
  onBackMobile,
  onOpenDirectChat,
  onStartCall,
  onOpenReport,
}: ChatGlobalRoomViewProps) {
  const [messages, setMessages] = useState<GlobalRoomMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [msgFilter, setMsgFilter] = useState<'all' | 'pinned' | 'mine'>('all');
  const [membersOpen, setMembersOpen] = useState(true);
  const [openingUid, setOpeningUid] = useState<string | null>(null);

  // Advanced features state
  const [replyTo, setReplyTo] = useState<GlobalRoomMessageRecord | null>(null);
  const [editingMsg, setEditingMsg] = useState<GlobalRoomMessageRecord | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [reactionBarMsgId, setReactionBarMsgId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<GlobalRoomMessageRecord | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [highlightMsgId, setHighlightMsgId] = useState<string | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [pinnedModalOpen, setPinnedModalOpen] = useState(false);
  const [threadParentId, setThreadParentId] = useState<string | null>(null);
  const [threadDraft, setThreadDraft] = useState('');
  const [threadSending, setThreadSending] = useState(false);
  const [blockTarget, setBlockTarget] = useState<{
    uid: string;
    displayName: string;
    country: string;
    currentStatus: 'active' | 'suspended';
  } | null>(null);
  const [blockingBusy, setBlockingBusy] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingFileName, setUploadingFileName] = useState<string>('');
  const [uploadingFileSize, setUploadingFileSize] = useState<number>(0);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<RoomFilePreviewTarget | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [callPickerMode, setCallPickerMode] = useState<ChatCallMode | null>(null);
  const [callingUid, setCallingUid] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadCancelRef = useRef<FileUploadControl | null>(null);

  const roomMeta = useMemo(
    () => GLOBAL_CHAT_ROOMS.find((r) => r.id === roomId) ?? GLOBAL_CHAT_ROOMS[0],
    [roomId]
  );

  const quickTemplates = useMemo(
    () => getQuickTemplatesForRoom(roomId),
    [roomId]
  );

  const usersMap = useMemo(() => {
    const map = new Map<string, ChatUserPublic>();
    allUsers.forEach((u) => map.set(u.uid, u));
    map.set(me.uid, me);
    return map;
  }, [allUsers, me]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setReplyTo(null);
    setEditingMsg(null);
    setReactionBarMsgId(null);
    setInfoMsg(null);
    setPinnedModalOpen(false);
    setThreadParentId(null);
    setThreadDraft('');
    setMsgFilter('all');
    const unsub = subscribeGlobalRoomMessages(
      roomId,
      (list) => {
        setMessages(list);
        setLoading(false);
      },
      (msg) => {
        setError(msg);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [roomId]);

  // Mark incoming messages from others as seen (turns sender's red double tick -> green double tick)
  const unreadKey = useMemo(
    () =>
      messages
        .filter((m) => {
          if (m.senderUid === me.uid || m.isDeleted) return false;
          const seen = Array.isArray(m.readByUids) ? m.readByUids : [];
          return seen.length < 50 && !seen.includes(me.uid);
        })
        .slice(-20)
        .map((m) => m.id)
        .join(','),
    [messages, me.uid]
  );

  useEffect(() => {
    if (!unreadKey || me.status !== 'active') return;
    const timer = window.setTimeout(() => {
      void markGlobalRoomMessagesRead(roomId, me.uid, messages);
    }, 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, me.uid, me.status, unreadKey]);

  // Keep info modal synced with live updates
  const liveInfoMsg = useMemo(
    () => (infoMsg ? messages.find((m) => m.id === infoMsg.id) ?? infoMsg : null),
    [infoMsg, messages]
  );

  // Auto-scroll on initial load & new messages when near bottom
  useEffect(() => {
    if (!searchQuery && msgFilter === 'all' && !showScrollDown) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, roomId, searchQuery, msgFilter, showScrollDown]);

  const handleFeedScroll = () => {
    const el = feedRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 160);
  };

  const scrollToMessage = (msgId: string) => {
    if (msgFilter !== 'all') setMsgFilter('all');
    window.setTimeout(() => {
      const target = document.getElementById(`room-msg-${msgId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightMsgId(msgId);
        window.setTimeout(() => {
          setHighlightMsgId((prev) => (prev === msgId ? null : prev));
        }, 1800);
      }
    }, 60);
  };

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.isPinned && !m.isDeleted),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (msgFilter === 'pinned' && (!m.isPinned || m.isDeleted)) return false;
      if (msgFilter === 'mine' && m.senderUid !== me.uid) return false;
      if (!q) return true;
      return (
        m.text.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.senderCountry.toLowerCase().includes(q)
      );
    });
  }, [messages, searchQuery, msgFilter, me.uid]);

  const activeMembers = useMemo(
    () => allUsers.filter((u) => u.status === 'active'),
    [allUsers]
  );

  const blockedMembers = useMemo(
    () => allUsers.filter((u) => u.status === 'suspended'),
    [allUsers]
  );

  const onlineCount = useMemo(
    () => activeMembers.filter((u) => u.availability === 'online').length,
    [activeMembers]
  );

  // Direct reply threading map
  const repliesByParentId = useMemo(() => {
    const map = new Map<string, GlobalRoomMessageRecord[]>();
    messages.forEach((m) => {
      if (m.replyToId && !m.isDeleted) {
        const list = map.get(m.replyToId) ?? [];
        list.push(m);
        map.set(m.replyToId, list);
      }
    });
    return map;
  }, [messages]);

  const threadParentMsg = useMemo(
    () => (threadParentId ? messages.find((m) => m.id === threadParentId) ?? null : null),
    [messages, threadParentId]
  );

  const threadReplies = useMemo(
    () => (threadParentId ? repliesByParentId.get(threadParentId) ?? [] : []),
    [repliesByParentId, threadParentId]
  );

  // Jump to message triggered from global search
  useEffect(() => {
    if (!initialJumpMsgId || loading || messages.length === 0) return;
    const exists = messages.some((m) => m.id === initialJumpMsgId);
    if (exists) {
      scrollToMessage(initialJumpMsgId);
      onClearJumpMsgId?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialJumpMsgId, loading, messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    const text = draft;
    const currentReply = replyTo;
    setDraft('');
    setReplyTo(null);
    setEmojiOpen(false);
    setTemplatesOpen(false);
    setSending(true);
    setError(null);
    try {
      await sendGlobalRoomMessage(
        roomId,
        me,
        text,
        currentReply
          ? {
              id: currentReply.id,
              senderName: currentReply.senderName,
              text: currentReply.text,
            }
          : null
      );
      setShowScrollDown(false);
    } catch (err) {
      setDraft(text);
      if (currentReply) setReplyTo(currentReply);
      setError(
        err instanceof Error && err.message.toLowerCase().includes('permission')
          ? 'Could not send message. Please make sure your Google email is verified and your account is active.'
          : 'Message could not be sent. Please check your connection and try again.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMsg || !editDraft.trim() || savingEdit) return;
    setSavingEdit(true);
    setError(null);
    try {
      await editGlobalRoomMessage(roomId, editingMsg.id, editDraft);
      setEditingMsg(null);
      setEditDraft('');
    } catch {
      setError('Unable to save edited message.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleReaction = async (
    msg: GlobalRoomMessageRecord,
    key: GlobalRoomReactionKey
  ) => {
    setReactionBarMsgId(null);
    setError(null);
    try {
      await toggleGlobalRoomReaction(roomId, msg, me.uid, key);
    } catch {
      setError('Could not update reaction.');
    }
  };

  const handleTogglePin = async (msg: GlobalRoomMessageRecord) => {
    setError(null);
    try {
      await pinGlobalRoomMessage(roomId, msg.id, !msg.isPinned);
    } catch {
      setError('Only verified administrators can pin or unpin messages.');
    }
  };

  const handleCopy = async (msg: GlobalRoomMessageRecord) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === msg.id ? null : prev));
      }, 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDelete = async (
    msgId: string,
    voiceNoteId?: string,
    fileId?: string,
    fileStoragePath?: string
  ) => {
    setError(null);
    try {
      await softDeleteGlobalRoomMessage(roomId, msgId, voiceNoteId, fileId, fileStoragePath);
    } catch {
      setError('Unable to remove this message.');
    }
  };

  const handleSendVoiceNote = async (note: RecordedVoiceNote) => {
    setError(null);
    const currentReply = replyTo;
    await sendGlobalRoomVoiceMessage(
      roomId,
      me,
      note,
      currentReply
        ? {
            id: currentReply.id,
            senderName: currentReply.senderName,
            text:
              currentReply.text ||
              (currentReply.fileName ? `File: ${currentReply.fileName}` : 'Voice message'),
          }
        : null
    );
    setReplyTo(null);
    setShowScrollDown(false);
  };

  const handleRoomFileUpload = async (file: File, caption: string) => {
    setError(null);
    setUploadPct(3);
    setUploadingFileName(file.name);
    setUploadingFileSize(file.size);
    uploadCancelRef.current = null;
    const currentReply = replyTo;
    try {
      await sendGlobalRoomFileMessage(
        roomId,
        me,
        file,
        caption,
        currentReply
          ? {
              id: currentReply.id,
              senderName: currentReply.senderName,
              text:
                currentReply.text ||
                (currentReply.fileName ? `File: ${currentReply.fileName}` : 'Voice message'),
            }
          : null,
        (pct) => setUploadPct(pct),
        (ctrl) => {
          uploadCancelRef.current = ctrl;
        }
      );
      setReplyTo(null);
      setShowScrollDown(false);
    } finally {
      uploadCancelRef.current = null;
      window.setTimeout(() => {
        setUploadPct(null);
        setUploadingFileName('');
        setUploadingFileSize(0);
      }, 450);
    }
  };

  const handleCancelUpload = () => {
    uploadCancelRef.current?.cancel();
    uploadCancelRef.current = null;
    setUploadPct(null);
    setUploadingFileName('');
    setUploadingFileSize(0);
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await handleRoomFileUpload(file, draft);
      setDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed.');
    }
  };

  const handleDownloadRoomFile = async (file: {
    id: string;
    fileName: string;
    mimeType: string;
    fileUrl?: string;
  }) => {
    setDownloadingFileId(file.id);
    setError(null);
    try {
      await triggerRoomFileDownload(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download attachment.');
    } finally {
      setDownloadingFileId(null);
    }
  };

  const handleCallMember = async (target: ChatUserPublic, mode: ChatCallMode) => {
    if (!onStartCall || target.uid === me.uid || callingUid) return;
    setCallingUid(target.uid);
    setError(null);
    try {
      const convId = await startOrOpenDirectChat(me.uid, target.uid);
      setCallPickerMode(null);
      onStartCall({ conversationId: convId, callee: target, mode });
    } catch {
      setError('Could not start call right now. Please try again.');
    } finally {
      setCallingUid(null);
    }
  };

  const handleStartDM = async (targetUid: string) => {
    if (targetUid === me.uid || openingUid) return;
    setOpeningUid(targetUid);
    setError(null);
    try {
      const convId = await startOrOpenDirectChat(me.uid, targetUid);
      onOpenDirectChat(convId);
    } catch {
      setError('Unable to open private chat right now.');
    } finally {
      setOpeningUid(null);
    }
  };

  const handleSendThreadReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!threadParentMsg || !threadDraft.trim() || threadSending) return;
    const text = threadDraft;
    setThreadDraft('');
    setThreadSending(true);
    setError(null);
    try {
      await sendGlobalRoomMessage(roomId, me, text, {
        id: threadParentMsg.id,
        senderName: threadParentMsg.senderName,
        text: threadParentMsg.text,
      });
    } catch {
      setThreadDraft(text);
      setError('Could not post thread reply. Please try again.');
    } finally {
      setThreadSending(false);
    }
  };

  const openBlockPrompt = (uid: string, fallbackName: string, fallbackCountry = '') => {
    if (!isAdmin || uid === me.uid) return;
    const found = usersMap.get(uid);
    setBlockTarget({
      uid,
      displayName: found?.displayName || fallbackName || 'WBC Member',
      country: found?.country || fallbackCountry,
      currentStatus: found?.status === 'suspended' ? 'suspended' : 'active',
    });
  };

  const handleConfirmToggleBlock = async () => {
    if (!blockTarget || blockingBusy) return;
    const nextStatus = blockTarget.currentStatus === 'active' ? 'suspended' : 'active';
    setBlockingBusy(true);
    setError(null);
    try {
      await adminSetUserStatus(blockTarget.uid, nextStatus);
      setActionNotice(
        nextStatus === 'suspended'
          ? `${blockTarget.displayName} has been blocked and can no longer send messages.`
          : `${blockTarget.displayName} has been unblocked and restored.`
      );
      window.setTimeout(() => setActionNotice(null), 4000);
      setBlockTarget(null);
    } catch {
      setError(`Could not ${nextStatus === 'suspended' ? 'block' : 'unblock'} this account.`);
    } finally {
      setBlockingBusy(false);
    }
  };

  const insertText = (snippet: string) => {
    setDraft((prev) => (prev ? `${prev} ${snippet}` : snippet).slice(0, 2000));
    inputRef.current?.focus();
  };

  const getSeenByOthers = (msg: GlobalRoomMessageRecord): string[] => {
    const list = Array.isArray(msg.readByUids) ? msg.readByUids : [];
    return list.filter((uid) => uid !== msg.senderUid);
  };

  return (
    <div className="flex flex-1 min-w-0 min-h-0 h-full relative">
      {/* Main Room Thread */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#eef2f6] relative">
        {/* Header */}
        <header className="h-16 px-3 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackMobile}
              className="md:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Back to rooms"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-full bg-[#0a1b34] text-[#fccd6f] border border-[#c59b38]/60 flex items-center justify-center shrink-0">
              <ChatRoomIcon roomId={roomId} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#0a1b34] truncate">
                  {roomMeta.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  LIVE
                </span>
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {onlineCount} online · {activeMembers.length} members · {messages.length} msgs
              </div>
            </div>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            {onStartCall && (
              <>
                <button
                  type="button"
                  onClick={() => setCallPickerMode('audio')}
                  title="Free Voice Call with a room member / وائس کال"
                  aria-label="Voice call a member"
                  className="p-2 rounded-md text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCallPickerMode('video')}
                  title="Free Video Call with a room member / ویڈیو کال"
                  aria-label="Video call a member"
                  className="p-2 rounded-md text-[#9f791e] hover:bg-[#fccd6f]/20 transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                </button>
              </>
            )}
            {onOpenGlobalSearch && (
              <button
                type="button"
                onClick={onOpenGlobalSearch}
                title="Search across all global lounges"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-[#0a1b34] text-[#0a1b34] hover:text-[#fccd6f] text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">All Lounges</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setSearchQuery('');
              }}
              title="Search this room"
              className={`p-2 rounded-md transition-colors cursor-pointer hidden sm:inline-flex ${
                searchOpen
                  ? 'bg-[#0a1b34] text-[#fccd6f]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMembersOpen((v) => !v)}
              title="Toggle members sidebar"
              className={`hidden lg:inline-flex p-2 rounded-md transition-colors cursor-pointer ${
                membersOpen
                  ? 'bg-[#0a1b34] text-[#fccd6f]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Sub-Toolbar: Filters + WhatsApp-Style Tick Legend */}
        <div className="px-3 sm:px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            {(
              [
                ['all', `All (${messages.length})`],
                ['pinned', `Pinned (${pinnedMessages.length})`],
                ['mine', 'My Messages'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMsgFilter(id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  msgFilter === id
                    ? 'bg-[#0a1b34] text-[#fccd6f]'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#c59b38]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1">
              <CheckCheck className="w-3.5 h-3.5 text-rose-500" strokeWidth={2.5} />
              <span>Not Seen</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCheck className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.5} />
              <span>Seen</span>
            </span>
          </div>
        </div>

        {/* Pinned Message Banner (Click to open full Pinned Messages Panel) */}
        {pinnedMessages.length > 0 && (
          <div className="px-3 sm:px-4 py-2 bg-[#fff9eb] border-b border-[#e8c76f] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPinnedModalOpen(true)}
              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
            >
              <Pin className="w-3.5 h-3.5 text-[#9f791e] shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9f791e]">
                  Pinned ({pinnedMessages.length}) · {pinnedMessages[pinnedMessages.length - 1].senderName}
                </span>
                <p className="text-xs text-[#0a1b34] truncate">
                  {pinnedMessages[pinnedMessages.length - 1].text ||
                    (pinnedMessages[pinnedMessages.length - 1].fileName
                      ? `File: ${pinnedMessages[pinnedMessages.length - 1].fileName}`
                      : pinnedMessages[pinnedMessages.length - 1].voiceNoteId
                      ? 'Voice message'
                      : '')}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPinnedModalOpen(true)}
              className="px-2 py-1 rounded bg-[#f6e7bd] hover:bg-[#edd48e] text-[#6d4f08] text-[10px] font-bold cursor-pointer shrink-0"
            >
              View All
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  void handleTogglePin(pinnedMessages[pinnedMessages.length - 1])
                }
                title="Unpin latest message"
                className="p-1 rounded hover:bg-[#f6e7bd] text-[#7f5f12] cursor-pointer shrink-0"
              >
                <PinOff className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Search bar */}
        {searchOpen && (
          <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-2 shrink-0">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages, member names, or countries..."
              autoFocus
              className="flex-1 text-xs focus:outline-none text-slate-800"
            />
            {searchQuery && (
              <span className="text-[11px] text-slate-500">
                {filteredMessages.length} found
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Action Confirmation Notice */}
        {actionNotice && (
          <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-2 shrink-0 font-medium">
            <span>{actionNotice}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="p-0.5 hover:bg-emerald-100 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-2 shrink-0">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="p-0.5 hover:bg-rose-100 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Feed */}
        <div
          ref={feedRef}
          onScroll={handleFeedScroll}
          className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-3"
        >
          {/* Welcome notice */}
          {msgFilter === 'all' && !searchQuery && (
            <div className="bg-[#0a1b34] text-white rounded-xl p-4 border border-[#c59b38]/40 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#fccd6f] uppercase tracking-wider">
                  Official WBC International Chat Room
                </div>
                <span className="text-[10px] text-slate-300">
                  Reply · React · Edit · Copy · Seen Ticks
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                {roomMeta.welcomeText}
              </p>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-500 text-sm gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting to {roomMeta.name}...</span>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center py-10">
              <span className="inline-block px-4 py-2 rounded-full bg-white text-slate-600 text-xs shadow-sm border border-slate-200">
                {searchQuery
                  ? 'No matching messages found in this room.'
                  : msgFilter === 'pinned'
                    ? 'No pinned messages yet.'
                    : msgFilter === 'mine'
                      ? 'You have not sent any messages in this room yet.'
                      : 'Room is active! Send the first welcome message below.'}
              </span>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isMine = msg.senderUid === me.uid;
              const seenByOthers = getSeenByOthers(msg);
              const isSeen = seenByOthers.length > 0;
              const isHighlighted = highlightMsgId === msg.id;
              const isEditingThis = editingMsg?.id === msg.id;
              const directReplies = repliesByParentId.get(msg.id) ?? [];
              const senderProfile = usersMap.get(msg.senderUid);
              const isSenderBlocked = senderProfile?.status === 'suspended';
              const reactionEntries = ROOM_REACTIONS.filter(
                (r) => Array.isArray(msg.reactions?.[r.key]) && msg.reactions![r.key]!.length > 0
              );

              return (
                <div
                  key={msg.id}
                  id={`room-msg-${msg.id}`}
                  className={`group flex gap-2.5 transition-colors rounded-xl ${
                    isMine ? 'justify-end' : 'justify-start'
                  } ${isHighlighted ? 'bg-[#fccd6f]/30 p-1 -m-1' : ''}`}
                >
                  {!isMine && (
                    <div className="mt-1 shrink-0">
                      <UserAvatar
                        name={msg.senderName}
                        photoUrl={msg.senderPhotoUrl}
                        size="sm"
                      />
                    </div>
                  )}

                  <div className={`max-w-[85%] sm:max-w-[72%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`w-full rounded-xl px-3.5 py-2.5 shadow-sm relative ${
                        isMine
                          ? 'bg-[#0a1b34] text-white rounded-br-sm'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                      } ${msg.isPinned ? 'ring-1 ring-[#c59b38]' : ''}`}
                    >
                      {/* Header row for others + pinned indicator */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-0.5">
                        {!isMine ? (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <button
                              type="button"
                              onClick={() => void handleStartDM(msg.senderUid)}
                              className="text-xs font-bold text-[#9f791e] hover:underline cursor-pointer"
                              title="Click to start a private chat"
                            >
                              {msg.senderName}
                            </button>
                            {isSenderBlocked && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                                BLOCKED
                              </span>
                            )}
                            {(msg.senderDesignation || msg.senderCountry) && (
                              <span className="text-[10px] text-slate-400">
                                {[msg.senderDesignation, msg.senderCountry]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span />
                        )}
                        {msg.isPinned && !msg.isDeleted && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[9px] font-bold uppercase ${
                              isMine ? 'text-[#fccd6f]' : 'text-[#9f791e]'
                            }`}
                          >
                            <Pin className="w-2.5 h-2.5" />
                            Pinned
                          </span>
                        )}
                      </div>

                      {/* Quoted reply block */}
                      {msg.replyToId && msg.replyToText && !msg.isDeleted && (
                        <button
                          type="button"
                          onClick={() => scrollToMessage(msg.replyToId!)}
                          className={`w-full text-left mb-2 pl-2.5 pr-2 py-1.5 rounded-r border-l-2 border-[#c59b38] text-[11px] cursor-pointer ${
                            isMine
                              ? 'bg-white/10 text-slate-200 hover:bg-white/15'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <div
                            className={`font-bold ${
                              isMine ? 'text-[#fccd6f]' : 'text-[#0a1b34]'
                            }`}
                          >
                            {msg.replyToSender || 'Member'}
                          </div>
                          <p className="truncate opacity-85">{msg.replyToText}</p>
                        </button>
                      )}

                      {/* Message Content / Inline Edit */}
                      {msg.isDeleted ? (
                        <p className="text-xs italic opacity-65">
                          This message was removed.
                        </p>
                      ) : isEditingThis ? (
                        <form onSubmit={handleSaveEdit} className="space-y-2 mt-1">
                          <input
                            type="text"
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            maxLength={2000}
                            autoFocus
                            className="w-full px-2.5 py-1.5 rounded bg-white text-slate-900 text-xs focus:outline-none"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsg(null);
                                setEditDraft('');
                              }}
                              className="px-2 py-1 rounded text-[10px] font-semibold bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={!editDraft.trim() || savingEdit}
                              className="px-2.5 py-1 rounded text-[10px] font-bold bg-[#c59b38] text-[#050f1e] hover:bg-[#d9b65c] cursor-pointer"
                            >
                              {savingEdit ? 'Saving...' : 'Save'}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-1.5">
                          {msg.fileId && (
                            <div
                              className={`p-2.5 rounded-lg border flex items-center gap-2.5 ${
                                isMine
                                  ? 'bg-white/10 border-white/15'
                                  : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="w-9 h-9 rounded-md bg-white flex items-center justify-center shrink-0">
                                <FileTypeBadgeIcon
                                  mimeType={msg.fileMime || 'application/octet-stream'}
                                  ext={(msg.fileName || '').split('.').pop() || ''}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div
                                  className={`text-xs font-semibold truncate ${
                                    isMine ? 'text-white' : 'text-[#0a1b34]'
                                  }`}
                                >
                                  {msg.fileName || 'Attachment'}
                                </div>
                                <div
                                  className={`text-[10px] ${
                                    isMine ? 'text-slate-300' : 'text-slate-500'
                                  }`}
                                >
                                  {getFileCategoryLabel(
                                    msg.fileMime || '',
                                    (msg.fileName || '').split('.').pop() || ''
                                  )}{' '}
                                  · {formatFileSize(msg.fileSize || 0)}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {isSafeInlinePreviewMime(msg.fileMime || '') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewFile({
                                        id: msg.fileId!,
                                        fileName: msg.fileName || 'Attachment',
                                        mimeType: msg.fileMime || 'application/octet-stream',
                                        sizeBytes: msg.fileSize || 0,
                                        fileUrl: msg.fileUrl,
                                      })
                                    }
                                    title="Preview file / فائل دیکھیں"
                                    className={`p-1.5 rounded cursor-pointer ${
                                      isMine
                                        ? 'hover:bg-white/15 text-[#fccd6f]'
                                        : 'hover:bg-slate-200 text-[#0a1b34]'
                                    }`}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={downloadingFileId === msg.fileId}
                                  onClick={() =>
                                    void handleDownloadRoomFile({
                                      id: msg.fileId!,
                                      fileName: msg.fileName || 'wbc-file',
                                      mimeType: msg.fileMime || 'application/octet-stream',
                                      fileUrl: msg.fileUrl,
                                    })
                                  }
                                  title="Download file"
                                  className={`p-1.5 rounded cursor-pointer ${
                                    isMine
                                      ? 'hover:bg-white/15 text-[#fccd6f]'
                                      : 'hover:bg-slate-200 text-[#0a1b34]'
                                  }`}
                                >
                                  {downloadingFileId === msg.fileId ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Download className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                          {msg.voiceNoteId && (
                            <VoiceMessagePlayer
                              voiceNoteId={msg.voiceNoteId}
                              mimeType={msg.voiceMime || 'audio/webm'}
                              durationSec={msg.voiceDurationSec || 0}
                              isMine={isMine}
                              loadBlob={fetchRoomVoiceNoteBlob}
                            />
                          )}
                          {msg.text && (
                            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                              {msg.text}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Meta & WhatsApp-Style Double Tick Status Row */}
                      <div
                        className={`mt-1.5 flex items-center justify-end gap-1.5 text-[10px] ${
                          isMine ? 'text-slate-300' : 'text-slate-400'
                        }`}
                      >
                        {msg.isEdited && !msg.isDeleted && (
                          <span className="italic opacity-75">edited</span>
                        )}
                        <span>{formatRelativeTime(msg.createdAt) || 'Sending...'}</span>

                        {isMine && !msg.isDeleted && (
                          <button
                            type="button"
                            onClick={() => setInfoMsg(msg)}
                            title={
                              isSeen
                                ? `Seen by ${seenByOthers.length} member${seenByOthers.length > 1 ? 's' : ''} (Click for details)`
                                : 'Not seen yet (Click for details)'
                            }
                            className="inline-flex items-center gap-0.5 cursor-pointer hover:opacity-85"
                          >
                            <CheckCheck
                              className={`w-4 h-4 ${
                                isSeen ? 'text-emerald-400' : 'text-rose-500'
                              }`}
                              strokeWidth={2.5}
                            />
                            {isSeen && (
                              <span className="text-[9px] font-bold text-emerald-300">
                                {seenByOthers.length}
                              </span>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Quick Action Toolbar (hover on desktop, accessible on tap) */}
                      {!msg.isDeleted && !isEditingThis && (
                        <div
                          className={`mt-1.5 pt-1.5 border-t flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity ${
                            isMine
                              ? 'border-white/10 justify-end'
                              : 'border-slate-100 justify-start'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setReactionBarMsgId((prev) =>
                                prev === msg.id ? null : msg.id
                              )
                            }
                            title="React"
                            className={`p-1 rounded cursor-pointer ${
                              isMine
                                ? 'hover:bg-white/15 text-slate-200'
                                : 'hover:bg-slate-100 text-slate-500'
                            }`}
                          >
                            <Smile className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTo(msg);
                              inputRef.current?.focus();
                            }}
                            title="Reply"
                            className={`p-1 rounded cursor-pointer ${
                              isMine
                                ? 'hover:bg-white/15 text-slate-200'
                                : 'hover:bg-slate-100 text-slate-500'
                            }`}
                          >
                            <Reply className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setThreadParentId(msg.id)}
                            title="Open reply thread"
                            className={`p-1 rounded cursor-pointer ${
                              isMine
                                ? 'hover:bg-white/15 text-[#fccd6f]'
                                : 'hover:bg-slate-100 text-[#0a1b34]'
                            }`}
                          >
                            <MessageSquareText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg)}
                            title="Copy text"
                            className={`p-1 rounded cursor-pointer ${
                              isMine
                                ? 'hover:bg-white/15 text-slate-200'
                                : 'hover:bg-slate-100 text-slate-500'
                            }`}
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {!isMine && onStartCall && (
                            <>
                              <button
                                type="button"
                                disabled={callingUid === msg.senderUid}
                                onClick={() => {
                                  const u =
                                    usersMap.get(msg.senderUid) ||
                                    ({
                                      uid: msg.senderUid,
                                      displayName: msg.senderName,
                                      photoUrl: msg.senderPhotoUrl,
                                      country: msg.senderCountry,
                                      companyName: '',
                                      designation: msg.senderDesignation,
                                      about: '',
                                      availability: 'online',
                                      lastSeenAt: null,
                                      status: 'active',
                                      createdAt: null,
                                      updatedAt: null,
                                    } as ChatUserPublic);
                                  void handleCallMember(u, 'audio');
                                }}
                                title={`Voice call ${msg.senderName}`}
                                className="p-1 rounded hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={callingUid === msg.senderUid}
                                onClick={() => {
                                  const u =
                                    usersMap.get(msg.senderUid) ||
                                    ({
                                      uid: msg.senderUid,
                                      displayName: msg.senderName,
                                      photoUrl: msg.senderPhotoUrl,
                                      country: msg.senderCountry,
                                      companyName: '',
                                      designation: msg.senderDesignation,
                                      about: '',
                                      availability: 'online',
                                      lastSeenAt: null,
                                      status: 'active',
                                      createdAt: null,
                                      updatedAt: null,
                                    } as ChatUserPublic);
                                  void handleCallMember(u, 'video');
                                }}
                                title={`Video call ${msg.senderName}`}
                                className="p-1 rounded hover:bg-[#fccd6f]/25 text-[#9f791e] cursor-pointer"
                              >
                                <Video className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {isMine && (
                            <>
                              {!msg.voiceNoteId && !msg.fileId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMsg(msg);
                                    setEditDraft(msg.text);
                                  }}
                                  title="Edit message"
                                  className="p-1 rounded hover:bg-white/15 text-slate-200 cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setInfoMsg(msg)}
                                title="Message seen info"
                                className="p-1 rounded hover:bg-white/15 text-[#fccd6f] cursor-pointer"
                              >
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => void handleTogglePin(msg)}
                              title={msg.isPinned ? 'Unpin message' : 'Pin message'}
                              className={`p-1 rounded cursor-pointer ${
                                isMine
                                  ? 'hover:bg-white/15 text-[#fccd6f]'
                                  : 'hover:bg-slate-100 text-[#9f791e]'
                              }`}
                            >
                              {msg.isPinned ? (
                                <PinOff className="w-3.5 h-3.5" />
                              ) : (
                                <Pin className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                          {isAdmin && !isMine && (
                            <button
                              type="button"
                              onClick={() =>
                                openBlockPrompt(
                                  msg.senderUid,
                                  msg.senderName,
                                  msg.senderCountry
                                )
                              }
                              title={
                                isSenderBlocked
                                  ? `Unblock ${msg.senderName}`
                                  : `Block ${msg.senderName}'s account`
                              }
                              className={`p-1 rounded cursor-pointer ${
                                isSenderBlocked
                                  ? 'hover:bg-emerald-50 text-emerald-600'
                                  : 'hover:bg-rose-50 text-rose-500'
                              }`}
                            >
                              {isSenderBlocked ? (
                                <UserCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Ban className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                          {(isMine || isAdmin) && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleDelete(
                                  msg.id,
                                  msg.voiceNoteId,
                                  msg.fileId,
                                  msg.fileStoragePath
                                )
                              }
                              title="Delete message"
                              className="p-1 rounded hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {!isMine && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenReport(
                                  'message',
                                  msg.id,
                                  `room_${roomId}`,
                                  `${msg.senderName}'s message in ${roomMeta.name}`
                                )
                              }
                              title="Report message"
                              className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}

                      {/* Floating Reaction Picker */}
                      {reactionBarMsgId === msg.id && (
                        <div className="mt-1.5 inline-flex items-center gap-1 bg-white border border-slate-200 shadow-lg rounded-full px-2 py-1">
                          {ROOM_REACTIONS.map((r) => (
                            <button
                              key={r.key}
                              type="button"
                              title={r.label}
                              onClick={() => void handleToggleReaction(msg, r.key)}
                              className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-sm cursor-pointer transition-transform hover:scale-110"
                            >
                              {r.emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Direct Reply Thread Pill */}
                    {!msg.isDeleted && directReplies.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setThreadParentId(msg.id)}
                        className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-[#fff9eb] border border-[#c59b38]/50 text-[11px] font-bold text-[#0a1b34] shadow-sm cursor-pointer transition-colors"
                      >
                        <MessageSquareText className="w-3.5 h-3.5 text-[#9f791e]" />
                        <span>
                          {directReplies.length}{' '}
                          {directReplies.length === 1 ? 'reply' : 'replies'} · View Thread
                        </span>
                      </button>
                    )}

                    {/* Reaction Pills beneath message bubble */}
                    {!msg.isDeleted && reactionEntries.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1 px-1">
                        {reactionEntries.map((r) => {
                          const uids = msg.reactions![r.key]!;
                          const reactedByMe = uids.includes(me.uid);
                          return (
                            <button
                              key={r.key}
                              type="button"
                              onClick={() => void handleToggleReaction(msg, r.key)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                                reactedByMe
                                  ? 'bg-[#0a1b34] text-[#fccd6f] border-[#c59b38]'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#c59b38]'
                              }`}
                            >
                              <span>{r.emoji}</span>
                              <span>{uids.length}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Scroll-to-bottom floating button */}
        {showScrollDown && (
          <button
            type="button"
            onClick={() => {
              setShowScrollDown(false);
              endRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            title="Scroll to latest message"
            className="absolute bottom-24 right-5 w-9 h-9 rounded-full bg-[#0a1b34] text-[#fccd6f] border border-[#c59b38] shadow-lg flex items-center justify-center hover:bg-[#132c52] cursor-pointer z-10"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        )}

        {/* Reply Preview Bar */}
        {replyTo && (
          <div className="px-4 py-2 bg-[#fff9eb] border-t border-[#e8c76f] flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0 border-l-2 border-[#c59b38] pl-2.5">
              <div className="text-[11px] font-bold text-[#0a1b34]">
                Replying to {replyTo.senderName}
              </div>
              <p className="text-xs text-slate-600 truncate">
                {replyTo.text ||
                  (replyTo.fileName
                    ? `File: ${replyTo.fileName}`
                    : replyTo.voiceNoteId
                    ? 'Voice message'
                    : '')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
              aria-label="Cancel reply"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick Emoji Picker Popover */}
        {emojiOpen && (
          <div className="px-3 py-2 bg-white border-t border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
            {ROOM_EMOJI_PICKER.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => insertText(em)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-base flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {/* Quick Message Templates */}
        {templatesOpen && (
          <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap gap-1.5 shrink-0">
            {quickTemplates.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setDraft(tpl.text);
                  setTemplatesOpen(false);
                  inputRef.current?.focus();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#c59b38] text-[11px] font-semibold text-[#0a1b34] cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        )}

        {/* Inline Error Notice right above composer so upload errors are never missed */}
        {error && (
          <div className="px-3 sm:px-4 py-2 bg-rose-50 border-t border-rose-200 text-xs text-rose-800 flex items-start justify-between gap-2 shrink-0">
            <span className="leading-snug">{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="p-0.5 hover:bg-rose-100 rounded cursor-pointer shrink-0"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Upload Progress Bar (with Cancel button for large files up to 100 MB) */}
        {uploadPct !== null && (
          <div className="px-3 sm:px-4 py-2 bg-[#0a1b34] text-white text-xs flex items-center gap-2.5 shrink-0">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#fccd6f] shrink-0" />
            <div className="min-w-0 max-w-[180px] sm:max-w-[240px]">
              <div className="truncate font-semibold text-[#fccd6f]">
                {uploadingFileName || 'Uploading file...'}
              </div>
              <div className="text-[10px] text-slate-300">
                {uploadPct}% {uploadingFileSize > 0 ? `· ${formatFileSize(uploadingFileSize)}` : ''}
              </div>
            </div>
            <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#fccd6f] transition-all"
                style={{ width: `${uploadPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={handleCancelUpload}
              className="px-2 py-1 rounded bg-white/10 hover:bg-rose-600 text-[10px] font-bold text-white cursor-pointer shrink-0"
              title="Cancel upload"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Composer (Attach Any File up to 100 MB + Live Camera + Emoji + Templates + Text + Voice Typing + Voice Note) */}
        <form
          onSubmit={handleSend}
          className="p-2.5 sm:p-3 bg-white border-t border-slate-200 flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap sm:flex-nowrap"
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={(e) => void handleFilePicked(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadPct !== null || sending}
            onClick={() => fileInputRef.current?.click()}
            title="Attach any file up to 100 MB / کوئی بھی فائل 100 MB تک بھیجیں"
            aria-label="Attach any file up to 100 MB"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 hover:bg-[#fccd6f]/25 text-[#0a1b34] border border-slate-200 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={uploadPct !== null || sending}
            onClick={() => setCameraOpen(true)}
            title="Open Live Camera / لائیو کیمرہ کھولیں"
            aria-label="Open live camera"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 hover:bg-[#fccd6f]/25 text-[#0a1b34] border border-slate-200 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEmojiOpen((v) => !v);
              setTemplatesOpen(false);
            }}
            title="Insert emoji"
            className={`w-9 h-9 rounded-full hidden sm:flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
              emojiOpen
                ? 'bg-[#0a1b34] text-[#fccd6f] border-[#0a1b34]'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:border-[#c59b38]'
            }`}
          >
            <Smile className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setTemplatesOpen((v) => !v);
              setEmojiOpen(false);
            }}
            title="Quick business templates"
            className={`w-9 h-9 rounded-full hidden md:flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
              templatesOpen
                ? 'bg-[#0a1b34] text-[#fccd6f] border-[#0a1b34]'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:border-[#c59b38]'
            }`}
          >
            <Zap className="w-4 h-4" />
          </button>
          <input
            ref={inputRef}
            type="text"
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Write or speak to ${roomMeta.name}...`}
            className="flex-1 min-w-[110px] px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-slate-100 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#c59b38]"
          />
          {draft.length > 1700 && (
            <span className="text-[10px] text-slate-400 shrink-0">
              {2000 - draft.length}
            </span>
          )}
          <VoiceInputButton
            preferredLang="ur-PK"
            theme="light"
            disabled={sending}
            onTranscript={(text) =>
              setDraft((prev) => (prev ? `${prev} ${text}` : text).slice(0, 2000))
            }
            onError={(msg) => setError(msg)}
          />
          <VoiceMessageRecorder
            disabled={sending}
            onSendVoiceNote={handleSendVoiceNote}
            onError={(msg) => setError(msg)}
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            title="Send message"
            className="px-3.5 sm:px-4 h-9 sm:h-10 rounded-full flex items-center justify-center gap-1.5 bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-40 text-[#fccd6f] text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      {/* Right Sidebar: Reply Thread OR Live Room Members */}
      {threadParentMsg ? (
        <aside className="fixed inset-0 z-40 lg:static lg:z-auto bg-black/50 lg:bg-transparent flex items-end lg:items-stretch justify-center lg:justify-start lg:w-80 xl:w-96 shrink-0">
          <div className="bg-white w-full lg:w-full max-h-[88vh] lg:max-h-none rounded-t-2xl lg:rounded-none border-l border-slate-200 flex flex-col min-h-0 h-[85vh] lg:h-full shadow-2xl lg:shadow-none">
            <div className="px-4 py-3 bg-[#0a1b34] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquareText className="w-4 h-4 text-[#fccd6f] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-[#fccd6f] truncate">
                    Reply Thread ({threadReplies.length})
                  </h3>
                  <p className="text-[10px] text-slate-300 truncate">
                    In {roomMeta.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setThreadParentId(null)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close thread"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#eef2f6]">
              {/* Parent message */}
              <div className="bg-white rounded-xl p-3 border border-[#c59b38]/60 shadow-sm space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#9f791e] truncate">
                    {threadParentMsg.senderName}
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {formatRelativeTime(threadParentMsg.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                  {threadParentMsg.isDeleted
                    ? 'Original message was removed.'
                    : threadParentMsg.text}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    scrollToMessage(threadParentMsg.id);
                    if (window.innerWidth < 1024) setThreadParentId(null);
                  }}
                  className="text-[10px] font-semibold text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
                >
                  Jump to main feed →
                </button>
              </div>

              {/* Direct Replies */}
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">
                {threadReplies.length === 0
                  ? 'No direct replies yet'
                  : `Replies (${threadReplies.length})`}
              </div>

              {threadReplies.map((rep) => {
                const isMineRep = rep.senderUid === me.uid;
                const seenCount = getSeenByOthers(rep).length;
                return (
                  <div
                    key={rep.id}
                    className={`rounded-xl p-3 text-xs shadow-sm space-y-1 ${
                      isMineRep
                        ? 'bg-[#0a1b34] text-white ml-4'
                        : 'bg-white text-slate-800 border border-slate-200 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-bold truncate ${
                          isMineRep ? 'text-[#fccd6f]' : 'text-[#9f791e]'
                        }`}
                      >
                        {rep.senderName}
                      </span>
                      <span
                        className={`text-[10px] shrink-0 ${
                          isMineRep ? 'text-slate-300' : 'text-slate-400'
                        }`}
                      >
                        {formatRelativeTime(rep.createdAt)}
                      </span>
                    </div>
                    {rep.fileId && !rep.isDeleted && (
                      <div
                        className={`p-2 rounded-lg border flex items-center gap-2 ${
                          isMineRep
                            ? 'bg-white/10 border-white/15'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <FileTypeBadgeIcon
                          mimeType={rep.fileMime || 'application/octet-stream'}
                          ext={(rep.fileName || '').split('.').pop() || ''}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="truncate flex-1 text-[11px] font-semibold">
                          {rep.fileName || 'Attachment'}
                        </span>
                        {isSafeInlinePreviewMime(rep.fileMime || '') && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewFile({
                                id: rep.fileId!,
                                fileName: rep.fileName || 'Attachment',
                                mimeType: rep.fileMime || 'application/octet-stream',
                                sizeBytes: rep.fileSize || 0,
                                fileUrl: rep.fileUrl,
                              })
                            }
                            className="p-1 rounded hover:bg-black/10 cursor-pointer"
                            title="Preview"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void handleDownloadRoomFile({
                              id: rep.fileId!,
                              fileName: rep.fileName || 'wbc-file',
                              mimeType: rep.fileMime || 'application/octet-stream',
                              fileUrl: rep.fileUrl,
                            })
                          }
                          className="p-1 rounded hover:bg-black/10 cursor-pointer"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    {rep.voiceNoteId && !rep.isDeleted && (
                      <VoiceMessagePlayer
                        voiceNoteId={rep.voiceNoteId}
                        mimeType={rep.voiceMime || 'audio/webm'}
                        durationSec={rep.voiceDurationSec || 0}
                        isMine={isMineRep}
                        loadBlob={fetchRoomVoiceNoteBlob}
                      />
                    )}
                    {rep.text && (
                      <p className="whitespace-pre-wrap break-words leading-relaxed">
                        {rep.text}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-1.5 pt-0.5">
                      {isMineRep && (
                        <CheckCheck
                          className={`w-3.5 h-3.5 ${
                            seenCount > 0 ? 'text-emerald-400' : 'text-rose-500'
                          }`}
                          strokeWidth={2.5}
                        />
                      )}
                      {(isMineRep || isAdmin) && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleDelete(
                              rep.id,
                              rep.voiceNoteId,
                              rep.fileId,
                              rep.fileStoragePath
                            )
                          }
                          title="Delete reply"
                          className="opacity-70 hover:opacity-100 text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSendThreadReply}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                maxLength={2000}
                value={threadDraft}
                onChange={(e) => setThreadDraft(e.target.value)}
                placeholder="Write or speak a reply..."
                className="flex-1 min-w-0 px-3 py-2 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#c59b38]"
              />
              <VoiceInputButton
                preferredLang="ur-PK"
                theme="light"
                size="sm"
                showLangToggle={false}
                disabled={threadSending}
                onTranscript={(text) =>
                  setThreadDraft((prev) => (prev ? `${prev} ${text}` : text).slice(0, 2000))
                }
                onError={(msg) => setError(msg)}
              />
              <button
                type="submit"
                disabled={!threadDraft.trim() || threadSending}
                className="px-3 h-9 rounded-full bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-40 text-[#fccd6f] text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                {threadSending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </button>
            </form>
          </div>
        </aside>
      ) : membersOpen ? (
        <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 bg-white border-l border-slate-200 flex-col min-h-0">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0a1b34]">
              Members ({activeMembers.length})
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Click chat icon for DM{isAdmin ? ' · Shield actions for admins.' : '.'}
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {activeMembers.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                You are the first member here.
              </p>
            ) : (
              activeMembers.map((u) => {
                const isMe = u.uid === me.uid;
                return (
                  <div
                    key={u.uid}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <UserAvatar user={u} size="sm" showStatus />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#0a1b34] truncate">
                        {u.displayName}
                        {isMe ? ' (You)' : ''}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {getAvailabilityLabel(u.availability)}
                        {u.country ? ` · ${u.country}` : ''}
                      </div>
                    </div>
                    {!isMe && (
                      <div className="flex items-center gap-1 shrink-0">
                        {onStartCall && (
                          <>
                            <button
                              type="button"
                              disabled={callingUid === u.uid}
                              onClick={() => void handleCallMember(u, 'audio')}
                              title={`Voice call ${u.displayName}`}
                              className="p-1.5 rounded-md bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white transition-colors cursor-pointer"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={callingUid === u.uid}
                              onClick={() => void handleCallMember(u, 'video')}
                              title={`Video call ${u.displayName}`}
                              className="p-1.5 rounded-md bg-[#fccd6f]/25 hover:bg-[#c59b38] text-[#7a5a12] hover:text-[#050f1e] transition-colors cursor-pointer"
                            >
                              <Video className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={openingUid === u.uid}
                          onClick={() => void handleStartDM(u.uid)}
                          title={`Message ${u.displayName}`}
                          className="p-1.5 rounded-md bg-[#0a1b34]/5 hover:bg-[#0a1b34] text-[#0a1b34] hover:text-[#fccd6f] transition-colors cursor-pointer"
                        >
                          {openingUid === u.uid ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <MessageSquare className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() =>
                              openBlockPrompt(u.uid, u.displayName, u.country)
                            }
                            title={`Block ${u.displayName}`}
                            className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Blocked Accounts Section (Admin Only) */}
            {isAdmin && blockedMembers.length > 0 && (
              <div className="pt-3 mt-3 border-t border-rose-200 space-y-1.5">
                <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-rose-700">
                  Blocked Accounts ({blockedMembers.length})
                </div>
                {blockedMembers.map((u) => (
                  <div
                    key={u.uid}
                    className="flex items-center gap-2 p-2 rounded-lg bg-rose-50/70 border border-rose-100"
                  >
                    <UserAvatar user={u} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-rose-900 truncate">
                        {u.displayName}
                      </div>
                      <div className="text-[10px] text-rose-600 truncate">
                        Blocked{u.country ? ` · ${u.country}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openBlockPrompt(u.uid, u.displayName, u.country)
                      }
                      title={`Unblock ${u.displayName}`}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer shrink-0"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      ) : null}

      {/* Pinned Messages Modal */}
      {pinnedModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[82vh] flex flex-col overflow-hidden shadow-2xl border border-[#c59b38]/40">
            <div className="px-4 py-3 bg-[#0a1b34] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pin className="w-4 h-4 text-[#fccd6f]" />
                <h3 className="text-sm font-bold text-[#fccd6f]">
                  Pinned Messages ({pinnedMessages.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPinnedModalOpen(false)}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
                aria-label="Close pinned messages"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#eef2f6]">
              {pinnedMessages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8 bg-white rounded-xl border border-slate-200">
                  No pinned messages in {roomMeta.name} yet.
                </p>
              ) : (
                [...pinnedMessages].reverse().map((pm) => (
                  <div
                    key={pm.id}
                    className="bg-white rounded-xl p-3.5 border border-[#e8c76f] shadow-sm space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#9f791e] truncate">
                        {pm.senderName}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {formatFullDateTime(pm.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                      {pm.text}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setPinnedModalOpen(false);
                          scrollToMessage(pm.id);
                        }}
                        className="text-[11px] font-bold text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
                      >
                        Jump to message →
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleTogglePin(pm)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          <PinOff className="w-3 h-3" />
                          <span>Unpin</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Confirm Block / Unblock Account Modal */}
      {blockTarget && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div
              className={`px-4 py-3 text-white flex items-center justify-between ${
                blockTarget.currentStatus === 'active'
                  ? 'bg-rose-700'
                  : 'bg-emerald-700'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {blockTarget.currentStatus === 'active' ? (
                  <Ban className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
                <span>
                  {blockTarget.currentStatus === 'active'
                    ? 'Block Member Account'
                    : 'Unblock Member Account'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBlockTarget(null)}
                className="p-1 hover:bg-white/15 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-slate-700">
              <p className="leading-relaxed">
                Are you sure you want to{' '}
                <strong>
                  {blockTarget.currentStatus === 'active' ? 'block' : 'unblock'}
                </strong>{' '}
                <strong>{blockTarget.displayName}</strong>
                {blockTarget.country ? ` (${blockTarget.country})` : ''}?
              </p>
              <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
                {blockTarget.currentStatus === 'active'
                  ? 'Blocked accounts are immediately prevented from sending messages, reacting, editing, or uploading files in all global lounges and private chats.'
                  : 'Unblocking restores this member’s full chat access across all global lounges and private conversations.'}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={blockingBusy}
                  onClick={() => setBlockTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={blockingBusy}
                  onClick={() => void handleConfirmToggleBlock()}
                  className={`px-4 py-2 rounded-lg text-white font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    blockTarget.currentStatus === 'active'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {blockingBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {blockTarget.currentStatus === 'active'
                      ? 'Confirm Block'
                      : 'Confirm Unblock'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message Info & Read Receipts Modal */}
      {liveInfoMsg && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-4 py-3 bg-[#0a1b34] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#fccd6f]" />
                <h3 className="text-sm font-bold text-[#fccd6f]">Message Status &amp; Info</h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoMsg(null)}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
                aria-label="Close message info"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-3 rounded-xl bg-[#0a1b34] text-white text-xs leading-relaxed">
                <p className="break-words whitespace-pre-wrap">{liveInfoMsg.text}</p>
                <div className="text-[10px] text-slate-300 mt-1.5">
                  Sent: {formatFullDateTime(liveInfoMsg.createdAt)}
                  {liveInfoMsg.isEdited ? ' · Edited' : ''}
                </div>
              </div>

              {(() => {
                const seen = getSeenByOthers(liveInfoMsg);
                return (
                  <div className="space-y-2.5">
                    <div
                      className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
                        seen.length > 0
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-800'
                      }`}
                    >
                      <CheckCheck
                        className={`w-5 h-5 shrink-0 ${
                          seen.length > 0 ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>
                        {seen.length > 0
                          ? `Seen by ${seen.length} member${seen.length > 1 ? 's' : ''}`
                          : 'Not seen by anyone yet'}
                      </span>
                    </div>

                    {seen.length > 0 && (
                      <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                        {seen.map((uid) => {
                          const u = usersMap.get(uid);
                          return (
                            <div
                              key={uid}
                              className="p-2.5 flex items-center gap-2.5 text-xs"
                            >
                              <UserAvatar user={u} name={u?.displayName || 'Member'} size="sm" />
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-[#0a1b34] truncate">
                                  {u?.displayName || 'WBC Member'}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {u?.country || u?.designation || 'Verified member'}
                                </div>
                              </div>
                              <CheckCheck
                                className="w-4 h-4 text-emerald-500 shrink-0"
                                strokeWidth={2.5}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
      <LiveCameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onSendPhoto={(file, caption) => handleRoomFileUpload(file, caption)}
      />

      <RoomFilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
      />

      {callPickerMode && (
        <RoomCallPickerModal
          open={Boolean(callPickerMode)}
          onClose={() => setCallPickerMode(null)}
          roomName={roomMeta.name}
          initialMode={callPickerMode}
          members={activeMembers}
          myUid={me.uid}
          callingUid={callingUid}
          onCallMember={(u, mode) => void handleCallMember(u, mode)}
        />
      )}
    </div>
  );
}
