import React from 'react';
import { IncomingCallData } from '../types';
import { Phone, PhoneOff, Video, BadgeCheck, Sparkles, Shield } from 'lucide-react';

interface IncomingCallProps {
  incomingCall: IncomingCallData;
  onAccept: () => void;
  onDecline: () => void;
}

const IncomingCall: React.FC<IncomingCallProps> = ({
  incomingCall,
  onAccept,
  onDecline
}) => {
  const { persona, type, reason } = incomingCall;

  return (
    <div 
      id="incoming-call-overlay"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[200] pointer-events-auto flex flex-col justify-between bg-black text-white max-w-md mx-auto overflow-hidden select-none animate-ios-fade-in"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 25%, ${persona.avatarColor || '#007AFF'}28 0%, #000000 80%)`
      }}
    >
      {/* Top Bar / Status */}
      <div className="pt-[calc(env(safe-area-inset-top)+1.5rem)] px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.08] text-[12px] font-medium text-white/80">
          <Shield className="w-3.5 h-3.5 text-[#34C759]" />
          <span>Encrypted Call</span>
        </div>
        
        {type === 'video' ? (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#007AFF]/20 backdrop-blur-xl border border-[#007AFF]/30 text-[12px] font-medium text-[#007AFF]">
            <Video className="w-3.5 h-3.5 text-[#007AFF]" />
            <span>FaceTime HD</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.08] text-[12px] font-medium text-white/80">
            <Phone className="w-3.5 h-3.5 text-[#34C759]" />
            <span>Audio Call</span>
          </div>
        )}
      </div>

      {/* Center: Avatar, Ripple & Caller ID */}
      <div className="flex flex-col items-center justify-center px-6 text-center space-y-6 z-10">
        {/* Glowing Ripple Avatar Container */}
        <div className="relative flex items-center justify-center">
          {/* Animated Pulsing Rings */}
          <div className="absolute w-44 h-44 rounded-full bg-[#007AFF]/15 animate-ping opacity-50" />
          <div className="absolute w-36 h-36 rounded-full bg-[#007AFF]/20 animate-pulse" />
          
          <div className="relative w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-[#007AFF] to-[#5856D6] shadow-[0_10px_40px_rgba(0,122,255,0.35)]">
            <img
              src={persona.avatar}
              onError={(e) => {
                if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar;
              }}
              alt={persona.name}
              className="w-full h-full rounded-full object-cover border-2 border-black"
            />
          </div>
        </div>

        {/* Persona Details (Apple Phone Caller ID) */}
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="text-3xl font-bold text-white tracking-tight">{persona.name}</h1>
            {persona.isVerified && (
              <BadgeCheck className="w-5 h-5 fill-[#0095F6] text-white stroke-[2px]" />
            )}
          </div>
          
          <p className="text-[15px] font-normal text-[#8E8E93]">{persona.role}</p>

          {/* Call Modality Indicator */}
          <div className="pt-2 flex items-center justify-center gap-2 text-xs font-semibold text-[#007AFF]">
            {type === 'video' ? (
              <span className="tracking-wide">Incoming FaceTime Video...</span>
            ) : (
              <span className="tracking-wide text-[#34C759]">Incoming Audio Call...</span>
            )}
          </div>

          {/* Reason Badge (if provided) */}
          {reason && (
            <div className="pt-3 max-w-xs mx-auto">
              <div className="px-3.5 py-1.5 rounded-[16px] bg-white/[0.08] border border-white/[0.08] backdrop-blur-xl text-xs text-[#D1D1D6] flex items-center justify-center gap-2 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#FF9500] shrink-0" />
                <span className="truncate italic">"{reason}"</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Controls (Apple CallKit buttons) */}
      <div className="pb-[calc(env(safe-area-inset-bottom)+3rem)] px-12 flex items-center justify-around z-10">
        {/* Decline Button */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            id="incoming-call-decline-btn"
            onClick={onDecline}
            className="w-[72px] h-[72px] rounded-full bg-[#FF3B30] active:scale-90 text-white flex items-center justify-center shadow-[0_8px_28px_rgba(255,59,48,0.4)] transition-all cursor-pointer ios-press"
            aria-label="Decline Call"
          >
            <PhoneOff className="w-8 h-8 stroke-[2.2]" />
          </button>
          <span className="text-[13px] font-medium text-[#8E8E93]">Decline</span>
        </div>

        {/* Accept Button */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            id="incoming-call-accept-btn"
            onClick={onAccept}
            className="relative w-[72px] h-[72px] rounded-full bg-[#34C759] active:scale-90 text-white flex items-center justify-center shadow-[0_8px_28px_rgba(52,199,89,0.4)] transition-all cursor-pointer ios-press"
            aria-label="Accept Call"
          >
            {/* Pulsing ring around Accept button */}
            <span className="absolute inset-0 rounded-full border-2 border-[#34C759] animate-ping opacity-60 pointer-events-none" />
            {type === 'video' ? (
              <Video className="w-8 h-8 stroke-[2.2]" />
            ) : (
              <Phone className="w-8 h-8 stroke-[2.2]" />
            )}
          </button>
          <span className="text-[13px] font-semibold text-[#34C759]">Accept</span>
        </div>
      </div>
    </div>
  );
};

export default IncomingCall;
