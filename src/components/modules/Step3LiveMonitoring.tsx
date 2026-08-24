import React, { useState } from 'react';
import {
  Radio,
  Grid,
  List,
  Search,
  Filter,
  PhoneCall,
  Headphones,
  History,
  Clock,
  User,
  Coffee,
  AlertCircle,
  Play
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Badge } from '../common/Badge';
import { AgentLiveStatus } from '../../types/dialer';
import { formatDuration } from '../../utils/formatters';

const STATUS_FILTERS: (AgentLiveStatus | 'ALL')[] = [
  'ALL',
  'Available',
  'Ringing',
  'On Call',
  'ACW',
  'Paused',
  'Break',
  'Wrap-up',
  'Offline'
];

export const Step3LiveMonitoring: React.FC = () => {
  const {
    agents,
    calls,
    openSupervisorModal,
    openTimeline,
    forceResumeAgent,
    triggerSimulatedCall
  } = useDialer();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [activeStatusFilter, setActiveStatusFilter] = useState<AgentLiveStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const filteredAgents = agents.filter(agent => {
    const matchStatus = activeStatusFilter === 'ALL' || agent.currentStatus === activeStatusFilter;
    const matchSearch =
      agent.name.toLowerCase().includes(search.toLowerCase()) ||
      agent.agentId.toLowerCase().includes(search.toLowerCase()) ||
      agent.sipExtension.toLowerCase().includes(search.toLowerCase()) ||
      agent.assignedCampaign.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              STEP 3 — AGENT-WISE LIVE MONITORING
            </span>
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Real-Time WebSocket Stream
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Real-Time 8-State Floor Monitoring
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Instant visibility into Available, Ringing, On Call, ACW, Paused, Break, Offline, and Wrap-up states with live duration tickers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Action: Inject Call */}
          <button
            onClick={() => triggerSimulatedCall('Inbound')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Simulate Incoming Call</span>
          </button>

          {/* Grid / Table Toggle */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map(status => {
            const count =
              status === 'ALL'
                ? agents.length
                : agents.filter(a => a.currentStatus === status).length;
            const isActive = activeStatusFilter === status;

            return (
              <button
                key={status}
                onClick={() => setActiveStatusFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800/80 hover:bg-slate-800/60'
                }`}
              >
                <span>{status}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-extrabold ${
                    isActive ? 'bg-indigo-800 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search agents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* VIEW: GRID MODE */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAgents.map(agent => {
            const isLiveCall =
              agent.currentStatus === 'On Call' || agent.currentStatus === 'Ringing';
            const isPaused = agent.currentStatus === 'Paused' || agent.currentStatus === 'Break';
            const isAcw = agent.currentStatus === 'ACW' || agent.currentStatus === 'Wrap-up';

            const matchingCall = calls.find(c => c.callId === agent.currentCallId);

            return (
              <div
                key={agent.id}
                className={`relative rounded-2xl p-5 border backdrop-blur-xl transition-all duration-300 shadow-lg flex flex-col justify-between ${
                  isLiveCall
                    ? 'bg-gradient-to-b from-blue-950/40 via-slate-900 to-slate-900 border-blue-500/40 shadow-blue-950/20'
                    : isPaused
                    ? 'bg-gradient-to-b from-orange-950/40 via-slate-900 to-slate-900 border-orange-500/40 shadow-orange-950/20'
                    : isAcw
                    ? 'bg-gradient-to-b from-purple-950/40 via-slate-900 to-slate-900 border-purple-500/40 shadow-purple-950/20'
                    : 'bg-slate-900/80 border-slate-800/80 shadow-slate-950/40'
                }`}
              >
                <div>
                  {/* Top Bar: Profile & Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="w-11 h-11 rounded-xl object-cover border border-slate-700"
                        />
                        <span
                          className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-900 ${
                            agent.currentStatus === 'Available'
                              ? 'bg-emerald-400'
                              : isLiveCall
                              ? 'bg-blue-400 animate-ping'
                              : isPaused
                              ? 'bg-orange-400'
                              : isAcw
                              ? 'bg-purple-400'
                              : 'bg-slate-500'
                          }`}
                        />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-white text-sm tracking-tight">
                          {agent.name}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-[10px] text-indigo-300 font-bold bg-indigo-500/20 px-1.5 py-0.2 rounded border border-indigo-500/30">
                            {agent.agentId}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {agent.sipExtension}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Badge status={agent.currentStatus} size="sm" />
                  </div>

                  {/* Campaign & Queue */}
                  <div className="mt-3.5 space-y-1 text-xs">
                    <div className="text-slate-300 font-medium truncate">
                      <span className="text-slate-500">Camp:</span> {agent.assignedCampaign}
                    </div>
                    <div className="text-slate-400 text-[11px] truncate">
                      <span className="text-slate-500">Queue:</span> {agent.assignedQueue}
                    </div>
                  </div>

                  {/* Active Context Box (Customer / Call Duration / Break Type / ACW) */}
                  <div className="mt-3.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Duration in State</span>
                      </span>
                      <span className="font-mono font-extrabold text-white text-sm">
                        {formatDuration(agent.statusDurationSeconds)}
                      </span>
                    </div>

                    {isLiveCall && (
                      <div className="pt-2 border-t border-slate-800/80 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Customer:</span>
                          <span className="font-mono font-bold text-blue-300">
                            {agent.currentCustomerNumber || '+1 (415) 890-2341'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] mt-0.5 text-slate-400">
                          <span>Call ID:</span>
                          <span className="font-mono text-slate-300">{agent.currentCallId || 'CALL-ACTIVE'}</span>
                        </div>
                      </div>
                    )}

                    {isPaused && (
                      <div className="pt-2 border-t border-slate-800/80 text-xs flex items-center justify-between text-amber-300 font-semibold">
                        <span className="flex items-center gap-1">
                          <Coffee className="w-3.5 h-3.5" />
                          <span>Type: {agent.currentBreakType || 'Tea'} Break</span>
                        </span>
                        {agent.statusDurationSeconds > 600 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                            Overdue
                          </span>
                        )}
                      </div>
                    )}

                    {isAcw && (
                      <div className="pt-2 border-t border-slate-800/80 text-xs flex items-center justify-between text-purple-300 font-semibold">
                        <span>Wrap-up / CRM Logging</span>
                        <span className="font-mono text-purple-400">Step 6 Active</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action Shortcuts */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  {isLiveCall ? (
                    <button
                      onClick={() => openSupervisorModal(agent, matchingCall)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all active:scale-95"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      <span>Supervisor Console</span>
                    </button>
                  ) : isPaused ? (
                    <button
                      onClick={() => forceResumeAgent(agent.id)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition-all"
                    >
                      <span>Force Resume</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => openSupervisorModal(agent)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>Agent Channel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VIEW: TABLE MODE */
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/80 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-4">Agent Name</th>
                  <th className="py-3 px-3">Live Status</th>
                  <th className="py-3 px-3">Status Duration</th>
                  <th className="py-3 px-3">Campaign</th>
                  <th className="py-3 px-3">Customer / Call ID</th>
                  <th className="py-3 px-3">ACW State</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredAgents.map(agent => (
                  <tr key={agent.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-3">
                      <img
                        src={agent.avatar}
                        alt={agent.name}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                      <div>
                        <div>{agent.name}</div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {agent.agentId} • {agent.sipExtension}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <Badge status={agent.currentStatus} size="sm" />
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold text-white">
                      {formatDuration(agent.statusDurationSeconds)}
                    </td>
                    <td className="py-3.5 px-3 text-slate-300">{agent.assignedCampaign}</td>
                    <td className="py-3.5 px-3 font-mono">
                      {agent.currentCustomerNumber ? (
                        <div>
                          <div className="text-blue-400 font-bold">{agent.currentCustomerNumber}</div>
                          <div className="text-[10px] text-slate-500">{agent.currentCallId}</div>
                        </div>
                      ) : (
                        <span className="text-slate-500">None</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3">
                      {agent.currentStatus === 'ACW' ? (
                        <span className="text-purple-400 font-bold">Active Wrap-up</span>
                      ) : (
                        <span className="text-slate-500">Idle</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openSupervisorModal(agent)}
                        className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px]"
                      >
                        Supervise
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
