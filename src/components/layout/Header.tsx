import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Play,
  Pause,
  Zap,
  Activity,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  PhoneForwarded,
  Coffee,
  ShieldAlert
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';

export const Header: React.FC = () => {
  const {
    simulationRunning,
    simulationSpeed,
    soundEnabled,
    theme,
    notifications,
    telephonyMetrics,
    toggleSimulation,
    setSimulationSpeed,
    toggleSound,
    toggleTheme,
    triggerSimulatedCall,
    triggerSimulatedBreak,
    triggerSystemIssue,
    removeNotification
  } = useDialer();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTime(
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 lg:px-6 py-2.5 transition-colors">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Brand & Telephony Live Health */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <PhoneCall className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">
                  TELECONNECT <span className="text-blue-600 dark:text-blue-400 font-mono">DIALER</span>
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Admin v2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Unified Telephony, Agent Management & Real-Time Monitoring
              </p>
            </div>
          </div>

          {/* Telephony Status Pill */}
          <div className="hidden xl:flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping shrink-0" />
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">SIP Active</span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                ({telephonyMetrics.serverLatencyMs}ms)
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Trunks: <span className="text-slate-900 dark:text-white font-bold">{telephonyMetrics.activeSipTrunks}/{telephonyMetrics.totalSipTrunks}</span>
            </div>
          </div>
        </div>

        {/* Center: Live Simulator Control Bar */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl px-2.5 py-1 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-semibold mr-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Simulator:</span>
          </div>

          {/* Simulation Toggle */}
          <button
            onClick={toggleSimulation}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              simulationRunning
                ? 'bg-slate-900 text-white dark:bg-blue-600 shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
            title="Start/Pause Real-Time Simulation Engine"
          >
            {simulationRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{simulationRunning ? 'Running' : 'Paused'}</span>
          </button>

          {/* Simulation Speed */}
          <div className="flex items-center bg-white dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200/80 dark:border-slate-700">
            {[1, 2, 5].map(speed => (
              <button
                key={speed}
                onClick={() => setSimulationSpeed(speed)}
                className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded transition-colors ${
                  simulationSpeed === speed
                    ? 'bg-slate-900 text-white dark:bg-blue-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

          {/* Instant Trigger Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => triggerSimulatedCall('Inbound')}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors"
              title="Inject Simulated Inbound Call"
            >
              <PhoneCall className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>+ Inbound</span>
            </button>

            <button
              onClick={() => triggerSimulatedCall('Outbound')}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors"
              title="Inject Simulated Outbound Call"
            >
              <PhoneForwarded className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              <span>+ Outbound</span>
            </button>

            <button
              onClick={() => triggerSimulatedBreak(undefined, 'Tea')}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors"
              title="Put Available Agent on Break"
            >
              <Coffee className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>Break</span>
            </button>

            <button
              onClick={() => triggerSystemIssue()}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors"
              title="Trigger Telephony Anomaly"
            >
              <ShieldAlert className="w-3 h-3 text-rose-600 dark:text-rose-400" />
              <span>Sim Anomaly</span>
            </button>
          </div>
        </div>

        {/* Right: Clock, Sound, Theme, Notifications & User */}
        <div className="flex items-center gap-2.5">
          {/* Live Clock */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-indigo-400 animate-pulse" />
            <span>{currentTime}</span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className={`p-1.5 rounded-xl border transition-all ${
              soundEnabled
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-blue-600 dark:text-indigo-400 hover:bg-slate-200/80'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600'
            }`}
            title={soundEnabled ? 'Mute Alert Sounds' : 'Unmute Alert Sounds'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 transition-all"
            title="Toggle Dark/Light Mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(prev => !prev)}
              className="relative p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 transition-all"
              title="System Alerts & Live Events"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center animate-pulse">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Notification Drawer Popover */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-2xl z-50 p-4 animate-scale-up">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-blue-600 dark:text-indigo-400" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white">Live Event Notifications</span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {notifications.length} Events
                  </span>
                </div>

                <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No active alerts or events
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`p-3 rounded-xl border flex items-start justify-between gap-3 text-xs transition-all ${
                          notif.type === 'error' || notif.type === 'warning'
                            ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200'
                            : notif.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                            : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          {notif.type === 'error' || notif.type === 'warning' ? (
                            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          ) : notif.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Info className="w-4 h-4 text-blue-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">{notif.title}</p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{notif.message}</p>
                            <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 mt-1 block">
                              {notif.timestamp}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => removeNotification(notif.id)}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Badge */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 p-0.5 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                alt="Admin"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="hidden xl:block text-left">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">Admin Director</div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Super Administrator</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
