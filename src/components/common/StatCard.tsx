import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string | number;
    isPositive: boolean;
    label?: string;
  };
  color?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'purple' | 'slate';
  onClick?: () => void;
  className?: string;
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'indigo',
  onClick,
  className = '',
  badge
}) => {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-500/10 dark:bg-indigo-500/10 border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400',
      iconBg: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
    },
    emerald: {
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    },
    amber: {
      bg: 'bg-amber-500/10 dark:bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40 text-amber-400',
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    },
    rose: {
      bg: 'bg-rose-500/10 dark:bg-rose-500/10 border-rose-500/20 hover:border-rose-500/40 text-rose-400',
      iconBg: 'bg-rose-500/20 text-rose-400 border-rose-500/30'
    },
    cyan: {
      bg: 'bg-cyan-500/10 dark:bg-cyan-500/10 border-cyan-500/20 hover:border-cyan-500/40 text-cyan-400',
      iconBg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
    },
    purple: {
      bg: 'bg-purple-500/10 dark:bg-purple-500/10 border-purple-500/20 hover:border-purple-500/40 text-purple-400',
      iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    },
    slate: {
      bg: 'bg-slate-800/40 border-slate-700/40 hover:border-slate-600/60 text-slate-300',
      iconBg: 'bg-slate-700/50 text-slate-300 border-slate-600/50'
    }
  };

  const scheme = colorMap[color];

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl p-5 border backdrop-blur-xl transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.99]' : ''
      } ${scheme.bg} bg-slate-900/60 dark:bg-slate-900/70 shadow-lg shadow-black/20 ${className}`}
    >
      {/* Background ambient glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl opacity-25 bg-current" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {title}
            </span>
            {badge && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {badge}
              </span>
            )}
          </div>
          <div className="text-2xl lg:text-3xl font-extrabold font-mono tracking-tight text-white dark:text-white">
            {value}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1 truncate">{subtitle}</p>
          )}
        </div>

        <div className={`p-3 rounded-xl border shrink-0 ${scheme.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {trend && (
        <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs font-medium">
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold ${
              trend.isPositive
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-rose-500/20 text-rose-400'
            }`}
          >
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          {trend.label && <span className="text-slate-400">{trend.label}</span>}
        </div>
      )}
    </div>
  );
};
