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
          bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
          dot: 'bg-emerald-400'
        };
      case 'Ringing':
        return {
          bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse',
          dot: 'bg-amber-400 ring-4 ring-amber-400/30'
        };
      case 'On Call':
        return {
          bg: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
          dot: 'bg-blue-400 ring-2 ring-blue-400/30'
        };
      case 'ACW':
      case 'Wrap-up':
        return {
          bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
          dot: 'bg-purple-400'
        };
      case 'Paused':
      case 'Break':
        return {
          bg: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
          dot: 'bg-orange-400'
        };
      case 'Offline':
      case 'Disabled':
        return {
          bg: 'bg-slate-700/40 text-slate-400 border-slate-600/30',
          dot: 'bg-slate-500'
        };
      case 'Connected':
        return {
          bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
          dot: 'bg-emerald-400'
        };
      case 'Missed':
      case 'Abandoned':
      case 'Rejected':
      case 'Failed':
      case 'Critical':
        return {
          bg: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
          dot: 'bg-rose-400 animate-ping'
        };
      case 'In Progress':
        return {
          bg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
          dot: 'bg-cyan-400'
        };
      case 'High':
        return {
          bg: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          dot: 'bg-amber-400'
        };
      case 'Medium':
      case 'Info':
        return {
          bg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
          dot: 'bg-sky-400'
        };
      default:
        return {
          bg: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
          dot: 'bg-indigo-400'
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
