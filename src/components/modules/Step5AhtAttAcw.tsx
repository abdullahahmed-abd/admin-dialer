import React, { useState } from 'react';
import {
  Timer,
  PhoneCall,
  Clock,
  Layers,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Download,
  Info
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration, formatSecondsToWords } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

export const Step5AhtAttAcw: React.FC = () => {
  const { agents } = useDialer();
  const [metricTab, setMetricTab] = useState<'Combined' | 'Inbound' | 'Outbound'>('Combined');

  // Calculations per agent
  const agentMetrics = agents.map(agent => {
    const handled = Math.max(1, agent.connectedCalls);
    const inHandled = Math.max(1, agent.inboundCalls);
    const outHandled = Math.max(1, agent.outboundCalls);

    // Split talk/hold/acw proportionally for Inbound/Outbound demo
    const inRatio = agent.inboundCalls / Math.max(1, agent.totalCalls);
    const outRatio = agent.outboundCalls / Math.max(1, agent.totalCalls);

    const totalTalk = metricTab === 'Inbound' ? Math.round(agent.totalTalkSeconds * inRatio) : metricTab === 'Outbound' ? Math.round(agent.totalTalkSeconds * outRatio) : agent.totalTalkSeconds;
    const totalHold = metricTab === 'Inbound' ? Math.round(agent.totalHoldSeconds * inRatio) : metricTab === 'Outbound' ? Math.round(agent.totalHoldSeconds * outRatio) : agent.totalHoldSeconds;
    const totalAcw = metricTab === 'Inbound' ? Math.round(agent.totalAcwSeconds * inRatio) : metricTab === 'Outbound' ? Math.round(agent.totalAcwSeconds * outRatio) : agent.totalAcwSeconds;

    const currentHandled = metricTab === 'Inbound' ? inHandled : metricTab === 'Outbound' ? outHandled : handled;

    const avgAtt = Math.round(totalTalk / currentHandled);
    const avgHold = Math.round(totalHold / currentHandled);
    const avgAcw = Math.round(totalAcw / currentHandled);
    const aht = avgAtt + avgHold + avgAcw;

    return {
      ...agent,
      currentHandled,
      totalTalk,
      totalHold,
      totalAcw,
      avgAtt,
      avgHold,
      avgAcw,
      aht,
      maxAht: Math.round(aht * 1.4),
      minAht: Math.max(15, Math.round(aht * 0.6)),
      maxAcw: Math.round(avgAcw * 1.5),
      minAcw: Math.max(5, Math.round(avgAcw * 0.4))
    };
  });

  // Global aggregates
  const globalTotalTalk = agentMetrics.reduce((acc, a) => acc + a.totalTalk, 0);
  const globalTotalHold = agentMetrics.reduce((acc, a) => acc + a.totalHold, 0);
  const globalTotalAcw = agentMetrics.reduce((acc, a) => acc + a.totalAcw, 0);
  const globalHandled = Math.max(1, agentMetrics.reduce((acc, a) => acc + a.currentHandled, 0));

  const globalAvgAtt = Math.round(globalTotalTalk / globalHandled);
  const globalAvgHold = Math.round(globalTotalHold / globalHandled);
  const globalAvgAcw = Math.round(globalTotalAcw / globalHandled);
  const globalAvgAht = globalAvgAtt + globalAvgHold + globalAvgAcw;

  const maxGlobalAht = Math.max(...agentMetrics.map(a => a.aht));
  const minGlobalAht = Math.min(...agentMetrics.map(a => a.aht));
  const maxGlobalAcw = Math.max(...agentMetrics.map(a => a.avgAcw));
  const minGlobalAcw = Math.min(...agentMetrics.map(a => a.avgAcw));

  const handleExport = () => {
    const data = agentMetrics.map(a => ({
      'Agent Name': a.name,
      'Agent ID': a.agentId,
      'Metric Scope': metricTab,
      'Handled Calls': a.currentHandled,
      'Avg ATT (Talk)': formatDuration(a.avgAtt),
      'Avg Hold': formatDuration(a.avgHold),
      'Avg ACW': formatDuration(a.avgAcw),
      'Avg AHT': formatDuration(a.aht),
      'Max AHT': formatDuration(a.maxAht),
      'Min AHT': formatDuration(a.minAht),
      'Total Talk Time': formatSecondsToWords(a.totalTalk),
      'Total Hold Time': formatSecondsToWords(a.totalHold),
      'Total ACW Time': formatSecondsToWords(a.totalAcw)
    }));
    exportToExcel(data, `Step5_AHT_ATT_ACW_${metricTab}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30">
              STEP 5 — AGENT AHT / ATT / ACW
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Formula: AHT = (Talk + Hold + ACW) ÷ Handled
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Average Handle Time & Wrap-up Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Detailed tracking of Average, Maximum, Minimum AHT and ACW with dedicated Inbound vs Outbound segregation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Tab Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-0.5">
            {(['Combined', 'Inbound', 'Outbound'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setMetricTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  metricTab === tab ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab} Metrics
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-purple-600 dark:hover:bg-purple-500 text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Step 5</span>
          </button>
        </div>
      </div>

      {/* Formula Explanation Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-700 dark:text-purple-300 uppercase tracking-wider">
              Mathematical Core Equation
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
              <strong className="text-slate-900 dark:text-white">AHT = (Talk Time + Hold Time + ACW) ÷ Handled Calls</strong>. 
              ATT = Average Talk Time. ACW = After-Call Work (Wrap-up duration).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="text-center">
            <span className="text-slate-400 block text-[10px]">Avg ATT</span>
            <strong className="text-blue-600 dark:text-blue-400">{formatDuration(globalAvgAtt)}</strong>
          </div>
          <span className="text-slate-400 font-bold">+</span>
          <div className="text-center">
            <span className="text-slate-400 block text-[10px]">Avg Hold</span>
            <strong className="text-amber-600 dark:text-amber-400">{formatDuration(globalAvgHold)}</strong>
          </div>
          <span className="text-slate-400 font-bold">+</span>
          <div className="text-center">
            <span className="text-slate-400 block text-[10px]">Avg ACW</span>
            <strong className="text-indigo-600 dark:text-cyan-400">{formatDuration(globalAvgAcw)}</strong>
          </div>
          <span className="text-slate-400 font-bold">=</span>
          <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/20 border border-purple-200 dark:border-purple-500/40 text-center">
            <span className="text-purple-700 dark:text-purple-300 block text-[10px] font-bold">Global AHT</span>
            <strong className="text-purple-900 dark:text-white text-sm">{formatDuration(globalAvgAht)}</strong>
          </div>
        </div>
      </div>

      {/* Global Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-500/30 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-purple-700 dark:text-purple-400">Average AHT</span>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{formatDuration(globalAvgAht)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Target SLA: 04:30</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Max AHT</span>
          <div className="text-2xl font-bold font-mono text-rose-700 dark:text-rose-400 mt-1">{formatDuration(maxGlobalAht)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Longest handle call</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">Min AHT</span>
          <div className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-1">{formatDuration(minGlobalAht)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Quickest resolution</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-cyan-400">Average ACW</span>
          <div className="text-2xl font-bold font-mono text-blue-700 dark:text-cyan-400 mt-1">{formatDuration(globalAvgAcw)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Wrap-up avg</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Max ACW</span>
          <div className="text-2xl font-bold font-mono text-rose-700 dark:text-rose-300 mt-1">{formatDuration(maxGlobalAcw)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Max wrap-up delay</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">Total Talk Time</span>
          <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-1">{formatSecondsToWords(globalTotalTalk)}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Accumulated call time</span>
        </div>
      </div>

      {/* Agent Level Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3 text-center">Handled Calls</th>
                <th className="py-3 px-3 text-center">Avg ATT (Talk)</th>
                <th className="py-3 px-3 text-center">Avg Hold</th>
                <th className="py-3 px-3 text-center">Avg ACW</th>
                <th className="py-3 px-3 text-center bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300">Avg AHT</th>
                <th className="py-3 px-3 text-center">Max AHT</th>
                <th className="py-3 px-3 text-center">Min AHT</th>
                <th className="py-3 px-3 text-center">Total Talk</th>
                <th className="py-3 px-3 text-center">Total ACW</th>
                <th className="py-3 px-4 text-right">Total Hold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {agentMetrics.map(agent => (
                <tr key={agent.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                    <img
                      src={agent.avatar}
                      alt={agent.name}
                      className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <div>{agent.name}</div>
                      <span className="text-[10px] text-slate-500 font-mono font-normal">{agent.agentId}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-center text-slate-800 dark:text-slate-200 font-bold">{agent.currentHandled}</td>
                  <td className="py-3.5 px-3 text-center text-blue-700 dark:text-blue-300">{formatDuration(agent.avgAtt)}</td>
                  <td className="py-3.5 px-3 text-center text-amber-700 dark:text-amber-300">{formatDuration(agent.avgHold)}</td>
                  <td className="py-3.5 px-3 text-center text-indigo-700 dark:text-cyan-300">{formatDuration(agent.avgAcw)}</td>

                  {/* Calculated AHT Highlight */}
                  <td className="py-3.5 px-3 text-center bg-purple-50/50 dark:bg-purple-500/10 font-bold text-purple-900 dark:text-white text-xs">
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30">
                      {formatDuration(agent.aht)}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center text-rose-700 dark:text-rose-300">{formatDuration(agent.maxAht)}</td>
                  <td className="py-3.5 px-3 text-center text-emerald-700 dark:text-emerald-300">{formatDuration(agent.minAht)}</td>
                  <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 font-sans">{formatSecondsToWords(agent.totalTalk)}</td>
                  <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 font-sans">{formatSecondsToWords(agent.totalAcw)}</td>
                  <td className="py-3.5 px-4 text-right text-slate-600 dark:text-slate-300 font-sans">{formatSecondsToWords(agent.totalHold)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
