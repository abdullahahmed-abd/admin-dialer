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
    <div className="mb-6 space-y-2">
      {/* Excessive Pause Alert */}
      {excessivePauses.map(item => (
        <div
          key={item.id}
          className="rounded-2xl p-4 bg-gradient-to-r from-rose-950/80 via-rose-900/60 to-slate-900/80 border border-rose-500/50 shadow-xl shadow-rose-950/40 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 animate-fade-in"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 shrink-0">
              <AlertOctagon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest px-2 py-0.5 rounded bg-rose-500 text-white shadow-sm">
                  STEP 8 — EXCESSIVE PAUSE ALERT
                </span>
                <span className="text-xs text-rose-300 font-mono">
                  Duration: {Math.floor(item.durationSeconds / 60)}m {item.durationSeconds % 60}s (Limit: {item.thresholdMinutes}m)
                </span>
              </div>
              <p className="text-sm font-bold text-white mt-1">
                Agent <span className="text-rose-300 underline">{item.agentName}</span> has remained paused on <span className="text-amber-300">{item.breakType} break</span> beyond the configured threshold!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => forceResumeAgent(item.agentId)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-md shadow-rose-500/30 transition-all active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Force Resume Agent</span>
            </button>
            <button
              onClick={() => setSelectedTab('step-8')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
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
          className="rounded-2xl p-3.5 bg-amber-950/60 border border-amber-500/40 backdrop-blur-xl flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <PhoneMissed className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-300">QUEUE SLA BREACH: {queue.name}</div>
              <p className="text-xs text-slate-300">
                Max waiting time reached <span className="font-mono font-bold text-amber-400">{queue.maxWaitingTimeSeconds}s</span> (Target SLA: {queue.slaTargetSeconds}s). {queue.waitingCalls} customer(s) waiting.
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedTab('step-15')}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all shrink-0"
          >
            Manage Queue
          </button>
        </div>
      ))}

      {/* Critical Telephony Issues */}
      {criticalIssues.map(issue => (
        <div
          key={issue.id}
          className="rounded-2xl p-3.5 bg-rose-950/60 border border-rose-500/40 backdrop-blur-xl flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-rose-300">CRITICAL TELEPHONY ISSUE: {issue.type}</div>
              <p className="text-xs text-slate-300">{issue.details}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => resolveSystemIssue(issue.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </button>
            <button
              onClick={() => setSelectedTab('step-19')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700"
            >
              View Telephony Log
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
