import React, { useId } from 'react';

interface VerifiedBadgeProps {
  size?: string;
  variant?: 'blue' | 'gold';
  className?: string;
}

/**
 * Crisp WhatsApp / Instagram-style filled verified checkmark badge,
 * with luminous 24K Vedic Gold seal variant for privileged personas.
 */
export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  size = 'w-4 h-4',
  variant = 'blue',
  className = '',
}) => {
  const gradId = useId();
  const isGold = variant === 'gold';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${size} shrink-0 inline-block ${isGold ? 'drop-shadow-[0_0_6px_rgba(245,158,11,0.55)]' : ''} ${className}`}
      aria-label={isGold ? 'Gold Verified' : 'Verified'}
    >
      {isGold && (
        <defs>
          <linearGradient id={gradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M12 2L14.48 3.92L17.6 3.55L18.74 6.48L21.67 7.62L21.3 10.74L23.22 13.22L21.3 15.7L21.67 18.82L18.74 19.96L17.6 22.89L14.48 22.52L12 24.44L9.52 22.52L6.4 22.89L5.26 19.96L2.33 18.82L2.7 15.7L0.78 13.22L2.7 10.74L2.33 7.62L5.26 6.48L6.4 3.55L9.52 3.92L12 2Z"
        transform="translate(0 -1.2) scale(1 0.98)"
        fill={isGold ? `url(#${gradId})` : '#00A884'}
      />
      <path
        d="M8.8 12.2L10.95 14.35L15.4 9.7"
        stroke={isGold ? '#1A1100' : '#FFFFFF'}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default VerifiedBadge;
