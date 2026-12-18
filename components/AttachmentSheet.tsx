import React, { useRef } from 'react';
import { Image, Camera, FileText, Music, MapPin, UserPlus, ScanEye, Sparkles, X } from 'lucide-react';

interface AttachmentSheetProps {
  onSelectFiles: (files: File[], isVisionPrompt?: boolean) => void;
  onSelectLocation?: () => void;
  onSelectContact?: () => void;
  onClose: () => void;
}

const AttachmentSheet: React.FC<AttachmentSheetProps> = ({
  onSelectFiles,
  onSelectLocation,
  onSelectContact,
  onClose,
}) => {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const aiVisionInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isVisionPrompt = false) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      onSelectFiles(filesArray, isVisionPrompt);
      onClose();
    }
  };

  const handleDummyLocation = () => {
    if (onSelectLocation) {
      onSelectLocation();
    } else {
      // Create simulated location attachment file
      const blob = new Blob(["Location: 37.7749,-122.4194 (San Francisco, CA)"], { type: 'text/plain' });
      const file = new File([blob], "Location_SF.loc", { type: 'text/plain' });
      onSelectFiles([file], false);
    }
    onClose();
  };

  const handleDummyContact = () => {
    if (onSelectContact) {
      onSelectContact();
    } else {
      const blob = new Blob(["BEGIN:VCARD\nVERSION:3.0\nN:Rao;Prime;;;\nFN:RaoPrime AI\nTEL;TYPE=CELL:+18005550199\nEND:VCARD"], { type: 'text/vcard' });
      const file = new File([blob], "Contact_RaoPrime.vcf", { type: 'text/vcard' });
      onSelectFiles([file], false);
    }
    onClose();
  };

  const options = [
    {
      label: 'Gallery',
      icon: Image,
      onClick: () => photoInputRef.current?.click(),
    },
    {
      label: 'Camera',
      icon: Camera,
      onClick: () => cameraInputRef.current?.click(),
    },
    {
      label: 'Document',
      icon: FileText,
      onClick: () => docInputRef.current?.click(),
    },
    {
      label: 'Audio',
      icon: Music,
      onClick: () => audioInputRef.current?.click(),
    },
    {
      label: 'Location',
      icon: MapPin,
      onClick: handleDummyLocation,
    },
    {
      label: 'Contact',
      icon: UserPlus,
      onClick: handleDummyContact,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center animate-fadeIn">
      {/* Hidden native file inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={e => handleFileChange(e, false)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={e => handleFileChange(e, false)}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.txt,.doc,.docx,.csv"
        multiple
        className="hidden"
        onChange={e => handleFileChange(e, false)}
      />
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={e => handleFileChange(e, false)}
      />
      <input
        ref={aiVisionInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => handleFileChange(e, true)}
      />

      <div className="w-full max-w-md bg-[var(--bg-app)] border-t border-[#1E293B] rounded-t-3xl p-5 shadow-2xl animate-slideUp">
        {/* Handle Bar */}
        <div className="w-10 h-1 bg-gray-700/60 rounded-full mx-auto mb-4" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#182130]">
          <h3 className="text-sm font-semibold text-white">Share Media & Attachments</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[var(--bg-surface-hover)] text-gray-400 hover:text-white transition-colors border border-[var(--border-strong)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Neutral Options Grid */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          {options.map((opt, i) => {
            const Icon = opt.icon;
            return (
              <button
                key={i}
                onClick={opt.onClick}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-gray-200 transition-all active:scale-95 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface-hover)] group-hover:bg-[#222E42] border border-[#2B3A54] flex items-center justify-center text-blue-400 mb-2 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-gray-300 group-hover:text-white transition-colors">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* AI Vision Feature Tile */}
        <button
          onClick={() => aiVisionInputRef.current?.click()}
          className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-blue-500/40 transition-all active:scale-98 group text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
            <ScanEye className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <span>AI Vision Analysis</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
            </div>
            <p className="text-[12px] text-gray-400 truncate">Analyze image or document using AI</p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default AttachmentSheet;

