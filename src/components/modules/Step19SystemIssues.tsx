import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Zap,
  RefreshCw,
  Server,
  Radio,
  Clock,
  Filter,
  Check
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { SystemIssueType, IssueSeverity } from '../../types/dialer';

const ISSUE_CATEGORIES: SystemIssueType[] = [
  'Agent Auto Logout',
  'SIP Disconnection',
  'Call Not Ringing',
  'Call Stuck in Progress',
  'Ringtone Continuing',
  'Disposition Not Saving',
  'Queue Not Updating',
  'Report Mismatch',
  'Recording Failure',
  'Server/Telephony Error'
];

export const Step19SystemIssues: React.FC = () => {
  const { systemIssues, telephonyMetrics, resolveSystemIssue, triggerSystemIssue } = useDialer();
  const [severityFilter, setSeverityFilter] = useState<'ALL' | IssueSeverity>('ALL');

  const filteredIssues = systemIssues.filter(
    iss => severityFilter === 'ALL' || iss.severity === severityFilter
  );

  const unresolvedCount = systemIssues.filter(i => !i.resolved).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30">
              STEP 19 — SYSTEM ISSUE & TELEPHONY MONITORING
            </span>
            <span className="text-xs text-slate-400 font-mono">
              SIP Gateway & Diagnostics Watchdog
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Telephony Server Health & Incident Log
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time tracking of SIP Disconnections, Auto Logouts, Stuck Calls, Disposition Retries, Recording Failures, and Telephony Latency.
          </p>
        </div>

        <button
          onClick={() => triggerSystemIssue()}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition-all active:scale-95"
        >
          <Zap className="w-4 h-4" />
          <span>Simulate Telephony Anomaly</span>
        </button>
      </div>

      {/* Telephony Infrastructure Health Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-400">Telephony Health</span>
            <div className="text-3xl font-extrabold font-mono text-emerald-400 mt-1">
              {telephonyMetrics.telephonyHealthPercentage}%
            </div>
            <span className="text-[10px] text-slate-400">High availability</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Server className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-indigo-400">SIP Media Latency</span>
            <div className="text-3xl font-extrabold font-mono text-white mt-1">
              {telephonyMetrics.serverLatencyMs}ms
            </div>
            <span className="text-[10px] text-slate-400">US-East Gateway Trunk</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-cyan-400">Active SIP Trunks</span>
            <div className="text-3xl font-extrabold font-mono text-white mt-1">
              {telephonyMetrics.activeSipTrunks} / {telephonyMetrics.totalSipTrunks}
            </div>
            <span className="text-[10px] text-slate-400">All channels registered</span>
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
            <Radio className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-rose-500/30 bg-rose-950/20 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-rose-400">Unresolved Incidents</span>
            <div className="text-3xl font-extrabold font-mono text-rose-400 mt-1">
              {unresolvedCount}
            </div>
            <span className="text-[10px] text-rose-300 font-semibold">Active alerts</span>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/20 text-rose-400">
            <ShieldAlert className="w-5 h-5 animate-bounce" />
          </div>
        </div>
      </div>

      {/* 10 Monitored Document Issue Types */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          10 Tracked System Issue Categories
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {ISSUE_CATEGORIES.map(issueType => {
            const count = systemIssues.filter(i => i.type === issueType && !i.resolved).length;

            return (
              <div
                key={issueType}
                className={`p-3 rounded-xl border text-xs ${
                  count > 0
                    ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400'
                }`}
              >
                <div className="font-bold truncate text-white">{issueType}</div>
                <div className="flex items-center justify-between mt-1 text-[11px]">
                  <span>Status:</span>
                  <strong className={count > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                    {count > 0 ? `${count} Active` : 'Healthy'}
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Incident Log Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">
            Live System Incident & Telephony Anomaly Log
          </h3>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Severity:</span>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value as 'ALL' | IssueSeverity)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Info">Info</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-3">Issue Type</th>
                <th className="py-3 px-3">Timestamp</th>
                <th className="py-3 px-3">Affected Agent / Call ID</th>
                <th className="py-3 px-4">Diagnostic Details</th>
                <th className="py-3 px-4 text-right">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-[11px]">
              {filteredIssues.map(iss => (
                <tr key={iss.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        iss.severity === 'Critical'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                          : iss.severity === 'High'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      }`}
                    >
                      {iss.severity}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 font-bold text-white font-sans">{iss.type}</td>

                  <td className="py-3.5 px-3 font-mono text-slate-400">{iss.timestamp}</td>

                  <td className="py-3.5 px-3 font-mono text-slate-300">
                    {iss.affectedAgent || iss.affectedCallId || 'SIP Trunk Core'}
                  </td>

                  <td className="py-3.5 px-4 text-slate-300 max-w-md">{iss.details}</td>

                  <td className="py-3.5 px-4 text-right font-sans">
                    {iss.resolved ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolved ({iss.resolvedAt || 'Done'})</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => resolveSystemIssue(iss.id)}
                        className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all active:scale-95"
                      >
                        Mark Resolved
                      </button>
                    )}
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
