import React, { useState } from 'react';
import {
  ListOrdered,
  Clock,
  Users,
  PhoneCall,
  Coffee,
  AlertTriangle,
  Sparkles,
  PhoneMissed,
  ArrowRight,
  ShieldAlert,
  Play
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration } from '../../utils/formatters';

export const Step15QueueMonitoring: React.FC = () => {
  const { queues, agents, triggerSimulatedCall, setSelectedTab } = useDialer();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/30">
              STEP 15 — QUEUE MONITORING HUB
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Automatic Call Distribution (ACD) Buffer
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Real-Time ACD Queue Loads & SLA Escalations
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Waiting Calls, Waiting Time, Longest Waiting Call, Available Agents, On-Call Agents, Paused Agents, Abandoned and Missed Calls.
          </p>
        </div>

        <button
          onClick={() => triggerSimulatedCall('Inbound')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Inject Incoming Queue Call</span>
        </button>
      </div>

      {/* Queue Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {queues.map(queue => {
          const isBreached = queue.slaBreached;

          return (
            <div
              key={queue.id}
              className={`rounded-3xl p-5 border shadow-xs relative overflow-hidden flex flex-col justify-between transition-all bg-white dark:bg-slate-900 ${
                isBreached
                  ? 'border-rose-200 dark:border-rose-500/40'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div>
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{queue.name}</h3>
                    <p className="text-xs text-blue-700 dark:text-indigo-400 mt-0.5 font-medium">
                      Campaign: {queue.campaignName}
                    </p>
                  </div>

                  {isBreached ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/40 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      SLA Breached
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400">
                      SLA Compliant
                    </span>
                  )}
                </div>

                {/* Primary Metric: Waiting Buffer */}
                <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">
                      Live Waiting Callers
                    </span>
                    <div className="text-3xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                      {queue.waitingCalls}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">
                      Longest Wait Time
                    </span>
                    <div
                      className={`text-2xl font-bold font-mono mt-1 ${
                        queue.maxWaitingTimeSeconds > queue.slaTargetSeconds
                          ? 'text-rose-600 dark:text-rose-400 font-bold'
                          : 'text-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {queue.maxWaitingTimeSeconds}s
                    </div>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      (SLA Target: {queue.slaTargetSeconds}s)
                    </span>
                  </div>
                </div>

                {/* Agent Allocation Breakdown */}
                <div className="mt-3.5 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 block">
                      Available
                    </span>
                    <strong className="text-lg font-mono text-emerald-900 dark:text-white mt-0.5 block">
                      {queue.availableAgents}
                    </strong>
                  </div>

                  <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20">
                    <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-400 block">
                      On-Call
                    </span>
                    <strong className="text-lg font-mono text-blue-900 dark:text-white mt-0.5 block">
                      {queue.onCallAgents}
                    </strong>
                  </div>

                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                    <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400 block">
                      Paused
                    </span>
                    <strong className="text-lg font-mono text-amber-900 dark:text-white mt-0.5 block">
                      {queue.pausedAgents}
                    </strong>
                  </div>
                </div>

                {/* Call History Stats */}
                <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div>
                    <span className="text-[10px] block">In Progress</span>
                    <strong className="text-slate-900 dark:text-slate-200 font-mono text-sm">{queue.callsInProgress}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] block">Abandoned</span>
                    <strong className="text-amber-600 dark:text-amber-400 font-mono text-sm">{queue.abandonedCalls}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] block">Missed</span>
                    <strong className="text-rose-600 dark:text-rose-400 font-mono text-sm">{queue.missedCalls}</strong>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setSelectedTab('step-3')}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200/80 dark:border-slate-700 transition-colors shadow-2xs"
                >
                  <span>View Floor Agents in Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
