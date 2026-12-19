import React, { useEffect, useRef } from 'react';

interface LiveCaptionsBoxProps {
  personaName: string;
  userCaption: string;
  aiCaption: string;
  isAiSpeaking: boolean;
  isMicMuted: boolean;
  compact?: boolean;
  darkSurface?: boolean;
  className?: string;
}

const LiveCaptionsBox: React.FC<LiveCaptionsBoxProps> = ({
  personaName,
  userCaption,
  aiCaption,
  isAiSpeaking,
  isMicMuted,
  compact = false,
  darkSurface = false,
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
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium shadow-sm ${
          darkSurface
            ? 'bg-black/55 backdrop-blur-xl border border-white/15 text-white/90'
            : 'bg-white/95 border border-[#E6E9F2] text-[#4B5568]'
        } ${className}`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isMicMuted ? 'bg-[#E55353]' : 'bg-[#22B07D]'
          }`}
        />
        <span>
          {isMicMuted
            ? 'Mic muted · Tap Mute to speak'
            : 'Live captions ready'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-[20px] px-3.5 py-3 transition-colors duration-200 ${
        darkSurface
          ? `bg-[#0B0E2B]/72 backdrop-blur-xl border ${isAiSpeaking ? 'border-[#3E94FF]/70' : 'border-white/15'} shadow-2xl`
          : `bg-white/95 border ${isAiSpeaking ? 'border-[#0255FB]/40' : 'border-[#E6E9F2]'}`
      } ${className}`}
      style={darkSurface ? undefined : { boxShadow: '0 8px 26px rgba(11, 14, 43, 0.08)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isAiSpeaking ? 'bg-[#0255FB] animate-pulse' : 'bg-[#22B07D]'
            }`}
          />
          <span
            className={`text-[12px] font-bold ${
              darkSurface ? 'text-white' : 'text-[#0B0E2B]'
            }`}
          >
            {isAiSpeaking ? `${personaName} · Speaking` : 'Live Captions'}
          </span>
        </div>
        {isMicMuted && (
          <span className={`text-[11px] font-semibold ${darkSurface ? 'text-red-300' : 'text-[#E55353]'}`}>
            Muted
          </span>
        )}
      </div>

      <div
        ref={scrollRef}
        className={`overflow-y-auto pr-0.5 space-y-1.5 text-left ${
          compact ? 'max-h-28' : 'max-h-36'
        }`}
      >
        {userCaption.trim() && (
          <div
            className={`flex items-start gap-2 rounded-xl px-2.5 py-1.5 ${
              darkSurface ? 'bg-white/10' : 'bg-[#E7F1FE]'
            }`}
          >
            <span
              className={`text-[12px] font-bold shrink-0 ${
                darkSurface ? 'text-[#93C5FD]' : 'text-[#0255FB]'
              }`}
            >
              You
            </span>
            <p
              className={`text-[13px] leading-[1.35] break-words ${
                darkSurface ? 'text-white/95' : 'text-[#0B0E2B]'
              }`}
            >
              {userCaption}
            </p>
          </div>
        )}

        {aiCaption.trim() && (
          <div
            className={`flex items-start gap-2 rounded-xl px-2.5 py-1.5 ${
              darkSurface ? 'bg-white/[0.06]' : 'bg-[#F4F3FD]'
            }`}
          >
            <span
              className={`text-[12px] font-bold shrink-0 ${
                darkSurface ? 'text-[#93C5FD]' : 'text-[#0255FB]'
              }`}
            >
              {personaName}
            </span>
            <p
              className={`text-[13px] leading-[1.35] break-words ${
                darkSurface ? 'text-white' : 'text-[#0B0E2B]'
              }`}
            >
              {aiCaption}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveCaptionsBox;
