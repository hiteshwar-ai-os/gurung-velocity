import React from 'react';

interface BrandMarkProps {
  className?: string;
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', compact = false }) => {
  return (
    <a
      href="#hero-stage"
      aria-label="Gurung Velocity Home"
      className={`group inline-flex flex-col leading-none transition-transform duration-300 hover:scale-[1.03] focus:outline-none ${className}`}
    >
      <span
        className={`font-display font-extrabold italic uppercase tracking-[-0.01em] text-white ${
          compact ? 'text-lg' : 'text-xl sm:text-2xl'
        }`}
        style={{ textShadow: '0 2px 14px rgba(0, 0, 0, 0.45)' }}
      >
        GURUNG
      </span>
      <span
        className={`self-end font-display font-semibold italic uppercase tracking-[0.28em] text-white ${
          compact ? 'text-[9px] mt-0.5' : 'text-[10px] sm:text-[11px] mt-0.5'
        }`}
        style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.45)' }}
      >
        VELOCITY
      </span>
    </a>
  );
};
