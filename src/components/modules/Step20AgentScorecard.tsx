import React, { useState } from 'react';
import {
  Award,
  Printer,
  Download,
  User,
  Calendar,
  PhoneCall,
  Timer,
  Coffee,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Clock,
  Sparkles,
  ShieldCheck,
  Star
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Agent } from '../../types/dialer';
import { formatDuration, formatSecondsToWords, formatPercentage } from '../../utils/formatters';

export const Step20AgentScorecard: React.FC = () => {
  const { agents } = useDialer();
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id || 'agt-1');
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-24');

  const agent = agents.find(a => a.id === selectedAgentId) || agents[0];

  // Calculate detailed scorecard stats
  const handled = Math.max(1, agent.connectedCalls);
  const notConnected = Math.max(0, agent.totalCalls - agent.connectedCalls);
  const att = Math.round(agent.totalTalkSeconds / handled);
  const acw = Math.round(agent.totalAcwSeconds / handled);
  const hold = Math.round(agent.totalHoldSeconds / handled);
  const aht = att + acw + hold;

  const loginHours = Math.max(0.5, agent.totalLoginSeconds / 3600);
  const callsPerHour = +(agent.totalCalls / loginHours).toFixed(1);
  const effectiveDenominator = Math.max(1, agent.totalLoginSeconds - Math.min(agent.pauseSeconds, 1800));
  const productivityPct = Math.min(100, Math.max(10, +((agent.activeWorkSeconds / effectiveDenominator) * 100).toFixed(1)));
  const missedRate = (agent.missedCalls / Math.max(1, agent.inboundCalls)) * 100;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/30">
              STEP 20 — FINAL AGENT SCORECARD
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              360-Degree Performance Appraisal
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Executive Agent Scorecard & KPI Evaluation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Full consolidation of calls, handle times, break intervals, disposition lags, and productivity scoring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Agent Selector */}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3 py-1.5 rounded-xl shadow-xs">
            <User className="w-3.5 h-3.5 text-blue-600 dark:text-indigo-400" />
            <span>Select Agent:</span>
            <select
              value={selectedAgentId}
              onChange={e => setSelectedAgentId(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-white font-bold focus:outline-none"
            >
              {agents.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.agentId})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3 py-1.5 rounded-xl shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-white focus:outline-none"
            />
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF Scorecard</span>
          </button>
        </div>
      </div>

      {/* PRINTABLE SCORECARD CONTAINER */}
      <div className="p-6 lg:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-7 print:bg-white print:text-black print:p-0 print:border-none">
        {/* Scorecard Hero Banner */}
        <div className="p-5 lg:p-6 rounded-2xl bg-slate-50 dark:bg-gradient-to-r dark:from-indigo-950 dark:via-slate-900 dark:to-purple-950 border border-slate-200/80 dark:border-indigo-500/30 flex flex-wrap items-center justify-between gap-6 print:bg-slate-100 print:border-slate-300">
          <div className="flex items-center gap-4">
            <img
              src={agent.avatar}
              alt={agent.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-indigo-500/50 shadow-2xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl lg:text-2xl font-bold text-slate-900 dark:text-white print:text-black tracking-tight">{agent.name}</h3>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
                  {agent.agentId}
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {agent.role}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 print:text-slate-600 mt-1 font-mono">
                SIP: <strong>{agent.sipExtension}</strong> | Campaign: <strong>{agent.assignedCampaign}</strong> | Queue: <strong>{agent.assignedQueue}</strong>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 print:text-slate-500 mt-0.5">
                Appraisal Date: {selectedDate} | Shift: {agent.shift}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950/80 border border-slate-200/80 dark:border-indigo-500/40 text-center shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-indigo-300 block">Overall Score</span>
              <div className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400 print:text-emerald-700 mt-0.5">
                {agent.performanceScore}/100
              </div>
              <div className="flex items-center justify-center gap-0.5 text-amber-500 mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-current" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 1. CALL VOLUME & CONNECTION METRICS (Step 4 & 9 Requirements) */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-700 mb-3 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
            <span>1. Call Distribution & Connection Audits</span>
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-center">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Total Calls</span>
              <strong className="text-xl font-mono text-slate-900 dark:text-white print:text-black mt-1 block">{agent.totalCalls}</strong>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-slate-950/70 border border-blue-200 dark:border-slate-800">
              <span className="text-[10px] text-blue-700 dark:text-blue-400 uppercase font-bold block">Inbound Calls</span>
              <strong className="text-xl font-mono text-blue-700 dark:text-blue-400 mt-1 block">{agent.inboundCalls}</strong>
            </div>

            <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-slate-950/70 border border-purple-200 dark:border-slate-800">
              <span className="text-[10px] text-purple-700 dark:text-purple-400 uppercase font-bold block">Outbound Calls</span>
              <strong className="text-xl font-mono text-purple-700 dark:text-purple-400 mt-1 block">{agent.outboundCalls}</strong>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-slate-950/70 border border-emerald-200 dark:border-emerald-500/30">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 uppercase font-bold block">Connected</span>
              <strong className="text-xl font-mono text-emerald-700 dark:text-emerald-400 mt-1 block">{agent.connectedCalls}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Not Connected</span>
              <strong className="text-xl font-mono text-slate-700 dark:text-slate-300 print:text-slate-700 mt-1 block">{notConnected}</strong>
            </div>

            <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/30">
              <span className="text-[10px] text-rose-700 dark:text-rose-400 uppercase font-bold block">Missed Calls</span>
              <strong className="text-xl font-mono text-rose-700 dark:text-rose-400 mt-1 block">{agent.missedCalls}</strong>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-slate-950/70 border border-amber-200 dark:border-amber-500/30">
              <span className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold block">Abandoned</span>
              <strong className="text-xl font-mono text-amber-700 dark:text-amber-400 mt-1 block">{agent.abandonedCalls}</strong>
            </div>
          </div>
        </div>

        {/* 2. TIME EFFICIENCY & HANDLE TIME METRICS (Step 5 Requirements) */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-700 mb-3 flex items-center gap-2">
            <Timer className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>2. Handle Time Velocity (AHT = Talk + Hold + ACW)</span>
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/30">
              <span className="text-[10px] text-purple-700 dark:text-purple-300 uppercase font-bold block">Average AHT</span>
              <strong className="text-2xl font-mono text-purple-950 dark:text-white print:text-black mt-1 block font-bold">
                {formatDuration(aht)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-blue-700 dark:text-blue-400 uppercase font-bold block">Average ATT (Talk)</span>
              <strong className="text-xl font-mono text-slate-900 dark:text-blue-300 mt-1 block">{formatDuration(att)}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold block">Average Hold</span>
              <strong className="text-xl font-mono text-slate-900 dark:text-amber-300 mt-1 block">{formatDuration(hold)}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-indigo-700 dark:text-cyan-400 uppercase font-bold block">Average ACW</span>
              <strong className="text-xl font-mono text-slate-900 dark:text-cyan-300 mt-1 block">{formatDuration(acw)}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 uppercase font-bold block">Total Talk Time</span>
              <strong className="text-sm font-mono text-slate-900 dark:text-emerald-400 mt-1 block">
                {formatSecondsToWords(agent.totalTalkSeconds)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Total ACW Time</span>
              <strong className="text-sm font-mono text-slate-700 dark:text-slate-200 mt-1 block">
                {formatSecondsToWords(agent.totalAcwSeconds)}
              </strong>
            </div>
          </div>
        </div>

        {/* 3. SHIFT WORK-TIME & BREAK INTERVALS (Step 7, 8, 10 Requirements) */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-700 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>3. Shift Attendance & Work-Time Distribution</span>
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 uppercase font-bold block">Login Time</span>
              <strong className="text-sm font-mono text-slate-900 dark:text-white print:text-black mt-1 block">{agent.loginTime || '--:--'}</strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Total Login Duration</span>
              <strong className="text-sm font-mono text-slate-700 dark:text-slate-200 mt-1 block">
                {formatSecondsToWords(agent.totalLoginSeconds)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 uppercase font-bold block">Active Working Time</span>
              <strong className="text-sm font-mono text-slate-900 dark:text-emerald-400 mt-1 block">
                {formatSecondsToWords(agent.activeWorkSeconds)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold block">Total Pause / Breaks</span>
              <strong className="text-sm font-mono text-slate-900 dark:text-amber-400 mt-1 block">
                {formatSecondsToWords(agent.pauseSeconds)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Idle Time</span>
              <strong className="text-sm font-mono text-slate-600 dark:text-slate-300 print:text-slate-600 mt-1 block">
                {formatSecondsToWords(agent.idleSeconds)}
              </strong>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 uppercase font-bold block">Productivity Score</span>
              <strong className="text-2xl font-mono text-emerald-700 dark:text-emerald-400 mt-1 block font-bold">
                {formatPercentage(productivityPct)}
              </strong>
            </div>
          </div>
        </div>

        {/* 4. DISPOSITION QUALITY & SLA DELAY (Step 6 & 13 Requirements) */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-700 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>4. Disposition Quality & Post-Call Wrap-up Delay</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Completed Dispositions</span>
                <div className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {agent.completedDispositions}
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2 py-0.5 rounded-lg">
                100% Resolved
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Pending ACW Backlog</span>
                <div className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-400 mt-0.5">
                  {agent.pendingDispositions}
                </div>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Real-Time</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Avg Disposition Delay</span>
                <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white print:text-black mt-0.5">
                  {agent.averageDispositionDelaySeconds}s
                </div>
              </div>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${
                agent.averageDispositionDelaySeconds <= 60 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-400'
              }`}>
                {agent.averageDispositionDelaySeconds <= 60 ? 'Within SLA' : 'SLA Breached'}
              </span>
            </div>
          </div>
        </div>

        {/* Supervisor Sign-Off Box */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 print:text-slate-700">
          <div>
            <span>Certified by: <strong>Director of Telephony Operations</strong></span>
            <div className="text-[10px] text-slate-400 mt-0.5">Automated Event Engine Hash: #SHA256-TL8941</div>
          </div>

          <div className="text-right">
            <span>Scorecard Status: <strong className="text-emerald-700 dark:text-emerald-400 font-bold">APPROVED & RATIFIED</strong></span>
            <div className="text-[10px] text-slate-400 mt-0.5">Generated on {new Date().toLocaleDateString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
