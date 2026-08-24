import React from 'react';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  glow = false,
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl p-6 transition-all duration-300 border
        ${glow ? 'bg-background-card border-border-glow shadow-glow-primary' : 'glass-panel'}
        ${hoverEffect ? 'hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-glow-primary cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};
