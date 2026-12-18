import React, { useEffect, useState } from 'react';
import { Radio, Check } from 'lucide-react';
import {
  formatLiveSeconds,
  getLiveTierRemainingSeconds,
  getSelectedLiveTier,
  LIVE_TIER_CONFIGS,
  LIVE_TIER_UPDATED_EVENT,
  LiveModelTier,
  setSelectedLiveTier,
} from '../services/liveModelService';

interface LiveEngineSelectorCardProps {
  surface?: 'app' | 'surface';
  className?: string;
}

const TIER_ORDER: LiveModelTier[] = [1, 2, 3];

const LiveEngineSelectorCard: React.FC<LiveEngineSelectorCardProps> = ({
  surface = 'app',
  className = '',
}) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const sync = () => setTick((t) => t + 1);
    window.addEventListener(LIVE_TIER_UPDATED_EVENT, sync);
    return () => window.removeEventListener(LIVE_TIER_UPDATED_EVENT, sync);
  }, []);

  const selectedTier = getSelectedLiveTier();
  const cardBg = surface === 'surface' ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-app)]';
  const trackBg = surface === 'surface' ? 'bg-[var(--bg-app)]' : 'bg-[var(--bg-surface-hover)]';

  return (
    <div
      className={`rounded-2xl ${cardBg} border border-[var(--border-subtle)] p-3.5 space-y-2.5 ${className}`}
      data-testid="live-voice-engine-card"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <Radio className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
          <span>Voice Call Engine</span>
        </span>
        <span className="text-[11px] font-medium text-[var(--text-muted)]">
          Auto-fallback → 1
        </span>
      </div>

      <div className="space-y-2">
        {TIER_ORDER.map((tier) => {
          const cfg = LIVE_TIER_CONFIGS[tier];
          const remaining = getLiveTierRemainingSeconds(tier);
          const isExhausted = remaining !== null && remaining <= 0;
          const isSelected = selectedTier === tier;
          const progressPct =
            cfg.freeSeconds && remaining !== null
              ? Math.round((remaining / cfg.freeSeconds) * 100)
              : 100;

          return (
            <button
              key={tier}
              type="button"
              disabled={isExhausted}
              onClick={() => setSelectedLiveTier(tier)}
              className={`w-full text-left rounded-xl px-3 py-2.5 border transition-all ios-press ${
                isSelected
                  ? 'bg-blue-500/10 border-blue-500/45'
                  : isExhausted
                  ? 'bg-transparent border-[var(--border-subtle)] opacity-45 cursor-not-allowed'
                  : 'bg-transparent border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {tier}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {cfg.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {cfg.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {remaining === null ? (
                    <span className="text-[11px] font-medium text-emerald-400">
                      Unlimited
                    </span>
                  ) : isExhausted ? (
                    <span className="text-[11px] font-semibold text-zinc-500">
                      Used
                    </span>
                  ) : (
                    <span className="font-mono-tabular text-[11px] font-semibold text-blue-400">
                      {formatLiveSeconds(remaining)} left
                    </span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-400" strokeWidth={2.4} />}
                </div>
              </div>

              {cfg.freeSeconds !== null && (
                <div className={`mt-2 w-full h-1 rounded-full ${trackBg} overflow-hidden`}>
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isExhausted ? 'bg-zinc-600' : 'bg-blue-500'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-0.5">
        1 min free each for 2 &amp; 3. Call screen shows 1, 2 or 3 only and switches back to 1 automatically when finished.
      </p>
    </div>
  );
};

export default LiveEngineSelectorCard;
