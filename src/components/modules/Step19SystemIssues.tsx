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
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
              STEP 19 — SYSTEM ISSUES & DIAGNOSTICS
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Auto-Anomaly Diagnostic Logger
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Telephony Engine, Network & Audio Diagnostics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tracks 10 monitored issues: One-way Audio, No Audio, Call Drop, Call Mute, Dead Air, Dial Tone Delay, Login Failure, Recording Error, Echo, Network Issue.
          </p>
        </div>

        <button
          onClick={() => triggerSystemIssue()}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Simulate Telephony Anomaly</span>
        </button>
      </div>

      {/* Telephony Infrastructure Health Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-emerald-500/30 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Telephony Health</span>
            <div className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {telephonyMetrics.telephonyHealthPercentage}%
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">High availability</span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
            <Server className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-indigo-400">SIP Media Latency</span>
            <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {telephonyMetrics.serverLatencyMs}ms
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">US-East Gateway Trunk</span>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 dark:bg-indigo-500/10 dark:text-indigo-400 border border-blue-200 dark:border-indigo-500/20">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-cyan-400">Active SIP Trunks</span>
            <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1">
              {telephonyMetrics.activeSipTrunks} / {telephonyMetrics.totalSipTrunks}
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">All channels registered</span>
          </div>
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-cyan-500/10 dark:text-cyan-400 border border-indigo-200 dark:border-cyan-500/20">
            <Radio className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-500/30 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Unresolved Incidents</span>
            <div className="text-3xl font-bold font-mono text-rose-700 dark:text-rose-400 mt-1">
              {unresolvedCount}
            </div>
            <span className="text-[10px] text-rose-600 dark:text-rose-300 font-semibold">Active alerts</span>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 10 Monitored Document Issue Types */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          10 Tracked System Issue Categories
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {ISSUE_CATEGORIES.map(issueType => {
            const count = systemIssues.filter(i => i.type === issueType && !i.resolved).length;

            return (
              <div
                key={issueType}
                className={`p-3 rounded-xl border text-xs shadow-2xs ${
                  count > 0
                    ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/10 dark:border-rose-500/40 dark:text-rose-200'
                    : 'bg-white dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-400'
                }`}
              >
                <div className="font-semibold truncate text-slate-900 dark:text-white">{issueType}</div>
                <div className="flex items-center justify-between mt-1 text-[11px]">
                  <span className="text-slate-500">Status:</span>
                  <strong className={count > 0 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-semibold'}>
                    {count > 0 ? `${count} Active` : 'Healthy'}
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Incident Log Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Live System Incident & Telephony Anomaly Log
          </h3>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Severity:</span>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value as 'ALL' | IssueSeverity)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 text-xs text-slate-800 dark:text-white focus:outline-none"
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
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-3">Issue Type</th>
                <th className="py-3 px-3">Timestamp</th>
                <th className="py-3 px-3">Affected Agent / Call ID</th>
                <th className="py-3 px-4">Diagnostic Details</th>
                <th className="py-3 px-4 text-right">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-[11px]">
              {filteredIssues.map(iss => (
                <tr key={iss.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        iss.severity === 'Critical'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400'
                          : iss.severity === 'High'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-sky-500/20 dark:text-sky-300'
                      }`}
                    >
                      {iss.severity}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white font-sans">{iss.type}</td>

                  <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400">{iss.timestamp}</td>

                  <td className="py-3.5 px-3 font-mono text-slate-700 dark:text-slate-300">
                    {iss.affectedAgent || iss.affectedCallId || 'SIP Trunk Core'}
                  </td>

                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-md">{iss.details}</td>

                  <td className="py-3.5 px-4 text-right font-sans">
                    {iss.resolved ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolved ({iss.resolvedAt || 'Done'})</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => resolveSystemIssue(iss.id)}
                        className="px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold text-xs shadow-xs transition-all active:scale-95"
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
