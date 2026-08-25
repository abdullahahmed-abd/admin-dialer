import React, { useState } from 'react';
import {
  TrendingUp,
  Award,
  Zap,
  Clock,
  PhoneCall,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration, formatSecondsToWords, formatPercentage } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

export const Step11Productivity: React.FC = () => {
  const { agents } = useDialer();
  const [search, setSearch] = useState('');

  const productivityData = agents.map(agent => {
    const loginHours = Math.max(0.5, agent.totalLoginSeconds / 3600);
    const callsPerHour = +(agent.totalCalls / loginHours).toFixed(1);
    const handled = Math.max(1, agent.connectedCalls);

    const att = Math.round(agent.totalTalkSeconds / handled);
    const acw = Math.round(agent.totalAcwSeconds / handled);
    const hold = Math.round(agent.totalHoldSeconds / handled);
    const aht = att + acw + hold;

    // Productivity formula: (Active Time + Talk + ACW) / (Login - Approved Breaks)
    const effectiveDenominator = Math.max(1, agent.totalLoginSeconds - Math.min(agent.pauseSeconds, 1800));
    const productiveTime = agent.activeWorkSeconds;
    const productivityPct = Math.min(100, Math.max(10, +((productiveTime / effectiveDenominator) * 100).toFixed(1)));

    return {
      ...agent,
      callsPerHour,
      att,
      acw,
      aht,
      productivityPct
    };
  }).sort((a, b) => b.productivityPct - a.productivityPct);

  const filteredData = productivityData.filter(
    a => a.name.toLowerCase().includes(search.toLowerCase()) || a.agentId.toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = () => {
    const data = filteredData.map(a => ({
      'Rank': productivityData.indexOf(a) + 1,
      'Agent Name': a.name,
      'Agent ID': a.agentId,
      'Total Calls': a.totalCalls,
      'Connected Calls': a.connectedCalls,
      'Calls / Hour': a.callsPerHour,
      'AHT': formatDuration(a.aht),
      'ATT': formatDuration(a.att),
      'ACW': formatDuration(a.acw),
      'Missed Calls': a.missedCalls,
      'Pending Dispositions': a.pendingDispositions,
      'Pause Time': formatSecondsToWords(a.pauseSeconds),
      'Talk Time': formatSecondsToWords(a.totalTalkSeconds),
      'Login Time': a.loginTime,
      'Active Time': formatSecondsToWords(a.activeWorkSeconds),
      'Idle Time': formatSecondsToWords(a.idleSeconds),
      'Productivity %': formatPercentage(a.productivityPct)
    }));

    exportToExcel(data, 'Agent_Productivity_Matrix_Step11');
  };

  const avgFloorProductivity = Math.round(
    productivityData.reduce((acc, a) => acc + a.productivityPct, 0) / Math.max(1, productivityData.length)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
              STEP 11 — AGENT PRODUCTIVITY ENGINE
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Floor Average: {avgFloorProductivity}%
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Complete 14-Factor Agent Productivity Matrix
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Total Calls, Connected, Calls/Hour, AHT, ATT, ACW, Missed, Pending Dispositions, Pause Time, Talk Time, Login Time, Active, Idle, and Productivity %.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Productivity</span>
        </button>
      </div>

      {/* Benchmark Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-emerald-500/30 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Floor Avg Productivity</span>
          <div className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">{avgFloorProductivity}%</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Target Benchmark: 85%</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-indigo-400">Top Performer</span>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1 truncate">{productivityData[0]?.name || 'N/A'}</div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">{productivityData[0]?.productivityPct}% Score</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-cyan-400">Average Calls / Hour</span>
          <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {(productivityData.reduce((acc, a) => acc + a.callsPerHour, 0) / Math.max(1, productivityData.length)).toFixed(1)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Velocity pacing</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-purple-600 dark:text-purple-400">Total Active Hours</span>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {formatSecondsToWords(agents.reduce((acc, a) => acc + a.activeWorkSeconds, 0))}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Productive floor time</span>
        </div>
      </div>

      {/* Comprehensive 14-Factor Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            14-Factor Agent Productivity Leaderboard
          </h3>
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search agent..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-3 text-center">Rank</th>
                <th className="py-3 px-4">Agent</th>
                <th className="py-3 px-2 text-center">Calls</th>
                <th className="py-3 px-2 text-center">Connected</th>
                <th className="py-3 px-2 text-center">Calls/Hr</th>
                <th className="py-3 px-2 text-center">AHT</th>
                <th className="py-3 px-2 text-center">ATT</th>
                <th className="py-3 px-2 text-center">ACW</th>
                <th className="py-3 px-2 text-center text-rose-600 dark:text-rose-400">Missed</th>
                <th className="py-3 px-2 text-center text-amber-600 dark:text-amber-400">Pending</th>
                <th className="py-3 px-2 text-center">Pause</th>
                <th className="py-3 px-2 text-center">Talk</th>
                <th className="py-3 px-2 text-center">Active</th>
                <th className="py-3 px-2 text-center">Idle</th>
                <th className="py-3 px-4 text-right bg-emerald-50/60 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">Productivity %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {filteredData.map((agent, idx) => (
                <tr key={agent.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3 text-center font-bold text-slate-400">
                    {idx + 1 === 1 ? (
                      <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center font-bold text-[10px] mx-auto">
                        1
                      </span>
                    ) : idx + 1 === 2 ? (
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-[10px] mx-auto">
                        2
                      </span>
                    ) : idx + 1 === 3 ? (
                      <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-[10px] mx-auto">
                        3
                      </span>
                    ) : (
                      idx + 1
                    )}
                  </td>

                  <td className="py-3 px-4 font-sans font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <img src={agent.avatar} alt={agent.name} className="w-6 h-6 rounded-md object-cover border border-slate-200" />
                    <div>{agent.name}</div>
                  </td>

                  <td className="py-3 px-2 text-center text-slate-800 dark:text-slate-200 font-bold">{agent.totalCalls}</td>
                  <td className="py-3 px-2 text-center text-emerald-600 dark:text-emerald-400 font-bold">{agent.connectedCalls}</td>
                  <td className="py-3 px-2 text-center text-blue-700 dark:text-cyan-300 font-semibold">{agent.callsPerHour}</td>
                  <td className="py-3 px-2 text-center text-indigo-700 dark:text-purple-300">{formatDuration(agent.aht)}</td>
                  <td className="py-3 px-2 text-center text-blue-700 dark:text-blue-300">{formatDuration(agent.att)}</td>
                  <td className="py-3 px-2 text-center text-indigo-700 dark:text-cyan-400">{formatDuration(agent.acw)}</td>
                  <td className="py-3 px-2 text-center text-rose-600 dark:text-rose-400">{agent.missedCalls}</td>
                  <td className="py-3 px-2 text-center text-amber-600 dark:text-amber-400">{agent.pendingDispositions}</td>
                  <td className="py-3 px-2 text-center text-slate-600 dark:text-amber-300 font-sans">{formatSecondsToWords(agent.pauseSeconds)}</td>
                  <td className="py-3 px-2 text-center text-slate-600 dark:text-blue-300 font-sans">{formatSecondsToWords(agent.totalTalkSeconds)}</td>
                  <td className="py-3 px-2 text-center text-emerald-600 dark:text-emerald-400 font-sans">{formatSecondsToWords(agent.activeWorkSeconds)}</td>
                  <td className="py-3 px-2 text-center text-slate-400 font-sans">{formatSecondsToWords(agent.idleSeconds)}</td>

                  {/* Productivity % */}
                  <td className="py-3 px-4 text-right bg-emerald-50/40 dark:bg-emerald-500/10 font-bold text-xs">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        agent.productivityPct >= 90
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : agent.productivityPct >= 75
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/20 dark:text-blue-300'
                          : 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300'
                      }`}
                    >
                      {formatPercentage(agent.productivityPct)}
                    </span>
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
