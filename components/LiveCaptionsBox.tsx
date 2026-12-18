import React, { useEffect, useRef } from 'react';

interface LiveCaptionsBoxProps {
  personaName: string;
  userCaption: string;
  aiCaption: string;
  isAiSpeaking: boolean;
  isMicMuted: boolean;
  compact?: boolean;
  className?: string;
}

const LiveCaptionsBox: React.FC<LiveCaptionsBoxProps> = ({
  personaName,
  userCaption,
  aiCaption,
  isAiSpeaking,
  isMicMuted,
  compact = false,
  className = '',
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const hasCaptions = Boolean(userCaption.trim() || aiCaption.trim());

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !hasCaptions) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [userCaption, aiCaption, hasCaptions]);

  if (!hasCaptions) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B1019]/85 backdrop-blur-xl border border-white/[0.12] text-[12px] text-zinc-300 shadow-lg ${className}`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isMicMuted ? 'bg-red-400' : 'bg-[#25D366]'
          }`}
        />
        <span>
          {isMicMuted
            ? 'Mic muted · Tap Mic to speak'
            : 'Live captions ready · Speak naturally'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-[20px] bg-gradient-to-b from-[#0D1422]/90 to-[#070B13]/95 backdrop-blur-2xl border transition-colors duration-200 px-3.5 py-2.5 shadow-2xl ${
        isAiSpeaking
          ? 'border-[#0A84FF]/65 shadow-[0_0_24px_rgba(10,132,255,0.18)]'
          : 'border-white/[0.14]'
      } ${className}`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isAiSpeaking ? 'bg-[#0A84FF] animate-pulse' : 'bg-[#25D366]'
            }`}
          />
          <span
            className={`text-[11px] font-semibold tracking-wide ${
              isAiSpeaking ? 'text-[#93C5FD]' : 'text-zinc-400'
            }`}
          >
            {isAiSpeaking ? `${personaName} · Speaking` : 'Live Captions'}
          </span>
        </div>
        {isMicMuted && (
          <span className="text-[10.5px] font-medium text-red-300">Muted</span>
        )}
      </div>

      <div
        ref={scrollRef}
        className={`overflow-y-auto pr-1 space-y-1.5 text-left ${
          compact ? 'max-h-28' : 'max-h-36'
        }`}
      >
        {userCaption.trim() && (
          <div className="flex items-start gap-2 rounded-xl bg-white/[0.07] px-2.5 py-1.5">
            <span className="text-[11px] font-bold text-[#60A5FA] shrink-0 pt-0.5">
              You
            </span>
            <p className="text-[12.5px] leading-[1.4] text-zinc-200 break-words">
              {userCaption}
            </p>
          </div>
        )}

        {aiCaption.trim() && (
          <p
            className={`${
              compact ? 'text-[13.5px]' : 'text-[14.5px]'
            } leading-[1.45] font-medium text-slate-50 break-words`}
          >
            {aiCaption}
          </p>
        )}
      </div>
    </div>
  );
};

export default LiveCaptionsBox;
