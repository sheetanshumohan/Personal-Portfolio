import React, { useState } from 'react';
import { HiX, HiPlus } from 'react-icons/hi';

export const MultiTagInput = ({
  label,
  tags = [],
  onChange,
  placeholder = 'Type and press Enter to add...',
  helperText,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const addTag = () => {
    const trimmed = inputValue.trim().replace(/^,+|,+$/g, '');
    if (trimmed && !tags.includes(trimmed)) {
      onChange?.([...tags, trimmed]);
      setInputValue('');
    }
  };

  const removeTag = (indexToRemove) => {
    onChange?.(tags.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
          {label}
        </label>
      )}

      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all space-y-2">
        {/* Render tags */}
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => removeTag(idx)}
                className="text-blue-400 hover:text-white p-0.5 rounded transition-colors"
                aria-label={`Remove ${tag}`}
              >
                <HiX className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>

        {/* Input box */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={tags.length === 0 ? placeholder : 'Add another item...'}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={addTag}
            disabled={!inputValue.trim()}
            className="p-1 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 disabled:opacity-40 disabled:hover:text-slate-400 transition-colors"
            aria-label="Add tag"
          >
            <HiPlus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {helperText && <p className="text-xs text-slate-400">{helperText}</p>}
    </div>
  );
};
