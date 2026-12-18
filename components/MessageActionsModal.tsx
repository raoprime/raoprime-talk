import React from 'react';
import { ChatMessage } from '../types';
import {
  Reply,
  Copy,
  Star,
  Forward,
  Trash2,
  Edit2,
  RefreshCw,
  HelpCircle,
  Scissors,
  Play,
  UserPlus,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';

interface MessageActionsModalProps {
  message: ChatMessage;
  onClose: () => void;
  onReply: (msg: ChatMessage) => void;
  onCopy: (text: string) => void;
  onReact: (msgId: string, emoji: string) => void;
  onStarToggle: (msgId: string) => void;
  onForward: (msg: ChatMessage) => void;
  onDelete: (msgId: string) => void;
  onEdit?: (msg: ChatMessage) => void;
  onSpeakText?: (msg: ChatMessage) => void;
  isSpeaking?: boolean;
  // AI Actions
  onRegenerate?: () => void;
  onExplainSimply?: (msg: ChatMessage) => void;
  onMakeShorter?: (msg: ChatMessage) => void;
  onContinue?: () => void;
  onAskOtherExpert?: (msg: ChatMessage) => void;
}

const EMOJI_LIST = ['❤️', '👍', '😂', '🔥', '😮', '🙏', '💡', '👏'];

const MessageActionsModal: React.FC<MessageActionsModalProps> = ({
  message,
  onClose,
  onReply,
  onCopy,
  onReact,
  onStarToggle,
  onForward,
  onDelete,
  onEdit,
  onSpeakText,
  isSpeaking,
  onRegenerate,
  onExplainSimply,
  onMakeShorter,
  onContinue,
  onAskOtherExpert,
}) => {
  const isUser = message.role === 'user';

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl animate-slideUp">
        {/* Quick Emoji Reaction Bar */}
        <div className="flex items-center justify-between bg-slate-800/90 p-2.5 rounded-2xl mb-4 border border-slate-700/60 overflow-x-auto no-scrollbar gap-1">
          {EMOJI_LIST.map(emoji => (
            <button
              key={emoji}
              onClick={() => {
                onReact(message.id, emoji);
                onClose();
              }}
              className="text-2xl hover:scale-125 transition-transform p-1.5 active:scale-90"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Action List */}
        <div className="space-y-1 divide-y divide-slate-800/80">
          <div className="pb-1 space-y-0.5">
            <button
              onClick={() => {
                onReply(message);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Reply className="w-4 h-4 text-cyan-400" />
              <span>Reply</span>
            </button>

            <button
              onClick={() => {
                onCopy(message.text);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Copy className="w-4 h-4 text-slate-400" />
              <span>Copy text</span>
            </button>

            {message.text && onSpeakText && (
              <button
                onClick={() => {
                  onSpeakText(message);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-xl transition-colors ${
                  isSpeaking ? 'bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30' : 'text-slate-200 hover:bg-slate-800'
                }`}
              >
                {isSpeaking ? (
                  <VolumeX className="w-4 h-4 text-cyan-300 animate-bounce" />
                ) : (
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                )}
                <span>{isSpeaking ? 'Stop Reading Aloud' : 'Read Aloud (Text to Speech)'}</span>
              </button>
            )}

            <button
              onClick={() => {
                onStarToggle(message.id);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Star className={`w-4 h-4 ${message.isStarred ? 'fill-amber-400 text-amber-400' : 'text-amber-400'}`} />
              <span>{message.isStarred ? 'Unstar Message' : 'Star Message'}</span>
            </button>

            <button
              onClick={() => {
                onForward(message);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Forward className="w-4 h-4 text-purple-400" />
              <span>Forward</span>
            </button>

            {isUser && onEdit && (
              <button
                onClick={() => {
                  onEdit(message);
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
              >
                <Edit2 className="w-4 h-4 text-blue-400" />
                <span>Edit Message</span>
              </button>
            )}
          </div>

          {/* AI-Specific Actions (if message is from AI model) */}
          {!isUser && (
            <div className="py-1 space-y-0.5">
              {onRegenerate && (
                <button
                  onClick={() => {
                    onRegenerate();
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-cyan-300 hover:bg-cyan-950/40 rounded-xl transition-colors"
                >
                  <RefreshCw className="w-4 h-4 text-cyan-400" />
                  <span>Regenerate Response</span>
                </button>
              )}

              {onExplainSimply && (
                <button
                  onClick={() => {
                    onExplainSimply(message);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-400" />
                  <span>Explain Simply</span>
                </button>
              )}

              {onMakeShorter && (
                <button
                  onClick={() => {
                    onMakeShorter(message);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <Scissors className="w-4 h-4 text-amber-400" />
                  <span>Make Shorter</span>
                </button>
              )}

              {onContinue && (
                <button
                  onClick={() => {
                    onContinue();
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <Play className="w-4 h-4 text-indigo-400" />
                  <span>Continue Generation</span>
                </button>
              )}

              {onAskOtherExpert && (
                <button
                  onClick={() => {
                    onAskOtherExpert(message);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <UserPlus className="w-4 h-4 text-rose-400" />
                  <span>Ask Another Expert</span>
                </button>
              )}
            </div>
          )}

          {/* Delete Option */}
          <div className="pt-1">
            <button
              onClick={() => {
                onDelete(message.id);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium text-rose-400 hover:bg-rose-950/40 rounded-xl transition-colors"
            >
              <Trash2 className="w-4 h-4 text-rose-500" />
              <span>Delete for me</span>
            </button>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-2xl transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default MessageActionsModal;
