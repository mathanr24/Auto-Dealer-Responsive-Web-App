import { useState, useEffect } from 'react';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}

const FALLBACK_SRC = '/icons/vehicle-fallback.svg';

export function SafeImage({
  src,
  alt,
  className = 'vehicle-card-media',
  width = 320,
  height = 200,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const effectiveSrc = !src || hasError ? FALLBACK_SRC : src;
  const effectiveAlt = !src || hasError ? `${alt} (default illustration)` : alt;

  return (
    <img
      src={effectiveSrc}
      alt={effectiveAlt}
      className={className}
      width={width}
      height={height}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}
