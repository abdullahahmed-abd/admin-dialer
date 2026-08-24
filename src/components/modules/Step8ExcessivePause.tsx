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
            <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30">
              STEP 8 — EXCESSIVE PAUSE ALERT SYSTEM
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Auto SLA Violation Detector
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Excessive Pause & Overstay Alert Rules
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configurable pause thresholds (5, 10, 15 min or custom), instant supervisor audio/visual alert triggers, and force-resume controls.
          </p>
        </div>

        {/* Configurable Threshold Selector */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold px-2">
            <Sliders className="w-3.5 h-3.5 text-rose-400" />
            <span>Alert Threshold:</span>
          </div>

          {[5, 10, 15].map(val => (
            <button
              key={val}
              onClick={() => handleApplyThreshold(val)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                excessivePauseThresholdMinutes === val
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-slate-400 hover:text-white bg-slate-800/80'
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
              className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-mono text-center focus:border-rose-500"
              placeholder="Mins"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            >
              Apply
            </button>
          </form>
        </div>
      </div>

      {/* ACTIVE ALERTS BANNER (If any agent exceeded) */}
      {activeExcessiveBreaks.length > 0 ? (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950/90 via-rose-900/60 to-slate-900 border-2 border-rose-500 shadow-2xl shadow-rose-950/60 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  URGENT: {activeExcessiveBreaks.length} Agent(s) Exceeded Pause Threshold!
                </h3>
                <p className="text-xs text-rose-200 mt-0.5">
                  Threshold limit is set to <strong>{excessivePauseThresholdMinutes} Minutes</strong>. Immediate supervisor action recommended.
                </p>
              </div>
            </div>

            <button
              onClick={() => soundManager.playAlert()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-rose-300 text-xs font-bold border border-rose-500/40"
            >
              <Volume2 className="w-4 h-4" />
              <span>Test Audio Siren</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {activeExcessiveBreaks.map(item => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-950/80 border border-rose-500/40 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-mono font-extrabold">
                    {Math.floor(item.durationSeconds / 60)}m
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-sm">{item.agentName}</span>
                      <span className="text-xs font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                        {item.breakType} Break
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">
                      Started: {item.startTime} | Overstay Duration:{' '}
                      <strong className="text-rose-400 font-bold">
                        {formatDuration(item.durationSeconds)}
                      </strong>{' '}
                      (Limit: {item.thresholdMinutes}m)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePingAgent(item.agentName)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Nudge Agent Screen</span>
                  </button>

                  <button
                    onClick={() => forceResumeAgent(item.agentId)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/40 transition-all active:scale-95"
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
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">All Active Breaks Within Safe Limits</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              No agents currently exceed the configured <strong>{excessivePauseThresholdMinutes} minute</strong> pause limit.
            </p>
          </div>
        </div>
      )}

      {/* Historic Overstay Audit Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Excessive Pause Incident Log (History)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Archived incidents where agent exceeded pause threshold
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">
            {historicExcessiveBreaks.length} Archived Violations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3">Break Type</th>
                <th className="py-3 px-3 text-center">Start Time</th>
                <th className="py-3 px-3 text-center">End Time</th>
                <th className="py-3 px-3 text-center">Total Duration</th>
                <th className="py-3 px-3 text-center">Threshold</th>
                <th className="py-3 px-4 text-right">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {historicExcessiveBreaks.map(b => (
                <tr key={b.id} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-bold text-white">{b.agentName}</td>
                  <td className="py-3 px-3 font-sans text-amber-300">{b.breakType}</td>
                  <td className="py-3 px-3 text-center text-slate-300">{b.startTime}</td>
                  <td className="py-3 px-3 text-center text-slate-300">{b.endTime}</td>
                  <td className="py-3 px-3 text-center font-bold text-rose-400">
                    {formatDuration(b.durationSeconds)}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-400">{excessivePauseThresholdMinutes}m</td>
                  <td className="py-3 px-4 text-right font-sans">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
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
