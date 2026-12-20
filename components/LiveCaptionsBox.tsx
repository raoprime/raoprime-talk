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
    if (!isMicMuted) return null;
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold ${
          darkSurface
            ? 'bg-black/55 backdrop-blur-md border border-white/15 text-white'
            : 'bg-white/95 border border-[#FEE2E2] text-[#DC2626]'
        } ${className}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
        <span>Muted</span>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-[16px] px-3.5 py-2.5 transition-colors duration-200 ${
        darkSurface
          ? 'bg-black/60 backdrop-blur-xl border border-white/15 shadow-xl'
          : `bg-white/92 border ${isAiSpeaking ? 'border-[#0255FB]/45' : 'border-[#E6E9F2]'}`
      } ${className}`}
      style={darkSurface ? undefined : { boxShadow: '0 6px 20px rgba(11, 14, 43, 0.08)' }}
    >
      <div
        ref={scrollRef}
        className={`overflow-y-auto space-y-2 text-left ${
          compact ? 'max-h-[104px]' : 'max-h-[132px]'
        }`}
      >
        {userCaption.trim() && (
          <div>
            <div
              className={`text-[10px] font-bold uppercase tracking-[0.06em] mb-0.5 ${
                darkSurface ? 'text-[#93C5FD]' : 'text-[#0255FB]/80'
              }`}
            >
              You
            </div>
            <p
              className={`text-[14px] leading-[1.36] break-words ${
                darkSurface ? 'text-white/90' : 'text-[#4B5568]'
              }`}
            >
              {userCaption}
            </p>
          </div>
        )}

        {aiCaption.trim() && (
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              {isAiSpeaking && (
                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${darkSurface ? 'bg-[#60A5FA]' : 'bg-[#0255FB]'}`} />
              )}
              <span
                className={`text-[10px] font-bold uppercase tracking-[0.06em] ${
                  darkSurface ? 'text-[#60A5FA]' : 'text-[#0255FB]'
                }`}
              >
                {personaName}
              </span>
            </div>
            <p
              className={`text-[14.5px] leading-[1.38] font-medium break-words ${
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
