import React, { useState } from 'react';
import { Persona, StatusUpdate } from '../types';
import { motion } from 'framer-motion';
import {
  Heart,
  MessageSquare,
  Share2,
  Plus,
  Flame,
  X,
  Check,
  Send,
  Quote,
} from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

const springTactile = { type: 'spring' as const, stiffness: 460, damping: 28, mass: 0.7 };

interface UpdatesTabProps {
  personas: Persona[];
  updates: StatusUpdate[];
  onStartText: (persona: Persona) => void;
  onLikeUpdate: (updateId: string) => void;
  onAddStatus?: (content: string) => void;
}

const UpdatesTab: React.FC<UpdatesTabProps> = ({
  personas,
  updates,
  onStartText,
  onLikeUpdate,
  onAddStatus,
}) => {
  const [activeStory, setActiveStory] = useState<StatusUpdate | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const [newStatusText, setNewStatusText] = useState('');
  const [sharedId, setSharedId] = useState<string | null>(null);

  const getPersona = (personaId: string) => personas.find((p) => p.id === personaId) || personas[0];

  const handlePublishStatus = () => {
    const trimmed = newStatusText.trim();
    if (!trimmed) return;
    if (onAddStatus) {
      onAddStatus(trimmed);
    }
    setNewStatusText('');
    setShowComposer(false);
  };

  const handleShare = async (update: StatusUpdate) => {
    const shareText = `${update.personaName} (${update.personaRole}): "${update.content}"`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${update.personaName} — Raoprime Talk`,
          text: shareText,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      setSharedId(update.id);
      setTimeout(() => setSharedId((prev) => (prev === update.id ? null : prev)), 2000);
    } catch {
      try {
        await navigator.clipboard?.writeText(shareText);
        setSharedId(update.id);
        setTimeout(() => setSharedId((prev) => (prev === update.id ? null : prev)), 2000);
      } catch {
        // Ignore clipboard denial
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-5 space-y-6">
      {/* Add Status Composer Modal */}
      {showComposer && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-4 animate-ios-fade-in"
          onClick={() => setShowComposer(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] rounded-2xl p-5 shadow-2xl space-y-4 animate-ios-scale-in"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">Post a Status Thought</h3>
                <p className="text-xs text-[var(--text-secondary)]">Share an update to your Thoughts feed</p>
              </div>
              <button
                onClick={() => setShowComposer(false)}
                className="w-8 h-8 rounded-xl bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center ios-press"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            <textarea
              value={newStatusText}
              onChange={(e) => setNewStatusText(e.target.value)}
              placeholder="Write a quick thought, reminder, or insight..."
              rows={4}
              autoFocus
              maxLength={280}
              className="w-full rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none resize-none"
            />

            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
                {newStatusText.length}/280
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowComposer(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePublishStatus}
                  disabled={!newStatusText.trim()}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ios-press"
                >
                  <Send className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Publish</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Story Viewer */}
      {activeStory && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-xl animate-ios-fade-in"
          onClick={() => setActiveStory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-[80vh] max-h-[680px] bg-[#111116] border border-white/[0.1] rounded-3xl flex flex-col justify-between p-6 shadow-2xl"
          >
            <div className="space-y-4">
              <div className="w-full bg-white/15 h-1 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-full" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={activeStory.personaAvatar}
                    alt={activeStory.personaName}
                    className="w-10 h-10 rounded-full border border-white/15 object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-white">{activeStory.personaName}</h4>
                    <p className="text-xs text-blue-400">{activeStory.personaRole}</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveStory(null)}
                  className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-300 hover:text-white flex items-center justify-center ios-press"
                  aria-label="Close Story"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="my-auto text-center px-3 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/25">
                <Quote className="w-5 h-5" strokeWidth={1.85} />
              </div>
              <p className="font-display text-xl font-medium text-white leading-relaxed">
                “{activeStory.content}”
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => handleShare(activeStory)}
                className="h-11 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 ios-press"
              >
                {sharedId === activeStory.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{sharedId === activeStory.id ? 'Copied' : 'Share'}</span>
              </button>
              {activeStory.personaId !== 'user_self' && (
                <button
                  onClick={() => {
                    const persona = getPersona(activeStory.personaId);
                    setActiveStory(null);
                    onStartText(persona);
                  }}
                  className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 ios-press"
                >
                  <MessageSquare className="w-4 h-4" strokeWidth={2} />
                  <span>Message {activeStory.personaName.split(' ')[0]}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] md:text-[28px] font-bold text-[var(--text-primary)] tracking-tight leading-tight">Thoughts</h2>
          <p className="text-[14px] text-[var(--text-secondary)] mt-0.5">Daily perspectives from your specialists</p>
        </div>
        <button
          onClick={() => setShowComposer(true)}
          className="h-9 px-3.5 rounded-xl bg-[var(--accent-light)] hover:opacity-90 text-[var(--accent-primary)] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-opacity ios-press shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          <span>New Status</span>
        </button>
      </div>

      {/* Stories Tray */}
      <div className="space-y-3">
        <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Recent Updates</h3>
        <div className="flex gap-3.5 overflow-x-auto scrollbar-hide py-1 -mx-4 px-4 md:mx-0 md:px-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={springTactile}
            onClick={() => setShowComposer(true)}
            className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-[var(--bg-surface)] border-2 border-dashed border-[var(--accent-primary)]/50 hover:border-[var(--accent-primary)] flex items-center justify-center transition-colors">
              <Plus className="w-5 h-5 text-[var(--accent-primary)]" strokeWidth={2.2} />
            </div>
            <span className="text-[12px] text-[var(--text-secondary)] font-medium">Add Status</span>
          </motion.button>

          {updates.map((up) => (
            <motion.button
              type="button"
              key={up.id}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={springTactile}
              onClick={() => setActiveStory(up)}
              className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group"
            >
              <div className="relative">
                <div className={`w-16 h-16 rounded-full p-[2px] ${up.hasSeen ? 'bg-[var(--border-strong)]' : 'bg-[var(--accent-primary)]'}`}>
                  <img
                    src={up.personaAvatar}
                    alt={up.personaName}
                    className="w-full h-full rounded-full object-cover border-2 border-[var(--bg-app)]"
                  />
                </div>
                {!up.hasSeen && (
                  <span className="absolute top-0 right-0 w-3 h-3 bg-[var(--accent-primary)] rounded-full border-2 border-[var(--bg-app)]" />
                )}
              </div>
              <span className="text-[12px] text-[var(--text-primary)] font-medium truncate w-[68px] text-center">
                {up.personaName}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Feed */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <Flame className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
          <span>Featured Feed</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {updates.map((update) => {
            const persona = getPersona(update.personaId);
            const isSelf = update.personaId === 'user_self';
            const isCopied = sharedId === update.id;

            return (
              <motion.div
                key={update.id}
                whileHover={{ y: -2 }}
                transition={springTactile}
                className="bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-4.5 flex flex-col justify-between gap-3.5 transition-colors shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={update.personaAvatar}
                        alt={update.personaName}
                        className="w-10 h-10 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-[15px] font-bold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                          <span className="truncate">{update.personaName}</span>
                          {!isSelf && <VerifiedBadge size="w-3.5 h-3.5" />}
                        </h4>
                        <p className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">{update.personaRole}</p>
                      </div>
                    </div>

                    {!isSelf && (
                      <button
                        onClick={() => onStartText(persona)}
                        className="h-8 px-3.5 rounded-xl bg-[var(--accent-light)] hover:bg-[var(--accent-primary)] text-[var(--accent-primary)] hover:text-white text-[12.5px] font-semibold transition-colors ios-press shrink-0"
                      >
                        Chat
                      </button>
                    )}
                  </div>

                  <p className="text-[14.5px] font-normal text-[var(--text-primary)] leading-relaxed">
                    {update.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                  <button
                    onClick={() => onLikeUpdate(update.id)}
                    className={`inline-flex items-center gap-1.5 font-medium transition-colors ios-press ${
                      update.isLiked ? 'text-red-500' : 'hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${update.isLiked ? 'fill-red-500 text-red-500' : ''}`} strokeWidth={1.85} />
                    <span className="font-mono-tabular">{update.likesCount + (update.isLiked ? 1 : 0)}</span>
                  </button>

                  {!isSelf && (
                    <button
                      onClick={() => onStartText(persona)}
                      className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors font-medium ios-press"
                    >
                      <MessageSquare className="w-4 h-4" strokeWidth={1.85} />
                      <span>Reply</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleShare(update)}
                    className={`inline-flex items-center gap-1.5 transition-colors font-medium ios-press ${
                      isCopied ? 'text-emerald-500' : 'hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isCopied ? <Check className="w-4 h-4" strokeWidth={2.2} /> : <Share2 className="w-4 h-4" strokeWidth={1.85} />}
                    <span>{isCopied ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UpdatesTab;
