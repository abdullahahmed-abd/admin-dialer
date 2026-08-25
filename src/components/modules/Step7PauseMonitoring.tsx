import React, { useState } from 'react';
import {
  Coffee,
  Clock,
  User,
  Filter,
  Search,
  Download,
  AlertOctagon,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { BreakType } from '../../types/dialer';
import { formatDuration, formatSecondsToWords } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

const BREAK_TYPES: BreakType[] = [
  'Tea',
  'Lunch',
  'Bio',
  'Training',
  'Meeting',
  'Technical Issue',
  'Other'
];

export const Step7PauseMonitoring: React.FC = () => {
  const { breaks, setSelectedTab, forceResumeAgent, triggerSimulatedBreak } = useDialer();
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Completed'>('ALL');
  const [search, setSearch] = useState('');

  const filteredBreaks = breaks.filter(b => {
    const matchType = selectedType === 'ALL' || b.breakType === selectedType;
    const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const matchSearch = b.agentName.toLowerCase().includes(search.toLowerCase());
    return matchType && matchStatus && matchSearch;
  });

  // Aggregates
  const totalBreaks = breaks.length;
  const totalBreakSeconds = breaks.reduce((acc, b) => acc + b.durationSeconds, 0);
  const avgBreakDuration = Math.round(totalBreakSeconds / Math.max(1, totalBreaks));
  const maxBreakDuration = Math.max(...breaks.map(b => b.durationSeconds), 0);

  const handleExport = () => {
    const data = filteredBreaks.map(b => ({
      'Agent Name': b.agentName,
      'Break Type': b.breakType,
      'Start Time': b.startTime,
      'End Time': b.endTime || 'In Progress',
      'Duration': formatDuration(b.durationSeconds),
      'Status': b.status,
      'Exceeds Threshold': b.exceedsThreshold ? 'YES' : 'NO',
      'Campaign': b.campaign
    }));
    exportToExcel(data, 'Pause_Break_Monitoring_Step7');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
              STEP 7 — PAUSE / BREAK MONITORING
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              7 Dedicated Break Categories
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Agent Shift Breaks & Rest Interval Audits
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time tracking of Tea, Lunch, Bio, Training, Meeting, Technical Issue, and Other pause reasons.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => triggerSimulatedBreak(undefined, 'Tea')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Simulate Agent Break</span>
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-all shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Break Logs</span>
          </button>
        </div>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">Total Breaks Taken</span>
          <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">{totalBreaks}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Across entire floor</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">Total Break Time</span>
          <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">{formatSecondsToWords(totalBreakSeconds)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Combined pause duration</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-indigo-400">Average Break Duration</span>
          <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">{formatDuration(avgBreakDuration)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Avg time per break</span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-500/30 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Maximum Break Duration</span>
          <div className="text-3xl font-bold font-mono text-rose-700 dark:text-rose-400 mt-1">{formatDuration(maxBreakDuration)}</div>
          <span className="text-[10px] text-rose-600 dark:text-rose-300 font-semibold cursor-pointer underline" onClick={() => setSelectedTab('step-8')}>
            Configure Excessive Alerts (Step 8) &rarr;
          </span>
        </div>
      </div>

      {/* 7 Break Categories Visual Grid */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          7 Monitored Break Classifications
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {BREAK_TYPES.map(type => {
            const count = breaks.filter(b => b.breakType === type).length;
            const isSelected = selectedType === type;

            return (
              <button
                key={type}
                onClick={() => setSelectedType(isSelected ? 'ALL' : type)}
                className={`p-3 rounded-xl border text-left transition-all shadow-2xs ${
                  isSelected
                    ? 'bg-amber-50 border-amber-400 text-amber-900 dark:bg-amber-500/20 dark:border-amber-500 dark:text-white'
                    : 'bg-white dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-amber-300 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="text-xs font-semibold truncate">{type}</div>
                <div className="text-lg font-mono font-bold text-amber-600 dark:text-amber-400 mt-1">{count}</div>
                <div className="text-[10px] text-slate-400">Logged Breaks</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Break Logs Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by agent name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as 'ALL' | 'Active' | 'Completed')}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">All States</option>
              <option value="Active">Active Break (Live)</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3">Break Type</th>
                <th className="py-3 px-3 text-center">Start Time</th>
                <th className="py-3 px-3 text-center">End Time</th>
                <th className="py-3 px-3 text-center">Live Duration</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {filteredBreaks.map(b => (
                <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white">{b.agentName}</td>

                  <td className="py-3.5 px-3 font-sans">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20">
                      {b.breakType}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300">{b.startTime}</td>
                  <td className="py-3.5 px-3 text-center text-slate-400">{b.endTime || 'In Progress'}</td>

                  <td className="py-3.5 px-3 text-center font-bold text-slate-900 dark:text-white">
                    {formatDuration(b.durationSeconds)}
                  </td>

                  <td className="py-3.5 px-3 font-sans">
                    {b.status === 'Active' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                        Active
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Completed</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-right font-sans">
                    {b.status === 'Active' && (
                      <button
                        onClick={() => forceResumeAgent(b.agentId)}
                        className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-[11px] shadow-xs transition-all"
                      >
                        Force Resume
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
