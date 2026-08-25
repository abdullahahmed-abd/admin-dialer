import React from 'react';
import { AlertOctagon, PhoneMissed, ShieldAlert, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { useDialer } from '../../context/DialerContext';

export const AlertBanner: React.FC = () => {
  const {
    breaks,
    queues,
    systemIssues,
    setSelectedTab,
    forceResumeAgent,
    resolveSystemIssue
  } = useDialer();

  // Find active excessive pauses
  const excessivePauses = breaks.filter(b => b.status === 'Active' && b.exceedsThreshold);
  const slaBreaches = queues.filter(q => q.slaBreached);
  const criticalIssues = systemIssues.filter(i => !i.resolved && i.severity === 'Critical');

  if (excessivePauses.length === 0 && slaBreaches.length === 0 && criticalIssues.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 space-y-2.5">
      {/* Excessive Pause Alert */}
      {excessivePauses.map(item => (
        <div
          key={item.id}
          className="rounded-2xl p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 shadow-xs flex flex-wrap items-center justify-between gap-4 animate-fade-in"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 shrink-0">
              <AlertOctagon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-600 text-white shadow-xs">
                  STEP 8 — EXCESSIVE PAUSE ALERT
                </span>
                <span className="text-xs text-rose-700 dark:text-rose-300 font-mono font-medium">
                  Duration: {Math.floor(item.durationSeconds / 60)}m {item.durationSeconds % 60}s (Limit: {item.thresholdMinutes}m)
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                Agent <span className="text-rose-600 dark:text-rose-300 font-bold">{item.agentName}</span> has remained paused on <span className="font-semibold">{item.breakType} break</span> beyond the configured threshold!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => forceResumeAgent(item.agentId)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs transition-all active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Force Resume Agent</span>
            </button>
            <button
              onClick={() => setSelectedTab('step-8')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-xs transition-all"
            >
              <span>View Step 8</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}

      {/* Critical SLA Queue Breaches */}
      {slaBreaches.map(queue => (
        <div
          key={queue.id}
          className="rounded-2xl p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/40 shadow-xs flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
              <PhoneMissed className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">QUEUE SLA BREACH: {queue.name}</div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Max waiting time reached <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{queue.maxWaitingTimeSeconds}s</span> (Target SLA: {queue.slaTargetSeconds}s). {queue.waitingCalls} customer(s) waiting.
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedTab('step-15')}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 border border-amber-200 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-semibold shadow-xs transition-all shrink-0"
          >
            Manage Queue
          </button>
        </div>
      ))}

      {/* Critical Telephony Issues */}
      {criticalIssues.map(issue => (
        <div
          key={issue.id}
          className="rounded-2xl p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 shadow-xs flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-rose-800 dark:text-rose-300">CRITICAL TELEPHONY ISSUE: {issue.type}</div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{issue.details}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => resolveSystemIssue(issue.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </button>
            <button
              onClick={() => setSelectedTab('step-19')}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-xs"
            >
              View Telephony Log
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
