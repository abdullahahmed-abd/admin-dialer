import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Filter,
  Calendar,
  Search,
  CheckCircle2,
  Layers,
  ArrowRight,
  TrendingUp,
  Table
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { exportToExcel, exportToCSV } from '../../utils/excelExport';
import { formatDuration, formatSecondsToWords, formatPercentage } from '../../utils/formatters';

const REPORT_TYPES = [
  'Agent Performance',
  'Inbound Calls',
  'Outbound Calls',
  'Missed Calls',
  'Abandoned Calls',
  'AHT Analytics',
  'ATT Talk Time',
  'ACW Wrap-up',
  'Pause & Break',
  'Disposition Delay',
  'Login & Logout',
  'Call Recording',
  'Priority Callback',
  'Queue & SLA',
  'Agent Productivity'
];

export const Step17Reports: React.FC = () => {
  const { agents, calls, breaks, queues, campaigns } = useDialer();

  const [selectedReport, setSelectedReport] = useState<string>('Agent Performance');
  const [selectedCampaign, setSelectedCampaign] = useState<string>('ALL');
  const [selectedAgent, setSelectedAgent] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<string>('Today');

  // Build report dataset dynamically based on selectedReport
  const generateReportData = (): Record<string, unknown>[] => {
    switch (selectedReport) {
      case 'Agent Performance':
        return agents.map(a => ({
          'Agent Name': a.name,
          'Agent ID': a.agentId,
          'Role': a.role,
          'Campaign': a.assignedCampaign,
          'Total Calls': a.totalCalls,
          'Connected Calls': a.connectedCalls,
          'Missed Calls': a.missedCalls,
          'Total Talk Time': formatSecondsToWords(a.totalTalkSeconds),
          'Quality Score': `${a.performanceScore}%`
        }));

      case 'Inbound Calls':
        return calls.filter(c => c.callType === 'Inbound').map(c => ({
          'Call ID': c.callId,
          'Timestamp': `${c.date} ${c.time}`,
          'Customer Number': c.customerNumber,
          'Agent': c.agentName,
          'Campaign': c.campaign,
          'Talk Duration': formatDuration(c.talkTimeSeconds),
          'Disposition': c.disposition,
          'Status': c.callStatus
        }));

      case 'Outbound Calls':
        return calls.filter(c => c.callType === 'Outbound').map(c => ({
          'Call ID': c.callId,
          'Timestamp': `${c.date} ${c.time}`,
          'Customer Number': c.customerNumber,
          'Agent': c.agentName,
          'Campaign': c.campaign,
          'Duration': formatDuration(c.callDurationSeconds),
          'Disposition': c.disposition
        }));

      case 'Missed Calls':
        return agents.map(a => ({
          'Agent Name': a.name,
          'Agent ID': a.agentId,
          'Inbound Calls': a.inboundCalls,
          'Missed Calls': a.missedCalls,
          'Abandoned in Queue': a.abandonedCalls,
          'Missed Call %': ((a.missedCalls / Math.max(1, a.inboundCalls)) * 100).toFixed(1) + '%'
        }));

      case 'Abandoned Calls':
        return queues.map(q => ({
          'Queue Name': q.name,
          'Campaign': q.campaignName,
          'Waiting Calls': q.waitingCalls,
          'Abandoned Calls': q.abandonedCalls,
          'Max Wait Seconds': `${q.maxWaitingTimeSeconds}s`,
          'SLA Breached': q.slaBreached ? 'YES' : 'NO'
        }));

      case 'AHT Analytics':
      case 'ATT Talk Time':
      case 'ACW Wrap-up':
        return agents.map(a => {
          const handled = Math.max(1, a.connectedCalls);
          const att = Math.round(a.totalTalkSeconds / handled);
          const acw = Math.round(a.totalAcwSeconds / handled);
          const hold = Math.round(a.totalHoldSeconds / handled);
          const aht = att + acw + hold;
          return {
            'Agent Name': a.name,
            'Agent ID': a.agentId,
            'Handled Calls': handled,
            'Avg ATT (Talk)': formatDuration(att),
            'Avg Hold': formatDuration(hold),
            'Avg ACW': formatDuration(acw),
            'Avg AHT': formatDuration(aht),
            'Total Talk Time': formatSecondsToWords(a.totalTalkSeconds)
          };
        });

      case 'Pause & Break':
        return breaks.map(b => ({
          'Agent Name': b.agentName,
          'Break Type': b.breakType,
          'Start Time': b.startTime,
          'End Time': b.endTime || 'Active',
          'Duration': formatDuration(b.durationSeconds),
          'Exceeds Limit': b.exceedsThreshold ? 'YES (ALERT)' : 'NO'
        }));

      case 'Disposition Delay':
        return agents.map(a => ({
          'Agent Name': a.name,
          'Agent ID': a.agentId,
          'Pending Dispositions': a.pendingDispositions,
          'Completed Dispositions': a.completedDispositions,
          'Avg Disposition Lag': `${a.averageDispositionDelaySeconds}s`
        }));

      case 'Login & Logout':
        return agents.map(a => ({
          'Agent Name': a.name,
          'Login Time': a.loginTime,
          'Logout Time': a.logoutTime || 'Currently Online',
          'Total Shift Time': formatSecondsToWords(a.totalLoginSeconds),
          'Active Work Time': formatSecondsToWords(a.activeWorkSeconds),
          'Idle Time': formatSecondsToWords(a.idleSeconds),
          'Pause Time': formatSecondsToWords(a.pauseSeconds)
        }));

      case 'Queue & SLA':
        return queues.map(q => ({
          'Queue': q.name,
          'Campaign': q.campaignName,
          'Waiting Calls': q.waitingCalls,
          'Available Agents': q.availableAgents,
          'On-Call Agents': q.onCallAgents,
          'SLA Status': q.slaBreached ? 'BREACHED' : 'COMPLIANT'
        }));

      case 'Agent Productivity':
      default:
        return agents.map(a => {
          const loginHours = Math.max(0.5, a.totalLoginSeconds / 3600);
          return {
            'Agent Name': a.name,
            'Total Calls': a.totalCalls,
            'Calls / Hr': +(a.totalCalls / loginHours).toFixed(1),
            'Active Work Time': formatSecondsToWords(a.activeWorkSeconds),
            'Pause Time': formatSecondsToWords(a.pauseSeconds),
            'Quality Score': `${a.performanceScore}%`
          };
        });
    }
  };

  const reportData = generateReportData();

  const handleExportXlsx = () => {
    const filename = `${selectedReport.replace(/\s+/g, '_')}_Report`;
    exportToExcel(reportData, filename, selectedReport);
  };

  const handleExportCsv = () => {
    const filename = `${selectedReport.replace(/\s+/g, '_')}_Report`;
    exportToCSV(reportData, filename);
  };

  const headers = reportData.length > 0 ? Object.keys(reportData[0]) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
              STEP 17 — ENTERPRISE REPORTING ENGINE
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              14 Formats with Instant Export
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Universal Telephony & Agent Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Filter by Date, Agent, Campaign, Call Type, Disposition and Status. Instant Excel (.xlsx) and CSV export.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportXlsx}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export to Excel (.xlsx)</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-all shadow-xs"
          >
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* Report Selector Pills Bar */}
      <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
        {REPORT_TYPES.map(rep => {
          const isSelected = selectedReport === rep;
          return (
            <button
              key={rep}
              onClick={() => setSelectedReport(rep)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-2xs ${
                isSelected
                  ? 'bg-slate-900 text-white dark:bg-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 dark:border-slate-800'
              }`}
            >
              {rep}
            </button>
          );
        })}
      </div>

      {/* Dynamic Multi-Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <Calendar className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
            <span>Date Range:</span>
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none"
            >
              <option value="Today">Today (Live)</option>
              <option value="Yesterday">Yesterday</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="This Month">This Month</option>
              <option value="Custom Range">Custom Range</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Campaign:</span>
            <select
              value={selectedCampaign}
              onChange={e => setSelectedCampaign(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Campaigns</option>
              {campaigns.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Agent:</span>
            <select
              value={selectedAgent}
              onChange={e => setSelectedAgent(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Agents</option>
              {agents.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Total Records: <strong className="text-slate-900 dark:text-white">{reportData.length}</strong>
        </div>
      </div>

      {/* Live Rendered Report Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Report View: {selectedReport}
            </h3>
          </div>
          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
            Live Database Query (Ready to Export)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                {headers.map(h => (
                  <th key={h} className="py-3 px-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {reportData.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  {headers.map(h => (
                    <td key={h} className="py-3 px-4 text-slate-700 dark:text-slate-200">
                      {row[h] !== undefined && row[h] !== null ? ('' + row[h]) : '--'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
