import React, { useState } from 'react';
import {
  History,
  Search,
  Filter,
  Download,
  Clock,
  PhoneCall,
  Mic,
  Play,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Badge } from '../common/Badge';
import { formatDuration } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

export const Step12CallHistory: React.FC = () => {
  const { calls, campaigns, openTimeline, setSelectedTab } = useDialer();
  const [search, setSearch] = useState('');
  const [callTypeFilter, setCallTypeFilter] = useState<'ALL' | 'Inbound' | 'Outbound'>('ALL');
  const [campaignFilter, setCampaignFilter] = useState<string>('ALL');

  const filteredCalls = calls.filter(call => {
    const matchType = callTypeFilter === 'ALL' || call.callType === callTypeFilter;
    const matchCamp = campaignFilter === 'ALL' || call.campaignId === campaignFilter;
    const matchSearch =
      call.callId.toLowerCase().includes(search.toLowerCase()) ||
      call.customerNumber.includes(search) ||
      call.agentName.toLowerCase().includes(search.toLowerCase()) ||
      call.disposition.toLowerCase().includes(search.toLowerCase());
    return matchType && matchCamp && matchSearch;
  });

  const handleExport = () => {
    const data = filteredCalls.map(c => ({
      'Call ID': c.callId,
      'Date': c.date,
      'Time': c.time,
      'Customer Number': c.customerNumber,
      'Customer Name': c.customerName,
      'Call Type': c.callType,
      'Campaign': c.campaign,
      'Agent': c.agentName,
      'Status': c.callStatus,
      'Call Duration': formatDuration(c.callDurationSeconds),
      'Talk Time': formatDuration(c.talkTimeSeconds),
      'Hold Time': formatDuration(c.holdTimeSeconds),
      'ACW Time': formatDuration(c.acwSeconds),
      'AHT': formatDuration(c.ahtSeconds),
      'Disposition': c.disposition,
      'Sub-Disposition': c.subDisposition || '',
      'Remark': c.remark
    }));
    exportToExcel(data, 'Call_History_Step12');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30">
              STEP 12 — CALL HISTORY & 8-PHASE TIMELINE
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Complete Event Lifecycle Logging
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Agent Call History & Granular Event Records
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Audit Date, Time, Customer Number, Call Type, Campaign, Duration, Talk, Hold, ACW, AHT, Disposition, Remark, Audio, and 8-Phase Timeline.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSelectedTab('step-14')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-all shadow-xs"
          >
            <Mic className="w-3.5 h-3.5 text-blue-600 dark:text-indigo-400" />
            <span>Recordings Player (Step 14)</span>
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-purple-600 dark:hover:bg-purple-500 text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Call History</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by Call ID, Customer #, Agent, or Disposition..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Call Type:</span>
            <select
              value={callTypeFilter}
              onChange={e => setCallTypeFilter(e.target.value as 'ALL' | 'Inbound' | 'Outbound')}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="Inbound">Inbound Only</option>
              <option value="Outbound">Outbound Only</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Campaign:</span>
            <select
              value={campaignFilter}
              onChange={e => setCampaignFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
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
      </div>

      {/* Call History Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Call ID / Timestamp</th>
                <th className="py-3 px-3">Customer Info</th>
                <th className="py-3 px-3">Agent Name</th>
                <th className="py-3 px-3">Type & Campaign</th>
                <th className="py-3 px-2 text-center">Duration</th>
                <th className="py-3 px-2 text-center">Talk</th>
                <th className="py-3 px-2 text-center">Hold</th>
                <th className="py-3 px-2 text-center">ACW</th>
                <th className="py-3 px-2 text-center text-indigo-700 dark:text-purple-300">AHT</th>
                <th className="py-3 px-3">Disposition & Remark</th>
                <th className="py-3 px-4 text-right">8-Phase Timeline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {filteredCalls.map(call => (
                <tr key={call.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                  {/* Call ID & Time */}
                  <td className="py-3.5 px-4 font-sans">
                    <div className="font-mono font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-indigo-400 transition-colors">
                      {call.callId}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {call.date} • {call.time}
                    </div>
                  </td>

                  {/* Customer */}
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{call.customerNumber}</div>
                    <div className="text-[10px] text-slate-400 font-sans">{call.customerName}</div>
                  </td>

                  {/* Agent */}
                  <td className="py-3.5 px-3 font-sans">
                    <div className="font-bold text-slate-900 dark:text-white">{call.agentName}</div>
                    <Badge status={call.callStatus} size="sm" showPulse={false} />
                  </td>

                  {/* Campaign */}
                  <td className="py-3.5 px-3 font-sans">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        call.callType === 'Inbound'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/20 dark:text-blue-300'
                          : 'bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-500/20 dark:text-purple-300'
                      }`}
                    >
                      {call.callType}
                    </span>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[140px]">
                      {call.campaign}
                    </div>
                  </td>

                  {/* Time columns */}
                  <td className="py-3.5 px-2 text-center font-bold text-slate-900 dark:text-white">
                    {formatDuration(call.callDurationSeconds)}
                  </td>
                  <td className="py-3.5 px-2 text-center text-blue-700 dark:text-blue-300">
                    {formatDuration(call.talkTimeSeconds)}
                  </td>
                  <td className="py-3.5 px-2 text-center text-amber-700 dark:text-amber-300">
                    {formatDuration(call.holdTimeSeconds)}
                  </td>
                  <td className="py-3.5 px-2 text-center text-indigo-700 dark:text-cyan-300">
                    {formatDuration(call.acwSeconds)}
                  </td>
                  <td className="py-3.5 px-2 text-center font-bold text-indigo-700 dark:text-purple-300 bg-indigo-50/40 dark:bg-purple-500/10">
                    {formatDuration(call.ahtSeconds)}
                  </td>

                  {/* Disposition */}
                  <td className="py-3.5 px-3 font-sans">
                    <span className="font-semibold text-xs text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
                      {call.disposition}
                    </span>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1 italic">
                      "{call.remark}"
                    </p>
                  </td>

                  {/* 8-Phase Timeline Trigger */}
                  <td className="py-3.5 px-4 text-right font-sans">
                    <button
                      onClick={() => openTimeline(call)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-purple-600 dark:hover:bg-purple-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>View Timeline</span>
                    </button>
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
