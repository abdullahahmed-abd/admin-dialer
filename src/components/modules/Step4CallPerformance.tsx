import React, { useState } from 'react';
import {
  BarChart3,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  AlertTriangle,
  PhoneForwarded,
  Search,
  Filter,
  ArrowUpDown,
  Download
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatPercentage } from '../../utils/formatters';
import { exportToExcel, exportToCSV } from '../../utils/excelExport';

export const Step4CallPerformance: React.FC = () => {
  const { agents, campaigns, setSelectedTab } = useDialer();
  const [search, setSearch] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState<string>('ALL');
  const [sortField, setSortField] = useState<string>('totalCalls');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const filteredAgents = agents
    .filter(agent => {
      const matchCampaign = selectedCampaign === 'ALL' || agent.assignedCampaignId === selectedCampaign;
      const matchSearch =
        agent.name.toLowerCase().includes(search.toLowerCase()) ||
        agent.agentId.toLowerCase().includes(search.toLowerCase());
      return matchCampaign && matchSearch;
    })
    .sort((a, b) => {
      const valA = (a as unknown as Record<string, number>)[sortField] || 0;
      const valB = (b as unknown as Record<string, number>)[sortField] || 0;
      return sortAsc ? valA - valB : valB - valA;
    });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const handleExport = (type: 'xlsx' | 'csv') => {
    const data = filteredAgents.map(a => ({
      'Agent Name': a.name,
      'Agent ID': a.agentId,
      'Campaign': a.assignedCampaign,
      'Total Calls': a.totalCalls,
      'Inbound Calls': a.inboundCalls,
      'Outbound Calls': a.outboundCalls,
      'Connected Calls': a.connectedCalls,
      'Not Connected': a.totalCalls - a.connectedCalls,
      'Missed Calls': a.missedCalls,
      'Abandoned Calls': a.abandonedCalls,
      'Rejected Calls': a.rejectedCalls,
      'Failed Calls': a.failedCalls,
      'Transferred Calls': a.transferredCalls,
      'Missed Rate %': ((a.missedCalls / Math.max(1, a.inboundCalls)) * 100).toFixed(1) + '%'
    }));

    if (type === 'xlsx') {
      exportToExcel(data, 'Agent_Call_Performance_Step4');
    } else {
      exportToCSV(data, 'Agent_Call_Performance_Step4');
    }
  };

  // Totals for header
  const totalCalls = agents.reduce((acc, a) => acc + a.totalCalls, 0);
  const totalConnected = agents.reduce((acc, a) => acc + a.connectedCalls, 0);
  const totalMissed = agents.reduce((acc, a) => acc + a.missedCalls, 0);
  const totalInbound = agents.reduce((acc, a) => acc + a.inboundCalls, 0);
  const totalOutbound = agents.reduce((acc, a) => acc + a.outboundCalls, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
              STEP 4 — AGENT-WISE CALL PERFORMANCE
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Aggregate: {totalCalls} Total Calls Handled
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Granular Agent Call Volume & Missed Call Audits
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Strict accounting of Inbound, Outbound, Connected, Not Connected, Missed, Abandoned, Rejected, Failed, and Transferred calls.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('xlsx')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel Export</span>
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-all shadow-xs"
          >
            <span>CSV Export</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Calls Handled</span>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{totalCalls}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">All campaigns combined</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Connected Calls</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">{totalConnected}</div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
            {formatPercentage((totalConnected / Math.max(1, totalCalls)) * 100)} Connect Rate
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-500/30 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Missed by Agents</span>
          <div className="text-2xl font-bold font-mono text-rose-700 dark:text-rose-400 mt-1">{totalMissed}</div>
          <span className="text-[10px] text-rose-600 dark:text-rose-300 font-semibold cursor-pointer underline" onClick={() => setSelectedTab('step-9')}>
            View Step 9 Missed Log &rarr;
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">Inbound Calls</span>
          <div className="text-2xl font-bold font-mono text-blue-700 dark:text-blue-400 mt-1">{totalInbound}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Customer initiated</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-purple-400">Outbound Calls</span>
          <div className="text-2xl font-bold font-mono text-indigo-700 dark:text-purple-400 mt-1">{totalOutbound}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">Dialer dispatched</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Filter by agent name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
          <Filter className="w-3.5 h-3.5" />
          <span>Campaign:</span>
          <select
            value={selectedCampaign}
            onChange={e => setSelectedCampaign(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Campaigns</option>
            {campaigns.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white" onClick={() => handleSort('totalCalls')}>
                  <div className="flex items-center gap-1">
                    <span>Total Calls</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white" onClick={() => handleSort('inboundCalls')}>
                  <div className="flex items-center gap-1">
                    <span>Inbound</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white" onClick={() => handleSort('outboundCalls')}>
                  <div className="flex items-center gap-1">
                    <span>Outbound</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white" onClick={() => handleSort('connectedCalls')}>
                  <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <span>Connected</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Not Connected</th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-900 dark:hover:text-white bg-rose-50/50 dark:bg-rose-500/10" onClick={() => handleSort('missedCalls')}>
                  <div className="flex items-center justify-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                    <span>Missed Calls</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Abandoned</th>
                <th className="py-3 px-3 text-center">Rejected</th>
                <th className="py-3 px-3 text-center">Failed</th>
                <th className="py-3 px-3 text-center">Transferred</th>
                <th className="py-3 px-4 text-right">Missed Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {filteredAgents.map(agent => {
                const notConnected = Math.max(0, agent.totalCalls - agent.connectedCalls);
                const missedRate = (agent.missedCalls / Math.max(1, agent.inboundCalls)) * 100;

                return (
                  <tr key={agent.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    {/* Agent Name */}
                    <td className="py-3.5 px-4 font-sans font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                      <img
                        src={agent.avatar}
                        alt={agent.name}
                        className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <div>{agent.name}</div>
                        <span className="text-[10px] text-slate-500 font-mono font-normal">
                          {agent.agentId}
                        </span>
                      </div>
                    </td>

                    {/* Total */}
                    <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">{agent.totalCalls}</td>

                    {/* Inbound */}
                    <td className="py-3.5 px-3 text-blue-700 dark:text-blue-300 font-semibold">{agent.inboundCalls}</td>

                    {/* Outbound */}
                    <td className="py-3.5 px-3 text-indigo-700 dark:text-purple-300 font-semibold">{agent.outboundCalls}</td>

                    {/* Connected */}
                    <td className="py-3.5 px-3 text-emerald-600 dark:text-emerald-400 font-bold">{agent.connectedCalls}</td>

                    {/* Not Connected */}
                    <td className="py-3.5 px-3 text-center text-slate-500">{notConnected}</td>

                    {/* Missed Calls */}
                    <td className="py-3.5 px-3 text-center bg-rose-50/30 dark:bg-rose-500/10">
                      {agent.missedCalls > 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/40">
                          {agent.missedCalls} Missed
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">0</span>
                      )}
                    </td>

                    {/* Abandoned */}
                    <td className="py-3.5 px-3 text-center text-amber-600 dark:text-amber-400">{agent.abandonedCalls}</td>

                    {/* Rejected */}
                    <td className="py-3.5 px-3 text-center text-rose-600 dark:text-rose-300">{agent.rejectedCalls}</td>

                    {/* Failed */}
                    <td className="py-3.5 px-3 text-center text-slate-400">{agent.failedCalls}</td>

                    {/* Transferred */}
                    <td className="py-3.5 px-3 text-center text-blue-600 dark:text-cyan-400">{agent.transferredCalls}</td>

                    {/* Missed Rate % */}
                    <td className="py-3.5 px-4 text-right font-sans">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded ${
                          missedRate > 10
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
                            : missedRate > 0
                            ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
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
    </div>
  );
};
