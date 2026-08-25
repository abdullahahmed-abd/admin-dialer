import React, { useState } from 'react';
import {
  Megaphone,
  Plus,
  Edit2,
  Power,
  Users,
  Clock,
  Phone,
  Layers,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Pause,
  Play
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Campaign } from '../../types/dialer';
import { Modal } from '../common/Modal';

export const Step16CampaignManagement: React.FC = () => {
  const { campaigns, addCampaign, updateCampaign, toggleCampaignStatus, agents } = useDialer();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState<Campaign | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [type, setType] = useState<'Inbound' | 'Outbound' | 'Blended'>('Inbound');
  const [dialingMode, setDialingMode] = useState<'Predictive' | 'Auto' | 'Preview'>('Predictive');
  const [callerId, setCallerId] = useState('+1 (800) 555-0199');
  const [hoursStart, setHoursStart] = useState('09:00');
  const [hoursEnd, setHoursEnd] = useState('18:00');
  const [retries, setRetries] = useState('3');
  const [priority, setPriority] = useState<'High' | 'Normal' | 'Low'>('Normal');
  const [leadsCount, setLeadsCount] = useState('1000');

  const openCreateModal = () => {
    setEditingCamp(null);
    setName('');
    setType('Inbound');
    setDialingMode('Predictive');
    setCallerId('+1 (800) 555-0199');
    setHoursStart('09:00');
    setHoursEnd('18:00');
    setRetries('3');
    setPriority('Normal');
    setLeadsCount('1000');
    setIsModalOpen(true);
  };

  const openEditModal = (camp: Campaign) => {
    setEditingCamp(camp);
    setName(camp.name);
    setType(camp.type);
    setDialingMode(camp.dialingMode);
    setCallerId(camp.callerId);
    setHoursStart(camp.callingHoursStart);
    setHoursEnd(camp.callingHoursEnd);
    setRetries(camp.retryAttempts.toString());
    setPriority(camp.queuePriority);
    setLeadsCount(camp.totalLeads.toString());
    setIsModalOpen(true);
  };

  const handleSaveCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    if (editingCamp) {
      updateCampaign(editingCamp.id, {
        name,
        type,
        dialingMode,
        callerId,
        callingHoursStart: hoursStart,
        callingHoursEnd: hoursEnd,
        retryAttempts: parseInt(retries, 10) || 3,
        queuePriority: priority,
        totalLeads: parseInt(leadsCount, 10) || 1000
      });
    } else {
      addCampaign({
        name,
        type,
        dialingMode,
        callerId,
        callingHoursStart: hoursStart,
        callingHoursEnd: hoursEnd,
        retryAttempts: parseInt(retries, 10) || 3,
        queuePriority: priority,
        totalLeads: parseInt(leadsCount, 10) || 1000
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
              STEP 16 — CAMPAIGN MANAGEMENT
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Dialing Modes & Lead Engines
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Predictive, Auto & Preview Campaign Routing
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure Inbound/Outbound/Blended campaigns, Caller IDs, DIDs, Calling Hours, Retry Attempts, and Queue Priority.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create New Campaign</span>
        </button>
      </div>

      {/* Campaign Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {campaigns.map(camp => {
          const isPaused = camp.status === 'Paused';

          return (
            <div
              key={camp.id}
              className={`rounded-3xl p-5 border shadow-xs flex flex-col justify-between transition-all bg-white dark:bg-slate-900 ${
                isPaused
                  ? 'border-slate-200/60 dark:border-slate-800/80 opacity-75'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div>
                {/* Top Row: Title & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{camp.name}</h3>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30 font-mono">
                        {camp.type}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30 font-mono">
                        {camp.dialingMode} Mode
                      </span>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Priority: <strong className="text-slate-800 dark:text-white">{camp.queuePriority}</strong>
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleCampaignStatus(camp.id)}
                    className={`flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                      camp.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400'
                        : 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-400'
                    }`}
                  >
                    {camp.status === 'Active' ? (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3 h-3 fill-current" />
                        <span>Paused</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Campaign Config Metrics Grid */}
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Caller ID</span>
                    <strong className="text-xs font-mono text-slate-900 dark:text-white mt-1 block truncate">
                      {camp.callerId}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Calling Hours</span>
                    <strong className="text-xs font-mono text-slate-700 dark:text-slate-200 mt-1 block">
                      {camp.callingHoursStart} - {camp.callingHoursEnd}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Retries</span>
                    <strong className="text-xs font-mono text-blue-700 dark:text-indigo-400 mt-1 block">
                      {camp.retryAttempts} Max
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block">Assigned Agents</span>
                    <strong className="text-xs font-mono text-emerald-700 dark:text-emerald-400 mt-1 block">
                      {camp.assignedAgentsCount} Agents
                    </strong>
                  </div>
                </div>

                {/* Lead Progress Bar */}
                <div className="mt-3.5 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Lead Penetration:</span>
                    <span className="font-mono text-slate-900 dark:text-white font-bold">
                      {camp.contactedLeads} / {camp.totalLeads} Leads ({((camp.contactedLeads / Math.max(1, camp.totalLeads)) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${(camp.contactedLeads / Math.max(1, camp.totalLeads)) * 100}%` }}
                      className="bg-blue-600 dark:bg-indigo-500 h-full rounded-full"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => openEditModal(camp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors shadow-2xs"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Settings</span>
                </button>

                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                  Connect Rate: {camp.connectedRate}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCamp ? `Edit Campaign: ${editingCamp.name}` : 'Create New Campaign'}
        subtitle="Provision ACD queue priority, dialing algorithms and caller DIDs"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveCampaign} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Campaign Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Q4 Auto Insurance Outbound"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Campaign Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as 'Inbound' | 'Outbound' | 'Blended')}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Inbound">Inbound</option>
                <option value="Outbound">Outbound</option>
                <option value="Blended">Blended</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Dialing Mode</label>
              <select
                value={dialingMode}
                onChange={e => setDialingMode(e.target.value as 'Predictive' | 'Auto' | 'Preview')}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Predictive">Predictive (Auto pacing)</option>
                <option value="Auto">Auto (Power dialer)</option>
                <option value="Preview">Preview (Agent verified)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Outbound Caller ID / DID</label>
              <input
                type="text"
                value={callerId}
                onChange={e => setCallerId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Queue Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as 'High' | 'Normal' | 'Low')}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="High">High Priority</option>
                <option value="Normal">Normal</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Hours Start</label>
              <input
                type="time"
                value={hoursStart}
                onChange={e => setHoursStart(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Hours End</label>
              <input
                type="time"
                value={hoursEnd}
                onChange={e => setHoursEnd(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Max Retries</label>
              <input
                type="number"
                value={retries}
                onChange={e => setRetries(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs"
            >
              Save Campaign
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
