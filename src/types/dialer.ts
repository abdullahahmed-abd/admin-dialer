export type AgentLiveStatus =
  | 'Available'
  | 'Ringing'
  | 'On Call'
  | 'ACW'
  | 'Paused'
  | 'Break'
  | 'Offline'
  | 'Wrap-up';

export type BreakType =
  | 'Tea'
  | 'Lunch'
  | 'Bio'
  | 'Training'
  | 'Meeting'
  | 'Technical Issue'
  | 'Other';

export type UserRole = 'Admin' | 'Supervisor' | 'Team Leader' | 'Agent';

export interface Agent {
  id: string;
  name: string;
  agentId: string; // e.g. AGT-1001
  email: string;
  role: UserRole;
  currentStatus: AgentLiveStatus;
  statusDurationSeconds: number;
  assignedCampaign: string;
  assignedCampaignId: string;
  assignedQueue: string;
  assignedQueueId: string;
  shift: string; // e.g. 'Morning (09:00 - 18:00)'
  sipExtension: string; // e.g. 'SIP/1042'
  loginTime: string;
  logoutTime: string | null;
  totalLoginSeconds: number;
  activeWorkSeconds: number;
  idleSeconds: number;
  pauseSeconds: number;
  onCallSeconds: number;
  acwSeconds: number;
  totalCalls: number;
  connectedCalls: number;
  missedCalls: number;
  abandonedCalls: number;
  rejectedCalls: number;
  failedCalls: number;
  transferredCalls: number;
  inboundCalls: number;
  outboundCalls: number;
  pendingDispositions: number;
  completedDispositions: number;
  averageDispositionDelaySeconds: number;
  totalTalkSeconds: number;
  totalHoldSeconds: number;
  totalAcwSeconds: number;
  performanceScore: number; // 0 to 100
  disabled: boolean;
  avatar: string;
  currentCallId?: string;
  currentCustomerNumber?: string;
  currentBreakType?: BreakType;
}

export type CallStage =
  | 'Call'
  | 'Ring'
  | 'Answer'
  | 'Talk'
  | 'Hold'
  | 'Disconnect'
  | 'ACW'
  | 'Disposition';

export interface CallTimelineEvent {
  stage: CallStage;
  timestamp: string; // ISO or HH:mm:ss
  durationSeconds: number;
  description: string;
  actor: string;
  status: 'completed' | 'in-progress' | 'skipped';
}

export type CallType = 'Inbound' | 'Outbound';

export type CallStatus =
  | 'Connected'
  | 'Not Connected'
  | 'Missed'
  | 'Abandoned'
  | 'Rejected'
  | 'Failed'
  | 'Transferred'
  | 'In Progress'
  | 'Ringing'
  | 'ACW';

export type DispositionCategory =
  | 'Call Back'
  | 'Interested'
  | 'Not Interested'
  | 'Busy'
  | 'No Answer'
  | 'Wrong Number'
  | 'Escalated'
  | 'Resolved'
  | string;

export interface CallRecord {
  id: string;
  callId: string; // e.g. CALL-89412
  date: string;
  time: string;
  customerNumber: string;
  customerName: string;
  callType: CallType;
  campaign: string;
  campaignId: string;
  queue: string;
  queueId: string;
  agentId: string;
  agentName: string;
  callStatus: CallStatus;
  callDurationSeconds: number;
  talkTimeSeconds: number;
  holdTimeSeconds: number;
  acwSeconds: number;
  ahtSeconds: number; // (Talk + Hold + ACW)
  disposition: DispositionCategory;
  subDisposition?: string;
  dispositionDelaySeconds: number;
  dispositionStatus: 'Pending' | 'Completed';
  dispositionCompletedTime?: string;
  callEndTime: string;
  remark: string;
  recordingUrl: string;
  recordingDurationSeconds: number;
  waveformSamples: number[];
  timeline: CallTimelineEvent[];
}

export interface BreakRecord {
  id: string;
  agentId: string;
  agentName: string;
  breakType: BreakType;
  startTime: string;
  endTime: string | null;
  durationSeconds: number;
  exceedsThreshold: boolean;
  thresholdMinutes: number;
  status: 'Active' | 'Completed';
  campaign: string;
}

export interface QueueItem {
  id: string;
  name: string;
  campaignId: string;
  campaignName: string;
  waitingCalls: number;
  maxWaitingTimeSeconds: number;
  avgWaitingTimeSeconds: number;
  availableAgents: number;
  onCallAgents: number;
  pausedAgents: number;
  callsInProgress: number;
  abandonedCalls: number;
  missedCalls: number;
  slaTargetSeconds: number;
  slaBreached: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  type: 'Inbound' | 'Outbound' | 'Blended';
  dialingMode: 'Predictive' | 'Auto' | 'Preview';
  status: 'Active' | 'Paused' | 'Disabled';
  callerId: string;
  callingHoursStart: string; // e.g. "09:00"
  callingHoursEnd: string; // e.g. "20:00"
  retryAttempts: number;
  queuePriority: 'High' | 'Normal' | 'Low';
  assignedAgentsCount: number;
  assignedAgentIds: string[];
  totalLeads: number;
  contactedLeads: number;
  connectedRate: number;
}

export interface CustomDisposition {
  id: string;
  name: string;
  category: string;
  color: string;
  requiresCallback: boolean;
  slaDelayLimitSeconds: number;
  description: string;
}

export type SystemIssueType =
  | 'Agent Auto Logout'
  | 'SIP Disconnection'
  | 'Call Not Ringing'
  | 'Call Stuck in Progress'
  | 'Ringtone Continuing'
  | 'Disposition Not Saving'
  | 'Queue Not Updating'
  | 'Report Mismatch'
  | 'Recording Failure'
  | 'Server/Telephony Error';

export type IssueSeverity = 'Critical' | 'High' | 'Medium' | 'Info';

export interface SystemIssue {
  id: string;
  type: SystemIssueType;
  severity: IssueSeverity;
  timestamp: string;
  affectedAgent?: string;
  affectedCallId?: string;
  details: string;
  resolved: boolean;
  resolvedAt?: string;
}

export type SupervisorActionType =
  | 'Listen'
  | 'Whisper'
  | 'Barge-in'
  | 'Transfer'
  | 'Disconnect'
  | 'Hold';

export interface SupervisorSession {
  action: SupervisorActionType;
  agentId: string;
  agentName: string;
  callId: string;
  customerNumber: string;
  activeSince: string;
  isMuted: boolean;
  volume: number;
}

export interface TelephonyMetrics {
  serverLatencyMs: number;
  sipPacketsLost: number;
  telephonyHealthPercentage: number;
  activeSipTrunks: number;
  totalSipTrunks: number;
}
