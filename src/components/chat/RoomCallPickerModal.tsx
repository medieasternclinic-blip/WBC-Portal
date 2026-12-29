import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Phone, Search, Video, X } from 'lucide-react';
import type { ChatCallMode, ChatUserPublic } from '../../data/chatTypes';
import { getAvailabilityLabel, UserAvatar } from './ChatUiHelpers';

interface RoomCallPickerModalProps {
  open: boolean;
  onClose: () => void;
  roomName: string;
  initialMode: ChatCallMode;
  members: ChatUserPublic[];
  myUid: string;
  callingUid: string | null;
  onCallMember: (member: ChatUserPublic, mode: ChatCallMode) => void;
}

/**
 * Lets any member inside a WBC Community room launch a free peer-to-peer
 * Voice or Video call with another active member.
 */
export function RoomCallPickerModal({
  open,
  onClose,
  roomName,
  initialMode,
  members,
  myUid,
  callingUid,
  onCallMember,
}: RoomCallPickerModalProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((u) => {
      if (u.uid === myUid || u.status === 'suspended') return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q) ||
        u.companyName.toLowerCase().includes(q)
      );
    });
  }, [members, myUid, query]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#050f1e]/75 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Call a Member"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#c59b38]/45 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        <div className="px-4 py-3.5 bg-[#071529] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {initialMode === 'video' ? (
              <Video className="w-4 h-4 text-[#fccd6f] shrink-0" />
            ) : (
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#fccd6f] truncate">
                {initialMode === 'video' ? 'Free Video Call' : 'Free Voice Call'}
              </h3>
              <p className="text-[10px] text-slate-300 truncate">
                Select a member from {roomName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close call picker"
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 focus-within:border-[#c59b38]">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search member by name or country..."
              className="flex-1 text-xs text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              No other active members available right now.
            </p>
          ) : (
            filtered.slice(0, 40).map((u) => (
              <div
                key={u.uid}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-[#c59b38]/60 transition-colors"
              >
                <UserAvatar user={u} size="sm" showStatus />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#0a1b34] truncate">{u.displayName}</div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {getAvailabilityLabel(u.availability)}
                    {u.country ? ` · ${u.country}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={callingUid === u.uid}
                    onClick={() => onCallMember(u, 'audio')}
                    title={`Voice call ${u.displayName}`}
                    className="w-8 h-8 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
                  >
                    {callingUid === u.uid ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Phone className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={callingUid === u.uid}
                    onClick={() => onCallMember(u, 'video')}
                    title={`Video call ${u.displayName}`}
                    className="w-8 h-8 rounded-full bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] flex items-center justify-center cursor-pointer disabled:opacity-50"
                  >
                    <Video className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
