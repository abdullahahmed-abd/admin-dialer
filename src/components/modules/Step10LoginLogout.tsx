import React, { useState } from 'react';
import {
  Clock,
  LogIn,
  LogOut,
  User,
  Search,
  Download,
  Calendar,
  Layers,
  Activity
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatSecondsToWords, formatDuration } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

export const Step10LoginLogout: React.FC = () => {
  const { agents } = useDialer();
  const [search, setSearch] = useState('');

  const filteredAgents = agents.filter(
    a => a.name.toLowerCase().includes(search.toLowerCase()) || a.agentId.toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = () => {
    const data = filteredAgents.map(a => ({
      'Agent Name': a.name,
      'Agent ID': a.agentId,
      'Login Time': a.loginTime,
      'Logout Time': a.logoutTime || 'Currently Active',
      'Total Login Duration': formatSecondsToWords(a.totalLoginSeconds),
      'Active Working Time': formatSecondsToWords(a.activeWorkSeconds),
      'Idle Time': formatSecondsToWords(a.idleSeconds),
      'Pause / Break Time': formatSecondsToWords(a.pauseSeconds),
      'On-Call Time': formatSecondsToWords(a.onCallSeconds),
      'ACW Wrap-up Time': formatSecondsToWords(a.acwSeconds)
    }));
    exportToExcel(data, 'Login_Logout_Time_Tracking_Step10');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              STEP 10 — LOGIN / LOGOUT TRACKING
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Shift Work-Time Distribution Engine
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Agent Shift Durations, Active Time & Idle Audits
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit Login Time, Logout Time, Total Duration, Active Work Time, Idle Time, Pause Time, On-Call Time, and ACW Time with visual Gantt slices.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Export Time Logs</span>
        </button>
      </div>

      {/* Legend Bar */}
      <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="text-slate-400 font-semibold">Activity Slice Legend:</span>
          <span className="flex items-center gap-1 text-blue-400"><span className="w-2.5 h-2.5 rounded bg-blue-500" /> On-Call</span>
          <span className="flex items-center gap-1 text-purple-400"><span className="w-2.5 h-2.5 rounded bg-purple-500" /> ACW Wrap-up</span>
          <span className="flex items-center gap-1 text-emerald-400"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Available (Active)</span>
          <span className="flex items-center gap-1 text-amber-400"><span className="w-2.5 h-2.5 rounded bg-amber-500" /> Pause / Break</span>
          <span className="flex items-center gap-1 text-slate-400"><span className="w-2.5 h-2.5 rounded bg-slate-600" /> Idle</span>
        </div>

        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search agents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Agent Work Time Cards & Gantt Bars */}
      <div className="space-y-4">
        {filteredAgents.map(agent => {
          const totalSec = Math.max(1, agent.totalLoginSeconds);
          const onCallPct = ((agent.onCallSeconds / totalSec) * 100).toFixed(1);
          const acwPct = ((agent.acwSeconds / totalSec) * 100).toFixed(1);
          const activePct = (((agent.activeWorkSeconds - agent.onCallSeconds - agent.acwSeconds) / totalSec) * 100).toFixed(1);
          const pausePct = ((agent.pauseSeconds / totalSec) * 100).toFixed(1);
          const idlePct = ((agent.idleSeconds / totalSec) * 100).toFixed(1);

          return (
            <div
              key={agent.id}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-4 hover:border-slate-700 transition-all shadow-lg"
            >
              {/* Agent Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-white text-base">{agent.name}</h4>
                      <span className="text-[10px] font-mono text-indigo-300 font-bold bg-indigo-500/20 px-1.5 py-0.5 rounded border border-indigo-500/30">
                        {agent.agentId}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Shift: {agent.shift}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Campaign: <strong className="text-slate-300">{agent.assignedCampaign}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-500 text-[10px] block font-sans">Login Time</span>
                    <strong className="text-emerald-400 font-bold">{agent.loginTime || '--:--'}</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-500 text-[10px] block font-sans">Logout Time</span>
                    <strong className="text-slate-300 font-bold">{agent.logoutTime || 'Active Now'}</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30">
                    <span className="text-indigo-300 text-[10px] block font-sans font-bold">Total Shift Duration</span>
                    <strong className="text-white text-sm font-bold">{formatSecondsToWords(agent.totalLoginSeconds)}</strong>
                  </div>
                </div>
              </div>

              {/* Visual Day-Timeline Gantt Bar */}
              <div>
                <div className="w-full h-4 rounded-full bg-slate-950 overflow-hidden flex shadow-inner border border-slate-800">
                  <div style={{ width: `${onCallPct}%` }} className="bg-blue-500 h-full" title={`On Call: ${onCallPct}%`} />
                  <div style={{ width: `${acwPct}%` }} className="bg-purple-500 h-full" title={`ACW: ${acwPct}%`} />
                  <div style={{ width: `${Math.max(0, +activePct)}%` }} className="bg-emerald-500 h-full" title={`Available: ${activePct}%`} />
                  <div style={{ width: `${pausePct}%` }} className="bg-amber-500 h-full" title={`Pause: ${pausePct}%`} />
                  <div style={{ width: `${idlePct}%` }} className="bg-slate-600 h-full" title={`Idle: ${idlePct}%`} />
                </div>
              </div>

              {/* Exact Duration Breakdown Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs pt-1">
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                    Active Working
                  </span>
                  <span className="text-sm font-mono font-bold text-white mt-0.5 block">
                    {formatSecondsToWords(agent.activeWorkSeconds)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 block">
                    On-Call Time
                  </span>
                  <span className="text-sm font-mono font-bold text-white mt-0.5 block">
                    {formatSecondsToWords(agent.onCallSeconds)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block">
                    ACW (Wrap-up)
                  </span>
                  <span className="text-sm font-mono font-bold text-white mt-0.5 block">
                    {formatSecondsToWords(agent.acwSeconds)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                    Pause / Breaks
                  </span>
                  <span className="text-sm font-mono font-bold text-amber-400 mt-0.5 block">
                    {formatSecondsToWords(agent.pauseSeconds)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Idle Time
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-300 mt-0.5 block">
                    {formatSecondsToWords(agent.idleSeconds)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
