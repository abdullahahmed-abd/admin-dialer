import React, { useState, useEffect } from 'react';
import {
  Headphones,
  Mic,
  Users,
  PhoneForwarded,
  PhoneOff,
  PauseCircle,
  Volume2,
  VolumeX,
  Radio,
  User,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Modal } from '../common/Modal';
import { SupervisorActionType } from '../../types/dialer';
import { formatDuration } from '../../utils/formatters';

export const LiveControlModal: React.FC = () => {
  const {
    activeSupervisorModal,
    closeSupervisorModal,
    supervisorSession,
    startSupervisorControl,
    stopSupervisorControl,
    agents,
    queues
  } = useDialer();

  const [selectedTransferAgent, setSelectedTransferAgent] = useState<string>('');
  const [selectedTransferQueue, setSelectedTransferQueue] = useState<string>('');
  const [transferType, setTransferType] = useState<'Warm' | 'Cold'>('Warm');
  const [audioLevel, setAudioLevel] = useState<number[]>([40, 65, 80, 55, 90, 75, 45, 60, 85, 50, 70, 95]);

  // Audio level meter simulation
  useEffect(() => {
    if (!activeSupervisorModal) return;
    const timer = setInterval(() => {
      setAudioLevel(
        Array.from({ length: 14 }, () => Math.floor(20 + Math.random() * 75))
      );
    }, 150);
    return () => clearInterval(timer);
  }, [activeSupervisorModal]);

  if (!activeSupervisorModal) return null;

  const { agent, call } = activeSupervisorModal;
  const isAgentActiveInSession = supervisorSession?.agentId === agent.id;

  const handleAction = (action: SupervisorActionType) => {
    startSupervisorControl(action, agent.id);
  };

  return (
    <Modal
      isOpen={!!activeSupervisorModal}
      onClose={closeSupervisorModal}
      title={`Live Supervisor Control Console`}
      subtitle={`Channel: ${agent.name} (${agent.sipExtension}) | Call ID: ${agent.currentCallId || call?.callId || 'CALL-ACTIVE'}`}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Active Call Live Status Box */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  className="w-12 h-12 rounded-xl object-cover border-2 border-indigo-500/50"
                />
                <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-blue-500 ring-2 ring-slate-900 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-extrabold text-white">{agent.name}</h4>
                  <span className="text-[11px] font-mono text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-500/30">
                    {agent.sipExtension}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Campaign: <strong className="text-slate-200">{agent.assignedCampaign}</strong>
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-400 font-medium">Live Call Duration</div>
              <div className="text-xl font-mono font-extrabold text-emerald-400">
                {formatDuration(agent.statusDurationSeconds)}
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                Customer: {agent.currentCustomerNumber || call?.customerNumber || '+1 (555) 019-2834'}
              </div>
            </div>
          </div>

          {/* Live Audio Equalizer Bars */}
          <div className="mt-4 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 font-semibold text-indigo-300">
                <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                Live SIP WebRTC Audio Stream
              </span>
              <span className="font-mono text-[11px] text-emerald-400">Codec: Opus HD (48 kHz)</span>
            </div>
            <div className="flex items-end gap-1.5 h-10 px-3 py-1 bg-slate-950/80 rounded-xl border border-slate-800">
              {audioLevel.map((height, i) => (
                <div
                  key={i}
                  style={{ height: `${height}%` }}
                  className="flex-1 bg-gradient-to-t from-indigo-500 to-cyan-400 rounded-t transition-all duration-150"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Active Session Notice */}
        {isAgentActiveInSession && supervisorSession && (
          <div className="p-3 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-bold text-white">
                CURRENTLY ACTIVE: <span className="uppercase text-indigo-300">{supervisorSession.action}</span>
              </span>
            </div>
            <button
              onClick={stopSupervisorControl}
              className="text-xs font-bold px-3 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg transition-colors"
            >
              Stop Monitoring
            </button>
          </div>
        )}

        {/* Action Grid */}
        <div>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Supervisor Actions (Role-Authorized)
          </h5>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* 1. Listen */}
            <button
              onClick={() => handleAction('Listen')}
              className={`p-4 rounded-xl border flex flex-col items-start text-left transition-all ${
                isAgentActiveInSession && supervisorSession?.action === 'Listen'
                  ? 'bg-indigo-600/30 border-indigo-500 ring-2 ring-indigo-500/40 text-white'
                  : 'bg-slate-800/60 border-slate-700/70 hover:border-indigo-500/50 hover:bg-slate-800 text-slate-200'
              }`}
            >
              <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 mb-2 border border-indigo-500/30">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-white">1. Silent Listen</span>
              <p className="text-[11px] text-slate-400 mt-1 leading-tight">
                Muted monitoring of conversation. Neither party will hear you.
              </p>
            </button>

            {/* 2. Whisper */}
            <button
              onClick={() => handleAction('Whisper')}
              className={`p-4 rounded-xl border flex flex-col items-start text-left transition-all ${
                isAgentActiveInSession && supervisorSession?.action === 'Whisper'
                  ? 'bg-amber-600/30 border-amber-500 ring-2 ring-amber-500/40 text-white'
                  : 'bg-slate-800/60 border-slate-700/70 hover:border-amber-500/50 hover:bg-slate-800 text-slate-200'
              }`}
            >
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 mb-2 border border-amber-500/30">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-white">2. Whisper Coach</span>
              <p className="text-[11px] text-slate-400 mt-1 leading-tight">
                Coach the agent privately in real time. Customer cannot hear you.
              </p>
            </button>

            {/* 3. Barge-in */}
            <button
              onClick={() => handleAction('Barge-in')}
              className={`p-4 rounded-xl border flex flex-col items-start text-left transition-all ${
                isAgentActiveInSession && supervisorSession?.action === 'Barge-in'
                  ? 'bg-cyan-600/30 border-cyan-500 ring-2 ring-cyan-500/40 text-white'
                  : 'bg-slate-800/60 border-slate-700/70 hover:border-cyan-500/50 hover:bg-slate-800 text-slate-200'
              }`}
            >
              <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 mb-2 border border-cyan-500/30">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-white">3. Barge-In (3-Way)</span>
              <p className="text-[11px] text-slate-400 mt-1 leading-tight">
                Join active audio bridge. Both agent and customer can hear you.
              </p>
            </button>
          </div>
        </div>

        {/* Transfer & Emergency Controls */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <PhoneForwarded className="w-4 h-4 text-indigo-400" />
              <span>Call Transfer & Emergency Disconnect</span>
            </h5>

            <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setTransferType('Warm')}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  transferType === 'Warm' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Warm Transfer
              </button>
              <button
                onClick={() => setTransferType('Cold')}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  transferType === 'Cold' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Cold Transfer
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1 block">
                Transfer to Agent
              </label>
              <select
                value={selectedTransferAgent}
                onChange={e => setSelectedTransferAgent(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Select Available Agent --</option>
                {agents
                  .filter(a => a.id !== agent.id && a.currentStatus === 'Available')
                  .map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.sipExtension}) - Available
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium mb-1 block">
                Transfer to Queue
              </label>
              <select
                value={selectedTransferQueue}
                onChange={e => setSelectedTransferQueue(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Select Priority Queue --</option>
                {queues.map(q => (
                  <option key={q.id} value={q.id}>
                    {q.name} ({q.availableAgents} agents ready)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Actions Row */}
          <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-800 gap-2">
            <button
              onClick={() => handleAction('Hold')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/30 transition-colors"
            >
              <PauseCircle className="w-4 h-4" />
              <span>Toggle Remote Hold</span>
            </button>

            <button
              onClick={() => handleAction('Disconnect')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all"
            >
              <PhoneOff className="w-4 h-4" />
              <span>Emergency Disconnect Call</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
