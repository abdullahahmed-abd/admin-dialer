import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Rewind,
  Volume2,
  VolumeX,
  Download,
  Search,
  Filter,
  Lock,
  Unlock,
  FileText,
  Clock,
  User,
  PhoneCall,
  CheckCircle2,
  Sliders
} from 'lucide-react';
import { useDialer } from '../../context/DialerContext';
import { CallRecord } from '../../types/dialer';
import { formatDuration } from '../../utils/formatters';

export const Step14CallRecording: React.FC = () => {
  const { calls, campaigns, addNotification } = useDialer();

  const [selectedCall, setSelectedCall] = useState<CallRecord>(calls[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [allowDownloads, setAllowDownloads] = useState<boolean>(true); // Supervisor/Admin permission control
  const [search, setSearch] = useState<string>('');
  const [campaignFilter, setCampaignFilter] = useState<string>('ALL');

  const filteredCalls = calls.filter(c => {
    const matchCamp = campaignFilter === 'ALL' || c.campaignId === campaignFilter;
    const matchSearch =
      c.callId.toLowerCase().includes(search.toLowerCase()) ||
      c.customerNumber.includes(search) ||
      c.agentName.toLowerCase().includes(search.toLowerCase());
    return matchCamp && matchSearch;
  });

  // Simulated audio playback progress loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTimeSec(prev => {
          if (prev >= selectedCall.recordingDurationSeconds) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, selectedCall]);

  const handleSelectCall = (call: CallRecord) => {
    setSelectedCall(call);
    setIsPlaying(false);
    setCurrentTimeSec(0);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleJump = (delta: number) => {
    setCurrentTimeSec(prev =>
      Math.max(0, Math.min(selectedCall.recordingDurationSeconds, prev + delta))
    );
  };

  const handleDownload = (call: CallRecord) => {
    if (!allowDownloads) {
      addNotification('Permission Denied', 'Call recording download restricted by Director Security Policy.', 'warning');
      return;
    }
    addNotification('Download Initiated', `Downloading encrypted audio payload for ${call.callId}.mp3`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
              STEP 14 — CALL RECORDINGS & AUDIO AUDIT
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Opus HD / 48kHz Stereo Waveform
            </span>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Call Recording Player & Compliance Permissions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Search by Agent, Date, Campaign, Customer Number or Call ID with variable speeds (0.75x–2x) and controlled download ACLs.
          </p>
        </div>

        {/* Security / Download Permission Toggle */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-1.5 rounded-2xl shadow-xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-semibold px-2">
            {allowDownloads ? (
              <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            )}
            <span>Download Permissions:</span>
          </div>
          <button
            onClick={() => {
              setAllowDownloads(!allowDownloads);
              addNotification(
                'Permission Policy Changed',
                `Recording downloads ${!allowDownloads ? 'ENABLED' : 'RESTRICTED'} for all supervisors.`,
                'info'
              );
            }}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
              allowDownloads
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-600/30 dark:text-emerald-400'
                : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-600/30 dark:text-rose-400'
            }`}
          >
            {allowDownloads ? 'Download Allowed' : 'Strict Restrict (No Download)'}
          </button>
        </div>
      </div>

      {/* Main Studio Waveform Player */}
      {selectedCall && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-indigo-500/30 shadow-xs space-y-5 relative overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-indigo-500/20 border border-blue-200 dark:border-indigo-500/40 flex items-center justify-center text-blue-600 dark:text-indigo-400 shrink-0 shadow-xs">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{selectedCall.callId}</h3>
                  <span className="text-xs font-semibold text-indigo-800 bg-indigo-50 px-2 py-0.2 rounded border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300">
                    {selectedCall.disposition}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                  <span>Customer: <strong className="text-slate-800 dark:text-slate-200">{selectedCall.customerNumber}</strong> ({selectedCall.customerName})</span>
                  <span>•</span>
                  <span>Agent: <strong className="text-blue-600 dark:text-indigo-400">{selectedCall.agentName}</strong></span>
                  <span>•</span>
                  <span>Campaign: <strong className="text-slate-800 dark:text-slate-200">{selectedCall.campaign}</strong></span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleDownload(selectedCall)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs ${
                allowDownloads
                  ? 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white active:scale-95'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download MP3 Recording</span>
            </button>
          </div>

          {/* Interactive Waveform Visualizer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>{formatDuration(currentTimeSec)}</span>
              <span className="text-blue-600 dark:text-indigo-400 font-semibold font-sans">Visual Waveform Frequency</span>
              <span>{formatDuration(selectedCall.recordingDurationSeconds)}</span>
            </div>

            {/* Wave Bars */}
            <div className="flex items-end gap-1 h-20 px-4 py-2 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200/80 dark:border-slate-800">
              {Array.from({ length: 48 }).map((_, i) => {
                const isPlayed = (i / 48) <= (currentTimeSec / Math.max(1, selectedCall.recordingDurationSeconds));
                const height = Math.floor(25 + Math.sin(i * 0.4) * 35 + (i % 3) * 15);

                return (
                  <div
                    key={i}
                    onClick={() => {
                      const targetSec = Math.round((i / 48) * selectedCall.recordingDurationSeconds);
                      setCurrentTimeSec(targetSec);
                    }}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-full cursor-pointer transition-all duration-150 ${
                      isPlayed
                        ? 'bg-blue-600 dark:bg-indigo-500'
                        : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Player Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            {/* Speed buttons */}
            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
              <span className="text-[10px] text-slate-400 font-bold px-2 uppercase">Speed:</span>
              {[0.75, 1, 1.25, 1.5, 2].map(spd => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                    playbackSpeed === spd
                      ? 'bg-slate-900 text-white dark:bg-indigo-600'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            {/* Core Play / Jump Controls */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => handleJump(-10)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                title="Rewind 10 Seconds"
              >
                <Rewind className="w-4 h-4" />
              </button>

              <button
                onClick={togglePlay}
                className="p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white shadow-xs transition-all active:scale-95"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>

              <button
                onClick={() => handleJump(10)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                title="Fast-forward 10 Seconds"
              >
                <FastForward className="w-4 h-4" />
              </button>
            </div>

            {/* Audio Metadata */}
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Stereo (Ch1: Agent / Ch2: Customer)</span>
              </span>
            </div>
          </div>

          {/* Speech-to-Text Transcription Preview */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-blue-700 dark:text-indigo-300">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>AI Automated Transcription & Keyword Extraction</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">98.4% Confidence Score</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              <strong className="text-blue-700 dark:text-indigo-400 font-mono">[{selectedCall.agentName} 00:04]:</strong> Thank you for contacting Enterprise Support, my name is {selectedCall.agentName}. How can I assist with your platform configuration today?
              <br />
              <strong className="text-emerald-700 dark:text-emerald-400 font-mono">[Customer 00:12]:</strong> Hi {selectedCall.agentName}, we noticed our webhook endpoints returning 429 rate limit errors after upgrading our cluster this morning.
            </p>
          </div>
        </div>
      )}

      {/* Recording Library & Search Filter Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search recordings by Agent, Call ID, Phone Number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Campaign:</span>
            <select
              value={campaignFilter}
              onChange={e => setCampaignFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Campaigns</option>
              {campaigns.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3 px-4">Call ID</th>
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3">Agent</th>
                <th className="py-3 px-3">Customer Number</th>
                <th className="py-3 px-3">Campaign</th>
                <th className="py-3 px-2 text-center">Duration</th>
                <th className="py-3 px-3">Disposition</th>
                <th className="py-3 px-4 text-right">Player Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[11px]">
              {filteredCalls.map(c => {
                const isSelected = selectedCall?.id === c.id;

                return (
                  <tr
                    key={c.id}
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                      isSelected ? 'bg-blue-50/50 dark:bg-indigo-950/30' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Mic className="w-3.5 h-3.5 text-blue-600 dark:text-indigo-400 shrink-0" />
                      <span>{c.callId}</span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                      {c.date} • {c.time}
                    </td>

                    <td className="py-3.5 px-3 font-sans font-semibold text-slate-800 dark:text-slate-200">
                      {c.agentName}
                    </td>

                    <td className="py-3.5 px-3 text-blue-700 dark:text-blue-300 font-bold">
                      {c.customerNumber}
                    </td>

                    <td className="py-3.5 px-3 font-sans text-slate-500 dark:text-slate-400">
                      {c.campaign}
                    </td>

                    <td className="py-3.5 px-2 text-center font-bold text-slate-900 dark:text-white">
                      {formatDuration(c.callDurationSeconds)}
                    </td>

                    <td className="py-3.5 px-3 font-sans text-indigo-700 dark:text-indigo-300 font-medium">
                      {c.disposition}
                    </td>

                    <td className="py-3.5 px-4 text-right font-sans">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleSelectCall(c)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1 shadow-xs"
                        >
                          <Play className="w-3 h-3" />
                          <span>Load Player</span>
                        </button>

                        <button
                          onClick={() => handleDownload(c)}
                          disabled={!allowDownloads}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            allowDownloads
                              ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700'
                              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          }`}
                          title={allowDownloads ? 'Download Audio' : 'Download Restricted'}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
