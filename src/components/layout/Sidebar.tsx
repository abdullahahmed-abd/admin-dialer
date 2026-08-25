import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Radio,
  BarChart3,
  Timer,
  Clock8,
  Coffee,
  AlertOctagon,
  PhoneMissed,
  Clock,
  TrendingUp,
  History,
  CheckSquare,
  Mic,
  ListOrdered,
  Megaphone,
  FileSpreadsheet,
  Headphones,
  ShieldAlert,
  Award,
  ChevronRight,
  Search,
  ChevronDown
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';

interface NavItem {
  id: string;
  stepNum: number;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  category: string;
}

const NAV_ITEMS: NavItem[] = [
  // Live Operations
  { id: 'step-1', stepNum: 1, label: 'Main Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard, category: 'Overview & Live Ops' },
  { id: 'step-3', stepNum: 3, label: 'Agent-Wise Live Monitoring', shortLabel: 'Live Monitoring', icon: Radio, badge: 'Live Pulse', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30', category: 'Overview & Live Ops' },
  { id: 'step-15', stepNum: 15, label: 'Queue Monitoring', shortLabel: 'Queues & SLAs', icon: ListOrdered, badge: '3 Waiting', badgeColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30', category: 'Overview & Live Ops' },
  { id: 'step-18', stepNum: 18, label: 'Supervisor Controls', shortLabel: 'Barge / Whisper', icon: Headphones, badge: '6 Tools', badgeColor: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30', category: 'Overview & Live Ops' },

  // Agent Performance & Scorecard
  { id: 'step-2', stepNum: 2, label: 'Agent Management', shortLabel: 'Agents & Roles', icon: Users, category: 'Agent Management & Analytics' },
  { id: 'step-4', stepNum: 4, label: 'Agent Call Performance', shortLabel: 'Call Performance', icon: BarChart3, category: 'Agent Management & Analytics' },
  { id: 'step-5', stepNum: 5, label: 'Agent AHT / ATT / ACW', shortLabel: 'AHT / ATT Analytics', icon: Timer, category: 'Agent Management & Analytics' },
  { id: 'step-9', stepNum: 9, label: 'Missed Call Tracking', shortLabel: 'Missed Calls', icon: PhoneMissed, badge: '12% Rate', badgeColor: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30', category: 'Agent Management & Analytics' },
  { id: 'step-10', stepNum: 10, label: 'Login / Logout Tracking', shortLabel: 'Work-Time Gantt', icon: Clock, category: 'Agent Management & Analytics' },
  { id: 'step-11', stepNum: 11, label: 'Agent Productivity', shortLabel: 'Productivity %', icon: TrendingUp, category: 'Agent Management & Analytics' },
  { id: 'step-20', stepNum: 20, label: 'Final Agent Scorecard', shortLabel: '360 Scorecards', icon: Award, badge: 'KPI Radar', badgeColor: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/30', category: 'Agent Management & Analytics' },

  // Break & Delay Alerts
  { id: 'step-6', stepNum: 6, label: 'Disposition Delay Tracking', shortLabel: 'Disp. Delay', icon: Clock8, badge: 'Alert', badgeColor: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30', category: 'Breaks & SLA Monitoring' },
  { id: 'step-7', stepNum: 7, label: 'Pause / Break Monitoring', shortLabel: 'Break Logs (7 Types)', icon: Coffee, category: 'Breaks & SLA Monitoring' },
  { id: 'step-8', stepNum: 8, label: 'Excessive Pause Alert', shortLabel: 'Excessive Pause', icon: AlertOctagon, badge: 'Active Alert', badgeColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30 animate-pulse', category: 'Breaks & SLA Monitoring' },

  // Call Logs & Media
  { id: 'step-12', stepNum: 12, label: 'Call History & Timeline', shortLabel: '8-Phase Timeline', icon: History, badge: 'Timeline', badgeColor: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30', category: 'Call Records & Quality' },
  { id: 'step-13', stepNum: 13, label: 'Disposition Management', shortLabel: 'Dispositions', icon: CheckSquare, category: 'Call Records & Quality' },
  { id: 'step-14', stepNum: 14, label: 'Call Recordings & Audio', shortLabel: 'Waveform Player', icon: Mic, category: 'Call Records & Quality' },

  // Campaigns & Telephony
  { id: 'step-16', stepNum: 16, label: 'Campaign Management', shortLabel: 'Campaigns', icon: Megaphone, category: 'Campaigns & Telephony' },
  { id: 'step-17', stepNum: 17, label: 'Comprehensive Reports', shortLabel: '14 Reports & Export', icon: FileSpreadsheet, badge: 'XLSX / CSV', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30', category: 'Campaigns & Telephony' },
  { id: 'step-19', stepNum: 19, label: 'System Issue Monitoring', shortLabel: 'SIP Health & Errors', icon: ShieldAlert, badge: '1 Anomaly', badgeColor: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30', category: 'Campaigns & Telephony' }
];

export const Sidebar: React.FC = () => {
  const { selectedTab, setSelectedTab } = useDialer();
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (cat: string) => {
    setCollapsedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  const filteredItems = NAV_ITEMS.filter(
    item =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.shortLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `step ${item.stepNum}`.includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(filteredItems.map(item => item.category)));

  return (
    <aside className="w-72 bg-white dark:bg-slate-950 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col shrink-0 h-[calc(100vh-57px)] sticky top-[57px] select-none transition-all">
      {/* Search Filter for 20 modules */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search 20 modules (e.g. Step 12, AHT)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
          />
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
        {categories.map(category => {
          const isCollapsed = !!collapsedCategories[category];
          const items = filteredItems.filter(i => i.category === category);

          return (
            <div key={category} className="space-y-1">
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                <span>{category}</span>
                {isCollapsed ? (
                  <ChevronRight className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5 pt-0.5">
                  {items.map(item => {
                    const Icon = item.icon;
                    const isActive = selectedTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedTab(item.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-all group ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 border border-blue-200/80 font-semibold shadow-xs dark:bg-blue-600/20 dark:text-white dark:border-blue-500/40'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900/60 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold shrink-0 transition-colors ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                            }`}
                          >
                            {item.stepNum}
                          </span>
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                            }`}
                          />
                          <span className="truncate text-left">{item.label}</span>
                        </div>

                        {item.badge && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${
                              item.badgeColor || 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span className="font-semibold text-slate-700 dark:text-slate-300">All 20 Modules Active</span>
        <span className="font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
          Synchronized
        </span>
      </div>
    </aside>
  );
};
