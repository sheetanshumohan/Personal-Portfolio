import React, { forwardRef } from 'react';

export const Input = forwardRef(({
  label,
  error,
  helperText,
  type = 'text',
  isTextarea = false,
  rows = 4,
  leftIcon,
  rightIcon,
  className = '',
  id,
  name,
  required,
  ...props
}, ref) => {
  const inputId = id || name || Math.random().toString(36).substring(2, 7);

  const baseInputStyles = `w-full bg-slate-900/80 border rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 
    focus:outline-none focus:ring-2 transition-all duration-200 backdrop-blur-sm
    ${error ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20' : 'border-slate-700/80 focus:border-blue-500 focus:ring-blue-500/20'}
    ${leftIcon ? 'pl-10' : ''}
    ${rightIcon ? 'pr-10' : ''}
  `;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            {leftIcon}
          </div>
        )}

        {isTextarea ? (
          <textarea
            id={inputId}
            name={name}
            ref={ref}
            rows={rows}
            required={required}
            className={`${baseInputStyles} resize-y`}
            {...props}
          />
        ) : (
          <input
            id={inputId}
            name={name}
            type={type}
            ref={ref}
            required={required}
            className={baseInputStyles}
            {...props}
          />
        )}

        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400">
            {rightIcon}
          </div>
        )}
      </div>

      {error ? (
        <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1 font-medium">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
});

Input.displayName = 'Input';
