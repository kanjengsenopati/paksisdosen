import { useEffect, useState } from 'react';
import { BookOpen, User } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
  compactFallback?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = '',
  fallbackTitle,
  compactFallback = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    if (compactFallback) {
      return (
        <div
          className={`flex items-center justify-center bg-[#EFECE4] text-[#334155] ${containerClassName}`}
          role="img"
          aria-label={alt}
          title={fallbackTitle || alt}
        >
          <User className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] via-[#E5E1D6] to-[#DCD7C9] p-6 text-center text-[#111827] ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center border border-[#111827]/15 bg-white/70">
          <BookOpen className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
        </div>
        <p className="max-w-xs text-sm font-medium text-[#111827]">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#EFECE4] ${containerClassName}`}>
      <img
        key={src}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </div>
  );
}
