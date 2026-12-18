import React, { useEffect, useRef } from 'react';
import {
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  RefreshCw,
  Volume2,
  VolumeX,
  AlertCircle,
  ChevronDown,
  Maximize2,
  SwitchCamera,
  Headphones,
  Users,
} from 'lucide-react';
import { Persona } from '../types';
import LiveCaptionsBox from './LiveCaptionsBox';
import { useLiveSession } from '../context/LiveSessionContext';

interface VideoCallProps {
  persona: Persona;
  onEnd: () => void;
  onMinimize?: () => void;
  onRestore?: () => void;
  isMinimized?: boolean;
}

const VideoCall: React.FC<VideoCallProps> = ({ persona, onEnd, onMinimize, onRestore, isMinimized }) => {
  const liveSession = useLiveSession();
  const localVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (localVideoRef.current && liveSession.localVideoStream) {
      localVideoRef.current.srcObject = liveSession.localVideoStream;
    }
  }, [liveSession.localVideoStream]);

  const handleEndCall = () => {
    liveSession.endSession();
    if (onEnd) onEnd();
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isMinimized) {
    return (
      <div
        onClick={onRestore}
        className="fixed top-3 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-5 w-[calc(100%-1.5rem)] max-w-sm z-50 pointer-events-auto px-3.5 py-2.5 bg-[#121217]/95 border border-white/[0.12] backdrop-blur-2xl shadow-2xl rounded-2xl flex items-center justify-between animate-ios-slide-up cursor-pointer select-none"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative shrink-0 w-10 h-10 rounded-xl overflow-hidden border border-white/[0.15] bg-black">
            {liveSession.isCameraOn ? (
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover -scale-x-100" />
            ) : (
              <img
                src={persona.avatar}
                onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                alt={persona.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-white truncate">{persona.name}</h4>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Video className="w-3.5 h-3.5 text-blue-400" strokeWidth={2} />
              <span className="font-mono-tabular text-blue-400 font-medium">
                {formatDuration(liveSession.callDuration)}
              </span>
              {liveSession.isMicMuted && <span className="text-red-400">· Muted</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => liveSession.toggleMic()}
            className={`w-9 h-9 rounded-xl flex items-center justify-center ios-press ${
              liveSession.isMicMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/[0.08] text-zinc-200'
            }`}
            title={liveSession.isMicMuted ? 'Unmute' : 'Mute'}
          >
            {liveSession.isMicMuted ? <MicOff className="w-4 h-4" strokeWidth={1.85} /> : <Mic className="w-4 h-4" strokeWidth={1.85} />}
          </button>
          <button
            onClick={() => onRestore && onRestore()}
            className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200 flex items-center justify-center ios-press"
            title="Expand Video"
          >
            <Maximize2 className="w-4 h-4" strokeWidth={1.85} />
          </button>
          <button
            onClick={handleEndCall}
            className="w-9 h-9 rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center justify-center ios-press"
            title="End Call"
          >
            <PhoneOff className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#09090B] pointer-events-auto flex flex-col overflow-hidden select-none animate-ios-fade-in"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Remote Background Stage */}
      <div className="absolute inset-0 bg-[#09090B]">
        <div className={`absolute inset-0 bg-gradient-to-b ${persona.color} opacity-[0.16] blur-3xl`} />

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-6">
          <div className={`relative flex flex-col items-center justify-center transition-transform duration-500 ${liveSession.remoteAudioVolume > 6 ? 'scale-105' : 'scale-100'}`}>
            <div className="w-40 h-40 rounded-full overflow-hidden border-2 border-white/15 shadow-2xl relative">
              <img
                src={persona.avatar}
                onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                alt={persona.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              <h2 className="font-display text-2xl font-bold text-white tracking-tight">{persona.name}</h2>
              <p className="text-xs text-zinc-400 mt-0.5">{persona.role}</p>
              {liveSession.callStatus === 'connected' && (
                <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1C1C1E]/90 border border-white/[0.14] shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                  <span className="text-white font-mono-tabular text-[14.5px] font-semibold tracking-wider">
                    {formatDuration(liveSession.callDuration)}
                  </span>
                  <span
                    className="w-5 h-5 rounded-full bg-white/[0.12] border border-white/[0.18] text-[11px] font-mono-tabular font-bold text-white inline-flex items-center justify-center"
                    data-testid="call-live-tier-badge"
                  >
                    {liveSession.activeLiveTier}
                  </span>
                </div>
              )}
              {(liveSession.isMicMuted || !liveSession.isSpeakerOn) && (
                <div className="mt-2.5 flex items-center gap-2 text-xs font-medium">
                  {liveSession.isMicMuted && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-300">
                      <MicOff className="w-3.5 h-3.5" strokeWidth={2} />
                      Mic Muted
                    </span>
                  )}
                  {!liveSession.isSpeakerOn && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                      <VolumeX className="w-3.5 h-3.5" strokeWidth={2} />
                      Speaker Off
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Top Navigation */}
      <div className="absolute top-0 left-0 right-0 px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-6 flex items-center justify-between z-30 bg-gradient-to-b from-black/75 to-transparent">
        <button
          onClick={onMinimize}
          className="h-10 px-4 rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-xl border border-white/[0.14] inline-flex items-center gap-1.5 text-[13px] font-semibold ios-press"
          aria-label="Minimize"
        >
          <ChevronDown className="w-4 h-4" strokeWidth={2.2} />
          <span>Minimize</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => liveSession.setMode('together')}
            className="h-10 px-4 rounded-full bg-white/[0.12] hover:bg-white/[0.18] text-white backdrop-blur-xl border border-white/[0.14] text-[13px] font-semibold inline-flex items-center gap-1.5 ios-press"
          >
            <Users className="w-4 h-4 text-[#0A84FF]" strokeWidth={2} />
            <span>Together</span>
          </button>
          <button
            onClick={() => liveSession.flipCamera()}
            disabled={!liveSession.isCameraOn}
            className={`w-10 h-10 rounded-full backdrop-blur-xl flex items-center justify-center transition-all ios-press ${
              !liveSession.isCameraOn
                ? 'bg-black/25 text-white/30 cursor-not-allowed border border-white/5'
                : 'bg-black/50 hover:bg-black/70 text-white border border-white/[0.14]'
            }`}
            title={`Switch Camera (${liveSession.facingMode === 'user' ? 'Front' : 'Rear'})`}
            aria-label="Switch Camera"
          >
            <SwitchCamera className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Picture-in-Picture Local Camera */}
      <div className="absolute top-[calc(env(safe-area-inset-top)+4.75rem)] right-5 w-28 h-40 md:w-36 md:h-48 bg-[#121217] rounded-2xl overflow-hidden shadow-2xl border border-white/15 z-30 flex items-center justify-center">
        {liveSession.isCameraOn ? (
          <>
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${liveSession.facingMode === 'user' ? '-scale-x-100' : ''}`}
            />
            <button
              onClick={(e) => { e.stopPropagation(); liveSession.flipCamera(); }}
              className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/65 hover:bg-black text-white border border-white/15 flex items-center justify-center ios-press"
              title="Flip Camera"
              aria-label="Flip Camera"
            >
              <SwitchCamera className="w-3.5 h-3.5" strokeWidth={1.85} />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-zinc-500">
            <VideoOff className="w-6 h-6" strokeWidth={1.75} />
            <span className="text-[12px] font-medium">Camera Off</span>
          </div>
        )}
      </div>

      {/* Error State Overlay */}
      {(liveSession.callStatus === 'failed' || liveSession.callStatus === 'camera_denied' || liveSession.callStatus === 'permission_denied') && (
        <div className="absolute inset-0 z-40 flex items-center justify-center px-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141419] border border-white/[0.1] rounded-2xl p-6 flex flex-col items-center text-center shadow-2xl animate-ios-scale-in">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6" strokeWidth={1.85} />
            </div>
            <h3 className="text-white text-base font-bold mb-1">
              {liveSession.callStatus === 'camera_denied' ? 'Camera Access Required' : 'Connection Failed'}
            </h3>
            <p className="text-zinc-400 text-xs mb-5 leading-relaxed">
              {liveSession.error || 'Please allow camera and microphone access to continue.'}
            </p>
            <button
              onClick={() => liveSession.startSession(persona, liveSession.mode)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors ios-press"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={2} />
              <span>Reconnect</span>
            </button>
          </div>
        </div>
      )}

      {/* Full Live Captions Dock above bottom controls */}
      <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+7.25rem)] left-0 right-0 px-4 flex justify-center z-30 pointer-events-auto">
        <div className="w-full max-w-md flex justify-center">
          <LiveCaptionsBox
            personaName={persona.name}
            userCaption={liveSession.liveUserCaption}
            aiCaption={liveSession.liveAiCaption}
            isAiSpeaking={liveSession.remoteAudioVolume > 6}
            isMicMuted={liveSession.isMicMuted}
            compact={true}
          />
        </div>
      </div>

      {/* Bottom Controls Dock (High-Contrast WhatsApp / FaceTime Controls) */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] flex items-center justify-center z-30">
        <div className="w-full max-w-md bg-[#1C1C1E]/92 backdrop-blur-2xl border border-white/[0.12] rounded-[32px] px-4 py-4 grid grid-cols-5 gap-2 shadow-2xl">
          <button
            onClick={() => {
              liveSession.setMode('audio');
              if (liveSession.isCameraOn) liveSession.toggleCamera();
            }}
            className="flex flex-col items-center gap-1.5 group ios-press"
            title="Switch to Audio Only"
          >
            <div className="w-14 h-14 rounded-full bg-white/[0.14] group-hover:bg-white/[0.22] text-white flex items-center justify-center transition-colors">
              <Headphones className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <span className="text-[12px] font-semibold text-zinc-300">Audio</span>
          </button>

          <button
            onClick={() => liveSession.toggleMic()}
            className="flex flex-col items-center gap-1.5 group ios-press"
            aria-pressed={liveSession.isMicMuted}
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
              liveSession.isMicMuted
                ? 'bg-white text-black shadow-lg'
                : 'bg-white/[0.14] group-hover:bg-white/[0.22] text-white'
            }`}>
              {liveSession.isMicMuted ? <MicOff className="w-6 h-6" strokeWidth={2.25} /> : <Mic className="w-6 h-6" strokeWidth={2.2} />}
            </div>
            <span className={`text-[12px] font-semibold ${liveSession.isMicMuted ? 'text-white' : 'text-zinc-300'}`}>
              {liveSession.isMicMuted ? 'Unmute' : 'Mute'}
            </span>
          </button>

          <button
            onClick={() => liveSession.toggleSpeaker()}
            className="flex flex-col items-center gap-1.5 group ios-press"
            aria-pressed={!liveSession.isSpeakerOn}
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
              !liveSession.isSpeakerOn
                ? 'bg-white text-black shadow-lg'
                : 'bg-white/[0.14] group-hover:bg-white/[0.22] text-white'
            }`}>
              {!liveSession.isSpeakerOn ? <VolumeX className="w-6 h-6" strokeWidth={2.25} /> : <Volume2 className="w-6 h-6" strokeWidth={2.2} />}
            </div>
            <span className={`text-[12px] font-semibold ${!liveSession.isSpeakerOn ? 'text-white' : 'text-zinc-300'}`}>
              {!liveSession.isSpeakerOn ? 'Off' : 'Speaker'}
            </span>
          </button>

          <button
            onClick={() => liveSession.toggleCamera()}
            className="flex flex-col items-center gap-1.5 group ios-press"
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
              !liveSession.isCameraOn
                ? 'bg-white text-black shadow-lg'
                : 'bg-white/[0.14] group-hover:bg-white/[0.22] text-white'
            }`}>
              {!liveSession.isCameraOn ? <VideoOff className="w-6 h-6" strokeWidth={2.25} /> : <Video className="w-6 h-6" strokeWidth={2.2} />}
            </div>
            <span className="text-[12px] font-semibold text-zinc-300">
              {liveSession.isCameraOn ? 'Cam On' : 'Cam Off'}
            </span>
          </button>

          <button
            onClick={handleEndCall}
            className="flex flex-col items-center gap-1.5 group ios-press"
          >
            <div className="w-14 h-14 rounded-full bg-[#FF3B30] group-hover:bg-[#FF453A] text-white shadow-lg shadow-red-600/35 flex items-center justify-center transition-colors">
              <PhoneOff className="w-6 h-6" strokeWidth={2.25} />
            </div>
            <span className="text-[12px] font-semibold text-[#FF453A]">End</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
