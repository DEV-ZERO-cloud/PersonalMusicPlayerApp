import React, { useState } from 'react';

interface ResonanceImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const ResonanceImage: React.FC<ResonanceImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#1f1f23] via-[#131317] to-[#005321]/50 text-[#6fff91] ${className}`}
      >
        <svg viewBox="0 0 48 48" className="w-1/2 h-1/2 opacity-80" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" />
          <circle cx="24" cy="24" r="10" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" />
          <circle cx="24" cy="24" r="3" fill="currentColor" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
