import React, { useState } from 'react';
import {
  AlertOctagon,
  Bell,
  Volume2,
  Sliders,
  RotateCcw,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Coffee,
  ShieldCheck
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration } from '../../utils/formatters';
import { soundManager } from '../../utils/soundEffects';

export const Step8ExcessivePause: React.FC = () => {
  const {
    breaks,
    agents,
    excessivePauseThresholdMinutes,
    setExcessivePauseThresholdMinutes,
    forceResumeAgent,
    addNotification
  } = useDialer();

  const [customMins, setCustomMins] = useState<string>(excessivePauseThresholdMinutes.toString());

  const handleApplyThreshold = (mins: number) => {
    setExcessivePauseThresholdMinutes(mins);
    setCustomMins(mins.toString());
    addNotification('Threshold Updated', `Excessive pause threshold set to ${mins} minutes.`, 'info');
  };

  const handleCustomApply = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customMins, 10);
    if (!isNaN(val) && val > 0) {
      setExcessivePauseThresholdMinutes(val);
      addNotification('Threshold Updated', `Excessive pause threshold set to ${val} minutes.`, 'info');
    }
  };

  const handlePingAgent = (agentName: string) => {
    soundManager.playBeep();
    addNotification('Nudge Dispatched', `Urgent screen notification dispatched to ${agentName}.`, 'warning');
  };

  // Find excessive pause items
  const activeExcessiveBreaks = breaks.filter(b => b.status === 'Active' && b.exceedsThreshold);
  const historicExcessiveBreaks = breaks.filter(b => b.status === 'Completed' && b.durationSeconds > excessivePauseThresholdMinutes * 60);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
              STEP 8 — EXCESSIVE PAUSE ALERT SYSTEM
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Auto SLA Violation Detector
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Excessive Pause & Overstay Alert Rules
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configurable pause thresholds (5, 10, 15 min or custom), instant supervisor audio/visual alert triggers, and force-resume controls.
          </p>
        </div>

        {/* Configurable Threshold Selector */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-1.5 rounded-2xl shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-semibold px-2">
            <Sliders className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Alert Threshold:</span>
          </div>

          {[5, 10, 15].map(val => (
            <button
              key={val}
              onClick={() => handleApplyThreshold(val)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                excessivePauseThresholdMinutes === val
                  ? 'bg-slate-900 text-white dark:bg-rose-600 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 bg-slate-100 dark:bg-slate-800/80'
              }`}
            >
              {val} Mins
            </button>
          ))}

          <form onSubmit={handleCustomApply} className="flex items-center gap-1 ml-1">
            <input
              type="number"
              value={customMins}
              onChange={e => setCustomMins(e.target.value)}
              className="w-16 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-white font-mono text-center focus:bg-white focus:border-blue-500"
              placeholder="Mins"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
            >
              Apply
            </button>
          </form>
        </div>
      </div>

      {/* ACTIVE ALERTS BANNER (If any agent exceeded) */}
      {activeExcessiveBreaks.length > 0 ? (
        <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 shadow-xs space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-200 dark:border-rose-500/40 animate-pulse">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-rose-900 dark:text-white">
                  URGENT: {activeExcessiveBreaks.length} Agent(s) Exceeded Pause Threshold!
                </h3>
                <p className="text-xs text-rose-700 dark:text-rose-200 mt-0.5">
                  Threshold limit is set to <strong>{excessivePauseThresholdMinutes} Minutes</strong>. Immediate supervisor action recommended.
                </p>
              </div>
            </div>

            <button
              onClick={() => soundManager.playAlert()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 text-xs font-semibold border border-rose-200 dark:border-rose-500/40 shadow-xs"
            >
              <Volume2 className="w-4 h-4" />
              <span>Test Audio Siren</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {activeExcessiveBreaks.map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-950/80 border border-rose-200 dark:border-rose-500/40 flex flex-wrap items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 flex items-center justify-center font-mono font-bold text-xs border border-rose-200">
                    {Math.floor(item.durationSeconds / 60)}m
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">{item.agentName}</span>
                      <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.2 rounded border border-amber-200 dark:bg-amber-500/20 dark:text-amber-400">
                        {item.breakType} Break
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                      Started: {item.startTime} | Overstay Duration:{' '}
                      <strong className="text-rose-600 dark:text-rose-400 font-bold">
                        {formatDuration(item.durationSeconds)}
                      </strong>{' '}
                      (Limit: {item.thresholdMinutes}m)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePingAgent(item.agentName)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Nudge Agent Screen</span>
                  </button>

                  <button
                    onClick={() => forceResumeAgent(item.agentId)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Force Resume (Available)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">All Active Breaks Within Safe Limits</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              No agents currently exceed the configured <strong>{excessivePauseThresholdMinutes} minute</strong> pause limit.
            </p>
          </div>
        </div>
      )}

      {/* Historic Overstay Audit Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Excessive Pause Incident Log (History)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Archived incidents where agent exceeded pause threshold
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
            {historicExcessiveBreaks.length} Archived Violations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3">Break Type</th>
                <th className="py-3 px-3 text-center">Start Time</th>
                <th className="py-3 px-3 text-center">End Time</th>
                <th className="py-3 px-3 text-center">Total Duration</th>
                <th className="py-3 px-3 text-center">Threshold</th>
                <th className="py-3 px-4 text-right">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {historicExcessiveBreaks.map(b => (
                <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-bold text-slate-900 dark:text-white">{b.agentName}</td>
                  <td className="py-3 px-3 font-sans text-amber-800 dark:text-amber-300 font-medium">{b.breakType}</td>
                  <td className="py-3 px-3 text-center text-slate-600 dark:text-slate-300">{b.startTime}</td>
                  <td className="py-3 px-3 text-center text-slate-600 dark:text-slate-300">{b.endTime}</td>
                  <td className="py-3 px-3 text-center font-bold text-rose-600 dark:text-rose-400">
                    {formatDuration(b.durationSeconds)}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-500 dark:text-slate-400">{excessivePauseThresholdMinutes}m</td>
                  <td className="py-3 px-4 text-right font-sans">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30">
                      SLA Breached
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
