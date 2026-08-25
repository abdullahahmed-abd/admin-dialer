import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Edit2,
  Key,
  Shield,
  Layers,
  Power,
  Search,
  Filter,
  CheckCircle,
  Clock,
  PhoneCall,
  Coffee,
  MoreVertical,
  Check
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { Agent, UserRole } from '../../types/dialer';
import { formatSecondsToWords } from '../../utils/formatters';

export const Step2AgentManagement: React.FC = () => {
  const {
    agents,
    campaigns,
    queues,
    addAgent,
    updateAgent,
    toggleAgentDisabled,
    resetAgentPassword,
    assignCampaignQueue,
    changeAgentRole,
    openSupervisorModal
  } = useDialer();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('Agent');
  const [formShift, setFormShift] = useState('Morning (08:00 - 17:00)');
  const [formSip, setFormSip] = useState('');
  const [formCampaignId, setFormCampaignId] = useState(campaigns[0]?.id || '');
  const [formQueueId, setFormQueueId] = useState(queues[0]?.id || '');

  const openAddModal = () => {
    setFormName('');
    setFormEmail('');
    setFormRole('Agent');
    setFormShift('Morning (08:00 - 17:00)');
    setFormSip(`SIP/${1000 + agents.length + 1}`);
    setFormCampaignId(campaigns[0]?.id || '');
    setFormQueueId(queues[0]?.id || '');
    setIsAddModalOpen(true);
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;
    const selectedCamp = campaigns.find(c => c.id === formCampaignId);
    const selectedQ = queues.find(q => q.id === formQueueId);

    addAgent({
      name: formName,
      email: formEmail || `${formName.toLowerCase().replace(/\s+/g, '.')}@telecall.io`,
      role: formRole,
      shift: formShift,
      sipExtension: formSip,
      assignedCampaign: selectedCamp?.name || 'General Inbound',
      assignedCampaignId: formCampaignId,
      assignedQueue: selectedQ?.name || 'General Support',
      assignedQueueId: formQueueId
    });
    setIsAddModalOpen(false);
  };

  const openEditModal = (agent: Agent) => {
    setSelectedAgent(agent);
    setFormName(agent.name);
    setFormEmail(agent.email);
    setFormShift(agent.shift);
    setFormSip(agent.sipExtension);
    setIsEditModalOpen(true);
  };

  const handleUpdateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgent) return;
    updateAgent(selectedAgent.id, {
      name: formName,
      email: formEmail,
      shift: formShift,
      sipExtension: formSip
    });
    setIsEditModalOpen(false);
  };

  const openAssignModal = (agent: Agent) => {
    setSelectedAgent(agent);
    setFormCampaignId(agent.assignedCampaignId);
    setFormQueueId(agent.assignedQueueId);
    setIsAssignModalOpen(true);
  };

  const handleSaveAssignment = () => {
    if (!selectedAgent) return;
    assignCampaignQueue(selectedAgent.id, formCampaignId, formQueueId);
    setIsAssignModalOpen(false);
  };

  const openRoleModal = (agent: Agent) => {
    setSelectedAgent(agent);
    setFormRole(agent.role);
    setIsRoleModalOpen(true);
  };

  const handleSaveRole = (role: UserRole) => {
    if (!selectedAgent) return;
    changeAgentRole(selectedAgent.id, role);
    setIsRoleModalOpen(false);
  };

  const filteredAgents = agents.filter(agent => {
    const matchSearch =
      agent.name.toLowerCase().includes(search.toLowerCase()) ||
      agent.agentId.toLowerCase().includes(search.toLowerCase()) ||
      agent.sipExtension.toLowerCase().includes(search.toLowerCase()) ||
      agent.assignedCampaign.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'ALL' || agent.role === roleFilter;
    const matchStatus = statusFilter === 'ALL' || agent.currentStatus === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
              STEP 2 — AGENT MANAGEMENT
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Total: {agents.length} Registered
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Agent Roster, Roles & Telephony Routing
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Admin controls for adding agents, assigning SIP extensions, shifts, campaigns, queues, and password management.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Agent</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by Agent Name, ID, SIP (e.g. AGT-1001)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Role:</span>
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Supervisor">Supervisor</option>
              <option value="Team Leader">Team Leader</option>
              <option value="Agent">Agent</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Available">Available</option>
              <option value="On Call">On Call</option>
              <option value="ACW">ACW</option>
              <option value="Paused">Paused</option>
              <option value="Break">Break</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
        </div>
      </div>

      {/* Agents Data Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Profile</th>
                <th className="py-3 px-3">Role & Shift</th>
                <th className="py-3 px-3">Live Status</th>
                <th className="py-3 px-3">Assigned Campaign & Queue</th>
                <th className="py-3 px-3 text-center">Login / Logout</th>
                <th className="py-3 px-3 text-center">Work Time</th>
                <th className="py-3 px-3 text-center">Calls</th>
                <th className="py-3 px-3 text-center">Performance</th>
                <th className="py-3 px-4 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredAgents.map(agent => (
                <tr
                  key={agent.id}
                  className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                    agent.disabled ? 'opacity-50 bg-slate-50/40' : ''
                  }`}
                >
                  {/* Agent Profile */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                        />
                        {agent.disabled && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-sm">{agent.name}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-[10px] text-blue-700 dark:text-indigo-400 bg-blue-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded border border-blue-200 dark:border-indigo-500/20 font-bold">
                            {agent.agentId}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {agent.sipExtension}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Role & Shift */}
                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-slate-700 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] block w-max">
                      {agent.role}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1">{agent.shift}</span>
                  </td>

                  {/* Live Status */}
                  <td className="py-3.5 px-3">
                    <Badge status={agent.disabled ? 'Disabled' : agent.currentStatus} size="sm" />
                    {agent.currentBreakType && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 block mt-1 font-semibold">
                        ({agent.currentBreakType} break)
                      </span>
                    )}
                  </td>

                  {/* Campaign & Queue */}
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                      {agent.assignedCampaign}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[180px]">
                      Queue: <span className="text-blue-600 dark:text-indigo-300 font-medium">{agent.assignedQueue}</span>
                    </div>
                  </td>

                  {/* Login / Logout */}
                  <td className="py-3.5 px-3 text-center font-mono text-[11px]">
                    <div className="text-emerald-600 dark:text-emerald-400 font-medium">In: {agent.loginTime || '--:--'}</div>
                    <div className="text-slate-400">Out: {agent.logoutTime || 'Active'}</div>
                  </td>

                  {/* Work Time */}
                  <td className="py-3.5 px-3 text-center text-[11px]">
                    <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {formatSecondsToWords(agent.activeWorkSeconds)}
                    </div>
                    <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">
                      Break: {formatSecondsToWords(agent.pauseSeconds)}
                    </div>
                  </td>

                  {/* Calls */}
                  <td className="py-3.5 px-3 text-center text-[11px]">
                    <div className="font-bold text-slate-900 dark:text-white">{agent.totalCalls} Calls</div>
                    <div className="text-[10px] text-slate-500">
                      <span className="text-emerald-600 dark:text-emerald-400">{agent.connectedCalls} Conn</span> |{' '}
                      <span className="text-rose-600 dark:text-rose-400">{agent.missedCalls} Miss</span>
                    </div>
                  </td>

                  {/* Quality / Score */}
                  <td className="py-3.5 px-3 text-center">
                    <div className="inline-flex items-center gap-1 font-mono font-bold text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                      {agent.performanceScore}%
                    </div>
                  </td>

                  {/* Admin Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* Edit */}
                      <button
                        onClick={() => openEditModal(agent)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600 dark:text-slate-300 dark:hover:text-white transition-colors"
                        title="Edit Agent Details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Assign Campaign/Queue */}
                      <button
                        onClick={() => openAssignModal(agent)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-purple-600 dark:bg-slate-800 dark:hover:bg-purple-600 dark:text-slate-300 dark:hover:text-white transition-colors"
                        title="Assign Campaign & Queue"
                      >
                        <Layers className="w-3.5 h-3.5" />
                      </button>

                      {/* Change Role */}
                      <button
                        onClick={() => openRoleModal(agent)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-600 dark:bg-slate-800 dark:hover:bg-amber-600 dark:text-slate-300 dark:hover:text-white transition-colors"
                        title="Change Role"
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </button>

                      {/* Reset Password */}
                      <button
                        onClick={() => resetAgentPassword(agent.id)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-sky-600 dark:bg-slate-800 dark:hover:bg-cyan-600 dark:text-slate-300 dark:hover:text-white transition-colors"
                        title="Reset Password"
                      >
                        <Key className="w-3.5 h-3.5" />
                      </button>

                      {/* Enable / Disable */}
                      <button
                        onClick={() => toggleAgentDisabled(agent.id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          agent.disabled
                            ? 'bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white dark:bg-rose-500/20 dark:text-rose-400'
                            : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-600 dark:hover:text-white'
                        }`}
                        title={agent.disabled ? 'Enable Agent' : 'Disable Agent'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD AGENT MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Agent to Dialer"
        subtitle="Provision SIP extension and assign to queues"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateAgent} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Priya Sharma"
              value={formName}
              onChange={e => setFormName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Email</label>
              <input
                type="email"
                placeholder="priya.s@telecall.io"
                value={formEmail}
                onChange={e => setFormEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">SIP Extension</label>
              <input
                type="text"
                value={formSip}
                onChange={e => setFormSip(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Role</label>
              <select
                value={formRole}
                onChange={e => setFormRole(e.target.value as UserRole)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
              >
                <option value="Agent">Agent</option>
                <option value="Team Leader">Team Leader</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Shift</label>
              <select
                value={formShift}
                onChange={e => setFormShift(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
              >
                <option value="Morning (08:00 - 17:00)">Morning (08:00 - 17:00)</option>
                <option value="General (09:00 - 18:00)">General (09:00 - 18:00)</option>
                <option value="Evening (14:00 - 23:00)">Evening (14:00 - 23:00)</option>
                <option value="Night (22:00 - 07:00)">Night (22:00 - 07:00)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Assign Campaign</label>
              <select
                value={formCampaignId}
                onChange={e => setFormCampaignId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
              >
                {campaigns.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Assign Queue</label>
              <select
                value={formQueueId}
                onChange={e => setFormQueueId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
              >
                {queues.map(q => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shadow-xs"
            >
              Save Agent
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT AGENT MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Agent: ${selectedAgent?.name}`}
        subtitle={`Agent ID: ${selectedAgent?.agentId}`}
        maxWidth="md"
      >
        <form onSubmit={handleUpdateAgent} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Full Name</label>
            <input
              type="text"
              required
              value={formName}
              onChange={e => setFormName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Email</label>
            <input
              type="email"
              value={formEmail}
              onChange={e => setFormEmail(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">SIP Extension</label>
            <input
              type="text"
              value={formSip}
              onChange={e => setFormSip(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Shift Schedule</label>
            <select
              value={formShift}
              onChange={e => setFormShift(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            >
              <option value="Morning (08:00 - 17:00)">Morning (08:00 - 17:00)</option>
              <option value="General (09:00 - 18:00)">General (09:00 - 18:00)</option>
              <option value="Evening (14:00 - 23:00)">Evening (14:00 - 23:00)</option>
              <option value="Night (22:00 - 07:00)">Night (22:00 - 07:00)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shadow-xs"
            >
              Update Agent
            </button>
          </div>
        </form>
      </Modal>

      {/* ASSIGN CAMPAIGN & QUEUE MODAL */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title={`Assign Campaign & Queue: ${selectedAgent?.name}`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Target Campaign</label>
            <select
              value={formCampaignId}
              onChange={e => setFormCampaignId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            >
              {campaigns.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Target Queue</label>
            <select
              value={formQueueId}
              onChange={e => setFormQueueId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:bg-white focus:border-blue-500"
            >
              {queues.map(q => (
                <option key={q.id} value={q.id}>
                  {q.name} ({q.campaignName})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setIsAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAssignment}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shadow-xs"
            >
              Save Assignment
            </button>
          </div>
        </div>
      </Modal>

      {/* CHANGE ROLE MODAL */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        title={`Change Role: ${selectedAgent?.name}`}
        maxWidth="sm"
      >
        <div className="space-y-2.5">
          {(['Agent', 'Team Leader', 'Supervisor', 'Admin'] as UserRole[]).map(role => (
            <button
              key={role}
              onClick={() => handleSaveRole(role)}
              className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition-all ${
                selectedAgent?.role === role
                  ? 'bg-blue-50 border-blue-500 text-blue-900 dark:bg-blue-600/20 dark:border-blue-500 dark:text-white font-bold'
                  : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{role}</span>
              {selectedAgent?.role === role && <Check className="w-4 h-4 text-blue-600 dark:text-indigo-400" />}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
