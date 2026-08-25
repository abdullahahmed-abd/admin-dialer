import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Agent,
  AgentLiveStatus,
  CallRecord,
  QueueItem,
  Campaign,
  BreakRecord,
  BreakType,
  SystemIssue,
  CustomDisposition,
  SupervisorSession,
  SupervisorActionType,
  UserRole,
  TelephonyMetrics,
  CallTimelineEvent
} from '../types/dialer';
import {
  INITIAL_AGENTS,
  INITIAL_CALLS,
  INITIAL_QUEUES,
  INITIAL_CAMPAIGNS,
  INITIAL_BREAKS,
  INITIAL_CUSTOM_DISPOSITIONS,
  INITIAL_SYSTEM_ISSUES
} from './initialData';
import { soundManager } from '../utils/soundEffects';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
}

interface DialerContextType {
  // State
  agents: Agent[];
  calls: CallRecord[];
  queues: QueueItem[];
  campaigns: Campaign[];
  breaks: BreakRecord[];
  systemIssues: SystemIssue[];
  customDispositions: CustomDisposition[];
  excessivePauseThresholdMinutes: number;
  dispositionDelayThresholdSeconds: number;
  supervisorSession: SupervisorSession | null;
  activeTimelineCall: CallRecord | null;
  activeSupervisorModal: { agent: Agent; call?: CallRecord } | null;
  simulationRunning: boolean;
  simulationSpeed: number;
  soundEnabled: boolean;
  theme: 'dark' | 'light';
  selectedTab: string;
  notifications: AppNotification[];
  telephonyMetrics: TelephonyMetrics;

  // Actions
  setSelectedTab: (tab: string) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  toggleSimulation: () => void;
  setSimulationSpeed: (speed: number) => void;

  // Agent Management
  addAgent: (agentData: Partial<Agent>) => void;
  updateAgent: (id: string, agentData: Partial<Agent>) => void;
  toggleAgentDisabled: (id: string) => void;
  resetAgentPassword: (id: string) => void;
  assignCampaignQueue: (agentId: string, campaignId: string, queueId: string) => void;
  changeAgentRole: (agentId: string, role: UserRole) => void;
  forceResumeAgent: (agentId: string) => void;

  // Campaign Management
  addCampaign: (campaign: Partial<Campaign>) => void;
  updateCampaign: (id: string, data: Partial<Campaign>) => void;
  toggleCampaignStatus: (id: string) => void;

  // Disposition
  addCustomDisposition: (disp: Partial<CustomDisposition>) => void;
  deleteCustomDisposition: (id: string) => void;
  setExcessivePauseThresholdMinutes: (mins: number) => void;
  setDispositionDelayThresholdSeconds: (secs: number) => void;

  // Issues & Recovery
  resolveSystemIssue: (id: string) => void;
  triggerSystemIssue: (type?: string) => void;

  // Supervisor & Live Controls
  openSupervisorModal: (agent: Agent, call?: CallRecord) => void;
  closeSupervisorModal: () => void;
  startSupervisorControl: (action: SupervisorActionType, agentId: string) => void;
  stopSupervisorControl: () => void;

  // Timeline
  openTimeline: (call: CallRecord) => void;
  closeTimeline: () => void;

  // Notifications
  addNotification: (title: string, message: string, type?: AppNotification['type']) => void;
  removeNotification: (id: string) => void;

  // Simulations
  triggerSimulatedCall: (type?: 'Inbound' | 'Outbound') => void;
  triggerSimulatedBreak: (agentId?: string, type?: BreakType) => void;
}

const DialerContext = createContext<DialerContextType | undefined>(undefined);

export const DialerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [calls, setCalls] = useState<CallRecord[]>(INITIAL_CALLS);
  const [queues, setQueues] = useState<QueueItem[]>(INITIAL_QUEUES);
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [breaks, setBreaks] = useState<BreakRecord[]>(INITIAL_BREAKS);
  const [systemIssues, setSystemIssues] = useState<SystemIssue[]>(INITIAL_SYSTEM_ISSUES);
  const [customDispositions, setCustomDispositions] = useState<CustomDisposition[]>(INITIAL_CUSTOM_DISPOSITIONS);

  const [excessivePauseThresholdMinutes, setExcessivePauseThresholdMinutes] = useState<number>(10);
  const [dispositionDelayThresholdSeconds, setDispositionDelayThresholdSeconds] = useState<number>(60);

  const [supervisorSession, setSupervisorSession] = useState<SupervisorSession | null>(null);
  const [activeTimelineCall, setActiveTimelineCall] = useState<CallRecord | null>(null);
  const [activeSupervisorModal, setActiveSupervisorModal] = useState<{ agent: Agent; call?: CallRecord } | null>(null);

  const [simulationRunning, setSimulationRunning] = useState<boolean>(true);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [selectedTab, setSelectedTab] = useState<string>('step-1');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Synchronize documentElement dark mode class on mount and whenever theme changes
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const [telephonyMetrics, setTelephonyMetrics] = useState<TelephonyMetrics>({
    serverLatencyMs: 24,
    sipPacketsLost: 0.02,
    telephonyHealthPercentage: 99.8,
    activeSipTrunks: 24,
    totalSipTrunks: 24
  });

  const addNotification = useCallback((title: string, message: string, type: AppNotification['type'] = 'info') => {
    const id = 'notif-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const newNotif: AppNotification = {
      id,
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setNotifications(prev => [newNotif, ...prev.slice(0, 7)]);

    if (type === 'warning' || type === 'error') {
      soundManager.playAlert();
    } else if (type === 'success') {
      soundManager.playSuccess();
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => {
      const next = !prev;
      soundManager.enabled = next;
      return next;
    });
  }, []);

  const toggleSimulation = useCallback(() => {
    setSimulationRunning(prev => !prev);
  }, []);

  // Agent Management
  const addAgent = useCallback((agentData: Partial<Agent>) => {
    const newId = 'agt-' + (agents.length + 1);
    const newAgentId = `AGT-${1000 + agents.length + 1}`;
    const newAgent: Agent = {
      id: newId,
      name: agentData.name || 'New Agent',
      agentId: newAgentId,
      email: agentData.email || `${agentData.name?.toLowerCase().replace(/\s+/g, '.')}@telecall.io`,
      role: agentData.role || 'Agent',
      currentStatus: 'Available',
      statusDurationSeconds: 0,
      assignedCampaign: agentData.assignedCampaign || campaigns[0]?.name || 'General Support',
      assignedCampaignId: agentData.assignedCampaignId || campaigns[0]?.id || 'camp-1',
      assignedQueue: agentData.assignedQueue || queues[0]?.name || 'General Queue',
      assignedQueueId: agentData.assignedQueueId || queues[0]?.id || 'q-1',
      shift: agentData.shift || 'Morning (08:00 - 17:00)',
      sipExtension: agentData.sipExtension || `SIP/${1000 + agents.length + 1}`,
      loginTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      logoutTime: null,
      totalLoginSeconds: 0,
      activeWorkSeconds: 0,
      idleSeconds: 0,
      pauseSeconds: 0,
      onCallSeconds: 0,
      acwSeconds: 0,
      totalCalls: 0,
      connectedCalls: 0,
      missedCalls: 0,
      abandonedCalls: 0,
      rejectedCalls: 0,
      failedCalls: 0,
      transferredCalls: 0,
      inboundCalls: 0,
      outboundCalls: 0,
      pendingDispositions: 0,
      completedDispositions: 0,
      averageDispositionDelaySeconds: 0,
      totalTalkSeconds: 0,
      totalHoldSeconds: 0,
      totalAcwSeconds: 0,
      performanceScore: 85,
      disabled: false,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`
    };

    setAgents(prev => [newAgent, ...prev]);
    addNotification('Agent Added', `Agent ${newAgent.name} (${newAgent.agentId}) created successfully.`, 'success');
  }, [agents.length, campaigns, queues, addNotification]);

  const updateAgent = useCallback((id: string, agentData: Partial<Agent>) => {
    setAgents(prev => prev.map(a => (a.id === id ? { ...a, ...agentData } : a)));
    addNotification('Agent Updated', `Agent details updated.`, 'info');
  }, [addNotification]);

  const toggleAgentDisabled = useCallback((id: string) => {
    setAgents(prev =>
      prev.map(a => {
        if (a.id === id) {
          const nextDisabled = !a.disabled;
          return {
            ...a,
            disabled: nextDisabled,
            currentStatus: nextDisabled ? 'Offline' : 'Available',
            logoutTime: nextDisabled ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : null
          };
        }
        return a;
      })
    );
    addNotification('Agent Status', `Agent status changed.`, 'info');
  }, [addNotification]);

  const resetAgentPassword = useCallback((id: string) => {
    const ag = agents.find(a => a.id === id);
    addNotification('Password Reset', `Temporary password link dispatched to ${ag?.email || 'agent'}.`, 'success');
  }, [agents, addNotification]);

  const assignCampaignQueue = useCallback((agentId: string, campaignId: string, queueId: string) => {
    const camp = campaigns.find(c => c.id === campaignId);
    const q = queues.find(que => que.id === queueId);
    setAgents(prev =>
      prev.map(a => {
        if (a.id === agentId) {
          return {
            ...a,
            assignedCampaign: camp?.name || a.assignedCampaign,
            assignedCampaignId: campaignId,
            assignedQueue: q?.name || a.assignedQueue,
            assignedQueueId: queueId
          };
        }
        return a;
      })
    );
    addNotification('Assignment Saved', `Assigned to ${camp?.name || 'Campaign'} and ${q?.name || 'Queue'}.`, 'success');
  }, [campaigns, queues, addNotification]);

  const changeAgentRole = useCallback((agentId: string, role: UserRole) => {
    setAgents(prev => prev.map(a => (a.id === agentId ? { ...a, role } : a)));
    addNotification('Role Changed', `Role set to ${role}.`, 'info');
  }, [addNotification]);

  const forceResumeAgent = useCallback((agentId: string) => {
    setAgents(prev =>
      prev.map(a => {
        if (a.id === agentId) {
          return {
            ...a,
            currentStatus: 'Available',
            statusDurationSeconds: 0,
            currentBreakType: undefined
          };
        }
        return a;
      })
    );

    // Complete active break in break records
    setBreaks(prev =>
      prev.map(b => {
        if (b.agentId === agentId && b.status === 'Active') {
          return {
            ...b,
            status: 'Completed',
            endTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          };
        }
        return b;
      })
    );

    addNotification('Agent Resumed', `Agent forced back to Available state.`, 'success');
  }, [addNotification]);

  // Campaign Management
  const addCampaign = useCallback((campData: Partial<Campaign>) => {
    const newCamp: Campaign = {
      id: 'camp-' + (campaigns.length + 1),
      name: campData.name || 'New Campaign',
      type: campData.type || 'Inbound',
      dialingMode: campData.dialingMode || 'Preview',
      status: campData.status || 'Active',
      callerId: campData.callerId || '+1 (800) 000-0000',
      callingHoursStart: campData.callingHoursStart || '09:00',
      callingHoursEnd: campData.callingHoursEnd || '18:00',
      retryAttempts: campData.retryAttempts || 3,
      queuePriority: campData.queuePriority || 'Normal',
      assignedAgentsCount: 0,
      assignedAgentIds: [],
      totalLeads: campData.totalLeads || 500,
      contactedLeads: 0,
      connectedRate: 0
    };
    setCampaigns(prev => [newCamp, ...prev]);
    addNotification('Campaign Created', `Campaign "${newCamp.name}" added successfully.`, 'success');
  }, [campaigns.length, addNotification]);

  const updateCampaign = useCallback((id: string, data: Partial<Campaign>) => {
    setCampaigns(prev => prev.map(c => (c.id === id ? { ...c, ...data } : c)));
    addNotification('Campaign Updated', `Campaign settings updated.`, 'info');
  }, [addNotification]);

  const toggleCampaignStatus = useCallback((id: string) => {
    setCampaigns(prev =>
      prev.map(c => {
        if (c.id === id) {
          const nextStatus = c.status === 'Active' ? 'Paused' : 'Active';
          return { ...c, status: nextStatus };
        }
        return c;
      })
    );
  }, []);

  // Dispositions
  const addCustomDisposition = useCallback((disp: Partial<CustomDisposition>) => {
    const newDisp: CustomDisposition = {
      id: 'cd-' + (customDispositions.length + 1),
      name: disp.name || 'Custom Disposition',
      category: disp.category || 'Interested',
      color: disp.color || '#6366F1',
      requiresCallback: !!disp.requiresCallback,
      slaDelayLimitSeconds: disp.slaDelayLimitSeconds || 60,
      description: disp.description || ''
    };
    setCustomDispositions(prev => [...prev, newDisp]);
    addNotification('Disposition Created', `Custom disposition "${newDisp.name}" created.`, 'success');
  }, [customDispositions.length, addNotification]);

  const deleteCustomDisposition = useCallback((id: string) => {
    setCustomDispositions(prev => prev.filter(d => d.id !== id));
    addNotification('Disposition Removed', `Disposition category deleted.`, 'info');
  }, [addNotification]);

  // System Issues
  const resolveSystemIssue = useCallback((id: string) => {
    setSystemIssues(prev =>
      prev.map(iss => {
        if (iss.id === id) {
          return {
            ...iss,
            resolved: true,
            resolvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          };
        }
        return iss;
      })
    );
    addNotification('Issue Resolved', `System incident marked as resolved.`, 'success');
  }, [addNotification]);

  const triggerSystemIssue = useCallback((type?: string) => {
    const issueTypes = [
      'SIP Disconnection',
      'Call Stuck in Progress',
      'Disposition Not Saving',
      'Recording Failure',
      'Call Not Ringing',
      'Queue Not Updating'
    ];
    const chosenType = (type || issueTypes[Math.floor(Math.random() * issueTypes.length)]) as SystemIssue['type'];
    const randomAgent = agents[Math.floor(Math.random() * agents.length)];

    const newIssue: SystemIssue = {
      id: 'iss-' + Date.now(),
      type: chosenType,
      severity: chosenType.includes('SIP') || chosenType.includes('Stuck') ? 'Critical' : 'High',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      affectedAgent: `${randomAgent.name} (${randomAgent.sipExtension})`,
      details: `Diagnostic probe detected telephony anomaly on trunk gateway: ${chosenType}`,
      resolved: false
    };

    setSystemIssues(prev => [newIssue, ...prev]);
    addNotification(`ALERT: ${chosenType}`, `Affected: ${newIssue.affectedAgent}`, 'error');
  }, [agents, addNotification]);

  // Supervisor Controls
  const openSupervisorModal = useCallback((agent: Agent, call?: CallRecord) => {
    setActiveSupervisorModal({ agent, call });
    soundManager.playBeep();
  }, []);

  const closeSupervisorModal = useCallback(() => {
    setActiveSupervisorModal(null);
  }, []);

  const startSupervisorControl = useCallback((action: SupervisorActionType, agentId: string) => {
    const ag = agents.find(a => a.id === agentId);
    if (!ag) return;

    if (action === 'Disconnect') {
      // Force end call
      setAgents(prev =>
        prev.map(a => (a.id === agentId ? { ...a, currentStatus: 'ACW', statusDurationSeconds: 0, currentCallId: undefined } : a))
      );
      addNotification('Call Disconnected', `Supervisor forcibly terminated call for ${ag.name}.`, 'warning');
      setActiveSupervisorModal(null);
      setSupervisorSession(null);
      return;
    }

    if (action === 'Hold') {
      addNotification('Call Held', `Agent call put on supervisor hold.`, 'info');
      return;
    }

    setSupervisorSession({
      action,
      agentId,
      agentName: ag.name,
      callId: ag.currentCallId || 'CALL-LIVE',
      customerNumber: ag.currentCustomerNumber || '+1 (555) 019-2834',
      activeSince: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isMuted: false,
      volume: 85
    });

    soundManager.playBeep();
    addNotification(`Supervisor Action Active`, `Started "${action}" on ${ag.name}'s active channel.`, 'info');
  }, [agents, addNotification]);

  const stopSupervisorControl = useCallback(() => {
    if (supervisorSession) {
      addNotification(`Supervisor Session Ended`, `Disconnected from ${supervisorSession.agentName}'s channel.`, 'info');
    }
    setSupervisorSession(null);
  }, [supervisorSession, addNotification]);

  // Timeline
  const openTimeline = useCallback((call: CallRecord) => {
    setActiveTimelineCall(call);
  }, []);

  const closeTimeline = useCallback(() => {
    setActiveTimelineCall(null);
  }, []);

  // Triggers
  const triggerSimulatedCall = useCallback((type: 'Inbound' | 'Outbound' = 'Inbound') => {
    const availAgent = agents.find(a => a.currentStatus === 'Available' && !a.disabled) || agents[0];
    const callId = `CALL-${Math.floor(10000 + Math.random() * 90000)}`;
    const custNum = `+1 (${Math.floor(200 + Math.random() * 800)}) ${Math.floor(200 + Math.random() * 800)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newCall: CallRecord = {
      id: 'c-' + Date.now(),
      callId,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      customerNumber: custNum,
      customerName: 'Customer #' + callId.slice(-4),
      callType: type,
      campaign: availAgent.assignedCampaign,
      campaignId: availAgent.assignedCampaignId,
      queue: availAgent.assignedQueue,
      queueId: availAgent.assignedQueueId,
      agentId: availAgent.id,
      agentName: availAgent.name,
      callStatus: 'In Progress',
      callDurationSeconds: 1,
      talkTimeSeconds: 1,
      holdTimeSeconds: 0,
      acwSeconds: 0,
      ahtSeconds: 1,
      disposition: 'Pending',
      dispositionDelaySeconds: 0,
      dispositionStatus: 'Pending',
      callEndTime: '--:--',
      remark: 'Active live simulated session',
      recordingUrl: 'https://actions.google.com/sounds/v1/ambiences/office_chatter.ogg',
      recordingDurationSeconds: 1,
      waveformSamples: [30, 45, 60, 80, 50, 70, 90, 60],
      timeline: [
        {
          stage: 'Call',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          durationSeconds: 1,
          description: `Call initiated (${type})`,
          actor: type === 'Inbound' ? 'Customer' : availAgent.name,
          status: 'completed'
        },
        {
          stage: 'Ring',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          durationSeconds: 3,
          description: `Ringing on extension ${availAgent.sipExtension}`,
          actor: 'ACD Gateway',
          status: 'completed'
        },
        {
          stage: 'Answer',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          durationSeconds: 1,
          description: `Answered by ${availAgent.name}`,
          actor: availAgent.name,
          status: 'completed'
        },
        {
          stage: 'Talk',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          durationSeconds: 1,
          description: 'Two-way audio dialogue in progress',
          actor: `${availAgent.name} & Customer`,
          status: 'in-progress'
        }
      ]
    };

    setCalls(prev => [newCall, ...prev]);

    setAgents(prev =>
      prev.map(a => {
        if (a.id === availAgent.id) {
          return {
            ...a,
            currentStatus: 'On Call',
            statusDurationSeconds: 0,
            currentCallId: callId,
            currentCustomerNumber: custNum,
            totalCalls: a.totalCalls + 1,
            connectedCalls: a.connectedCalls + 1,
            inboundCalls: type === 'Inbound' ? a.inboundCalls + 1 : a.inboundCalls,
            outboundCalls: type === 'Outbound' ? a.outboundCalls + 1 : a.outboundCalls
          };
        }
        return a;
      })
    );

    soundManager.playRingTone();
    addNotification('Incoming Call Connected', `${type} call routed to ${availAgent.name} (${custNum})`, 'info');
  }, [agents, addNotification]);

  const triggerSimulatedBreak = useCallback((agentId?: string, type: BreakType = 'Tea') => {
    const targetAgent = agentId ? agents.find(a => a.id === agentId) : agents.find(a => a.currentStatus === 'Available') || agents[0];
    if (!targetAgent) return;

    setAgents(prev =>
      prev.map(a => {
        if (a.id === targetAgent.id) {
          return {
            ...a,
            currentStatus: 'Paused',
            statusDurationSeconds: 0,
            currentBreakType: type,
            currentCallId: undefined,
            currentCustomerNumber: undefined
          };
        }
        return a;
      })
    );

    const newBreak: BreakRecord = {
      id: 'brk-' + Date.now(),
      agentId: targetAgent.id,
      agentName: targetAgent.name,
      breakType: type,
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      endTime: null,
      durationSeconds: 0,
      exceedsThreshold: false,
      thresholdMinutes: excessivePauseThresholdMinutes,
      status: 'Active',
      campaign: targetAgent.assignedCampaign
    };

    setBreaks(prev => [newBreak, ...prev]);
    addNotification('Break Started', `${targetAgent.name} went on ${type} break.`, 'info');
  }, [agents, excessivePauseThresholdMinutes, addNotification]);

  // Real-Time Clock & Simulation Engine Loop
  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      const step = simulationSpeed;

      // 1. Update Agent status durations & work timers
      setAgents(prevAgents =>
        prevAgents.map(agent => {
          if (agent.disabled || agent.currentStatus === 'Offline') {
            return agent;
          }

          const nextStatusDuration = agent.statusDurationSeconds + step;
          let nextStatus: AgentLiveStatus = agent.currentStatus;
          let currentBreak = agent.currentBreakType;
          let currentCallId = agent.currentCallId;
          let currentCust = agent.currentCustomerNumber;

          // Realistic State Transitions Simulation
          if (agent.currentStatus === 'Ringing' && nextStatusDuration > 6) {
            // Answered -> On Call
            nextStatus = 'On Call';
          } else if (agent.currentStatus === 'On Call' && nextStatusDuration > 120 && Math.random() < 0.08) {
            // Call ends -> Move to ACW
            nextStatus = 'ACW';
            currentCallId = undefined;
            currentCust = undefined;
          } else if (agent.currentStatus === 'ACW' && nextStatusDuration > 45 && Math.random() < 0.15) {
            // ACW completes -> Move to Available
            nextStatus = 'Available';
          }

          // Accumulate work counters
          const totalLogin = agent.totalLoginSeconds + step;
          const onCall = agent.currentStatus === 'On Call' ? agent.onCallSeconds + step : agent.onCallSeconds;
          const talk = agent.currentStatus === 'On Call' ? agent.totalTalkSeconds + step : agent.totalTalkSeconds;
          const acw = agent.currentStatus === 'ACW' ? agent.acwSeconds + step : agent.acwSeconds;
          const pause = (agent.currentStatus === 'Paused' || agent.currentStatus === 'Break') ? agent.pauseSeconds + step : agent.pauseSeconds;
          const active = (agent.currentStatus === 'Available' || agent.currentStatus === 'On Call' || agent.currentStatus === 'ACW' || agent.currentStatus === 'Ringing')
            ? agent.activeWorkSeconds + step
            : agent.activeWorkSeconds;
          const idle = agent.currentStatus === 'Available' ? agent.idleSeconds + step : agent.idleSeconds;

          return {
            ...agent,
            statusDurationSeconds: nextStatus !== agent.currentStatus ? 0 : nextStatusDuration,
            currentStatus: nextStatus,
            currentBreakType: currentBreak,
            currentCallId,
            currentCustomerNumber: currentCust,
            totalLoginSeconds: totalLogin,
            activeWorkSeconds: active,
            idleSeconds: idle,
            pauseSeconds: pause,
            onCallSeconds: onCall,
            totalTalkSeconds: talk,
            acwSeconds: acw,
            totalAcwSeconds: acw
          };
        })
      );

      // 2. Update Break durations & check excessive pause threshold
      setBreaks(prevBreaks =>
        prevBreaks.map(brk => {
          if (brk.status === 'Active') {
            const nextDuration = brk.durationSeconds + step;
            const thresholdSecs = excessivePauseThresholdMinutes * 60;
            const exceeds = nextDuration > thresholdSecs;

            if (exceeds && !brk.exceedsThreshold) {
              // Trigger excessive pause alert!
              addNotification(
                'Excessive Pause Alert!',
                `Agent ${brk.agentName} exceeded ${excessivePauseThresholdMinutes}m pause limit on ${brk.breakType} break!`,
                'warning'
              );
            }

            return {
              ...brk,
              durationSeconds: nextDuration,
              exceedsThreshold: exceeds
            };
          }
          return brk;
        })
      );

      // 3. Jitter telephony metrics
      setTelephonyMetrics(prev => ({
        ...prev,
        serverLatencyMs: Math.max(18, Math.min(42, Math.floor(prev.serverLatencyMs + (Math.random() * 4 - 2)))),
        sipPacketsLost: Math.max(0, +(Math.random() * 0.04).toFixed(3))
      }));

    }, 1000 / simulationSpeed);

    return () => clearInterval(interval);
  }, [simulationRunning, simulationSpeed, excessivePauseThresholdMinutes, addNotification]);

  const value = useMemo(
    () => ({
      agents,
      calls,
      queues,
      campaigns,
      breaks,
      systemIssues,
      customDispositions,
      excessivePauseThresholdMinutes,
      dispositionDelayThresholdSeconds,
      supervisorSession,
      activeTimelineCall,
      activeSupervisorModal,
      simulationRunning,
      simulationSpeed,
      soundEnabled,
      theme,
      selectedTab,
      notifications,
      telephonyMetrics,
      setSelectedTab,
      toggleTheme,
      toggleSound,
      toggleSimulation,
      setSimulationSpeed,
      addAgent,
      updateAgent,
      toggleAgentDisabled,
      resetAgentPassword,
      assignCampaignQueue,
      changeAgentRole,
      forceResumeAgent,
      addCampaign,
      updateCampaign,
      toggleCampaignStatus,
      addCustomDisposition,
      deleteCustomDisposition,
      setExcessivePauseThresholdMinutes,
      setDispositionDelayThresholdSeconds,
      resolveSystemIssue,
      triggerSystemIssue,
      openSupervisorModal,
      closeSupervisorModal,
      startSupervisorControl,
      stopSupervisorControl,
      openTimeline,
      closeTimeline,
      addNotification,
      removeNotification,
      triggerSimulatedCall,
      triggerSimulatedBreak
    }),
    [
      agents,
      calls,
      queues,
      campaigns,
      breaks,
      systemIssues,
      customDispositions,
      excessivePauseThresholdMinutes,
      dispositionDelayThresholdSeconds,
      supervisorSession,
      activeTimelineCall,
      activeSupervisorModal,
      simulationRunning,
      simulationSpeed,
      soundEnabled,
      theme,
      selectedTab,
      notifications,
      telephonyMetrics,
      setSelectedTab,
      toggleTheme,
      toggleSound,
      toggleSimulation,
      setSimulationSpeed,
      addAgent,
      updateAgent,
      toggleAgentDisabled,
      resetAgentPassword,
      assignCampaignQueue,
      changeAgentRole,
      forceResumeAgent,
      addCampaign,
      updateCampaign,
      toggleCampaignStatus,
      addCustomDisposition,
      deleteCustomDisposition,
      setExcessivePauseThresholdMinutes,
      setDispositionDelayThresholdSeconds,
      resolveSystemIssue,
      triggerSystemIssue,
      openSupervisorModal,
      closeSupervisorModal,
      startSupervisorControl,
      stopSupervisorControl,
      openTimeline,
      closeTimeline,
      addNotification,
      removeNotification,
      triggerSimulatedCall,
      triggerSimulatedBreak
    ]
  );

  return <DialerContext.Provider value={value}>{children}</DialerContext.Provider>;
};

export const useDialer = () => {
  const context = useContext(DialerContext);
  if (!context) {
    throw new Error('useDialer must be used within a DialerProvider');
  }
  return context;
};
