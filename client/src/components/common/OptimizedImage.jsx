import React, { useState } from 'react';

/**
 * Cloudinary URL optimizer
 */
export const getOptimizedImageUrl = (url, { width = 800, quality = 'auto' } = {}) => {
  if (!url || typeof url !== 'string') return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    const parts = url.split('/upload/');
    return `${parts[0]}/upload/f_auto,q_${quality},w_${width}/${parts[1]}`;
  }
  return url;
};

/**
 * Resilient, accessible image component with skeleton placeholder & fallback
 */
export const OptimizedImage = ({
  src,
  alt = 'Portfolio Image',
  className = '',
  width = 800,
  fallbackText = 'KA',
  aspectRatio = 'aspect-video',
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const optimizedSrc = getOptimizedImageUrl(src, { width });

  if (!src || error) {
    return (
      <div
        className={`w-full ${aspectRatio} bg-slate-900 border border-slate-800 rounded-xl flex flex-col items-center justify-center text-slate-500 font-mono text-xs ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-xl font-bold text-slate-600 mb-1">{fallbackText}</span>
        <span className="text-[10px] text-slate-600">Asset Preview</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${aspectRatio} ${className}`}>
      {/* Loading Skeleton Shimmer */}
      {!loaded && (
        <div className="absolute inset-0 bg-slate-900 animate-pulse flex items-center justify-center">
          <span className="text-xs font-mono text-slate-600">Loading media...</span>
        </div>
      )}

      <img
        src={optimizedSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
