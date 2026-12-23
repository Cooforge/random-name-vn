interface BrandIconProps {
  className?: string;
}

/**
 * Crimson lacquer seal emblem featuring a minimalist Vietnamese lotus & subtle gold frame.
 */
export function BrandIcon({ className = 'h-8 w-8' }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sealBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#BE123C" />
          <stop offset="55%" stopColor="#9F1239" />
          <stop offset="100%" stopColor="#6D0E2B" />
        </linearGradient>
        <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="50%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="petalIvory" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFE4E6" />
        </linearGradient>
      </defs>

      {/* Rounded lacquer seal base */}
      <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#sealBg)" />

      {/* Delicate inner antique-gold frame */}
      <rect
        x="7"
        y="7"
        width="50"
        height="50"
        rx="11"
        fill="none"
        stroke="url(#goldStroke)"
        strokeWidth="1.6"
        strokeOpacity="0.88"
      />

      {/* Symmetrical stylized Vietnamese lotus petals */}
      <path
        d="M32 14C37.5 22 39 31.5 32 41C25 31.5 26.5 22 32 14Z"
        fill="url(#petalIvory)"
      />
      <path
        d="M32 41C22.5 39 16 33.5 14 25.5C21.5 26.5 27.5 31.5 32 41Z"
        fill="url(#petalIvory)"
        fillOpacity="0.92"
      />
      <path
        d="M32 41C41.5 39 48 33.5 50 25.5C42.5 26.5 36.5 31.5 32 41Z"
        fill="url(#petalIvory)"
        fillOpacity="0.92"
      />

      {/* Subtle gold crown star & lotus base arc */}
      <circle cx="32" cy="11.8" r="1.6" fill="#FDE68A" />
      <path
        d="M21 46.5C24.5 44.2 28.2 43.2 32 43.2C35.8 43.2 39.5 44.2 43 46.5"
        fill="none"
        stroke="url(#goldStroke)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="49.5" r="2" fill="url(#goldStroke)" />
    </svg>
  );
}
