import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCheck,
  Download,
  Eye,
  Flag,
  Info,
  Loader2,
  Paperclip,
  Phone,
  Search,
  Send,
  Square,
  Trash2,
  UserPlus,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  addParticipantsToGroup,
  markConversationRead,
  sendTextMessage,
  softDeleteMessage,
  subscribeConversationMessages,
  subscribeReadStates,
  triggerChatFileDownload,
  uploadAndSendChatFile,
  type FileUploadControl,
  type RoomUnreadMap,
} from '../../data/chatStore';
import {
  CHAT_ROOM_CATEGORIES,
  formatFileSize,
  formatRelativeTime,
  GLOBAL_CHAT_ROOMS,
  isSafeInlinePreviewMime,
  type ChatCallMode,
  type ChatFileRecord,
  type ChatMessageRecord,
  type ChatReadStateRecord,
  type ChatUserPrivate,
  type ChatUserPublic,
  type ConversationRecord,
  type GlobalChatRoomId,
  type ReportTargetType,
} from '../../data/chatTypes';
import { ChatGlobalRoomView } from './ChatGlobalRoomView';
import { ChatGlobalSearchModal } from './ChatGlobalSearchModal';
import { ContactInfoModal } from './ContactInfoModal';
import { LiveCameraModal } from './LiveCameraModal';
import {
  ChatRoomIcon,
  FileTypeBadgeIcon,
  getAvailabilityLabel,
  getFileCategoryLabel,
  UserAvatar,
} from './ChatUiHelpers';
import { VoiceInputButton } from '../voice/VoiceInputButton';
import { useSpeechSpeaker } from '../voice/useSpeechSpeaker';

interface ChatWorkspaceProps {
  me: ChatUserPublic;
  myPrivate: ChatUserPrivate;
  isAdmin: boolean;
  usersMap: Map<string, ChatUserPublic>;
  allUsers: ChatUserPublic[];
  conversations: ConversationRecord[];
  allFiles: ChatFileRecord[];
  roomUnreadMap?: RoomUnreadMap;
  convUnreadMap?: Record<
    string,
    { unreadCount: number; uniqueSenderUids: string[]; latestAtMs: number; latestSenderName: string }
  >;
  activeConvId: string | null;
  activeRoomId: GlobalChatRoomId | null;
  onSelectConv: (convId: string | null) => void;
  onSelectRoom: (roomId: GlobalChatRoomId | null) => void;
  onPreviewFile: (file: { id: string; fileName: string; mimeType: string; sizeBytes: number; fileUrl?: string }) => void;
  onOpenReport: (targetType: ReportTargetType, targetId: string, convId: string, label: string) => void;
  onStartCall?: (target: { conversationId: string; callee: ChatUserPublic; mode: ChatCallMode }) => void;
  onStartNewChatTab: () => void;
  onStartNewGroupTab: () => void;
}

export function ChatWorkspace({
  me,
  myPrivate,
  isAdmin,
  usersMap,
  allUsers,
  conversations,
  allFiles,
  roomUnreadMap = {},
  convUnreadMap = {},
  activeConvId,
  activeRoomId,
  onSelectConv,
  onSelectRoom,
  onPreviewFile,
  onOpenReport,
  onStartCall,
  onStartNewChatTab,
  onStartNewGroupTab,
}: ChatWorkspaceProps) {
  const [listSearch, setListSearch] = useState('');
  const [listFilter, setListFilter] = useState<'all' | 'direct' | 'group'>('all');
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [readStates, setReadStates] = useState<Record<string, ChatReadStateRecord>>({});
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);
  const [msgSearchOpen, setMsgSearchOpen] = useState(false);
  const [msgSearch, setMsgSearch] = useState('');
  const [infoOpen, setInfoOpen] = useState(true);
  const [draftText, setDraftText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [uploadingFileSize, setUploadingFileSize] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [addMemberSearch, setAddMemberSearch] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [jumpTarget, setJumpTarget] = useState<{ roomId: GlobalChatRoomId; msgId: string } | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const speaker = useSpeechSpeaker();
  const lastSpokenMsgIdRef = useRef<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadCancelRef = useRef<FileUploadControl | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeConvId) ?? null,
    [conversations, activeConvId]
  );

  // Subscribe to messages for active conversation
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      setReadStates({});
      setMsgError(null);
      return undefined;
    }
    setMsgLoading(true);
    setMsgError(null);
    const unsubMsgs = subscribeConversationMessages(
      activeConvId,
      (list) => {
        setMessages(list);
        setMsgLoading(false);
      },
      (err) => {
        setMsgError(err);
        setMsgLoading(false);
      }
    );
    const unsubRead = subscribeReadStates(activeConvId, setReadStates);
    return () => {
      unsubMsgs();
      unsubRead();
    };
  }, [activeConvId]);

  // Mark messages read when conversation opens or receives new messages
  useEffect(() => {
    if (!activeConvId || messages.length === 0) return;
    const hasUnread = messages.some(
      (m) => m.senderUid !== me.uid && !m.readByUids.includes(me.uid) && !m.isDeleted
    );
    if (hasUnread) {
      void markConversationRead(activeConvId, me.uid, messages, myPrivate.showReadReceipts);
    }
  }, [activeConvId, me.uid, messages, myPrivate.showReadReceipts]);

  // Auto-scroll to bottom when new messages arrive (unless searching)
  useEffect(() => {
    if (!msgSearch) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, activeConvId, msgSearch]);

  // Reset auto-speak tracker when switching conversations
  useEffect(() => {
    lastSpokenMsgIdRef.current = null;
    speaker.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConvId]);

  // Auto-read newly arriving incoming messages when Loudspeaker Auto-Read is ON
  useEffect(() => {
    if (!autoSpeak || messages.length === 0) return;
    const latest = messages[messages.length - 1];
    if (!latest || latest.isDeleted || !latest.text.trim()) return;
    if (lastSpokenMsgIdRef.current === null) {
      lastSpokenMsgIdRef.current = latest.id;
      return;
    }
    if (latest.id !== lastSpokenMsgIdRef.current && latest.senderUid !== me.uid) {
      lastSpokenMsgIdRef.current = latest.id;
      speaker.speak(latest.id, latest.text, (err) => setActionError(err));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, autoSpeak, me.uid]);

  const getConvDisplayInfo = (conv: ConversationRecord) => {
    if (conv.type === 'group') {
      return {
        title: conv.name || 'Group Conversation',
        subtitle: `${conv.memberUids.length} members`,
        otherUser: null as ChatUserPublic | null,
      };
    }
    const otherUid = conv.memberUids.find((u) => u !== me.uid) ?? me.uid;
    const other = usersMap.get(otherUid) ?? null;
    return {
      title: other?.displayName || 'WBC Member',
      subtitle: other
        ? `${getAvailabilityLabel(other.availability)}${
            other.lastSeenAt ? ` · ${formatRelativeTime(other.lastSeenAt)}` : ''
          }`
        : 'Direct conversation',
      otherUser: other,
    };
  };

  const filteredConversations = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return conversations.filter((c) => {
      if (listFilter !== 'all' && c.type !== listFilter) return false;
      if (!q) return true;
      const info = getConvDisplayInfo(c);
      return (
        info.title.toLowerCase().includes(q) ||
        c.lastMessageText.toLowerCase().includes(q)
      );
    });
  }, [conversations, listSearch, listFilter, usersMap, me.uid]);

  const displayedMessages = useMemo(() => {
    const q = msgSearch.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        m.fileName.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q)
    );
  }, [messages, msgSearch]);

  const activeConvFiles = useMemo(
    () =>
      activeConvId
        ? allFiles.filter((f) => f.conversationId === activeConvId)
        : [],
    [allFiles, activeConvId]
  );

  const canManageGroup =
    activeConv?.type === 'group' &&
    (activeConv.adminUids.includes(me.uid) || isAdmin);

  const availableMembersToAdd = useMemo(() => {
    if (!activeConv) return [];
    const q = addMemberSearch.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (activeConv.memberUids.includes(u.uid)) return false;
      if (u.status === 'suspended') return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q) ||
        u.companyName.toLowerCase().includes(q)
      );
    });
  }, [allUsers, activeConv, addMemberSearch]);

  const handleSendText = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeConv || !draftText.trim() || sending) return;
    setSending(true);
    setActionError(null);
    const text = draftText;
    setDraftText('');
    try {
      await sendTextMessage(activeConv, me, text);
    } catch (err) {
      setDraftText(text);
      setActionError(err instanceof Error ? err.message : 'Message could not be sent.');
    } finally {
      setSending(false);
    }
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeConv) return;
    setActionError(null);
    setUploadPct(3);
    setUploadingFileName(file.name);
    setUploadingFileSize(file.size);
    uploadCancelRef.current = null;
    try {
      await uploadAndSendChatFile(
        activeConv,
        me,
        file,
        draftText,
        (pct) => setUploadPct(pct),
        (ctrl) => {
          uploadCancelRef.current = ctrl;
        }
      );
      setDraftText('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'File upload failed.');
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

  const handleCameraPhotoSend = async (file: File, caption: string) => {
    if (!activeConv) return;
    setActionError(null);
    setUploadPct(3);
    setUploadingFileName(file.name);
    setUploadingFileSize(file.size);
    uploadCancelRef.current = null;
    try {
      await uploadAndSendChatFile(
        activeConv,
        me,
        file,
        caption,
        (pct) => setUploadPct(pct),
        (ctrl) => {
          uploadCancelRef.current = ctrl;
        }
      );
    } finally {
      uploadCancelRef.current = null;
      window.setTimeout(() => {
        setUploadPct(null);
        setUploadingFileName('');
        setUploadingFileSize(0);
      }, 450);
    }
  };

  const triggerCall = (mode: ChatCallMode) => {
    if (!activeConv || !activeInfo?.otherUser) {
      setActionError('Direct 1-on-1 calls are available in Direct Chats.');
      return;
    }
    if (!onStartCall) return;
    onStartCall({
      conversationId: activeConv.id,
      callee: activeInfo.otherUser,
      mode,
    });
  };

  const handleDownload = async (file: { id: string; fileName: string; mimeType: string; fileUrl?: string }) => {
    setDownloadingId(file.id);
    setActionError(null);
    try {
      await triggerChatFileDownload(file);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'File download failed.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!activeConv) return;
    try {
      await softDeleteMessage(activeConv.id, msgId);
    } catch {
      setActionError('Unable to delete message.');
    }
  };

  const handleAddMember = async (targetUid: string) => {
    if (!activeConv || addingMember) return;
    setAddingMember(true);
    setActionError(null);
    try {
      await addParticipantsToGroup(activeConv, me, [targetUid]);
      setAddMemberSearch('');
    } catch {
      setActionError('Could not add member to group.');
    } finally {
      setAddingMember(false);
    }
  };

  const activeInfo = activeConv ? getConvDisplayInfo(activeConv) : null;

  const sidebarUnreadTotals = useMemo(() => {
    let totalMsgs = 0;
    const senders = new Set<string>();
    if (isAdmin) {
      for (const room of GLOBAL_CHAT_ROOMS) {
        const info = roomUnreadMap[room.id];
        if (!info || info.unreadCount <= 0) continue;
        totalMsgs += info.unreadCount;
        info.uniqueSenderUids.forEach((uid) => senders.add(uid));
      }
    }
    for (const info of Object.values(convUnreadMap)) {
      if (info.unreadCount <= 0) continue;
      totalMsgs += info.unreadCount;
      info.uniqueSenderUids.forEach((uid) => senders.add(uid));
    }
    return { totalMsgs, totalSenders: senders.size };
  }, [isAdmin, roomUnreadMap, convUnreadMap]);

  const hasMobileSelection = Boolean(activeConvId || activeRoomId);

  return (
    <div className="flex flex-1 min-h-0 h-full bg-slate-100 overflow-hidden">
      {/* LEFT COLUMN: Live Rooms + Conversations List */}
      <aside
        className={`w-full md:w-80 lg:w-[320px] xl:w-[350px] shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-0 ${
          hasMobileSelection ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-3.5 border-b border-slate-200 bg-[#071529] text-white space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm font-bold tracking-wide text-[#fccd6f] truncate">
                Conversations
              </h2>
              {sidebarUnreadTotals.totalMsgs > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums animate-wbc-unread-glow-dark shrink-0"
                  title={`${sidebarUnreadTotals.totalMsgs} unread messages from ${sidebarUnreadTotals.totalSenders} contacts`}
                >
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="animate-wbc-bubble-ping absolute inline-flex h-full w-full rounded-full bg-amber-200" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                  </span>
                  <span>{sidebarUnreadTotals.totalMsgs > 99 ? '99+' : sidebarUnreadTotals.totalMsgs}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onStartNewChatTab}
                title="Start New Direct Chat"
                className="px-2 py-1 text-[11px] font-semibold rounded bg-white/10 hover:bg-[#c59b38] hover:text-[#050f1e] transition-colors cursor-pointer"
              >
                + Chat
              </button>
              <button
                type="button"
                onClick={onStartNewGroupTab}
                title="Create New Group"
                className="px-2 py-1 text-[11px] font-semibold rounded bg-[#c59b38]/25 text-[#fccd6f] hover:bg-[#c59b38] hover:text-[#050f1e] transition-colors cursor-pointer"
              >
                + Group
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder="Filter lounges or chats..."
              className="w-full pl-9 pr-3 py-1.5 rounded-md bg-white/10 text-xs text-white placeholder:text-slate-400 border border-white/15 focus:outline-none focus:border-[#fccd6f]"
            />
          </div>

          <button
            type="button"
            onClick={() => setGlobalSearchOpen(true)}
            className="w-full py-1.5 px-3 rounded-md bg-white/10 hover:bg-[#c59b38] text-[#fccd6f] hover:text-[#050f1e] border border-[#c59b38]/40 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Messages in All {GLOBAL_CHAT_ROOMS.length} Lounges</span>
          </button>

          <div className="flex items-center gap-1.5">
            {(['all', 'direct', 'group'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setListFilter(tab)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                  listFilter === tab
                    ? 'bg-[#c59b38] text-[#050f1e]'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'direct' ? 'Direct' : 'Groups'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Live Official WBC Community Chat Rooms & Desks */}
          {listFilter === 'all' && (
            <div className="border-b border-slate-200">
              <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Live Lounges &amp; Desks ({GLOBAL_CHAT_ROOMS.length})
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
              {CHAT_ROOM_CATEGORIES.map((cat) => {
                const q = listSearch.trim().toLowerCase();
                const rooms = GLOBAL_CHAT_ROOMS.filter(
                  (room) =>
                    room.category === cat.id &&
                    (!q ||
                      room.name.toLowerCase().includes(q) ||
                      room.shortDesc.toLowerCase().includes(q))
                );
                if (rooms.length === 0) return null;
                const categoryUnread = isAdmin
                  ? rooms.reduce((sum, r) => sum + (roomUnreadMap[r.id]?.unreadCount ?? 0), 0)
                  : 0;
                return (
                  <div key={cat.id}>
                    <div className="px-3.5 py-1.5 bg-[#0a1b34]/[0.04] border-y border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9f791e]">
                        {cat.label} ({rooms.length})
                      </span>
                      {categoryUnread > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold tabular-nums">
                          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                            <span className="animate-wbc-bubble-ping absolute inline-flex h-full w-full rounded-full bg-amber-200" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                          </span>
                          <span>{categoryUnread > 99 ? '99+' : categoryUnread} new</span>
                        </span>
                      )}
                    </div>
                    <div className="divide-y divide-slate-100">
                      {rooms.map((room) => {
                        const isSelected = activeRoomId === room.id && !activeConvId;
                        const roomUnread = isAdmin ? roomUnreadMap[room.id] : undefined;
                        const unreadCount = !isSelected ? roomUnread?.unreadCount ?? 0 : 0;
                        const senderCount = roomUnread?.uniqueSenderUids.length ?? 0;
                        const hasUnread = unreadCount > 0;
                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => {
                              onSelectConv(null);
                              onSelectRoom(room.id);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#0a1b34]/10 border-l-4 border-[#c59b38]'
                                : hasUnread
                                  ? 'animate-wbc-unread-glow border-l-4 border-rose-500'
                                  : 'hover:bg-slate-50 border-l-4 border-transparent'
                            }`}
                          >
                            <div className="relative w-9 h-9 rounded-full bg-[#0a1b34] text-[#fccd6f] border border-[#c59b38]/40 flex items-center justify-center shrink-0">
                              <ChatRoomIcon roomId={room.id} className="w-4 h-4" />
                              {hasUnread && (
                                <span
                                  className="absolute -top-0.5 -right-0.5 flex h-3 w-3"
                                  aria-hidden="true"
                                >
                                  <span className="animate-wbc-bubble-ping absolute inline-flex h-full w-full rounded-full bg-rose-400" />
                                  <span className="animate-wbc-bubble-dot relative inline-flex rounded-full h-3 w-3 bg-rose-600 border border-white" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-xs truncate ${
                                    hasUnread ? 'font-extrabold text-rose-900' : 'font-bold text-[#0a1b34]'
                                  }`}
                                >
                                  {room.name}
                                </span>
                                {hasUnread ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums shadow-[0_0_10px_rgba(244,63,94,0.8)] shrink-0">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 shrink-0">
                                    LIVE
                                  </span>
                                )}
                              </div>
                              <p
                                className={`text-[11px] truncate ${
                                  hasUnread ? 'text-rose-700 font-semibold' : 'text-slate-500'
                                }`}
                              >
                                {hasUnread
                                  ? `${unreadCount} new ${unreadCount === 1 ? 'msg' : 'msgs'} · ${senderCount} ${senderCount === 1 ? 'contact' : 'contacts'}`
                                  : room.shortDesc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Private &amp; Group Chats ({filteredConversations.length})
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center space-y-2.5">
                <p className="text-xs font-semibold text-slate-700">No private conversations yet</p>
                <p className="text-[11px] text-slate-500">
                  Use a Live Global Chat Room above, or browse members to start a private chat.
                </p>
                <button
                  type="button"
                  onClick={onStartNewChatTab}
                  className="px-3.5 py-1.5 rounded-md bg-[#0a1b34] text-[#fccd6f] text-xs font-semibold hover:bg-[#10294d] cursor-pointer"
                >
                  Browse Contacts
                </button>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const info = getConvDisplayInfo(conv);
                const isSelected = conv.id === activeConvId;
                const convUnread = convUnreadMap[conv.id];
                const unreadCount = !isSelected ? convUnread?.unreadCount ?? 0 : 0;
                const isUnread = unreadCount > 0;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      onSelectRoom(null);
                      onSelectConv(conv.id);
                    }}
                    className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0a1b34]/10 border-l-4 border-[#c59b38]'
                        : isUnread
                          ? 'animate-wbc-unread-glow border-l-4 border-rose-500'
                          : 'hover:bg-slate-50 border-l-4 border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      {conv.type === 'group' ? (
                        <div className="w-10 h-10 rounded-full bg-[#0a1b34] text-[#fccd6f] border border-[#c59b38]/40 flex items-center justify-center">
                          <Users className="w-5 h-5" />
                        </div>
                      ) : (
                        <UserAvatar user={info.otherUser} name={info.title} showStatus />
                      )}
                      {isUnread && (
                        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3" aria-hidden="true">
                          <span className="animate-wbc-bubble-ping absolute inline-flex h-full w-full rounded-full bg-rose-400" />
                          <span className="animate-wbc-bubble-dot relative inline-flex rounded-full h-3 w-3 bg-rose-600 border border-white" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm truncate ${
                            isUnread ? 'font-extrabold text-rose-900' : 'font-semibold text-[#0a1b34]'
                          }`}
                        >
                          {info.title}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {formatRelativeTime(conv.lastMessageAt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p
                          className={`text-xs truncate ${
                            isUnread ? 'text-rose-700 font-semibold' : 'text-slate-500'
                          }`}
                        >
                          {conv.lastMessageText || 'No messages yet'}
                        </p>
                        {isUnread && (
                          <span className="px-2 py-0.5 min-w-[22px] rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums text-center shadow-[0_0_10px_rgba(244,63,94,0.8)] shrink-0">
                            {unreadCount > 99 ? '99+' : unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </aside>

      {/* CENTER COLUMN: Active Live Room OR Conversation Thread */}
      {activeRoomId && !activeConvId ? (
        <div
          className={`flex-1 flex flex-col min-w-0 min-h-0 ${
            !hasMobileSelection ? 'hidden md:flex' : 'flex'
          }`}
        >
          <ChatGlobalRoomView
            roomId={activeRoomId}
            me={me}
            isAdmin={isAdmin}
            allUsers={allUsers}
            initialJumpMsgId={
              jumpTarget && jumpTarget.roomId === activeRoomId ? jumpTarget.msgId : null
            }
            onClearJumpMsgId={() => setJumpTarget(null)}
            onOpenGlobalSearch={() => setGlobalSearchOpen(true)}
            onBackMobile={() => onSelectRoom(null)}
            onOpenDirectChat={(convId) => {
              onSelectRoom(null);
              onSelectConv(convId);
            }}
            onStartCall={onStartCall}
            onOpenReport={onOpenReport}
          />
        </div>
      ) : (
      <section
        className={`flex-1 flex flex-col min-w-0 min-h-0 bg-[#eef2f6] ${
          !activeConvId ? 'hidden md:flex' : 'flex'
        }`}
      >
        {!activeConv || !activeInfo ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#0a1b34] text-[#fccd6f] flex items-center justify-center shadow-lg mb-4">
              <Send className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-[#0a1b34]">
              WBC International Chat
            </h3>
            <p className="text-sm text-slate-600 mt-1 max-w-md">
              Connect Globally. Collaborate Instantly. Select a conversation or start a new text chat or group with verified WBC members.
            </p>
            <p className="text-xs text-slate-500 mt-3 max-w-sm">
              Text messaging and approved document/image sharing only (PDF, Office Docs, Images up to 700 KB on free tier).
            </p>
          </div>
        ) : (
          <>
            {/* Conversation Header */}
            <header className="h-16 px-2.5 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectConv(null)}
                  className="md:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setContactModalOpen(true)}
                  title="View Contact / رابطہ دیکھیں"
                  className="flex items-center gap-2.5 min-w-0 text-left rounded-lg hover:bg-slate-50 px-1 py-1 -ml-1 transition-colors cursor-pointer"
                >
                  {activeConv.type === 'group' ? (
                    <div className="w-10 h-10 rounded-full bg-[#0a1b34] text-[#fccd6f] flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                  ) : (
                    <UserAvatar user={activeInfo.otherUser} name={activeInfo.title} showStatus />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0a1b34] truncate">
                      {activeInfo.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {activeInfo.subtitle}
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                {activeConv.type === 'direct' && activeInfo.otherUser && onStartCall && (
                  <>
                    <button
                      type="button"
                      onClick={() => triggerCall('audio')}
                      title="Free Voice Call / مفت وائس کال"
                      aria-label="Start voice call"
                      className="p-2 rounded-md text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerCall('video')}
                      title="Free Video Call / مفت ویڈیو کال"
                      aria-label="Start video call"
                      className="p-2 rounded-md text-[#9f791e] hover:bg-[#fccd6f]/20 transition-colors cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (speaker.isSpeaking) {
                      speaker.stop();
                    }
                    setAutoSpeak((v) => !v);
                  }}
                  title={
                    autoSpeak
                      ? 'Loudspeaker Auto-Read ON (tap to turn off) — لاؤڈ اسپیکر آن'
                      : 'Turn ON Loudspeaker Auto-Read for incoming messages — لاؤڈ اسپیکر'
                  }
                  aria-label="Toggle loudspeaker auto-read"
                  className={`p-2 rounded-md transition-colors cursor-pointer ${
                    autoSpeak || speaker.isSpeaking
                      ? 'bg-[#0a1b34] text-[#fccd6f]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {autoSpeak || speaker.isSpeaking ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMsgSearchOpen((v) => !v);
                    setMsgSearch('');
                  }}
                  title="Search messages"
                  className={`p-2 rounded-md transition-colors cursor-pointer hidden sm:inline-flex ${
                    msgSearchOpen
                      ? 'bg-[#0a1b34] text-[#fccd6f]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Search className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setContactModalOpen(true);
                    } else {
                      setInfoOpen((v) => !v);
                    }
                  }}
                  title="View Contact / conversation details"
                  aria-label="View contact"
                  className={`p-2 rounded-md transition-colors cursor-pointer ${
                    infoOpen
                      ? 'bg-[#0a1b34] text-[#fccd6f]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Message Search Bar */}
            {msgSearchOpen && (
              <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={msgSearch}
                  onChange={(e) => setMsgSearch(e.target.value)}
                  placeholder="Search within this conversation..."
                  autoFocus
                  className="flex-1 text-xs focus:outline-none text-slate-800"
                />
                {msgSearch && (
                  <span className="text-[11px] text-slate-500">
                    {displayedMessages.length} found
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMsgSearch('');
                    setMsgSearchOpen(false);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Error Banner */}
            {(msgError || actionError) && (
              <div className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-2">
                <span>{msgError || actionError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMsgError(null);
                    setActionError(null);
                  }}
                  className="p-0.5 hover:bg-rose-100 rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-3">
              {msgLoading ? (
                <div className="flex items-center justify-center py-12 text-slate-500 text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading messages...</span>
                </div>
              ) : displayedMessages.length === 0 ? (
                <div className="text-center py-12">
                  <span className="inline-block px-4 py-1.5 rounded-full bg-white text-slate-500 text-xs shadow-sm border border-slate-200">
                    {msgSearch
                      ? 'No matching messages found.'
                      : 'Send your first text message or share an approved file.'}
                  </span>
                </div>
              ) : (
                displayedMessages.map((msg) => {
                  const isMine = msg.senderUid === me.uid;
                  const readByOther = msg.readByUids.some((u) => u !== msg.senderUid);
                  const isFile = msg.type === 'file' && !msg.isDeleted;
                  const canPreview = isFile && isSafeInlinePreviewMime(msg.fileMime);

                  return (
                    <div
                      key={msg.id}
                      className={`group flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[72%] rounded-xl px-3.5 py-2.5 shadow-sm relative ${
                          isMine
                            ? 'bg-[#0a1b34] text-white rounded-br-sm'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                        }`}
                      >
                        {!isMine && activeConv.type === 'group' && (
                          <div className="text-[11px] font-bold text-[#9f791e] mb-0.5">
                            {msg.senderName}
                          </div>
                        )}

                        {msg.isDeleted ? (
                          <p className="text-xs italic opacity-65">
                            This message was removed.
                          </p>
                        ) : (
                          <>
                            {isFile && (
                              <div
                                className={`mb-2 p-2.5 rounded-lg border flex items-center gap-2.5 ${
                                  isMine
                                    ? 'bg-white/10 border-white/15'
                                    : 'bg-slate-50 border-slate-200'
                                }`}
                              >
                                <div className="w-9 h-9 rounded-md bg-white flex items-center justify-center shrink-0">
                                  <FileTypeBadgeIcon
                                    mimeType={msg.fileMime}
                                    ext={msg.fileName.split('.').pop() || ''}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div
                                    className={`text-xs font-semibold truncate ${
                                      isMine ? 'text-white' : 'text-[#0a1b34]'
                                    }`}
                                  >
                                    {msg.fileName}
                                  </div>
                                  <div
                                    className={`text-[10px] ${
                                      isMine ? 'text-slate-300' : 'text-slate-500'
                                    }`}
                                  >
                                    {getFileCategoryLabel(
                                      msg.fileMime,
                                      msg.fileName.split('.').pop() || ''
                                    )}{' '}
                                    · {formatFileSize(msg.fileSize)}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {canPreview && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onPreviewFile({
                                          id: msg.fileId,
                                          fileName: msg.fileName,
                                          mimeType: msg.fileMime,
                                          sizeBytes: msg.fileSize,
                                          fileUrl: msg.fileUrl,
                                        })
                                      }
                                      title="Preview file"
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
                                    disabled={downloadingId === msg.fileId}
                                    onClick={() =>
                                      void handleDownload({
                                        id: msg.fileId,
                                        fileName: msg.fileName,
                                        mimeType: msg.fileMime,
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
                                    {downloadingId === msg.fileId ? (
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <Download className="w-4 h-4" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            )}

                            {msg.text && (
                              <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                                {msg.text}
                              </p>
                            )}
                          </>
                        )}

                        <div
                          className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                            isMine ? 'text-slate-300' : 'text-slate-400'
                          }`}
                        >
                          {!msg.isDeleted && msg.text.trim() && (
                            <button
                              type="button"
                              onClick={() =>
                                speaker.speak(msg.id, msg.text, (err) => setActionError(err))
                              }
                              title={
                                speaker.speakingId === msg.id
                                  ? 'Stop reading aloud'
                                  : 'Listen on Loudspeaker / لاؤڈ اسپیکر پر سنیں'
                              }
                              aria-label="Listen to message aloud"
                              className={`mr-auto inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                                speaker.speakingId === msg.id
                                  ? 'bg-[#c59b38] text-[#050f1e] font-bold animate-pulse'
                                  : isMine
                                  ? 'text-[#fccd6f]/85 hover:text-[#fccd6f] hover:bg-white/10'
                                  : 'text-[#0a1b34]/65 hover:text-[#0a1b34] hover:bg-slate-100'
                              }`}
                            >
                              {speaker.speakingId === msg.id ? (
                                <Square className="w-2.5 h-2.5 fill-current" />
                              ) : (
                                <Volume2 className="w-3 h-3" />
                              )}
                              <span className="text-[9px] font-semibold">
                                {speaker.speakingId === msg.id ? 'Stop' : 'Listen'}
                              </span>
                            </button>
                          )}
                          <span>{formatRelativeTime(msg.createdAt)}</span>
                          {isMine && !msg.isDeleted && (
                            <span
                              title={readByOther ? 'Seen (Read)' : 'Delivered — Not seen yet'}
                              className="inline-flex items-center"
                            >
                              {readByOther ? (
                                <CheckCheck className="w-4 h-4 text-emerald-400" strokeWidth={2.5} />
                              ) : (
                                <CheckCheck className="w-4 h-4 text-rose-500" strokeWidth={2.5} />
                              )}
                            </span>
                          )}
                          {!msg.isDeleted && (isMine || isAdmin) && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteMessage(msg.id)}
                              title="Delete message"
                              className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-rose-400 cursor-pointer ml-1"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                          {!msg.isDeleted && !isMine && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenReport(
                                  isFile ? 'file' : 'message',
                                  isFile ? msg.fileId : msg.id,
                                  activeConv.id,
                                  `${msg.senderName}'s ${isFile ? 'file' : 'message'}`
                                )
                              }
                              title="Report content"
                              className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-rose-500 cursor-pointer ml-1"
                            >
                              <Flag className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Inline Error Notice right above composer */}
            {actionError && (
              <div className="px-3 sm:px-4 py-2 bg-rose-50 border-t border-rose-200 text-xs text-rose-800 flex items-start justify-between gap-2 shrink-0">
                <span className="leading-snug">{actionError}</span>
                <button
                  type="button"
                  onClick={() => setActionError(null)}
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

            {/* Message Input Bar (Any File up to 100 MB + Live Camera + Text + Voice Typing + Send) */}
            <form
              onSubmit={handleSendText}
              className="p-2.5 sm:p-3 bg-white border-t border-slate-200 flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap sm:flex-nowrap"
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFilePicked}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadPct !== null}
                onClick={() => fileInputRef.current?.click()}
                title="Attach any file up to 100 MB / کوئی بھی فائل 100 MB تک بھیجیں"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-slate-100 hover:bg-[#fccd6f]/25 text-[#0a1b34] border border-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <Paperclip className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                disabled={uploadPct !== null}
                onClick={() => setCameraOpen(true)}
                title="Open Live Camera / لائیو کیمرہ کھولیں"
                aria-label="Open live camera"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-slate-100 hover:bg-[#fccd6f]/25 text-[#0a1b34] border border-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <input
                type="text"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Type or speak a message..."
                className="flex-1 min-w-[110px] px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-slate-100 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#c59b38]"
              />
              <VoiceInputButton
                preferredLang="ur-PK"
                theme="light"
                disabled={sending}
                onTranscript={(text) =>
                  setDraftText((prev) => (prev ? `${prev} ${text}` : text).slice(0, 4000))
                }
                onError={(msg) => setActionError(msg)}
              />
              <button
                type="submit"
                disabled={!draftText.trim() || sending}
                title="Send message"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-40 text-[#fccd6f] transition-colors cursor-pointer shrink-0"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </>
        )}
      </section>
      )}

      {/* RIGHT COLUMN: Contact / Group Info Panel (Desktop) */}
      {activeConv && activeInfo && infoOpen && (
        <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 bg-white border-l border-slate-200 flex-col min-h-0 overflow-y-auto">
          <div className="p-5 border-b border-slate-200 flex flex-col items-center text-center">
            {activeConv.type === 'group' ? (
              <div className="w-16 h-16 rounded-full bg-[#0a1b34] text-[#fccd6f] border border-[#c59b38]/50 flex items-center justify-center mb-3">
                <Users className="w-8 h-8" />
              </div>
            ) : (
              <div className="mb-3">
                <UserAvatar
                  user={activeInfo.otherUser}
                  name={activeInfo.title}
                  size="xl"
                  showStatus
                />
              </div>
            )}
            <h3 className="text-base font-bold text-[#0a1b34]">{activeInfo.title}</h3>
            {activeConv.type === 'direct' && activeInfo.otherUser ? (
              <div className="mt-1 space-y-1 text-xs text-slate-600">
                <p className="font-medium text-[#9f791e]">
                  {activeInfo.otherUser.designation || 'WBC Member'}
                </p>
                {activeInfo.otherUser.companyName && (
                  <p>{activeInfo.otherUser.companyName}</p>
                )}
                {activeInfo.otherUser.country && (
                  <p className="text-slate-500">{activeInfo.otherUser.country}</p>
                )}
                <p className="pt-2 text-slate-500 italic">
                  {activeInfo.otherUser.about || 'Available on WBC International Chat.'}
                </p>
              </div>
            ) : (
              <div className="mt-1 space-y-1 text-xs text-slate-600">
                <p>{activeConv.memberUids.length} Members</p>
                {activeConv.description && (
                  <p className="text-slate-500">{activeConv.description}</p>
                )}
              </div>
            )}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setContactModalOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#0a1b34] text-[#fccd6f] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#132c52]"
              >
                <Eye className="w-3 h-3" />
                <span>View Contact</span>
              </button>
              {activeConv.type === 'direct' && activeInfo.otherUser && onStartCall && (
                <>
                  <button
                    type="button"
                    onClick={() => triggerCall('audio')}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-emerald-500"
                  >
                    <Phone className="w-3 h-3" />
                    <span>Call</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerCall('video')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#c59b38] text-[#050f1e] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#ebd189]"
                  >
                    <Video className="w-3 h-3" />
                    <span>Video</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Group Members */}
          {activeConv.type === 'group' && (
            <div className="p-4 border-b border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Members ({activeConv.memberUids.length})
                </h4>
                {canManageGroup && (
                  <button
                    type="button"
                    onClick={() => setAddMemberOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9f791e] hover:text-[#0a1b34] cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add
                  </button>
                )}
              </div>

              {addMemberOpen && canManageGroup && (
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <input
                    type="text"
                    value={addMemberSearch}
                    onChange={(e) => setAddMemberSearch(e.target.value)}
                    placeholder="Search member to add..."
                    className="w-full px-2.5 py-1.5 rounded bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#c59b38]"
                  />
                  <div className="max-h-36 overflow-y-auto space-y-1">
                    {availableMembersToAdd.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-2">
                        No other members found.
                      </p>
                    ) : (
                      availableMembersToAdd.slice(0, 12).map((u) => (
                        <button
                          key={u.uid}
                          type="button"
                          disabled={addingMember}
                          onClick={() => void handleAddMember(u.uid)}
                          className="w-full flex items-center justify-between gap-2 p-1.5 rounded hover:bg-white text-left text-xs cursor-pointer"
                        >
                          <span className="truncate font-medium text-[#0a1b34]">
                            {u.displayName}
                          </span>
                          <span className="text-[10px] font-semibold text-[#9f791e]">
                            + Add
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {activeConv.memberUids.map((uid) => {
                  const u = usersMap.get(uid);
                  const isGrpAdmin = activeConv.adminUids.includes(uid);
                  return (
                    <div key={uid} className="flex items-center gap-2.5">
                      <UserAvatar user={u} name={u?.displayName || 'Member'} size="sm" showStatus />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#0a1b34] truncate">
                          {u?.displayName || 'WBC Member'}
                          {uid === me.uid ? ' (You)' : ''}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {isGrpAdmin ? 'Group Admin' : u?.designation || 'Member'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Shared Files in Conversation */}
          <div className="p-4 border-b border-slate-200 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Shared Files ({activeConvFiles.length})
            </h4>
            {activeConvFiles.length === 0 ? (
              <p className="text-xs text-slate-400">No files shared here yet.</p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {activeConvFiles.slice(0, 12).map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <FileTypeBadgeIcon mimeType={f.mimeType} ext={f.ext} className="w-4 h-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#0a1b34] truncate">
                        {f.fileName}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {formatFileSize(f.sizeBytes)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDownload(f)}
                      title="Download"
                      className="p-1 text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Safety & Report */}
          <div className="p-4 mt-auto">
            <button
              type="button"
              onClick={() =>
                onOpenReport(
                  activeConv.type === 'group' ? 'group' : 'user',
                  activeConv.type === 'group'
                    ? activeConv.id
                    : activeInfo.otherUser?.uid || activeConv.id,
                  activeConv.id,
                  activeInfo.title
                )
              }
              className="w-full py-2 px-3 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>
                Report {activeConv.type === 'group' ? 'Group' : 'Account'}
              </span>
            </button>
          </div>
        </aside>
      )}

      <ChatGlobalSearchModal
        open={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        onJumpToResult={(roomId, msgId) => {
          onSelectConv(null);
          onSelectRoom(roomId);
          setJumpTarget({ roomId, msgId });
        }}
      />

      {activeConv && activeInfo && (
        <ContactInfoModal
          open={contactModalOpen}
          onClose={() => setContactModalOpen(false)}
          conversation={activeConv}
          contactUser={activeInfo.otherUser}
          title={activeInfo.title}
          usersMap={usersMap}
          myUid={me.uid}
          sharedFiles={activeConvFiles}
          onStartCall={triggerCall}
          onOpenCamera={() => setCameraOpen(true)}
          onPreviewFile={onPreviewFile}
          onDownloadFile={(f) => void handleDownload(f)}
          onReport={() =>
            onOpenReport(
              activeConv.type === 'group' ? 'group' : 'user',
              activeConv.type === 'group'
                ? activeConv.id
                : activeInfo.otherUser?.uid || activeConv.id,
              activeConv.id,
              activeInfo.title
            )
          }
        />
      )}

      <LiveCameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onSendPhoto={handleCameraPhotoSend}
      />
    </div>
  );
}
