import React from 'react';

export const Loader = ({ size = 'md', color = 'primary', className = '' }) => {
  const sizes = {
    xs: 'w-3.5 h-3.5 border-2',
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-10 h-10 border-3',
    xl: 'w-16 h-16 border-4',
  };

  const colors = {
    primary: 'border-blue-500/20 border-t-blue-500',
    cyan: 'border-cyan-500/20 border-t-cyan-400',
    white: 'border-white/20 border-t-white',
    current: 'border-current/20 border-t-current',
  };

  return (
    <div
      className={`inline-block rounded-full animate-spin ${sizes[size]} ${colors[color]} ${className}`}
      role="status"
      aria-label="loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export const FullScreenLoader = ({ text = 'Loading...' }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md">
      <Loader size="xl" color="primary" />
      {text && <p className="mt-4 text-sm font-medium text-slate-300 animate-pulse">{text}</p>}
    </div>
  );
};
