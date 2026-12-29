import { useState } from 'react';
import {
  ArrowRight,
  Loader2,
  Pin,
  Reply,
  Search,
  X,
} from 'lucide-react';
import {
  searchAcrossGlobalRooms,
  type GlobalRoomSearchHit,
} from '../../data/chatStore';
import {
  CHAT_ROOM_CATEGORIES,
  formatRelativeTime,
  GLOBAL_CHAT_ROOMS,
  type ChatRoomCategory,
  type GlobalChatRoomId,
} from '../../data/chatTypes';
import { ChatRoomIcon } from './ChatUiHelpers';

interface ChatGlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToResult: (roomId: GlobalChatRoomId, msgId: string) => void;
}

export function ChatGlobalSearchModal({
  open,
  onClose,
  onJumpToResult,
}: ChatGlobalSearchModalProps) {
  const [queryText, setQueryText] = useState('');
  const [category, setCategory] = useState<ChatRoomCategory | 'all'>('all');
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<GlobalRoomSearchHit[]>([]);

  if (!open) return null;

  const targetCount =
    category === 'all'
      ? GLOBAL_CHAT_ROOMS.length
      : GLOBAL_CHAT_ROOMS.filter((r) => r.category === category).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = queryText.trim();
    if (q.length < 2) {
      setError('Please enter at least 2 characters to search across lounges.');
      return;
    }
    setSearching(true);
    setError(null);
    setHasSearched(true);
    try {
      const hits = await searchAcrossGlobalRooms(q, { category, limitPerRoom: 45 });
      setResults(hits);
    } catch {
      setError('Search failed. Please check your connection and try again.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[86vh] flex flex-col overflow-hidden shadow-2xl border border-[#c59b38]/40">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#071529] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#c59b38]/20 text-[#fccd6f] flex items-center justify-center shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#fccd6f] truncate">
                Search Across All Global Lounges
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Searches recent messages across {targetCount} live WBC lounge{targetCount > 1 ? 's' : ''}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close global search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Controls */}
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0"
        >
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search keyword, member name, or country..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#c59b38]"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2.5 rounded-lg bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-50 text-[#fccd6f] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              {searching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>Search</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                category === 'all'
                  ? 'bg-[#0a1b34] text-[#fccd6f]'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-[#c59b38]'
              }`}
            >
              All Lounges ({GLOBAL_CHAT_ROOMS.length})
            </button>
            {CHAT_ROOM_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                  category === cat.id
                    ? 'bg-[#0a1b34] text-[#fccd6f]'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#c59b38]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-1.5">
              {error}
            </p>
          )}
        </form>

        {/* Results Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#eef2f6]">
          {searching ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-[#0a1b34]" />
              <span>Searching across {targetCount} global lounges...</span>
            </div>
          ) : !hasSearched ? (
            <div className="py-10 text-center text-xs text-slate-500 space-y-1.5">
              <p className="font-semibold text-[#0a1b34]">
                Find messages, offers, pinned notices &amp; replies across every lounge
              </p>
              <p>Type a keyword, person&apos;s name, or country and press Search.</p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200 p-6">
              No matching messages found for <strong>&ldquo;{queryText.trim()}&rdquo;</strong> in the selected lounges.
            </div>
          ) : (
            <>
              <div className="text-[11px] font-semibold text-slate-600 px-1">
                {results.length} match{results.length === 1 ? '' : 'es'} found
              </div>
              {results.map((hit) => (
                <button
                  key={`${hit.roomId}-${hit.message.id}`}
                  type="button"
                  onClick={() => {
                    onJumpToResult(hit.roomId, hit.message.id);
                    onClose();
                  }}
                  className="w-full text-left bg-white hover:bg-[#fffaf0] border border-slate-200 hover:border-[#c59b38] rounded-xl p-3.5 shadow-sm transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#0a1b34] text-[#fccd6f] flex items-center justify-center shrink-0">
                        <ChatRoomIcon roomId={hit.roomId} className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-bold text-[#0a1b34] truncate">
                        {hit.roomName}
                      </span>
                      {hit.message.isPinned && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#9f791e] bg-[#fff3d1] px-1.5 py-0.5 rounded shrink-0">
                          <Pin className="w-2.5 h-2.5" />
                          Pinned
                        </span>
                      )}
                      {hit.message.replyToId && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                          <Reply className="w-2.5 h-2.5" />
                          Reply
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {formatRelativeTime(hit.message.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-800 leading-relaxed line-clamp-2 whitespace-pre-wrap break-words">
                    {hit.message.text}
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">
                      <strong className="text-[#9f791e]">{hit.message.senderName}</strong>
                      {hit.message.senderCountry ? ` · ${hit.message.senderCountry}` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0a1b34] group-hover:text-[#9f791e] shrink-0">
                      Open
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
