import React from 'react';
import { Settings, Plus, Mic, Send, Home, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';

export const OrigamiBirdSvg: React.FC<{ className?: string; showTrail?: boolean }> = ({ className = '', showTrail = true }) => (
  <svg viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    {showTrail && (
      <path
        d="M2 104 C 48 76, 86 60, 128 52 L 124 72 C 78 82, 36 98, 2 108 Z"
        fill="url(#rp_trail_grad)"
      />
    )}
    <g transform={showTrail ? 'translate(82, 6)' : 'translate(44, 10)'}>
      <polygon points="8,76 48,48 30,32" fill="#053DF5" />
      <polygon points="2,12 52,24 46,44" fill="url(#rp_wing_grad)" />
      <polygon points="28,2 56,26 42,29" fill="#053DF5" />
      <polygon points="28,40 54,22 72,49 46,56" fill="url(#rp_body_grad)" />
      <polygon points="46,56 72,49 40,74" fill="#053DF5" />
      <polygon points="54,22 79,18 72,49" fill="#167EFD" />
      <polygon points="77,19 92,25 76,29" fill="#053DF5" />
    </g>
    <defs>
      <linearGradient id="rp_trail_grad" x1="0" y1="100" x2="128" y2="55" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8E9CFF" stopOpacity="0" />
        <stop offset="0.55" stopColor="#8E9CFF" stopOpacity="0.34" />
        <stop offset="1" stopColor="#6C88FF" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id="rp_wing_grad" x1="2" y1="12" x2="52" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#3E94FF" />
        <stop offset="1" stopColor="#167EFD" />
      </linearGradient>
      <linearGradient id="rp_body_grad" x1="28" y1="40" x2="72" y2="49" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0E5FFB" />
        <stop offset="1" stopColor="#167EFD" />
      </linearGradient>
    </defs>
  </svg>
);

export const ApprovedRoomOutlineIcon: React.FC<{ iconKey: string; className?: string }> = ({ iconKey, className = 'w-5 h-5' }) => {
  const stroke = 'currentColor';
  switch (iconKey) {
    case 'room_study':
    case 'study':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 4L22 9L12 14L2 9L12 4Z" />
          <path d="M6 11.5V17C9 19 15 19 18 17V11.5" />
          <path d="M20.5 10V17" />
        </svg>
      );
    case 'room_health':
    case 'health':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 20s-7.5-4.6-9-9.2C1.7 6.8 4.4 4 7.6 4c1.9 0 3.4 1 4.4 2.4C13 5 14.5 4 16.4 4c3.2 0 5.9 2.8 4.6 6.8C19.5 15.4 12 20 12 20z" />
          <path d="M5.5 12h3.2l1.8-3.4 2.3 6.4 1.8-3h3.9" />
        </svg>
      );
    case 'room_tech':
    case 'tech':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8 7L3 12L8 17" />
          <path d="M16 7L21 12L16 17" />
          <path d="M13.5 5L10.5 19" />
        </svg>
      );
    case 'room_career':
    case 'career':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="3" y="7" width="18" height="13" rx="2.2" />
          <path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2" />
          <path d="M3 12.5h18" />
        </svg>
      );
    case 'room_law':
    case 'law':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 4v16" />
          <path d="M7 20h10" />
          <path d="M4.5 7.5h15" />
          <path d="M5.5 7.5L3 13.5h5L5.5 7.5z" />
          <path d="M18.5 7.5L16 13.5h5l-2.5-6z" />
        </svg>
      );
    case 'room_life':
    case 'life':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3.5 18.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
          <circle cx="16.8" cy="9.5" r="2.3" />
          <path d="M15 14c2.8-.2 5.5 1.2 5.5 4.5" />
        </svg>
      );
    case 'room_astrology':
    case 'astrology':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M11.5 3.5c.8 5.2 2.3 6.7 7.5 7.5-5.2.8-6.7 2.3-7.5 7.5-.8-5.2-2.3-6.7-7.5-7.5 5.2-.8 6.7-2.3 7.5-7.5z" />
          <circle cx="19" cy="6" r="1" fill={stroke} stroke="none" />
          <circle cx="5.5" cy="18.5" r="1" fill={stroke} stroke="none" />
        </svg>
      );
    case 'group':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="8" r="2.8" />
          <path d="M7.2 18.5c0-2.8 2.1-4.8 4.8-4.8s4.8 2 4.8 4.8" />
          <circle cx="5.5" cy="10" r="2" />
          <circle cx="18.5" cy="10" r="2" />
          <path d="M2.2 18c0-2 1.5-3.4 3.5-3.4" />
          <path d="M21.8 18c0-2-1.5-3.4-3.5-3.4" />
        </svg>
      );
    case 'exam_check':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="5" y="5" width="14" height="15.5" rx="2.2" />
          <rect x="9" y="3" width="6" height="3.5" rx="1" />
          <path d="M8.5 13l2.5 2.5 4.8-5" />
        </svg>
      );
    case 'calls':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6.6 4.5h2.9l1.2 4-2 1.8c.9 3 2.1 4.2 5.1 5.1l1.8-2 4 1.2v2.9c0 1.4-1.3 2.5-2.8 2.2C10.5 18.4 5.6 13.5 4.4 7.3 4.1 5.8 5.2 4.5 6.6 4.5z" />
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="8.5" r="3.8" />
          <path d="M5 19.5c0-3.8 3.1-6.2 7-6.2s7 2.4 7 6.2" />
        </svg>
      );
  }
};

export const RaoprimeTopBar: React.FC<{ onOpenSettings: () => void; showSettingsIcon?: boolean }> = ({ onOpenSettings, showSettingsIcon = true }) => (
  <header className="flex items-center justify-between h-[54px] px-4 shrink-0">
    <div className="flex items-center gap-2">
      <BrandLogo size={32} />
      <span className="text-[18px] font-bold tracking-[-0.02em] text-[#0B0E2B]">
        Raoprime Talk
      </span>
    </div>
    {showSettingsIcon && (
      <button
        onClick={onOpenSettings}
        aria-label="Settings"
        className="w-10 h-10 flex items-center justify-center rounded-full text-[#0B0E2B] hover:bg-black/5 transition-colors"
      >
        <Settings className="w-[23px] h-[23px]" strokeWidth={1.7} />
      </button>
    )}
  </header>
);

export const RaoprimeFloatingInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onPlusClick: () => void;
  onMicClick: () => void;
  placeholder?: string;
  readOnlyOnClick?: () => void;
}> = ({ value, onChange, onSubmit, onPlusClick, onMicClick, placeholder = 'Ask anything...', readOnlyOnClick }) => {
  const showSend = value.trim().length > 0 && !readOnlyOnClick;
  return (
    <div
      onClick={readOnlyOnClick}
      className="flex items-center h-[54px] rounded-[28px] bg-white border border-[#EEF1F8] shadow-[0_10px_28px_rgba(66,84,150,0.12)] px-2 gap-2.5"
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onPlusClick(); }}
        aria-label="Tools and attachments"
        className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5568] hover:bg-black/5"
      >
        <Plus className="w-5 h-5" strokeWidth={1.8} />
      </button>
      <span className="w-[1px] h-5 bg-[#E0E5F0] shrink-0" />
      <input
        value={value}
        readOnly={Boolean(readOnlyOnClick)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && value.trim()) onSubmit(); }}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-[15px] text-[#0B0E2B] placeholder:text-[#7D8597] cursor-text"
      />
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); if (showSend) onSubmit(); else onMicClick(); }}
        aria-label={showSend ? 'Send message' : 'Voice input'}
        className="w-10 h-10 rounded-full bg-[#0255FB] text-white flex items-center justify-center shrink-0 active:scale-95 transition-transform"
      >
        {showSend ? <Send className="w-[18px] h-[18px]" /> : <Mic className="w-5 h-5" />}
      </button>
    </div>
  );
};

export const RaoprimeIconBottomNav: React.FC<{
  active: 'home' | 'calls';
  onSelect: (tab: 'home' | 'calls') => void;
}> = ({ active, onSelect }) => (
  <nav
    aria-label="Primary navigation"
    className="flex items-center h-[58px] bg-white border-t border-[#E6E9F2] shrink-0"
    style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
  >
    <button
      type="button"
      onClick={() => onSelect('home')}
      aria-label="Home"
      className="flex-1 h-full flex items-center justify-center text-[#0B0E2B]"
    >
      <Home
        className="w-[26px] h-[26px]"
        strokeWidth={active === 'home' ? 2.2 : 1.8}
        fill={active === 'home' ? '#0356FA' : 'none'}
        color={active === 'home' ? '#0356FA' : '#0B0E2B'}
      />
    </button>
    <button
      type="button"
      onClick={() => onSelect('calls')}
      aria-label="Calls"
      className="flex-1 h-full flex items-center justify-center text-[#0B0E2B]"
    >
      <Phone
        className="w-[25px] h-[25px]"
        strokeWidth={active === 'calls' ? 2.2 : 1.8}
        fill={active === 'calls' ? '#0356FA' : 'none'}
        color={active === 'calls' ? '#0356FA' : '#0B0E2B'}
      />
    </button>
  </nav>
);
