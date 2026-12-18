import React, { useEffect, useState } from 'react';
import { Gauge, Sparkles } from 'lucide-react';
import { Persona } from '../types';
import {
  getPersonaDailyLimit,
  getPersonaRemainingQuota,
  getPersonaUsedToday,
  USAGE_LIMIT_UPDATED_EVENT,
} from '../services/usageLimitService';

interface PersonaUsageCardProps {
  persona: Persona;
  surface?: 'app' | 'surface';
  className?: string;
}

const PersonaUsageCard: React.FC<PersonaUsageCardProps> = ({
  persona,
  surface = 'app',
  className = '',
}) => {
  const [, setUsageTick] = useState(0);

  useEffect(() => {
    const sync = () => setUsageTick((t) => t + 1);
    window.addEventListener(USAGE_LIMIT_UPDATED_EVENT, sync);
    return () => window.removeEventListener(USAGE_LIMIT_UPDATED_EVENT, sync);
  }, []);

  const dailyLimit = getPersonaDailyLimit(persona);
  const usedToday = getPersonaUsedToday(persona.id);
  const remaining = getPersonaRemainingQuota(persona);
  const ratio = dailyLimit > 0 ? Math.max(0, Math.min(1, remaining / dailyLimit)) : 0;
  const percentLeft = Math.round(ratio * 100);
  const isDeepSeek = persona.modelProvider === 'deepseek';

  const statusTone =
    remaining <= 0
      ? {
          text: 'text-red-400',
          bar: 'bg-red-500',
          badge: 'bg-red-500/12 text-red-400 border-red-500/25',
          label: 'Limit Reached',
        }
      : remaining <= 8
      ? {
          text: 'text-amber-400',
          bar: 'bg-amber-500',
          badge: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
          label: 'Running Low',
        }
      : isDeepSeek
      ? {
          text: 'text-blue-400',
          bar: 'bg-blue-500',
          badge: 'bg-blue-500/12 text-blue-400 border-blue-500/25',
          label: 'DeepSeek Engine',
        }
      : {
          text: 'text-emerald-400',
          bar: 'bg-emerald-500',
          badge: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
          label: 'Gemini Engine',
        };

  const cardBg = surface === 'surface' ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-app)]';
  const trackBg = surface === 'surface' ? 'bg-[var(--bg-app)]' : 'bg-[var(--bg-surface-hover)]';

  return (
    <div
      className={`rounded-2xl ${cardBg} border border-[var(--border-subtle)] p-3.5 space-y-2.5 ${className}`}
      data-testid="persona-daily-usage-card"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <Gauge className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
          <span>Daily Usage Limit</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusTone.badge}`}
        >
          {isDeepSeek && <Sparkles className="w-3 h-3" strokeWidth={2} />}
          <span>{statusTone.label}</span>
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono-tabular text-lg font-bold text-[var(--text-primary)] leading-none">
            {remaining}
          </span>
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            of {dailyLimit} messages left
          </span>
        </div>
        <span className={`font-mono-tabular text-xs font-bold ${statusTone.text}`}>
          {percentLeft}%
        </span>
      </div>

      <div className={`w-full h-1.5 rounded-full ${trackBg} overflow-hidden`}>
        <div
          className={`h-full rounded-full ${statusTone.bar} transition-all duration-300`}
          style={{ width: `${percentLeft}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-0.5">
        <span className="font-mono-tabular">
          Used today: <strong className="text-[var(--text-secondary)] font-semibold">{usedToday}</strong>
        </span>
        <span>Resets daily at midnight</span>
      </div>
    </div>
  );
};

export default PersonaUsageCard;
