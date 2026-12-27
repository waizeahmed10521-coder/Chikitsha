import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#F1EDE5] to-[#E6DFD3] flex flex-col items-center justify-center p-6 text-center text-[#5E5A52] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-6 h-6 text-[#92400E]/60 mb-2" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-serif text-sm text-[#1A1918]/80 max-w-[220px]">
          {fallbackLabel || alt}
        </span>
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
}
