import React, { useState } from 'react';
import {
  Clock8,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Bell,
  Search,
  Filter,
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export const Step6DispositionDelay: React.FC = () => {
  const {
    calls,
    agents,
    campaigns,
    dispositionDelayThresholdSeconds,
    setDispositionDelayThresholdSeconds,
    openTimeline
  } = useDialer();

  const [customThreshold, setCustomThreshold] = useState<string>(dispositionDelayThresholdSeconds.toString());
  const [selectedCampaign, setSelectedCampaign] = useState<string>('ALL');

  const handleApplyThreshold = (secs: number) => {
    setDispositionDelayThresholdSeconds(secs);
    setCustomThreshold(secs.toString());
  };

  const handleCustomApply = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(customThreshold, 10);
    if (!isNaN(num) && num > 0) {
      setDispositionDelayThresholdSeconds(num);
    }
  };

  // Metrics
  const totalPending = calls.filter(c => c.dispositionStatus === 'Pending').length + agents.reduce((acc, a) => acc + a.pendingDispositions, 0);
  const completedCalls = calls.filter(c => c.dispositionDelaySeconds > 0);
  const totalDelaySec = completedCalls.reduce((acc, c) => acc + c.dispositionDelaySeconds, 0);
  const avgDelaySec = Math.round(totalDelaySec / Math.max(1, completedCalls.length));
  const maxDelaySec = Math.max(...completedCalls.map(c => c.dispositionDelaySeconds), 84);

  const delayedCalls = calls.filter(
    c => c.dispositionDelaySeconds > dispositionDelayThresholdSeconds
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30">
              STEP 6 — DISPOSITION DELAY TRACKING
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Call End &rarr; Disposition Logged Delta
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Post-Call Wrap-up & Disposition Lag Engine
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit agent disposition completion velocity, pending backlogs, and trigger alerts when delays cross the SLA threshold.
          </p>
        </div>

        {/* Configurable Threshold Bar */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold px-2">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>Alert Threshold:</span>
          </div>

          {[60, 90, 120].map(val => (
            <button
              key={val}
              onClick={() => handleApplyThreshold(val)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                dispositionDelayThresholdSeconds === val
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white bg-slate-800/80'
              }`}
            >
              {val}s
            </button>
          ))}

          <form onSubmit={handleCustomApply} className="flex items-center gap-1 ml-1">
            <input
              type="number"
              value={customThreshold}
              onChange={e => setCustomThreshold(e.target.value)}
              className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-mono text-center focus:border-rose-500"
              placeholder="Custom"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            >
              Set
            </button>
          </form>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/30">
          <span className="text-[10px] uppercase font-bold text-amber-400">Total Pending Dispositions</span>
          <div className="text-3xl font-extrabold font-mono text-amber-400 mt-1">{totalPending}</div>
          <span className="text-[10px] text-slate-400">Agents currently in ACW</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-indigo-400">Average Disposition Time</span>
          <div className="text-3xl font-extrabold font-mono text-white mt-1">{avgDelaySec}s</div>
          <span className="text-[10px] text-slate-400">Average lag after call end</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-rose-500/30">
          <span className="text-[10px] uppercase font-bold text-rose-400">Maximum Disposition Delay</span>
          <div className="text-3xl font-extrabold font-mono text-rose-400 mt-1">{maxDelaySec}s</div>
          <span className="text-[10px] text-rose-300 font-semibold">Longest delay today</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-emerald-400">SLA Target</span>
          <div className="text-3xl font-extrabold font-mono text-emerald-400 mt-1">{dispositionDelayThresholdSeconds}s</div>
          <span className="text-[10px] text-slate-400">Current threshold trigger</span>
        </div>
      </div>

      {/* Agent-Wise Disposition Delay Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent Table */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
          <h3 className="text-sm font-extrabold text-white mb-3">
            Agent-Wise Disposition Delay Breakdown
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-3">Agent</th>
                  <th className="py-3 px-3 text-center">Pending Dispositions</th>
                  <th className="py-3 px-3 text-center">Completed</th>
                  <th className="py-3 px-3 text-center">Avg Delay</th>
                  <th className="py-3 px-3 text-right">SLA Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {agents.map(agent => {
                  const isExceeded =
                    agent.averageDispositionDelaySeconds > dispositionDelayThresholdSeconds;

                  return (
                    <tr key={agent.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-sans font-bold text-white flex items-center gap-2">
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="w-6 h-6 rounded-md object-cover"
                        />
                        <div>{agent.name}</div>
                      </td>

                      <td className="py-3 px-3 text-center font-bold text-amber-400">
                        {agent.pendingDispositions}
                      </td>

                      <td className="py-3 px-3 text-center text-slate-300">
                        {agent.completedDispositions}
                      </td>

                      <td className="py-3 px-3 text-center font-bold text-white">
                        {agent.averageDispositionDelaySeconds}s
                      </td>

                      <td className="py-3 px-3 text-right font-sans">
                        {isExceeded ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                            <AlertTriangle className="w-3 h-3" />
                            Exceeds {dispositionDelayThresholdSeconds}s
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            Compliant
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Campaign Delay Summary */}
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-white">
            Campaign-Wise Disposition Lag
          </h3>

          <div className="space-y-3">
            {campaigns.map(camp => (
              <div key={camp.id} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white truncate max-w-[180px]">{camp.name}</span>
                  <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold">{camp.type}</span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Avg Wrap-up Delay</span>
                  <span className="font-mono font-bold text-white">
                    {camp.type === 'Inbound' ? '38s' : '22s'}
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: camp.type === 'Inbound' ? '60%' : '35%' }}
                    className={`h-full ${camp.type === 'Inbound' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
