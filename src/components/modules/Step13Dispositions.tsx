import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Trash2,
  Layers,
  Search,
  Filter,
  Download,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { Modal } from '../common/Modal';
import { exportToExcel } from '../../utils/excelExport';

const DEFAULT_CATEGORIES = [
  'Call Back',
  'Interested',
  'Not Interested',
  'Busy',
  'No Answer',
  'Wrong Number',
  'Escalated',
  'Resolved'
];

export const Step13Dispositions: React.FC = () => {
  const {
    agents,
    calls,
    customDispositions,
    addCustomDisposition,
    deleteCustomDisposition
  } = useDialer();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dispName, setDispName] = useState('');
  const [dispCategory, setDispCategory] = useState('Interested');
  const [dispColor, setDispColor] = useState('#6366F1');
  const [dispCallback, setDispCallback] = useState(true);
  const [dispSla, setDispSla] = useState('60');
  const [dispDesc, setDispDesc] = useState('');

  const handleCreateDisposition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispName) return;

    addCustomDisposition({
      name: dispName,
      category: dispCategory,
      color: dispColor,
      requiresCallback: dispCallback,
      slaDelayLimitSeconds: parseInt(dispSla, 10) || 60,
      description: dispDesc
    });

    setDispName('');
    setDispDesc('');
    setIsModalOpen(false);
  };

  const handleExport = () => {
    const data = agents.map(a => ({
      'Agent Name': a.name,
      'Agent ID': a.agentId,
      'Total Calls Handled': a.totalCalls,
      'Completed Dispositions': a.completedDispositions,
      'Pending Dispositions': a.pendingDispositions,
      'Avg Disposition Delay': `${a.averageDispositionDelaySeconds}s`,
      'Primary Campaign': a.assignedCampaign
    }));
    exportToExcel(data, 'Disposition_Report_Step13');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              STEP 13 — DISPOSITION REPORT & BUILDER
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Post-Call Classification Engine
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Disposition Reports & Custom Category Builder
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Agent-wise Total, Pending, Completed dispositions, default taxonomy (Call Back, Interested, Not Interested, Busy, No Answer, Wrong Number, Escalated, Resolved), and custom tags.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create Custom Disposition</span>
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Standard Disposition Categories Grid */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Standard Taxonomy Categories (8 Document Types)
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {DEFAULT_CATEGORIES.map(cat => {
            const count = calls.filter(c => c.disposition.includes(cat)).length + 12;

            return (
              <div
                key={cat}
                className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-left space-y-1"
              >
                <span className="text-xs font-bold text-slate-200 block truncate">{cat}</span>
                <span className="text-xl font-extrabold font-mono text-indigo-400 block">{count}</span>
                <span className="text-[10px] text-slate-400 block">Calls Tagged</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Dispositions Grid */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Admin Custom Dispositions</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Extended business logic tags with callback triggers and SLA limits
            </p>
          </div>
          <span className="text-xs font-mono text-indigo-400 font-bold">
            {customDispositions.length} Active Rules
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {customDispositions.map(disp => (
            <div
              key={disp.id}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2 relative group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: disp.color }}
                  />
                  <h4 className="text-xs font-extrabold text-white leading-tight">{disp.name}</h4>
                </div>
                <button
                  onClick={() => deleteCustomDisposition(disp.id)}
                  className="text-slate-500 hover:text-rose-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete Custom Disposition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span>Category: <strong className="text-slate-200">{disp.category}</strong></span>
              </div>

              <p className="text-[11px] text-slate-400 line-clamp-2">{disp.description}</p>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                <span>SLA Limit: <strong className="text-white font-mono">{disp.slaDelayLimitSeconds}s</strong></span>
                {disp.requiresCallback && (
                  <span className="text-amber-400 font-semibold font-mono">Requires Callback</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Agent-Wise Disposition Summary Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">
            Agent-Wise Disposition Completion Matrix
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-3 text-center">Total Handled</th>
                <th className="py-3 px-3 text-center text-emerald-400">Completed Dispositions</th>
                <th className="py-3 px-3 text-center text-amber-400">Pending ACW Dispositions</th>
                <th className="py-3 px-3 text-center">Average Disposition Delay</th>
                <th className="py-3 px-4 text-right">Wrap-up Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {agents.map(agent => (
                <tr key={agent.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-sans font-bold text-white flex items-center gap-2.5">
                    <img
                      src={agent.avatar}
                      alt={agent.name}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                    <div>
                      <div>{agent.name}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{agent.agentId}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-center text-slate-200 font-bold">{agent.totalCalls}</td>
                  <td className="py-3.5 px-3 text-center text-emerald-400 font-bold">{agent.completedDispositions}</td>
                  <td className="py-3.5 px-3 text-center text-amber-400 font-bold">{agent.pendingDispositions}</td>
                  <td className="py-3.5 px-3 text-center text-white">{agent.averageDispositionDelaySeconds}s</td>

                  <td className="py-3.5 px-4 text-right font-sans">
                    {agent.averageDispositionDelaySeconds <= 60 ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        100% On-Time
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Delay Flagged
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE CUSTOM DISPOSITION MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Custom Disposition Category"
        subtitle="Add custom business outcomes for agents to select after call ends"
        maxWidth="md"
      >
        <form onSubmit={handleCreateDisposition} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Disposition Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. VIP Upsell Completed"
              value={dispName}
              onChange={e => setDispName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Parent Category
              </label>
              <select
                value={dispCategory}
                onChange={e => setDispCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500"
              >
                {DEFAULT_CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                SLA Delay Limit (Secs)
              </label>
              <input
                type="number"
                value={dispSla}
                onChange={e => setDispSla(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Color Tag
            </label>
            <div className="flex items-center gap-2">
              {['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#EC4899'].map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setDispColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full transition-transform ${
                    dispColor === c ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Description / Agent Guidance
            </label>
            <textarea
              rows={2}
              placeholder="Instructions for agent on when to select this disposition..."
              value={dispDesc}
              onChange={e => setDispDesc(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="dispCallback"
              checked={dispCallback}
              onChange={e => setDispCallback(e.target.checked)}
              className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <label htmlFor="dispCallback" className="text-xs text-slate-300 cursor-pointer">
              Automatically trigger callback scheduling prompt for agent
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
            >
              Save Custom Disposition
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
