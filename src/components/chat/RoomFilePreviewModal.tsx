import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Loader2, X } from 'lucide-react';
import { fetchRoomFileBlob, triggerRoomFileDownload } from '../../data/chatStore';
import {
  formatFileSize,
  isPreviewableAudio,
  isPreviewableImage,
  isPreviewablePdf,
  isPreviewableVideo,
} from '../../data/chatTypes';

export interface RoomFilePreviewTarget {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  fileUrl?: string;
}

interface RoomFilePreviewModalProps {
  file: RoomFilePreviewTarget | null;
  onClose: () => void;
}

/**
 * Lazy-loading preview modal for safe images, PDFs, videos & audio shared inside any WBC Community room.
 * Unknown/executable file types are strictly download-only (XSS protection).
 */
export function RoomFilePreviewModal({ file, onClose }: RoomFilePreviewModalProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      setError(null);
      return;
    }

    // Stream Firebase Storage files directly instead of buffering up to 100 MB in RAM
    if (file.fileUrl) {
      setUrl(file.fileUrl);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    let createdUrl: string | null = null;
    setLoading(true);
    setError(null);

    fetchRoomFileBlob({ id: file.id, mimeType: file.mimeType })
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setUrl(createdUrl);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load preview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [file]);

  if (!file || typeof document === 'undefined') return null;

  const isImg = isPreviewableImage(file.mimeType);
  const isPdf = isPreviewablePdf(file.mimeType);
  const isVideo = isPreviewableVideo(file.mimeType);
  const isAudio = isPreviewableAudio(file.mimeType);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await triggerRoomFileDownload({
        id: file.id,
        fileName: file.fileName,
        mimeType: file.mimeType,
        fileUrl: file.fileUrl,
      });
    } catch {
      setError('Download failed. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[122] flex items-center justify-center bg-[#050f1e]/85 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Preview attachment"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl rounded-2xl bg-[#071529] border border-[#c59b38]/50 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 text-white shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#fccd6f] truncate">{file.fileName}</h3>
            <p className="text-[11px] text-slate-300">{formatFileSize(file.sizeBytes)}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownload()}
              className="px-3 py-1.5 rounded-lg bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-[260px] bg-black/50 flex items-center justify-center p-3 overflow-auto">
          {loading ? (
            <div className="flex items-center gap-2 text-[#ebd189] text-xs">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading attachment...</span>
            </div>
          ) : error ? (
            <p className="text-xs text-rose-300 text-center max-w-sm">{error}</p>
          ) : url && isImg ? (
            <img
              src={url}
              alt={file.fileName}
              className="max-w-full max-h-[70vh] object-contain rounded-lg"
            />
          ) : url && isVideo ? (
            <video
              src={url}
              controls
              playsInline
              className="max-w-full max-h-[70vh] rounded-lg bg-black"
            />
          ) : url && isAudio ? (
            <div className="w-full max-w-md p-6 rounded-xl bg-white/10 border border-white/15 flex flex-col items-center gap-3">
              <p className="text-xs text-[#fccd6f] font-semibold truncate max-w-full">{file.fileName}</p>
              <audio src={url} controls className="w-full" />
            </div>
          ) : url && isPdf ? (
            <iframe
              src={url}
              title={file.fileName}
              className="w-full h-[70vh] rounded-lg bg-white"
            />
          ) : (
            <p className="text-xs text-slate-300 text-center max-w-sm">
              Preview unavailable for this file type. Click Download to save and open it safely.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
