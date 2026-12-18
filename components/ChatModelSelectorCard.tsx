import React, { useEffect, useState } from 'react';
import { Sparkles, Check } from 'lucide-react';
import { Persona } from '../types';
import {
  CHAT_MODEL_OPTIONS,
  CHAT_MODEL_UPDATED_EVENT,
  getChatModelForPersona,
  setChatModelForPersona,
} from '../services/chatModelService';

interface ChatModelSelectorCardProps {
  persona: Persona;
  surface?: 'app' | 'surface';
  className?: string;
}

const ChatModelSelectorCard: React.FC<ChatModelSelectorCardProps> = ({
  persona,
  surface = 'app',
  className = '',
}) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const sync = () => setTick((t) => t + 1);
    window.addEventListener(CHAT_MODEL_UPDATED_EVENT, sync);
    return () => window.removeEventListener(CHAT_MODEL_UPDATED_EVENT, sync);
  }, []);

  if (persona.modelProvider === 'deepseek') {
    return null;
  }

  const activeModelId = getChatModelForPersona(persona.id);
  const cardBg = surface === 'surface' ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-app)]';

  return (
    <div
      className={`rounded-2xl ${cardBg} border border-[var(--border-subtle)] p-3.5 space-y-2.5 ${className}`}
      data-testid="chat-model-selector-card"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <Sparkles className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
          <span>Chat Model</span>
        </span>
        <span className="text-[11px] font-medium text-[var(--text-muted)]">
          Auto-fallback enabled
        </span>
      </div>

      <div className="space-y-1.5">
        {CHAT_MODEL_OPTIONS.map((opt) => {
          const isSelected = activeModelId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setChatModelForPersona(persona.id, opt.id)}
              className={`w-full text-left rounded-xl px-3 py-2 border transition-all ios-press flex items-center justify-between gap-2.5 ${
                isSelected
                  ? 'bg-blue-500/10 border-blue-500/45'
                  : 'bg-transparent border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {opt.label}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-[var(--bg-surface-hover)] text-[var(--text-muted)]'
                    }`}
                  >
                    {opt.badge}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                  {opt.subtitle}
                </p>
              </div>
              {isSelected && <Check className="w-4 h-4 text-blue-400 shrink-0" strokeWidth={2.4} />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ChatModelSelectorCard;
