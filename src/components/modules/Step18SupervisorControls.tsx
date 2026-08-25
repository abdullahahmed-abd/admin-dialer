import React from 'react';
import {
  Headphones,
  Mic,
  Users,
  PhoneForwarded,
  PhoneOff,
  PauseCircle,
  Radio,
  Clock,
  ShieldCheck,
  Play,
  Volume2
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { formatDuration } from '../../utils/formatters';

export const Step18SupervisorControls: React.FC = () => {
  const { agents, calls, supervisorSession, openSupervisorModal, stopSupervisorControl } = useDialer();

  const onCallAgents = agents.filter(
    a => a.currentStatus === 'On Call' || a.currentStatus === 'Ringing' || a.currentStatus === 'ACW'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
              STEP 18 — REAL-TIME SUPERVISOR CONTROLS
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              6 Core Telephony Operations
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Listen, Whisper, Barge-In & Transfer Deck
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Role-gated silent monitoring, private agent coaching (whisper), 3-way conference (barge-in), warm/cold transfer, remote hold, and emergency disconnect.
          </p>
        </div>

        {supervisorSession && (
          <div className="flex items-center gap-3 p-2 rounded-2xl bg-blue-50 dark:bg-indigo-500/20 border border-blue-200 dark:border-indigo-500/40 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                LIVE {supervisorSession.action.toUpperCase()}: {supervisorSession.agentName}
              </span>
            </div>
            <button
              onClick={stopSupervisorControl}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-all"
            >
              Terminate Session
            </button>
          </div>
        )}
      </div>

      {/* 6 Core Tool Descriptions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-indigo-500/30 space-y-1 shadow-xs">
          <div className="p-2 w-max rounded-lg bg-blue-50 text-blue-700 dark:bg-indigo-500/20 dark:text-indigo-400 border border-blue-200 dark:border-indigo-500/30">
            <Headphones className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">1. Silent Listen</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Hear agent & customer invisibly.</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-amber-500/30 space-y-1 shadow-xs">
          <div className="p-2 w-max rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
            <Mic className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">2. Whisper Coach</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Coach agent privately in real-time.</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-cyan-500/30 space-y-1 shadow-xs">
          <div className="p-2 w-max rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/30">
            <Users className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">3. Barge-In</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Join active 3-way conference bridge.</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-purple-500/30 space-y-1 shadow-xs">
          <div className="p-2 w-max rounded-lg bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30">
            <PhoneForwarded className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">4. Warm/Cold Transfer</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Route to available agent or queue.</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-amber-500/30 space-y-1 shadow-xs">
          <div className="p-2 w-max rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
            <PauseCircle className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">5. Remote Hold</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Place customer on hold remotely.</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-rose-500/30 space-y-1 shadow-xs">
          <div className="p-2 w-max rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
            <PhoneOff className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2">6. Force Disconnect</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Emergency hangup of abusive calls.</p>
        </div>
      </div>

      {/* Active On-Call Channels Ready for Supervision */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-pulse" />
              <span>Active Agent Audio Channels ({onCallAgents.length} In-Call)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any active call channel to launch live supervisor controls
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {onCallAgents.map(agent => {
            const matchingCall = calls.find(c => c.callId === agent.currentCallId);

            return (
              <div
                key={agent.id}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-indigo-500/50 transition-all space-y-4 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={agent.avatar}
                        alt={agent.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{agent.name}</h4>
                        <span className="font-mono text-[10px] text-blue-700 dark:text-indigo-400 block">
                          {agent.sipExtension} • {agent.assignedCampaign}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/20 dark:text-blue-400">
                      {agent.currentStatus}
                    </span>
                  </div>

                  <div className="mt-4 p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Customer:</span>
                      <strong className="font-mono text-slate-900 dark:text-blue-300">
                        {agent.currentCustomerNumber || '+1 (415) 890-2341'}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Call Duration:</span>
                      <strong className="font-mono text-emerald-600 dark:text-emerald-400 text-sm">
                        {formatDuration(agent.statusDurationSeconds)}
                      </strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => openSupervisorModal(agent, matchingCall)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Launch Live Control Console</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
