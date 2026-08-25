import React from 'react';
import {
  Users,
  UserCheck,
  PhoneCall,
  Coffee,
  UserX,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Clock,
  Timer,
  FileSpreadsheet,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  AlertTriangle,
  Play
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { StatCard } from '../common/StatCard';
import { Badge } from '../common/Badge';
import { formatDuration, formatSecondsToWords, formatPercentage } from '../../utils/formatters';

export const Step1Dashboard: React.FC = () => {
  const { agents, calls, queues, setSelectedTab, openTimeline } = useDialer();

  // Aggregate Agent Statuses
  const totalAgents = agents.length;
  const loggedInAgents = agents.filter(a => a.currentStatus !== 'Offline' && !a.disabled).length;
  const availableAgents = agents.filter(a => a.currentStatus === 'Available').length;
  const onCallAgents = agents.filter(a => a.currentStatus === 'On Call' || a.currentStatus === 'Ringing').length;
  const pausedAgents = agents.filter(a => a.currentStatus === 'Paused' || a.currentStatus === 'Break').length;
  const offlineAgents = agents.filter(a => a.currentStatus === 'Offline' || a.disabled).length;

  // Aggregate Call Volumes
  const totalInbound = calls.filter(c => c.callType === 'Inbound').length + agents.reduce((acc, a) => acc + a.inboundCalls, 0);
  const totalOutbound = calls.filter(c => c.callType === 'Outbound').length + agents.reduce((acc, a) => acc + a.outboundCalls, 0);
  const totalConnected = calls.filter(c => c.callStatus === 'Connected' || c.callStatus === 'In Progress').length + agents.reduce((acc, a) => acc + a.connectedCalls, 0);
  const totalMissed = calls.filter(c => c.callStatus === 'Missed').length + agents.reduce((acc, a) => acc + a.missedCalls, 0);
  const totalAbandoned = calls.filter(c => c.callStatus === 'Abandoned').length + agents.reduce((acc, a) => acc + a.abandonedCalls, 0);
  const totalWaiting = queues.reduce((acc, q) => acc + q.waitingCalls, 0);

  // Time Metrics
  const totalTalkSec = agents.reduce((acc, a) => acc + a.totalTalkSeconds, 0);
  const totalAcwSec = agents.reduce((acc, a) => acc + a.totalAcwSeconds, 0);
  const totalHoldSec = agents.reduce((acc, a) => acc + a.totalHoldSeconds, 0);
  const totalHandled = Math.max(1, totalConnected);

  const avgTalkSec = Math.round(totalTalkSec / totalHandled);
  const avgAcwSec = Math.round(totalAcwSec / totalHandled);
  const avgHoldSec = Math.round(totalHoldSec / totalHandled);
  const avgAhtSec = avgTalkSec + avgHoldSec + avgAcwSec;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
                STEP 1 — OVERVIEW
              </span>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                Live Telephony Engine
              </span>
            </div>
            <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-2">
              Unified Executive Dialer Dashboard
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Real-time synchronization of all 20 dialer operations, live queues, SLA compliance, and agent state transitions.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSelectedTab('step-17')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-xs transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Export CSV/Excel</span>
            </button>
            <button
              onClick={() => setSelectedTab('step-3')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
            >
              <Activity className="w-4 h-4" />
              <span>Live Agent Grid (Step 3)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. AGENT STATE KPI ROW */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
            <span>Agent Capacity & Real-Time States</span>
          </h3>
          <span className="text-xs text-blue-600 dark:text-indigo-400 font-semibold cursor-pointer hover:underline" onClick={() => setSelectedTab('step-2')}>
            Manage Agents &rarr;
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <StatCard
            title="Total Agents"
            value={totalAgents}
            subtitle="Registered Roster"
            icon={Users}
            color="indigo"
            onClick={() => setSelectedTab('step-2')}
          />
          <StatCard
            title="Logged In"
            value={loggedInAgents}
            subtitle={`${formatPercentage((loggedInAgents / Math.max(1, totalAgents)) * 100, 0)} Shift Active`}
            icon={UserCheck}
            color="emerald"
            onClick={() => setSelectedTab('step-10')}
          />
          <StatCard
            title="Available"
            value={availableAgents}
            subtitle="Ready For Next Call"
            icon={Sparkles}
            color="cyan"
            onClick={() => setSelectedTab('step-3')}
          />
          <StatCard
            title="On Call"
            value={onCallAgents}
            subtitle="Active Dialing/Live"
            icon={PhoneCall}
            color="indigo"
            onClick={() => setSelectedTab('step-3')}
          />
          <StatCard
            title="Paused / Break"
            value={pausedAgents}
            subtitle="In Rest / Bio / Lunch"
            icon={Coffee}
            color="amber"
            onClick={() => setSelectedTab('step-7')}
          />
          <StatCard
            title="Offline"
            value={offlineAgents}
            subtitle="Off-Duty / Logged Out"
            icon={UserX}
            color="slate"
            onClick={() => setSelectedTab('step-2')}
          />
        </div>
      </div>

      {/* 2. CALL TRAFFIC KPI ROW */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <PhoneIncoming className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Call Volume & Traffic Breakdown</span>
          </h3>
          <span className="text-xs text-blue-600 dark:text-indigo-400 font-semibold cursor-pointer hover:underline" onClick={() => setSelectedTab('step-4')}>
            Performance Matrix &rarr;
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <StatCard
            title="Inbound Calls"
            value={totalInbound}
            subtitle="Customer Incoming"
            icon={PhoneIncoming}
            color="emerald"
            onClick={() => setSelectedTab('step-4')}
          />
          <StatCard
            title="Outbound Calls"
            value={totalOutbound}
            subtitle="Predictive / Preview"
            icon={PhoneOutgoing}
            color="indigo"
            onClick={() => setSelectedTab('step-4')}
          />
          <StatCard
            title="Connected Calls"
            value={totalConnected}
            subtitle={`${formatPercentage((totalConnected / Math.max(1, totalInbound + totalOutbound)) * 100)} Connect Rate`}
            icon={PhoneCall}
            color="emerald"
            onClick={() => setSelectedTab('step-12')}
          />
          <StatCard
            title="Missed Calls"
            value={totalMissed}
            subtitle="Unanswered by Agent"
            icon={PhoneMissed}
            color="rose"
            badge="Alert"
            onClick={() => setSelectedTab('step-9')}
          />
          <StatCard
            title="Abandoned"
            value={totalAbandoned}
            subtitle="Dropped in Queue"
            icon={AlertTriangle}
            color="amber"
            onClick={() => setSelectedTab('step-4')}
          />
          <StatCard
            title="Waiting in Queue"
            value={totalWaiting}
            subtitle="ACD Live Buffer"
            icon={Clock}
            color="cyan"
            onClick={() => setSelectedTab('step-15')}
          />
        </div>
      </div>

      {/* 3. TIME METRICS: AHT, ATT, ACW, HOLD */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Timer className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Handle Time Metrics (AHT / ATT / ACW / Hold)</span>
          </h3>
          <span className="text-xs text-blue-600 dark:text-indigo-400 font-semibold cursor-pointer hover:underline" onClick={() => setSelectedTab('step-5')}>
            Step 5 Analytics &rarr;
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <StatCard
            title="Average AHT"
            value={formatDuration(avgAhtSec)}
            subtitle="(Talk + Hold + ACW) / Calls"
            icon={Timer}
            color="purple"
            badge="AHT"
            onClick={() => setSelectedTab('step-5')}
          />
          <StatCard
            title="Average ATT"
            value={formatDuration(avgTalkSec)}
            subtitle="Avg Talk Time"
            icon={PhoneCall}
            color="indigo"
            onClick={() => setSelectedTab('step-5')}
          />
          <StatCard
            title="Average ACW"
            value={formatDuration(avgAcwSec)}
            subtitle="Avg Wrap-up Time"
            icon={Clock}
            color="cyan"
            onClick={() => setSelectedTab('step-5')}
          />
          <StatCard
            title="Average Hold"
            value={formatDuration(avgHoldSec)}
            subtitle="Avg Customer Hold"
            icon={Timer}
            color="amber"
            onClick={() => setSelectedTab('step-5')}
          />
          <StatCard
            title="Total Talk Time"
            value={formatSecondsToWords(totalTalkSec)}
            subtitle="Accumulated Dialogue"
            icon={TrendingUp}
            color="emerald"
            onClick={() => setSelectedTab('step-5')}
          />
          <StatCard
            title="Total ACW Time"
            value={formatSecondsToWords(totalAcwSec)}
            subtitle="Post-Call Documentation"
            icon={Layers}
            color="purple"
            onClick={() => setSelectedTab('step-5')}
          />
        </div>
      </div>

      {/* 4. LIVE QUEUES & RECENT ACTIVITY DUAL COLUMN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Queue SLAs (Step 15 Preview) */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
                <span>Live Queue Status & SLA Breaches</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Waiting calls, longest wait time, and agent allocations
              </p>
            </div>
            <button
              onClick={() => setSelectedTab('step-15')}
              className="text-xs font-semibold text-blue-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Full Queue View (Step 15)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider">
                  <th className="pb-2.5 font-bold">Queue Name</th>
                  <th className="pb-2.5 font-bold text-center">Waiting</th>
                  <th className="pb-2.5 font-bold text-center">Max Wait</th>
                  <th className="pb-2.5 font-bold text-center">Avg Wait</th>
                  <th className="pb-2.5 font-bold text-center">Agents Avail</th>
                  <th className="pb-2.5 font-bold text-center">In Progress</th>
                  <th className="pb-2.5 font-bold text-right">SLA State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {queues.map(q => (
                  <tr key={q.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 font-semibold text-slate-900 dark:text-white">
                      <div>{q.name}</div>
                      <span className="text-[10px] text-slate-400 font-normal">{q.campaignName}</span>
                    </td>
                    <td className="py-3 text-center font-mono font-bold text-amber-600 dark:text-amber-400">
                      {q.waitingCalls}
                    </td>
                    <td className="py-3 text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                      {q.maxWaitingTimeSeconds}s
                    </td>
                    <td className="py-3 text-center font-mono text-slate-500 dark:text-slate-400">
                      {q.avgWaitingTimeSeconds}s
                    </td>
                    <td className="py-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                      {q.availableAgents}
                    </td>
                    <td className="py-3 text-center font-bold text-blue-600 dark:text-indigo-400">
                      {q.callsInProgress}
                    </td>
                    <td className="py-3 text-right">
                      {q.slaBreached ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30">
                          SLA Breached
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30">
                          Compliant
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Call Stream & 8-Phase Timeline Trigger */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Recent Call Stream</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Click any call to view 8-Phase Timeline</p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 flex-1 overflow-y-auto max-h-80 custom-scrollbar">
            {calls.slice(0, 5).map(c => (
              <div
                key={c.id}
                onClick={() => openTimeline(c)}
                className="p-3 rounded-xl bg-slate-50/70 hover:bg-blue-50/40 border border-slate-200/80 hover:border-blue-200 dark:bg-slate-800/50 dark:hover:bg-indigo-950/40 dark:border-slate-700/60 dark:hover:border-indigo-500/50 transition-all cursor-pointer group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-indigo-300">
                      {c.callId}
                    </span>
                    <Badge status={c.callStatus} size="sm" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{c.time}</span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mt-2">
                  <span className="font-medium truncate">{c.customerNumber}</span>
                  <span className="text-[11px] text-blue-600 dark:text-indigo-400 font-medium">{c.agentName}</span>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/40 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Duration: <strong className="text-slate-900 dark:text-white font-mono">{formatDuration(c.callDurationSeconds)}</strong></span>
                  <span className="text-blue-600 dark:text-purple-300 font-semibold group-hover:underline">
                    View 8-Phase Timeline &rarr;
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
