import React from 'react';
import {
  X,
  Phone,
  PhoneCall,
  PhoneForwarded,
  CheckCircle2,
  Clock,
  User,
  ShieldCheck,
  FileText,
  Volume2,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration } from '../../utils/formatters';
import { Badge } from '../common/Badge';

export const CallTimelineDrawer: React.FC = () => {
  const { activeTimelineCall, closeTimeline, openSupervisorModal, agents } = useDialer();

  if (!activeTimelineCall) return null;

  const call = activeTimelineCall;
  const agentObj = agents.find(a => a.id === call.agentId);

  // Calculate percentage breakdown for time slice bar
  const totalCallTrackTime = Math.max(
    1,
    call.talkTimeSeconds + call.holdTimeSeconds + call.acwSeconds + (call.dispositionDelaySeconds || 0) + 10
  );
  const talkPct = ((call.talkTimeSeconds / totalCallTrackTime) * 100).toFixed(1);
  const holdPct = ((call.holdTimeSeconds / totalCallTrackTime) * 100).toFixed(1);
  const acwPct = ((call.acwSeconds / totalCallTrackTime) * 100).toFixed(1);
  const dispDelayPct = (((call.dispositionDelaySeconds || 0) / totalCallTrackTime) * 100).toFixed(1);

  const getStageIcon = (stage: string) => {
    switch (stage) {
      case 'Call':
        return <Phone className="w-4 h-4 text-cyan-400" />;
      case 'Ring':
        return <PhoneForwarded className="w-4 h-4 text-amber-400" />;
      case 'Answer':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'Talk':
        return <PhoneCall className="w-4 h-4 text-blue-400" />;
      case 'Hold':
        return <Clock className="w-4 h-4 text-amber-400" />;
      case 'Disconnect':
        return <X className="w-4 h-4 text-rose-400" />;
      case 'ACW':
        return <FileText className="w-4 h-4 text-purple-400" />;
      case 'Disposition':
        return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={closeTimeline}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-2xl flex flex-col animate-slide-left">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/20 border border-blue-100 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {call.callId} — Event Timeline
                  </h2>
                  <Badge status={call.callStatus} size="sm" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Full 8-Phase Lifecycle Audit & Time Breakdown
                </p>
              </div>
            </div>

            <button
              onClick={closeTimeline}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="p-6 bg-white dark:bg-slate-900/90 border-b border-slate-100 dark:border-slate-800/80 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Customer
                </span>
                <span className="text-xs font-mono font-bold text-slate-900 dark:text-white block truncate">
                  {call.customerNumber}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">{call.customerName}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Agent
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">{call.agentName}</span>
                <span className="text-[11px] text-blue-600 dark:text-indigo-400 font-mono block">{call.agentId}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Talk + Hold Time
                </span>
                <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 block">
                  {formatDuration(call.talkTimeSeconds + call.holdTimeSeconds)}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                  Talk: {formatDuration(call.talkTimeSeconds)} | Hold: {formatDuration(call.holdTimeSeconds)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  AHT Total
                </span>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                  {formatDuration(call.ahtSeconds || call.talkTimeSeconds + call.holdTimeSeconds + call.acwSeconds)}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-purple-300 block">
                  ACW: {formatDuration(call.acwSeconds)}
                </span>
              </div>
            </div>

            {/* Time Slice Visualizer */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5 font-medium">
                <span>Phase Proportions</span>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-blue-500" /> Talk ({talkPct}%)</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500" /> Hold ({holdPct}%)</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-indigo-500" /> ACW ({acwPct}%)</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-rose-500" /> Delay ({dispDelayPct}%)</span>
                </div>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex shadow-inner">
                <div style={{ width: `${talkPct}%` }} className="bg-blue-500 h-full" title={`Talk: ${call.talkTimeSeconds}s`} />
                <div style={{ width: `${holdPct}%` }} className="bg-amber-500 h-full" title={`Hold: ${call.holdTimeSeconds}s`} />
                <div style={{ width: `${acwPct}%` }} className="bg-indigo-500 h-full" title={`ACW: ${call.acwSeconds}s`} />
                <div style={{ width: `${dispDelayPct}%` }} className="bg-rose-500 h-full" title={`Disp Delay: ${call.dispositionDelaySeconds || 0}s`} />
              </div>
            </div>
          </div>

          {/* Timeline Feed */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 flex items-center gap-2">
                <span>Chronological Event Trace</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {call.timeline.length} Recorded Milestones
                </span>
              </h3>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
              {call.timeline.map((evt, idx) => (
                <div key={idx} className="relative group">
                  {/* Stage Dot */}
                  <div className="absolute -left-6 top-1 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                    {getStageIcon(evt.stage)}
                  </div>

                  {/* Event Card */}
                  <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 group-hover:border-blue-300 dark:group-hover:border-blue-500/40 transition-all shadow-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">
                            {idx + 1}. {evt.stage.toUpperCase()}
                          </span>
                          <span className="text-[11px] font-mono text-blue-700 dark:text-indigo-400 bg-blue-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded border border-blue-200 dark:border-indigo-500/20">
                            {evt.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{evt.description}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-mono font-bold text-slate-900 dark:text-slate-200 block">
                          {formatDuration(evt.durationSeconds)}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          Duration
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>Actor: <strong className="text-slate-700 dark:text-slate-300">{evt.actor}</strong></span>
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Disposition & Wrap-up Summary Card */}
            <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-indigo-950/30 border border-blue-100 dark:border-indigo-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-indigo-300">
                  Disposition & Final Remark
                </span>
                <span className="text-xs font-bold text-blue-800 dark:text-white bg-blue-100 dark:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-indigo-500/40">
                  {call.disposition}
                </span>
              </div>

              {call.subDisposition && (
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Sub-category:</strong> {call.subDisposition}
                </p>
              )}

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 font-mono">
                "{call.remark || 'No remark logged'}"
              </div>

              {call.dispositionDelaySeconds > 60 && (
                <div className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 p-2.5 rounded-xl border border-rose-200 dark:border-rose-500/30">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Disposition Delay Alert: Took <strong>{call.dispositionDelaySeconds}s</strong> to complete wrap-up after call ended.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/90 flex items-center justify-between gap-3">
            {agentObj && (
              <button
                onClick={() => {
                  closeTimeline();
                  openSupervisorModal(agentObj, call);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-all"
              >
                <Volume2 className="w-4 h-4" />
                <span>Launch Supervisor Console</span>
              </button>
            )}

            <button
              onClick={closeTimeline}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-xs transition-all ml-auto"
            >
              Close Drawer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
