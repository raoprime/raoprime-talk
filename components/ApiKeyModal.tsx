import React from 'react';
import { X, Sparkles } from 'lucide-react';
import ApiKeySection from './ApiKeySection';

interface ApiKeyModalProps {
  reason?: string;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ reason, onClose }) => {
  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-[70] flex items-center justify-center p-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl animate-ios-scale-in custom-scrollbar"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/15 text-blue-500 border border-blue-500/25 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-primary)] tracking-tight">
                Connect Your Gemini Key
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {reason || 'Sign in with Google and add your personal API key to start chatting & calling'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center ios-press shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ApiKeySection onSuccess={onClose} compact />
      </div>
    </div>
  );
};

export default ApiKeyModal;
