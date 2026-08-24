import React from 'react';
import { 
  HiCheckCircle, 
  HiExclamationCircle, 
  HiInformationCircle, 
  HiX 
} from 'react-icons/hi';

export const Toast = ({ id, type = 'info', message, onClose }) => {
  const getStyles = () => {
    switch (type) {
      case 'success':
        return {
          border: 'border-emerald-500/40',
          bg: 'bg-slate-900/90 text-emerald-300',
          icon: <HiCheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
        };
      case 'error':
        return {
          border: 'border-rose-500/40',
          bg: 'bg-slate-900/90 text-rose-300',
          icon: <HiExclamationCircle className="w-5 h-5 text-rose-400 shrink-0" />,
        };
      case 'warning':
        return {
          border: 'border-amber-500/40',
          bg: 'bg-slate-900/90 text-amber-300',
          icon: <HiExclamationCircle className="w-5 h-5 text-amber-400 shrink-0" />,
        };
      default:
        return {
          border: 'border-blue-500/40',
          bg: 'bg-slate-900/90 text-blue-300',
          icon: <HiInformationCircle className="w-5 h-5 text-blue-400 shrink-0" />,
        };
    }
  };

  const style = getStyles();

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${style.border} ${style.bg} backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in min-w-[280px] max-w-md`}
      role="alert"
    >
      {style.icon}
      <div className="text-sm font-medium text-slate-100 flex-1">{message}</div>
      <button
        onClick={() => onClose(id)}
        className="text-slate-400 hover:text-slate-100 p-1 rounded-lg hover:bg-white/10 transition-colors"
        aria-label="Close notification"
      >
        <HiX className="w-4 h-4" />
      </button>
    </div>
  );
};
