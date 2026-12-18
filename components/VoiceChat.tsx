import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  Video,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  Maximize2,
  Users,
} from 'lucide-react';
import { Persona } from '../types';
import Visualizer from './Visualizer';
import LiveCaptionsBox from './LiveCaptionsBox';
import EktaClassroomBoard from './EktaClassroomBoard';
import { EKTA_PROFILE_ID } from '../services/ektaClassroomStorage';
import { useLiveSession } from '../context/LiveSessionContext';

interface VoiceChatProps {
  onBack: () => void;
  onMinimize?: () => void;
  onRestore?: () => void;
  onEndCall?: () => void;
  isMinimized?: boolean;
  initialType?: 'voice' | 'video';
  persona: Persona;
  currentTime: Date;
}

const VoiceChat: React.FC<VoiceChatProps> = ({
  onBack,
  onEndCall,
  onMinimize,
  onRestore,
  isMinimized,
  persona,
}) => {
  const liveSession = useLiveSession();
  const isEktaClassroomActive =
    persona.id === EKTA_PROFILE_ID && liveSession.ektaClassroomState.enabled;
  const [isBoardFullscreen, setIsBoardFullscreen] = useState(false);

  const handleEndCall = () => {
    liveSession.endSession();
    if (onEndCall) onEndCall();
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const renderCallStatus = () => {
    switch (liveSession.callStatus) {
      case 'calling':
      case 'connecting':
      case 'reconnecting':
        return (
          <div className="mt-2 min-h-[64px] flex flex-col items-center justify-start">
            <div className="inline-flex items-center gap-2 text-blue-400 text-[15px] font-medium">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              <span>Connecting audio...</span>
            </div>
          </div>
        );
      case 'connected':
        return (
          <div className="mt-2 min-h-[64px] flex flex-col items-center justify-start gap-2.5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1C1C1E]/90 border border-white/[0.14] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#25D366]" />
              <span className="text-white text-[15px] font-mono-tabular font-semibold tracking-wider">
                {formatDuration(liveSession.callDuration)}
              </span>
              <span
                className="w-5 h-5 rounded-full bg-white/[0.12] border border-white/[0.18] text-[11px] font-mono-tabular font-bold text-white inline-flex items-center justify-center"
                data-testid="call-live-tier-badge"
              >
                {liveSession.activeLiveTier}
              </span>
            </div>
            <div className="h-7 flex items-center justify-center gap-2 text-xs font-medium">
              {liveSession.isMicMuted && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/35 text-red-200">
                  <MicOff className="w-3.5 h-3.5" strokeWidth={2} />
                  Mic Muted
                </span>
              )}
              {!liveSession.isSpeakerOn && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/35 text-amber-200">
                  <VolumeX className="w-3.5 h-3.5" strokeWidth={2} />
                  Speaker Off
                </span>
              )}
            </div>
          </div>
        );
      case 'camera_denied':
      case 'permission_denied':
        return (
          <div className="mt-3 px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-medium inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            <span>Microphone permission denied</span>
          </div>
        );
      case 'failed':
        return (
          <div className="mt-3 px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-medium inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            <span>{liveSession.error || 'Connection failed'}</span>
          </div>
        );
      case 'ended':
        return (
          <p className="mt-2 text-zinc-400 text-sm font-medium">Call Ended</p>
        );
      default:
        return null;
    }
  };

  if (isMinimized) {
    return (
      <div
        onClick={onRestore}
        className="fixed top-3 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-5 w-[calc(100%-1.5rem)] max-w-sm z-50 pointer-events-auto px-3.5 py-2.5 bg-[#121217]/95 border border-white/[0.12] backdrop-blur-2xl shadow-2xl rounded-2xl flex items-center justify-between animate-ios-slide-up cursor-pointer select-none"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative shrink-0">
            <img
              src={persona.avatar}
              onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
              alt={persona.name}
              className="w-9 h-9 rounded-full object-cover border border-white/[0.15]"
            />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#121217] ${liveSession.isMicMuted ? 'bg-red-500' : 'bg-emerald-500'}`} />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-white truncate">
              {persona.name}
            </h4>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="font-mono-tabular text-emerald-400 font-medium">
                {formatDuration(liveSession.callDuration)}
              </span>
              {liveSession.isMicMuted && (
                <span className="text-red-400 font-medium">· Muted</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => liveSession.toggleMic()}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ios-press ${
              liveSession.isMicMuted
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200'
            }`}
            title={liveSession.isMicMuted ? 'Unmute Mic' : 'Mute Mic'}
            aria-label={liveSession.isMicMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {liveSession.isMicMuted ? <MicOff className="w-4 h-4" strokeWidth={1.85} /> : <Mic className="w-4 h-4" strokeWidth={1.85} />}
          </button>
          <button
            onClick={() => onRestore && onRestore()}
            className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200 flex items-center justify-center ios-press"
            title="Expand Call"
            aria-label="Expand Call"
          >
            <Maximize2 className="w-4 h-4" strokeWidth={1.85} />
          </button>
          <button
            onClick={handleEndCall}
            className="w-9 h-9 rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center justify-center ios-press"
            title="End Call"
            aria-label="End Call"
          >
            <PhoneOff className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000] pointer-events-auto flex flex-col items-center overflow-hidden select-none pt-[env(safe-area-inset-top)]"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Static clean dark backdrop with subtle Sapphire radial glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1324] via-[#06090F] to-[#000000] pointer-events-none" />
      <div className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[360px] h-[360px] rounded-full bg-[#0A84FF]/10 blur-3xl pointer-events-none" />

      {/* Top Bar */}
      {!(isEktaClassroomActive && isBoardFullscreen) && (
        <div className="w-full max-w-2xl px-4 pt-3 pb-1.5 flex items-center justify-between gap-2 z-30 shrink-0">
          <button
            onClick={onMinimize || onBack}
            className="h-10 px-3.5 rounded-full bg-white/[0.10] hover:bg-white/[0.16] border border-white/[0.14] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ios-press shrink-0"
            aria-label="Minimize Call"
          >
            <ChevronDown className="w-4 h-4" strokeWidth={2.2} />
            <span>Minimize</span>
          </button>

          {isEktaClassroomActive && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1C1C1E]/90 border border-white/[0.14] min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${liveSession.callStatus === 'connected' ? 'bg-[#25D366]' : 'bg-blue-400'}`} />
              <span className="text-white text-[12.5px] font-mono-tabular font-semibold truncate">
                {liveSession.callStatus === 'connected' ? formatDuration(liveSession.callDuration) : 'Connecting'}
              </span>
              <span
                className="w-4 h-4 rounded-full bg-white/[0.12] text-[10px] font-bold text-white inline-flex items-center justify-center shrink-0"
                data-testid="call-live-tier-badge"
              >
                {liveSession.activeLiveTier}
              </span>
            </div>
          )}

          <button
            onClick={() => liveSession.setMode('together')}
            className="h-10 px-3.5 rounded-full bg-white/[0.10] hover:bg-white/[0.16] border border-white/[0.14] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ios-press shrink-0"
          >
            <Users className="w-4 h-4 text-[#0A84FF]" strokeWidth={2} />
            <span>Together</span>
          </button>
        </div>
      )}

      {/* Main Persona Centerpiece */}
      <div className={`flex-1 w-full flex flex-col items-center z-20 ${
        isEktaClassroomActive
          ? (isBoardFullscreen ? 'max-w-none px-2.5 pt-2 pb-1 gap-2' : 'max-w-2xl px-3.5 sm:px-6 pt-1 pb-2 gap-2.5 min-h-0')
          : 'max-w-lg px-4 sm:px-6 justify-center'
      }`}>
        {isEktaClassroomActive ? (
          <>
            <div className="w-full flex-1 flex flex-col min-h-0">
              <EktaClassroomBoard
                state={liveSession.ektaClassroomState}
                compact={!isBoardFullscreen}
                isSpeakerOn={liveSession.isSpeakerOn}
                isFullscreen={isBoardFullscreen}
                onToggleFullscreen={() => setIsBoardFullscreen((v) => !v)}
                onToggleSpeaker={() => liveSession.toggleSpeaker()}
                onSubmitAnswer={(optionId, label) => liveSession.submitEktaAnswer(optionId, label)}
                onRequestHint={() => liveSession.requestEktaHint()}
                onRequestNotes={() => liveSession.requestEktaNotes()}
                onToggleFreeze={() =>
                  liveSession.ektaClassroomState.scene.isFrozen
                    ? liveSession.resumeEktaBoard()
                    : liveSession.interruptEktaBoard()
                }
                onTokenTap={(_id, text) => liveSession.focusEktaWord(text)}
              />
            </div>

            {!isBoardFullscreen && (
              <div className="w-full flex justify-center shrink-0">
                <LiveCaptionsBox
                  personaName={persona.name}
                  userCaption={liveSession.liveUserCaption}
                  aiCaption={liveSession.liveAiCaption || liveSession.ektaClassroomState.scene.caption}
                  isAiSpeaking={liveSession.remoteAudioVolume > 6}
                  isMicMuted={liveSession.isMicMuted}
                />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="relative mb-6">
              <div className={`w-36 h-36 rounded-full p-1 transition-colors duration-150 ${
                liveSession.isMicMuted
                  ? 'bg-red-500/80'
                  : 'bg-white/20'
              }`}>
                <img
                  src={persona.avatar}
                  onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                  alt={persona.name}
                  className="w-full h-full rounded-full object-cover border-4 border-[#07080B]"
                />
              </div>
              {liveSession.isMicMuted && (
                <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-red-600 border-4 border-[#07080B] flex items-center justify-center text-white shadow-lg">
                  <MicOff className="w-4 h-4" strokeWidth={2.2} />
                </div>
              )}
            </div>

            <div className="flex flex-col items-center text-center">
              <h2 className="font-display text-3xl font-bold text-white tracking-tight">
                {persona.name}
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                {persona.role}
              </p>
              {renderCallStatus()}
            </div>

            {/* Live Audio Waveform */}
            <div className="mt-6 h-14 w-full max-w-[280px] flex items-center justify-center shrink-0">
              {liveSession.analyser && (
                <Visualizer analyser={liveSession.analyser} isActive={liveSession.isActive} color={persona.color} />
              )}
            </div>

            {/* Full Live Captions */}
            <div className="mt-3 w-full max-w-md flex justify-center shrink-0">
              <LiveCaptionsBox
                personaName={persona.name}
                userCaption={liveSession.liveUserCaption}
                aiCaption={liveSession.liveAiCaption}
                isAiSpeaking={liveSession.remoteAudioVolume > 6}
                isMicMuted={liveSession.isMicMuted}
              />
            </div>
          </>
        )}
      </div>

      {/* Bottom Controls Dock */}
      <div className={`w-full max-w-md px-4 z-30 shrink-0 ${isEktaClassroomActive && isBoardFullscreen ? 'pb-[calc(env(safe-area-inset-bottom)+0.75rem)]' : 'pb-[calc(env(safe-area-inset-bottom)+1.25rem)]'}`}>
        {(liveSession.callStatus === 'failed' || liveSession.callStatus === 'permission_denied' || liveSession.callStatus === 'camera_denied') && (
          <button
            onClick={() => liveSession.startSession(persona, liveSession.mode)}
            className="w-full py-2.5 mb-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors ios-press"
          >
            <RefreshCw className="w-4 h-4" strokeWidth={2} />
            <span>Retry Connection</span>
          </button>
        )}

        <div className={`bg-[#16161B]/95 backdrop-blur-2xl border border-white/[0.14] rounded-[26px] shadow-2xl grid grid-cols-4 gap-2 ${
          isEktaClassroomActive && isBoardFullscreen ? 'px-4 py-2.5' : 'px-5 py-3.5'
        }`}>
          {/* Mute Mic */}
          <button
            onClick={() => liveSession.toggleMic()}
            className="flex flex-col items-center justify-center gap-1.5 group ios-press"
            aria-pressed={liveSession.isMicMuted}
          >
            <div className={`w-13 h-13 rounded-full flex items-center justify-center transition-colors ${
              liveSession.isMicMuted
                ? 'bg-white text-black shadow-lg'
                : 'bg-white/[0.14] group-hover:bg-white/[0.22] text-white'
            }`}>
              {liveSession.isMicMuted ? <MicOff className="w-5 h-5" strokeWidth={2.2} /> : <Mic className="w-5 h-5" strokeWidth={2.2} />}
            </div>
            {!(isEktaClassroomActive && isBoardFullscreen) && (
              <span className={`text-[12px] font-semibold ${liveSession.isMicMuted ? 'text-white' : 'text-zinc-300'}`}>
                {liveSession.isMicMuted ? 'Unmute' : 'Mute'}
              </span>
            )}
          </button>

          {/* Speaker */}
          <button
            onClick={() => liveSession.toggleSpeaker()}
            className="flex flex-col items-center justify-center gap-1.5 group ios-press"
            aria-pressed={!liveSession.isSpeakerOn}
          >
            <div className={`w-13 h-13 rounded-full flex items-center justify-center transition-colors ${
              !liveSession.isSpeakerOn
                ? 'bg-white text-black shadow-lg'
                : 'bg-white/[0.14] group-hover:bg-white/[0.22] text-white'
            }`}>
              {!liveSession.isSpeakerOn ? <VolumeX className="w-5 h-5" strokeWidth={2.2} /> : <Volume2 className="w-5 h-5" strokeWidth={2.2} />}
            </div>
            {!(isEktaClassroomActive && isBoardFullscreen) && (
              <span className={`text-[12px] font-semibold ${!liveSession.isSpeakerOn ? 'text-white' : 'text-zinc-300'}`}>
                {!liveSession.isSpeakerOn ? 'Audio Off' : 'Speaker'}
              </span>
            )}
          </button>

          {/* Video */}
          <button
            onClick={() => {
              setIsBoardFullscreen(false);
              liveSession.setMode('video');
              if (!liveSession.isCameraOn) liveSession.toggleCamera();
            }}
            className="flex flex-col items-center justify-center gap-1.5 group ios-press"
          >
            <div className="w-13 h-13 rounded-full bg-white/[0.14] group-hover:bg-white/[0.22] text-white flex items-center justify-center transition-colors">
              <Video className="w-5 h-5" strokeWidth={2.2} />
            </div>
            {!(isEktaClassroomActive && isBoardFullscreen) && (
              <span className="text-[12px] font-semibold text-zinc-300">Video</span>
            )}
          </button>

          {/* End Call */}
          <button
            onClick={handleEndCall}
            className="flex flex-col items-center justify-center gap-1.5 group ios-press"
          >
            <div className="w-13 h-13 rounded-full bg-[#FF3B30] group-hover:bg-[#FF453A] text-white shadow-lg shadow-red-600/35 flex items-center justify-center transition-colors">
              <PhoneOff className="w-5 h-5" strokeWidth={2.2} />
            </div>
            {!(isEktaClassroomActive && isBoardFullscreen) && (
              <span className="text-[12px] font-semibold text-[#FF453A]">End</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceChat;
