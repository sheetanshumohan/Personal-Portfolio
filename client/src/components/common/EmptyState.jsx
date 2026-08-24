import React from 'react';
import { Button } from './Button.jsx';
import { HiOutlineFolderOpen } from 'react-icons/hi';

export const EmptyState = ({
  icon,
  title = 'No records found',
  description = 'Get started by creating your first entry.',
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div className={`p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 space-y-4 ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700/80 mx-auto flex items-center justify-center text-slate-400">
        {icon || <HiOutlineFolderOpen className="w-6 h-6" />}
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">{description}</p>
      </div>
      {actionText && onAction && (
        <div className="pt-2">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionText}
          </Button>
        </div>
      )}
    </div>
  );
};
