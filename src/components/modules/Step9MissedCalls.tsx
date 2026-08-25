import React, { useState } from 'react';
import {
  PhoneMissed,
  PhoneCall,
  RotateCcw,
  AlertTriangle,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatPercentage } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

export const Step9MissedCalls: React.FC = () => {
  const { agents, calls, addNotification, triggerSimulatedCall } = useDialer();
  const [search, setSearch] = useState('');

  const missedCallsList = calls.filter(c => c.callStatus === 'Missed' || c.callStatus === 'Abandoned');

  const handleRedial = (customerNumber: string, callId: string) => {
    addNotification('Priority Callback Dispatched', `Auto-dialing ${customerNumber} for ${callId}`, 'success');
    triggerSimulatedCall('Outbound');
  };

  const handleExport = () => {
    const data = agents.map(a => {
      const answered = a.connectedCalls;
      const missed = a.missedCalls;
      const abandoned = a.abandonedCalls;
      const totalIn = a.inboundCalls;
      const missedRate = (missed / Math.max(1, totalIn)) * 100;

      return {
        'Agent Name': a.name,
        'Agent ID': a.agentId,
        'Total Inbound Calls': totalIn,
        'Answered Calls': answered,
        'Missed Calls': missed,
        'Abandoned in Queue': abandoned,
        'Rejected Calls': a.rejectedCalls,
        'Missed Call %': formatPercentage(missedRate)
      };
    });

    exportToExcel(data, 'Missed_Call_Tracking_Step9');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
              STEP 9 — MISSED CALL REPORTING
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Inbound SLA Compliance Engine
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Agent-Wise Missed, Abandoned & Recovery Queue
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time verification: Example: Total Inbound 100, Answered 82, Missed 12, Abandoned 6 &rarr; Missed Rate 12%.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Missed Calls</span>
        </button>
      </div>

      {/* Benchmark Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">Total Inbound</span>
          <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {agents.reduce((acc, a) => acc + a.inboundCalls, 0)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Incoming demand</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Answered Calls</span>
          <div className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {agents.reduce((acc, a) => acc + a.connectedCalls, 0)}
          </div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">Handled successfully</span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-500/40 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Missed by Agents</span>
          <div className="text-3xl font-bold font-mono text-rose-700 dark:text-rose-400 mt-1">
            {agents.reduce((acc, a) => acc + a.missedCalls, 0)}
          </div>
          <span className="text-[10px] text-rose-600 dark:text-rose-300 font-semibold">Failed to pick up</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-amber-500/30 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">Abandoned in Queue</span>
          <div className="text-3xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
            {agents.reduce((acc, a) => acc + a.abandonedCalls, 0)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Dropped before agent pickup</span>
        </div>
      </div>

      {/* Agent-Wise Missed Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Agent-Wise Inbound vs Missed Breakdown Table
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Strict Formula Verification</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3 text-center">Total Inbound</th>
                <th className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400">Answered</th>
                <th className="py-3 px-3 text-center text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-500/10">Missed</th>
                <th className="py-3 px-3 text-center text-amber-600 dark:text-amber-400">Abandoned</th>
                <th className="py-3 px-3 text-center">Rejected</th>
                <th className="py-3 px-4 text-right">Missed Rate %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {agents.map(agent => {
                const missedRate = (agent.missedCalls / Math.max(1, agent.inboundCalls)) * 100;

                return (
                  <tr key={agent.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                      <img
                        src={agent.avatar}
                        alt={agent.name}
                        className="w-7 h-7 rounded-lg object-cover border border-slate-200"
                      />
                      <div>
                        <div>{agent.name}</div>
                        <span className="text-[10px] text-slate-500 font-mono font-normal">{agent.agentId}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-center text-blue-700 dark:text-blue-300 font-bold">{agent.inboundCalls}</td>
                    <td className="py-3.5 px-3 text-center text-emerald-600 dark:text-emerald-400 font-bold">{agent.connectedCalls}</td>

                    <td className="py-3.5 px-3 text-center bg-rose-50/30 dark:bg-rose-500/10 font-bold">
                      {agent.missedCalls > 0 ? (
                        <span className="text-rose-700 dark:text-rose-400 font-bold">{agent.missedCalls}</span>
                      ) : (
                        <span className="text-slate-400 font-normal">0</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-center text-amber-600 dark:text-amber-300">{agent.abandonedCalls}</td>
                    <td className="py-3.5 px-3 text-center text-slate-400">{agent.rejectedCalls}</td>

                    <td className="py-3.5 px-4 text-right font-sans">
                      <span
                        className={`font-semibold px-2.5 py-0.5 rounded text-xs ${
                          missedRate > 10
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400'
                            : missedRate > 0
                            ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400'
                        }`}
                      >
                        {formatPercentage(missedRate)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Missed Call Recovery & Auto-Redial Queue */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Priority Redial & Customer Recovery Queue</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Unanswered inbound callers waiting for outbound callback
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {missedCallsList.map(call => (
            <div
              key={call.id}
              className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-rose-200 dark:border-rose-500/30 flex items-center justify-between gap-3 shadow-2xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">{call.customerNumber}</span>
                  <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded dark:bg-rose-500/20 dark:text-rose-400">
                    {call.callStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Missed at: {call.time} | Agent: <strong className="text-slate-700 dark:text-slate-300">{call.agentName}</strong>
                </p>
              </div>

              <button
                onClick={() => handleRedial(call.customerNumber, call.callId)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all shrink-0 active:scale-95"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Instant Redial</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
