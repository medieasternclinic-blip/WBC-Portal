import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Building2,
  Camera,
  Check,
  Copy,
  Download,
  Eye,
  Flag,
  Globe,
  Phone,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  formatFileSize,
  formatRelativeTime,
  isPreviewableImage,
  isPreviewablePdf,
  type ChatCallMode,
  type ChatFileRecord,
  type ChatUserPublic,
  type ConversationRecord,
} from '../../data/chatTypes';
import {
  FileTypeBadgeIcon,
  getAvailabilityLabel,
  UserAvatar,
} from './ChatUiHelpers';

interface ContactInfoModalProps {
  open: boolean;
  onClose: () => void;
  conversation: ConversationRecord;
  contactUser: ChatUserPublic | null;
  title: string;
  usersMap: Map<string, ChatUserPublic>;
  myUid: string;
  sharedFiles: ChatFileRecord[];
  onStartCall: (mode: ChatCallMode) => void;
  onOpenCamera: () => void;
  onPreviewFile: (file: { id: string; fileName: string; mimeType: string; sizeBytes: number; fileUrl?: string }) => void;
  onDownloadFile: (file: { id: string; fileName: string; mimeType: string; fileUrl?: string }) => void;
  onReport: () => void;
}

/**
 * Responsive View Contact / Group Info modal working across mobile, tablet, and desktop.
 */
export function ContactInfoModal({
  open,
  onClose,
  conversation,
  contactUser,
  title,
  usersMap,
  myUid,
  sharedFiles,
  onStartCall,
  onOpenCamera,
  onPreviewFile,
  onDownloadFile,
  onReport,
}: ContactInfoModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open || typeof document === 'undefined') return null;

  const isDirect = conversation.type === 'direct' && Boolean(contactUser);

  const handleCopyDetails = async () => {
    const lines = isDirect && contactUser
      ? [
          `Name: ${contactUser.displayName}`,
          contactUser.designation ? `Role: ${contactUser.designation}` : '',
          contactUser.companyName ? `Company: ${contactUser.companyName}` : '',
          contactUser.country ? `Country: ${contactUser.country}` : '',
          contactUser.about ? `About: ${contactUser.about}` : '',
          `WBC Portal: https://www.wbcportal.com/chat`,
        ].filter(Boolean)
      : [
          `Group: ${title}`,
          `Members: ${conversation.memberUids.length}`,
          conversation.description || '',
        ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in some embedded frames
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-[#050f1e]/75 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="View Contact"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#c59b38]/40 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Navy & Gold Header */}
        <div className="relative bg-[#071529] text-white px-5 pt-5 pb-6 flex flex-col items-center text-center shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact view"
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {conversation.type === 'group' ? (
            <div className="w-16 h-16 rounded-full bg-[#0a1b34] text-[#fccd6f] border-2 border-[#c59b38] flex items-center justify-center mb-2.5">
              <Users className="w-8 h-8" />
            </div>
          ) : (
            <div className="mb-2.5">
              <UserAvatar user={contactUser} name={title} size="xl" showStatus />
            </div>
          )}

          <h2 className="text-lg font-bold text-[#fccd6f]">{title}</h2>
          {isDirect && contactUser ? (
            <>
              <p className="text-xs text-slate-200 mt-0.5">
                {contactUser.designation || 'Verified WBC Member'}
              </p>
              <p className="text-[11px] text-emerald-300 mt-1">
                {getAvailabilityLabel(contactUser.availability)}
                {contactUser.lastSeenAt ? ` · ${formatRelativeTime(contactUser.lastSeenAt)}` : ''}
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-300 mt-0.5">
              {conversation.memberUids.length} Members
            </p>
          )}

          {/* Quick Actions */}
          <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
            {isDirect && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartCall('audio');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartCall('video');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Video</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCamera();
              }}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Camera</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyDetails()}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Details Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs text-slate-700">
          {isDirect && contactUser ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
              {contactUser.companyName && (
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-[#9f791e] shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Company / Organization
                    </div>
                    <div className="font-semibold text-[#0a1b34]">{contactUser.companyName}</div>
                  </div>
                </div>
              )}
              {contactUser.country && (
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#9f791e] shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Country
                    </div>
                    <div className="font-semibold text-[#0a1b34]">{contactUser.country}</div>
                  </div>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                  About / تعارف
                </div>
                <p className="text-slate-600 leading-relaxed">
                  {contactUser.about || 'Verified member on WBC International Chat.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {conversation.description && (
                <p className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-slate-600">
                  {conversation.description}
                </p>
              )}
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Members ({conversation.memberUids.length})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {conversation.memberUids.map((uid) => {
                  const u = usersMap.get(uid);
                  const isGrpAdmin = conversation.adminUids.includes(uid);
                  return (
                    <div key={uid} className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <UserAvatar user={u} name={u?.displayName || 'Member'} size="sm" showStatus />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[#0a1b34] truncate">
                          {u?.displayName || 'WBC Member'}
                          {uid === myUid ? ' (You)' : ''}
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

          {/* Shared Files & Photos */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Shared Media & Files ({sharedFiles.length})
            </h4>
            {sharedFiles.length === 0 ? (
              <p className="text-slate-400 text-[11px]">No photos or files shared yet.</p>
            ) : (
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {sharedFiles.slice(0, 15).map((f) => {
                  const canPreview = isPreviewableImage(f.mimeType) || isPreviewablePdf(f.mimeType);
                  return (
                    <div
                      key={f.id}
                      className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <FileTypeBadgeIcon mimeType={f.mimeType} ext={f.ext} className="w-4 h-4 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[#0a1b34] truncate">{f.fileName}</div>
                        <div className="text-[10px] text-slate-500">{formatFileSize(f.sizeBytes)}</div>
                      </div>
                      {canPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onPreviewFile({
                              id: f.id,
                              fileName: f.fileName,
                              mimeType: f.mimeType,
                              sizeBytes: f.sizeBytes,
                              fileUrl: f.fileUrl,
                            });
                          }}
                          title="Preview"
                          className="p-1 text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDownloadFile(f)}
                        title="Download"
                        className="p-1 text-[#0a1b34] hover:text-[#9f791e] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReport();
            }}
            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#0a1b34] text-[#fccd6f] text-[11px] font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
