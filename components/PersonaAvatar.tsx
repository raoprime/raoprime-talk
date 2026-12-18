import React from 'react';
import { User } from 'lucide-react';
import { Persona } from '../types';

interface PersonaAvatarProps {
  persona: Pick<Persona, 'name' | 'avatar' | 'fallbackAvatar' | 'badgeTier'>;
  sizeClass?: string;
  showOnlineDot?: boolean;
  dotClass?: string;
  className?: string;
}

/**
 * Shared Persona Avatar with fallback image handling and luminous 24K Gold ring
 * for privileged `badgeTier === 'gold'` personas like Astro Baba.
 */
const PersonaAvatar: React.FC<PersonaAvatarProps> = ({
  persona,
  sizeClass = 'w-[50px] h-[50px]',
  showOnlineDot = false,
  dotClass = 'w-3 h-3 bottom-0 right-0',
  className = '',
}) => {
  const isGold = persona.badgeTier === 'gold';

  return (
    <div className={`relative shrink-0 ${className}`}>
      <div
        className={`rounded-full ${
          isGold
            ? 'p-[2.5px] bg-gradient-to-tr from-amber-600 via-yellow-300 to-amber-500 shadow-[0_0_14px_rgba(245,158,11,0.42)]'
            : ''
        }`}
      >
        <div
          className={`rounded-full ${isGold ? 'p-[1.5px] bg-[var(--bg-surface)]' : ''}`}
        >
          <div
            className={`${sizeClass} rounded-full bg-[var(--bg-input)] flex items-center justify-center overflow-hidden ${
              isGold ? 'border border-amber-400/30' : 'border border-[var(--border-subtle)]'
            } relative`}
          >
            <User className="w-1/2 h-1/2 text-[var(--text-muted)] absolute" />
            {persona.avatar && (
              <img
                src={persona.avatar}
                alt={persona.name}
                className="w-full h-full object-cover relative z-10"
                onError={(e) => {
                  if (persona.fallbackAvatar && e.currentTarget.src !== persona.fallbackAvatar) {
                    e.currentTarget.src = persona.fallbackAvatar;
                  } else {
                    e.currentTarget.style.display = 'none';
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
      {showOnlineDot && (
        <span
          className={`absolute rounded-full bg-[var(--success)] border-2 border-[var(--bg-surface)] z-20 ${dotClass}`}
        />
      )}
    </div>
  );
};

export default PersonaAvatar;
