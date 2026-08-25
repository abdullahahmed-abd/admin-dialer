import React from 'react';
import { AgentLiveStatus, CallStatus, IssueSeverity, BreakType } from '../../types/dialer';

interface BadgeProps {
  status?: AgentLiveStatus | CallStatus | IssueSeverity | BreakType | string;
  variant?: 'status' | 'severity' | 'break' | 'outline' | 'solid';
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  status = 'Available',
  variant = 'status',
  size = 'md',
  showPulse = true,
  className = ''
}) => {
  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 font-semibold'
  };

  const getStatusStyles = () => {
    switch (status) {
      case 'Available':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30',
          dot: 'bg-emerald-500 dark:bg-emerald-400'
        };
      case 'Ringing':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-300 animate-pulse dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40',
          dot: 'bg-amber-500 ring-2 ring-amber-400/40'
        };
      case 'On Call':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30',
          dot: 'bg-blue-500 ring-2 ring-blue-400/40'
        };
      case 'ACW':
      case 'Wrap-up':
        return {
          bg: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30',
          dot: 'bg-indigo-500'
        };
      case 'Paused':
      case 'Break':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30',
          dot: 'bg-amber-500'
        };
      case 'Offline':
      case 'Disabled':
        return {
          bg: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
          dot: 'bg-slate-400'
        };
      case 'Connected':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30',
          dot: 'bg-emerald-500'
        };
      case 'Missed':
      case 'Abandoned':
      case 'Rejected':
      case 'Failed':
      case 'Critical':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30',
          dot: 'bg-rose-500 animate-ping'
        };
      case 'In Progress':
        return {
          bg: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30',
          dot: 'bg-sky-500'
        };
      case 'High':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30',
          dot: 'bg-amber-500'
        };
      case 'Medium':
      case 'Info':
        return {
          bg: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
          dot: 'bg-blue-500'
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
          dot: 'bg-slate-500'
        };
    }
  };

  const { bg, dot } = getStatusStyles();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border tracking-wide transition-all shadow-sm ${bg} ${sizeClasses[size]} ${className}`}
    >
      {showPulse && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />}
      <span className="truncate">{status}</span>
    </span>
  );
};
