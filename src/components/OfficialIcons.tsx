import React from 'react';

export function WhatsAppOfficialIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.01 3.2C8.94 3.2 3.2 8.93 3.2 16c0 2.26.59 4.46 1.71 6.4L3.08 29l6.77-1.78a12.76 12.76 0 0 0 6.16 1.58h.01c7.06 0 12.8-5.73 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.73 12.73 0 0 0 16.01 3.2Zm7.46 18.17c-.32.9-1.85 1.72-2.55 1.83-.66.1-1.5.14-2.42-.15-.56-.18-1.27-.42-2.18-.82-3.83-1.65-6.33-5.51-6.52-5.76-.19-.26-1.55-2.06-1.55-3.93 0-1.87.98-2.79 1.33-3.17.35-.38.76-.48 1.02-.48.25 0 .51 0 .73.01.24.01.55-.09.86.65.32.77 1.09 2.66 1.18 2.86.1.19.16.42.03.67-.13.26-.19.42-.38.64-.19.22-.4.5-.57.67-.19.19-.39.39-.17.77.22.38.99 1.63 2.13 2.64 1.46 1.3 2.7 1.71 3.08 1.9.38.19.6.16.82-.1.22-.25.95-1.11 1.21-1.49.25-.38.51-.32.86-.19.35.13 2.22 1.05 2.6 1.24.38.19.64.29.73.45.1.16.1.93-.22 1.83Z" />
    </svg>
  );
}

export function InstagramOfficialIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5.5" ry="5.5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
