import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  Maximize2,
} from 'lucide-react';
import { Persona } from '../types';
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

  const isSpeaking = liveSession.remoteAudioVolume > 6;

  if (isMinimized) {
    return (
      <div
        onClick={onRestore}
        className="fixed top-3 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-5 w-[calc(100%-1.5rem)] max-w-sm z-50 pointer-events-auto px-3.5 py-2.5 bg-white/95 border border-[#E6E9F2] backdrop-blur-xl shadow-xl rounded-2xl flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative shrink-0">
            <img
              src={persona.avatar}
              onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
              alt={persona.name}
              className="w-9 h-9 rounded-full object-cover border border-[#E6E9F2]"
            />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${liveSession.isMicMuted ? 'bg-[#E55353]' : 'bg-[#22B07D]'}`} />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <h4 className="text-[14px] font-bold text-[#0B0E2B] truncate">{persona.name}</h4>
            <div className="flex items-center gap-1.5 text-[12px] text-[#4B5568]">
              <span className="font-mono-tabular text-[#0255FB] font-semibold">
                {formatDuration(liveSession.callDuration)}
              </span>
              {liveSession.isMicMuted && <span className="text-[#E55353] font-medium">· Muted</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => liveSession.toggleMic()}
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              liveSession.isMicMuted ? 'bg-red-50 text-[#E55353]' : 'bg-[#F3F6FD] text-[#0B0E2B]'
            }`}
            aria-label={liveSession.isMicMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {liveSession.isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onRestore && onRestore()}
            className="w-9 h-9 rounded-full bg-[#F3F6FD] text-[#0B0E2B] flex items-center justify-center"
            aria-label="Expand Call"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleEndCall}
            className="w-9 h-9 rounded-full bg-[#FF3B47] text-white flex items-center justify-center"
            aria-label="End Call"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-auto flex flex-col items-center overflow-hidden select-none pt-[env(safe-area-inset-top)]"
      style={{
        background: 'radial-gradient(120% 70% at 50% 0%, #ECEAFE 0%, #F2F7FF 42%, #FFFFFF 100%)',
      }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Top Bar (Page 44: minimize circle + rounded status pill with tier 1/2/3) */}
      {!(isEktaClassroomActive && isBoardFullscreen) && (
        <div className="w-full max-w-md px-5 pt-4 pb-2 flex flex-col items-center gap-3.5 z-30 shrink-0">
          <div className="w-full flex items-center justify-between">
            <button
              onClick={onMinimize || onBack}
              aria-label="Minimize Call"
              className="w-10 h-10 rounded-full bg-white border border-[#E6E9F2] text-[#0B0E2B] flex items-center justify-center shrink-0"
              style={{ boxShadow: '0 4px 12px rgba(11, 14, 43, 0.06)' }}
            >
              <ChevronDown className="w-5 h-5" strokeWidth={2.2} />
            </button>

            <div
              className="h-10 px-4 rounded-full bg-white border border-[#E6E9F2] inline-flex items-center gap-2"
              style={{ boxShadow: '0 4px 14px rgba(11, 14, 43, 0.06)' }}
            >
              <span className={`w-2 h-2 rounded-full ${liveSession.callStatus === 'connected' ? 'bg-[#0255FB]' : 'bg-[#7D8597]'}`} />
              <span className="text-[14px] font-bold text-[#0B0E2B] font-mono-tabular">
                {liveSession.callStatus === 'connected'
                  ? `Voice Call · ${formatDuration(liveSession.callDuration)}`
                  : liveSession.callStatus === 'ended'
                    ? 'Call Ended'
                    : 'Connecting...'}
              </span>
              <span
                className="w-5 h-5 rounded-full border border-[#0255FB]/45 bg-[#E7F3FE] text-[11px] font-bold text-[#0255FB] inline-flex items-center justify-center"
                data-testid="call-live-tier-badge"
              >
                {liveSession.activeLiveTier}
              </span>
            </div>

            <div className="w-10 shrink-0" />
          </div>

          {/* Audio | Video | Virtual Mode Selector Track (Page 44) */}
          <div
            className="p-1 rounded-full bg-white/95 border border-[#E6E9F2] inline-flex items-center gap-1"
            style={{ boxShadow: '0 4px 14px rgba(11, 14, 43, 0.06)' }}
          >
            <button
              type="button"
              className="px-5 py-2 rounded-full bg-[#0255FB] text-white text-[13.5px] font-semibold"
            >
              Audio
            </button>
            <button
              type="button"
              onClick={() => {
                setIsBoardFullscreen(false);
                liveSession.setMode('video');
                if (!liveSession.isCameraOn) liveSession.toggleCamera();
              }}
              className="px-5 py-2 rounded-full text-[#0B0E2B] hover:bg-[#F3F6FD] text-[13.5px] font-semibold transition-colors"
            >
              Video
            </button>
            <button
              type="button"
              onClick={() => liveSession.setMode('together')}
              className="px-5 py-2 rounded-full text-[#0B0E2B] hover:bg-[#F3F6FD] text-[13.5px] font-semibold transition-colors"
            >
              Virtual
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div
        className={`flex-1 w-full flex flex-col items-center z-20 ${
          isEktaClassroomActive
            ? isBoardFullscreen
              ? 'max-w-none px-2.5 pt-2 pb-1 gap-2'
              : 'max-w-2xl px-4 pt-1 pb-2 gap-3 min-h-0'
            : 'max-w-md px-5 justify-center'
        }`}
      >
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
              <div className="w-full shrink-0">
                <LiveCaptionsBox
                  personaName={persona.name}
                  userCaption={liveSession.liveUserCaption}
                  aiCaption={liveSession.liveAiCaption || liveSession.ektaClassroomState.scene.caption}
                  isAiSpeaking={isSpeaking}
                  isMicMuted={liveSession.isMicMuted}
                />
              </div>
            )}
          </>
        ) : (
          <>
            {/* Concentric Orbital Rings around Avatar (Page 44) */}
            <div className="relative flex items-center justify-center w-[212px] h-[212px] mb-4">
              <span className="absolute inset-0 rounded-full border border-[#0255FB]/10" />
              <span className="absolute inset-3.5 rounded-full border border-[#0255FB]/18" />
              <span className={`absolute inset-7 rounded-full border-[1.5px] transition-colors ${isSpeaking ? 'border-[#0255FB]/85' : 'border-[#0255FB]/45'}`} />
              <div className="relative w-[138px] h-[138px] rounded-full overflow-hidden border-[3px] border-white shadow-lg">
                <img
                  src={persona.avatar}
                  onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                  alt={persona.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <h2 className="text-[26px] font-bold tracking-[-0.02em] text-[#0B0E2B] text-center">
              {persona.name}
            </h2>
            <p className="text-[13.5px] text-[#4B5568] text-center mt-0.5 line-clamp-1">
              AI · {persona.role}
            </p>

            {/* Electric-blue Audio Waveform Bars */}
            <div className="my-5 flex items-center justify-center gap-1.5 h-9" aria-hidden="true">
              {[0.25, 0.45, 0.35, 0.72, 0.55, 1, 0.65, 0.82, 0.42, 0.6, 0.3, 0.48, 0.25].map((h, i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-[#0255FB] transition-all duration-150"
                  style={{
                    height: `${Math.max(5, Math.round(h * (isSpeaking ? 34 : 18)))}px`,
                    opacity: isSpeaking ? 0.92 : 0.45,
                  }}
                />
              ))}
            </div>

            {(liveSession.callStatus === 'failed' ||
              liveSession.callStatus === 'permission_denied' ||
              liveSession.callStatus === 'camera_denied') && (
              <div className="mb-3 px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-[12.5px] font-medium inline-flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{liveSession.error || 'Microphone permission denied'}</span>
              </div>
            )}

            <div className="w-full">
              <LiveCaptionsBox
                personaName={persona.name}
                userCaption={liveSession.liveUserCaption}
                aiCaption={liveSession.liveAiCaption}
                isAiSpeaking={isSpeaking}
                isMicMuted={liveSession.isMicMuted}
              />
            </div>
          </>
        )}
      </div>

      {/* Bottom Controls: White Circular Mute, Red End, White Circular Speaker (Page 44) */}
      <div className="w-full max-w-sm px-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-4 z-30 shrink-0">
        {(liveSession.callStatus === 'failed' ||
          liveSession.callStatus === 'permission_denied' ||
          liveSession.callStatus === 'camera_denied') && (
          <button
            onClick={() => liveSession.startSession(persona, liveSession.mode)}
            className="w-full py-2.5 mb-4 rounded-full bg-[#0255FB] hover:bg-[#0045D6] text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Connection</span>
          </button>
        )}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => liveSession.toggleMic()}
            aria-pressed={liveSession.isMicMuted}
            className="flex flex-col items-center gap-2"
          >
            <span
              className={`w-[60px] h-[60px] rounded-full flex items-center justify-center border transition-colors ${
                liveSession.isMicMuted
                  ? 'bg-[#0255FB] border-[#0255FB] text-white'
                  : 'bg-white border-[#E6E9F2] text-[#0255FB]'
              }`}
              style={{ boxShadow: '0 8px 20px rgba(11, 14, 43, 0.08)' }}
            >
              {liveSession.isMicMuted ? <MicOff className="w-6 h-6" strokeWidth={2.1} /> : <Mic className="w-6 h-6" strokeWidth={2.1} />}
            </span>
            <span className="text-[13px] font-semibold text-[#0B0E2B]">
              {liveSession.isMicMuted ? 'Unmute' : 'Mute'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleEndCall}
            className="flex flex-col items-center gap-2"
          >
            <span
              className="w-[66px] h-[66px] rounded-full bg-[#FF3B47] hover:bg-[#E8323D] text-white flex items-center justify-center transition-colors"
              style={{ boxShadow: '0 10px 24px rgba(255, 59, 71, 0.35)' }}
            >
              <PhoneOff className="w-7 h-7" strokeWidth={2.1} />
            </span>
            <span className="text-[13px] font-semibold text-[#0B0E2B]">End</span>
          </button>

          <button
            type="button"
            onClick={() => liveSession.toggleSpeaker()}
            aria-pressed={!liveSession.isSpeakerOn}
            className="flex flex-col items-center gap-2"
          >
            <span
              className={`w-[60px] h-[60px] rounded-full flex items-center justify-center border transition-colors ${
                !liveSession.isSpeakerOn
                  ? 'bg-[#0255FB] border-[#0255FB] text-white'
                  : 'bg-white border-[#E6E9F2] text-[#0255FB]'
              }`}
              style={{ boxShadow: '0 8px 20px rgba(11, 14, 43, 0.08)' }}
            >
              {!liveSession.isSpeakerOn ? <VolumeX className="w-6 h-6" strokeWidth={2.1} /> : <Volume2 className="w-6 h-6" strokeWidth={2.1} />}
            </span>
            <span className="text-[13px] font-semibold text-[#0B0E2B]">
              {liveSession.isSpeakerOn ? 'Speaker' : 'Earpiece'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceChat;
