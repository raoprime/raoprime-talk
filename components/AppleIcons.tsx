import React from 'react';

interface IconProps {
  active?: boolean;
  className?: string;
}

export const AppleChatsIcon: React.FC<IconProps> = ({ active, className = 'w-6 h-6' }) =>
  active ? (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5C6.201 2.5 1.5 6.462 1.5 11.35c0 2.557 1.287 4.86 3.35 6.47-.193 1.38-.828 2.685-1.72 3.553a.75.75 0 0 0 .56 1.287c2.164-.126 4.027-.91 5.29-1.787.957.213 1.972.327 3.02.327 5.799 0 10.5-3.962 10.5-8.85S17.799 2.5 12 2.5Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3C6.753 3 2.5 6.694 2.5 11.25c0 2.383 1.164 4.53 3.03 6.038-.154 1.158-.67 2.262-1.45 3.012 1.88-.12 3.493-.804 4.588-1.564.99.267 2.044.414 3.332.414 5.247 0 9.5-3.694 9.5-8.25S17.247 3 12 3Z" />
    </svg>
  );

export const AppleThoughtsIcon: React.FC<IconProps> = ({ active, className = 'w-6 h-6' }) =>
  active ? (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7ZM9.5 20a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-5Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 18h6M10 21h4M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );

export const AppleCallsIcon: React.FC<IconProps> = ({ active, className = 'w-6 h-6' }) =>
  active ? (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );

export const AppleDirectoryIcon: React.FC<IconProps> = ({ active, className = 'w-6 h-6' }) =>
  active ? (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.93 6.07-2.06 5.8a1 1 0 0 1-.61.61l-5.8 2.06a.4.4 0 0 1-.51-.51l2.06-5.8a1 1 0 0 1 .61-.61l5.8-2.06a.4.4 0 0 1 .51.51Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );

export const AppleDocsIcon: React.FC<IconProps> = ({ active, className = 'w-6 h-6' }) =>
  active ? (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-1 7V3.5L18.5 9H13Zm-4 4h6a.75.75 0 0 1 0 1.5H9A.75.75 0 0 1 9 13Zm0 3.5h6a.75.75 0 0 1 0 1.5H9a.75.75 0 0 1 0-1.5Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2Z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="9" y1="13" x2="15" y2="13" />
      <line x1="9" y1="17" x2="15" y2="17" />
    </svg>
  );

export const ApplePinIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.24 3.56a1.25 1.25 0 0 0-1.77 0l-1.95 1.95a1.5 1.5 0 0 1-1.36.41l-2.69-.54a1.5 1.5 0 0 0-1.35.41l-.88.88a1 1 0 0 0 0 1.41l3.66 3.66-5.22 5.22a.75.75 0 0 0-.2.38l-.56 2.81a.5.5 0 0 0 .59.59l2.81-.56a.75.75 0 0 0 .38-.2l5.22-5.22 3.66 3.66a1 1 0 0 0 1.41 0l.88-.88a1.5 1.5 0 0 0 .41-1.35l-.54-2.69a1.5 1.5 0 0 1 .41-1.36l1.95-1.95a1.25 1.25 0 0 0 0-1.77l-4.2-4.2Z" />
  </svg>
);
