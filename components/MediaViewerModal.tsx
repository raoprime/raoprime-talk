import React, { useState } from 'react';
import { X, Share2, Download, Star, Trash2, MessageSquare, ZoomIn, ZoomOut } from 'lucide-react';

interface MediaViewerModalProps {
  mediaUrl: string;
  mediaType: 'photo' | 'video';
  mediaName?: string;
  senderName?: string;
  timestamp?: Date | number;
  isStarred?: boolean;
  caption?: string;
  onClose: () => void;
  onReply?: () => void;
  onStarToggle?: () => void;
  onDelete?: () => void;
}

const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  mediaUrl,
  mediaType,
  mediaName,
  senderName,
  timestamp,
  isStarred,
  caption,
  onClose,
  onReply,
  onStarToggle,
  onDelete,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = mediaUrl;
    link.download = mediaName || 'raoprime_media';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: mediaName || 'Shared Media',
          text: caption || 'Check out this media on Raoprime Talk',
          url: mediaUrl,
        });
      } catch (e) {
        // user cancelled or share failed
      }
    } else {
      navigator.clipboard?.writeText(mediaUrl).catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between animate-fadeIn select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black/90 via-black/50 to-transparent z-10">
        <div>
          <h3 className="text-white text-sm font-semibold">{senderName || 'Shared Media'}</h3>
          {timestamp && (
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {mediaType === 'photo' && (
            <button
              onClick={() => setIsZoomed(!isZoomed)}
              className="p-2 rounded-xl bg-[var(--bg-surface-hover)]/80 text-gray-300 hover:text-white border border-[var(--border-strong)] transition-colors"
              title={isZoomed ? "Zoom Out" : "Zoom In"}
            >
              {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            </button>
          )}

          {onStarToggle && (
            <button
              onClick={onStarToggle}
              className={`p-2 rounded-xl border transition-colors ${
                isStarred 
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                  : 'bg-[var(--bg-surface-hover)]/80 text-gray-300 hover:text-white border-[var(--border-strong)]'
              }`}
              title="Star Media"
            >
              <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-400' : ''}`} />
            </button>
          )}

          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-[var(--bg-surface-hover)]/80 text-gray-300 hover:text-white border border-[var(--border-strong)] transition-colors"
            title="Share Media"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleDownload}
            className="p-2 rounded-xl bg-[var(--bg-surface-hover)]/80 text-gray-300 hover:text-white border border-[var(--border-strong)] transition-colors"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[var(--bg-surface-hover)]/80 text-gray-300 hover:text-white border border-[var(--border-strong)] transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-auto relative">
        {mediaType === 'photo' ? (
          <img
            src={mediaUrl}
            alt={mediaName || 'Media'}
            className={`max-h-[75vh] max-w-full object-contain rounded-2xl shadow-2xl transition-transform duration-300 cursor-zoom-in ${
              isZoomed ? 'scale-150 cursor-zoom-out' : ''
            }`}
            onClick={() => setIsZoomed(!isZoomed)}
          />
        ) : (
          <video
            src={mediaUrl}
            controls
            autoPlay
            className="max-h-[75vh] max-w-full rounded-2xl shadow-2xl border border-[#1E293B]"
          />
        )}

        {/* Caption Display if provided */}
        {caption && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-[var(--bg-app)]/90 border border-[#1E293B] text-xs text-gray-200 max-w-md text-center shadow-lg">
            {caption}
          </div>
        )}
      </div>

      {/* Bottom Bar Controls */}
      <div className="p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex items-center justify-center gap-8 border-t border-[#1E293B]/40">
        {onReply && (
          <button
            onClick={() => {
              onReply();
              onClose();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] text-xs font-semibold text-gray-200 hover:text-white hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-blue-400" />
            <span>Reply</span>
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => {
              onDelete();
              onClose();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default MediaViewerModal;

