import React, { useState, useRef } from 'react';
import { X, Send, Plus, Trash2, FileText, ScanEye, Sparkles, Play, RefreshCw, AlertCircle } from 'lucide-react';
import { MediaType } from '../types';

export interface PendingAttachment {
  url: string;
  file: File;
  type: MediaType;
}

interface MediaPreviewComposerProps {
  attachments: PendingAttachment[];
  caption: string;
  onCaptionChange: (caption: string) => void;
  onRemoveAttachment: (index: number) => void;
  onAddMoreFiles: (files: File[]) => void;
  onSend: () => void;
  onCancel: () => void;
  isVisionMode?: boolean;
  personaName: string;
  isLoading?: boolean;
  sendError?: string | null;
  onRetry?: () => void;
}

const MediaPreviewComposer: React.FC<MediaPreviewComposerProps> = ({
  attachments,
  caption,
  onCaptionChange,
  onRemoveAttachment,
  onAddMoreFiles,
  onSend,
  onCancel,
  isVisionMode,
  personaName,
  isLoading = false,
  sendError = null,
  onRetry,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const addMoreInputRef = useRef<HTMLInputElement | null>(null);

  if (attachments.length === 0) return null;

  // Clamp active index safely
  const safeActiveIndex = Math.min(activeIndex, attachments.length - 1);
  const currentAttachment = attachments[safeActiveIndex] || attachments[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      onAddMoreFiles(filesArray);
      // reset input value so re-selecting same file works
      e.target.value = '';
    }
  };

  const handleRemove = (idxToRemove: number) => {
    onRemoveAttachment(idxToRemove);
    if (safeActiveIndex >= attachments.length - 1) {
      setActiveIndex(Math.max(0, attachments.length - 2));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-app)]/95 backdrop-blur-md flex flex-col justify-between animate-fadeIn select-none p-3 sm:p-4">
      {/* Hidden file picker for adding more media */}
      <input
        ref={addMoreInputRef}
        type="file"
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Top Header Bar */}
      <div className="flex items-center justify-between py-2 px-1 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="p-2 rounded-xl bg-[var(--bg-surface-hover)] text-gray-300 hover:text-white border border-[var(--border-strong)] transition-colors disabled:opacity-50"
            title="Cancel"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
              <span>Preview Media</span>
              {attachments.length > 1 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30">
                  {safeActiveIndex + 1} of {attachments.length}
                </span>
              )}
            </h3>
            <p className="text-[12px] text-gray-400 truncate">
              Sending to <span className="text-blue-400 font-medium">{personaName}</span>
            </p>
          </div>
        </div>

        {isVisionMode && (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-950/80 border border-blue-800 text-blue-300 text-xs font-semibold">
            <ScanEye className="w-3.5 h-3.5" />
            <span>AI Vision Mode</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
          </div>
        )}
      </div>

      {/* Main Viewport Area */}
      <div className="flex-1 flex flex-col items-center justify-center my-3 relative overflow-hidden">
        {currentAttachment ? (
          <div className="relative w-full max-w-lg flex flex-col items-center justify-center">
            {/* Delete active item button */}
            <button
              onClick={() => handleRemove(safeActiveIndex)}
              disabled={isLoading}
              className="absolute top-2 right-2 z-10 p-2 rounded-xl bg-black/70 hover:bg-rose-600 text-white transition-colors border border-white/20 shadow-md disabled:opacity-50"
              title="Remove this item"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            {currentAttachment.type === 'photo' && (
              <img
                src={currentAttachment.url}
                alt="Selected preview"
                className="max-h-[48vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl border border-[#1E293B]"
              />
            )}

            {currentAttachment.type === 'video' && (
              <video
                src={currentAttachment.url}
                controls
                className="max-h-[48vh] w-auto max-w-full rounded-2xl shadow-2xl border border-[#1E293B]"
              />
            )}

            {currentAttachment.type !== 'photo' && currentAttachment.type !== 'video' && (
              <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center gap-3 text-center max-w-xs shadow-xl">
                <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white truncate max-w-[220px]">
                    {currentAttachment.file.name}
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {(currentAttachment.file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Thumbnail Strip for Multi-Select */}
        <div className="w-full max-w-md mt-3 flex items-center gap-2 overflow-x-auto py-1 px-2 no-scrollbar justify-center">
          {attachments.map((att, idx) => (
            <div
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`relative w-14 h-14 rounded-xl overflow-hidden cursor-pointer shrink-0 border-2 transition-all ${
                idx === safeActiveIndex
                  ? 'border-blue-500 scale-105 shadow-md shadow-blue-500/30'
                  : 'border-[var(--border-subtle)] opacity-70 hover:opacity-100'
              }`}
            >
              {att.type === 'photo' ? (
                <img src={att.url} alt="" className="w-full h-full object-cover" />
              ) : att.type === 'video' ? (
                <div className="w-full h-full relative bg-black">
                  <video src={att.url} className="w-full h-full object-cover pointer-events-none" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white fill-current" />
                  </div>
                </div>
              ) : (
                <div className="w-full h-full bg-[var(--bg-surface)] flex flex-col items-center justify-center text-blue-400 text-[12px]">
                  <FileText className="w-5 h-5" />
                  <span className="truncate w-full text-center px-0.5">Doc</span>
                </div>
              )}

              {/* Individual remove badge */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(idx);
                }}
                disabled={isLoading}
                className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/80 text-white hover:bg-rose-600 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Add More Media Button */}
          <button
            onClick={() => addMoreInputRef.current?.click()}
            disabled={isLoading}
            className="w-14 h-14 rounded-xl border-2 border-dashed border-[#28364F] hover:border-blue-500 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] flex flex-col items-center justify-center text-gray-400 hover:text-blue-400 shrink-0 transition-colors"
            title="Add more photos or videos"
          >
            <Plus className="w-5 h-5" />
            <span className="text-[12px] font-semibold mt-0.5">Add</span>
          </button>
        </div>
      </div>

      {/* Error Alert Box if send failed */}
      {sendError && (
        <div className="mb-2 p-3 rounded-2xl bg-rose-950/80 border border-rose-800 text-rose-200 text-xs flex items-center justify-between gap-2 max-w-md mx-auto w-full animate-slideUp">
          <div className="flex items-center gap-2 truncate">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="truncate">{sendError}</span>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shrink-0 flex items-center gap-1 shadow"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {/* Bottom Composer Bar */}
      <div className="p-3 bg-[var(--bg-app)] border-t border-[#1E293B] rounded-2xl max-w-md mx-auto w-full">
        <div className="flex items-center gap-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl px-3 py-1.5 focus-within:border-blue-500 transition-colors">
          <input
            type="text"
            value={caption}
            onChange={(e) => onCaptionChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Add a caption..."
            disabled={isLoading}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 text-xs py-2 font-sans"
            autoFocus
          />

          <button
            onClick={onSend}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-transform active:scale-95 shadow-md flex items-center gap-1.5 shrink-0 disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Send</span>
                <Send className="w-3.5 h-3.5 fill-current" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaPreviewComposer;
