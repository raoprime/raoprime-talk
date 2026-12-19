import React, { useEffect, useRef, useState } from 'react';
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

/**
 * PAGE 46 — Edge-to-edge full-screen Video Call.
 * Uses the expert portrait edge-to-edge behind controls (no remote live AI video stream exists yet)
 * paired with a live draggable circular local self-view preview (tap to hide/restore independently of camera on/off).
 */
const VideoCall: React.FC<VideoCallProps> = ({ persona, onEnd, onMinimize, onRestore, isMinimized }) => {
  const liveSession = useLiveSession();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [showCaptions, setShowCaptions] = useState(false);
  const [hideSelfView, setHideSelfView] = useState(false);
  const [previewOffset, setPreviewOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);

  useEffect(() => {
    if (localVideoRef.current && liveSession.localVideoStream) {
      localVideoRef.current.srcObject = liveSession.localVideoStream;
    }
  }, [liveSession.localVideoStream, liveSession.isCameraOn, hideSelfView]);

  const handleEndCall = () => {
    liveSession.endSession();
    if (onEnd) onEnd();
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handlePreviewPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: previewOffset.x,
      origY: previewOffset.y,
      moved: false,
    };
  };

  const handlePreviewPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true;
    const maxX = Math.max(0, window.innerWidth - 128);
    const maxY = Math.max(0, window.innerHeight - 260);
    setPreviewOffset({
      x: Math.min(0, Math.max(-maxX, d.origX + dx)),
      y: Math.min(0, Math.max(-maxY, d.origY + dy)),
    });
  };

  const handlePreviewPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d && !d.moved) {
      setHideSelfView(true);
    }
  };

  if (isMinimized) {
    return (
      <div
        onClick={onRestore}
        className="fixed top-3 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-5 w-[calc(100%-1.5rem)] max-w-sm z-50 pointer-events-auto px-3.5 py-2.5 bg-[#0B0E2B]/90 border border-white/15 backdrop-blur-xl shadow-2xl rounded-2xl flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative shrink-0 w-10 h-10 rounded-full overflow-hidden border border-white/20 bg-black">
            <img
              src={persona.avatar}
              onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
              alt={persona.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-white truncate">{persona.name}</h4>
            <div className="flex items-center gap-1.5 text-xs text-white/75">
              <Video className="w-3.5 h-3.5 text-[#3E94FF]" strokeWidth={2} />
              <span className="font-mono-tabular font-medium">
                {formatDuration(liveSession.callDuration)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => liveSession.toggleMic()}
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              liveSession.isMicMuted ? 'bg-red-500/25 text-red-300' : 'bg-white/15 text-white'
            }`}
          >
            {liveSession.isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onRestore && onRestore()}
            className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleEndCall}
            className="w-9 h-9 rounded-full bg-[#FF3B47] text-white flex items-center justify-center"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0E2B] pointer-events-auto flex flex-col overflow-hidden select-none"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Full-screen edge-to-edge expert portrait backdrop */}
      <img
        src={persona.avatar}
        onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
        alt={persona.name}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/70 pointer-events-none" />

      {/* Top Overlay: Minimize + Name + Timer + CC toggle + Mode Selector (Page 46) */}
      <div className="relative z-30 w-full px-5 pt-[calc(env(safe-area-inset-top)+1rem)] flex flex-col items-center gap-3.5">
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onMinimize}
              aria-label="Minimize"
              className="w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 text-white backdrop-blur-md flex items-center justify-center shrink-0"
            >
              <ChevronDown className="w-5 h-5" strokeWidth={2.2} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-bold text-white leading-tight truncate">{persona.name}</h2>
                <span
                  className="w-5 h-5 rounded-full bg-white/20 text-[10.5px] font-bold text-white inline-flex items-center justify-center shrink-0"
                  data-testid="call-live-tier-badge"
                >
                  {liveSession.activeLiveTier}
                </span>
              </div>
              <p className="text-[13px] font-mono-tabular text-white/85">
                {liveSession.callStatus === 'connected'
                  ? formatDuration(liveSession.callDuration)
                  : 'Connecting...'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCaptions((v) => !v)}
            aria-pressed={showCaptions}
            className={`px-2.5 h-8 rounded-lg border text-[12px] font-bold tracking-wide transition-colors ${
              showCaptions
                ? 'bg-white text-[#0B0E2B] border-white'
                : 'bg-black/30 text-white border-white/65 hover:bg-black/50'
            }`}
          >
            CC
          </button>
        </div>

        {/* Translucent Audio | Video | Virtual track */}
        <div className="p-1 rounded-full bg-black/35 backdrop-blur-md border border-white/15 inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              liveSession.setMode('audio');
              if (liveSession.isCameraOn) liveSession.toggleCamera();
            }}
            className="px-5 py-1.5 rounded-full text-white/90 hover:text-white text-[13px] font-semibold"
          >
            Audio
          </button>
          <button
            type="button"
            className="px-5 py-1.5 rounded-full bg-[#0255FB] text-white text-[13px] font-semibold"
          >
            Video
          </button>
          <button
            type="button"
            onClick={() => liveSession.setMode('together')}
            className="px-5 py-1.5 rounded-full text-white/90 hover:text-white text-[13px] font-semibold"
          >
            Virtual
          </button>
        </div>
      </div>

      {/* Draggable Circular Local Self-View Preview (Page 46) */}
      {liveSession.isCameraOn && !hideSelfView && (
        <div
          onPointerDown={handlePreviewPointerDown}
          onPointerMove={handlePreviewPointerMove}
          onPointerUp={handlePreviewPointerUp}
          onPointerCancel={handlePreviewPointerUp}
          title="Drag to move · Tap to hide"
          className="fixed right-5 z-40 w-[96px] h-[96px] rounded-full overflow-hidden border-[2.5px] border-white shadow-2xl bg-black cursor-grab active:cursor-grabbing touch-none"
          style={{
            bottom: `calc(env(safe-area-inset-bottom) + ${showCaptions ? '13.5rem' : '7.75rem'})`,
            transform: `translate3d(${previewOffset.x}px, ${previewOffset.y}px, 0)`,
          }}
        >
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${liveSession.facingMode === 'user' ? '-scale-x-100' : ''}`}
          />
        </div>
      )}

      {liveSession.isCameraOn && hideSelfView && (
        <button
          type="button"
          onClick={() => setHideSelfView(false)}
          className="fixed right-5 z-40 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/25 text-white text-[12px] font-semibold"
          style={{
            bottom: `calc(env(safe-area-inset-bottom) + ${showCaptions ? '13.5rem' : '7.75rem'})`,
          }}
        >
          Show preview
        </button>
      )}

      {/* Error State Overlay */}
      {(liveSession.callStatus === 'failed' ||
        liveSession.callStatus === 'camera_denied' ||
        liveSession.callStatus === 'permission_denied') && (
        <div className="absolute inset-0 z-40 flex items-center justify-center px-6 bg-black/45 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 flex flex-col items-center text-center shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E55353] flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-[#0B0E2B] text-base font-bold mb-1">
              {liveSession.callStatus === 'camera_denied' ? 'Camera Access Required' : 'Connection Failed'}
            </h3>
            <p className="text-[#4B5568] text-xs mb-5 leading-relaxed">
              {liveSession.error || 'Please allow camera and microphone access to continue.'}
            </p>
            <button
              onClick={() => liveSession.startSession(persona, liveSession.mode)}
              className="w-full py-2.5 rounded-full bg-[#0255FB] hover:bg-[#0045D6] text-white font-semibold text-xs flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reconnect</span>
            </button>
          </div>
        </div>
      )}

      {/* Optional Captions Overlay */}
      {showCaptions && (
        <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+7.25rem)] left-0 right-0 px-4 flex justify-center z-30">
          <div className="w-full max-w-md flex justify-center">
            <LiveCaptionsBox
              personaName={persona.name}
              userCaption={liveSession.liveUserCaption}
              aiCaption={liveSession.liveAiCaption}
              isAiSpeaking={liveSession.remoteAudioVolume > 6}
              isMicMuted={liveSession.isMicMuted}
              compact={true}
              darkSurface={true}
            />
          </div>
        </div>
      )}

      {/* Bottom 5 Circular Translucent Controls (Page 46: Mic, Cam, red End, Flip, Audio) */}
      <div className="absolute bottom-0 left-0 right-0 px-5 pb-[calc(env(safe-area-inset-bottom)+1.75rem)] flex items-center justify-center z-30">
        <div className="w-full max-w-sm flex items-center justify-between">
          <button
            type="button"
            onClick={() => liveSession.toggleMic()}
            aria-label={liveSession.isMicMuted ? 'Unmute' : 'Mute'}
            className={`w-[54px] h-[54px] rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
              liveSession.isMicMuted ? 'bg-white text-[#0B0E2B]' : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            {liveSession.isMicMuted ? <MicOff className="w-6 h-6" strokeWidth={2.1} /> : <Mic className="w-6 h-6" strokeWidth={2.1} />}
          </button>

          <button
            type="button"
            onClick={() => liveSession.toggleCamera()}
            aria-label={liveSession.isCameraOn ? 'Turn off camera' : 'Turn on camera'}
            className={`w-[54px] h-[54px] rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
              !liveSession.isCameraOn ? 'bg-white text-[#0B0E2B]' : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            {!liveSession.isCameraOn ? <VideoOff className="w-6 h-6" strokeWidth={2.1} /> : <Video className="w-6 h-6" strokeWidth={2.1} />}
          </button>

          <button
            type="button"
            onClick={handleEndCall}
            aria-label="End Call"
            className="w-[64px] h-[64px] rounded-full bg-[#FF3B47] hover:bg-[#E8323D] text-white shadow-xl flex items-center justify-center transition-colors"
          >
            <PhoneOff className="w-7 h-7" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => liveSession.flipCamera()}
            disabled={!liveSession.isCameraOn}
            aria-label="Flip Camera"
            className={`w-[54px] h-[54px] rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
              !liveSession.isCameraOn
                ? 'bg-white/10 text-white/35 cursor-not-allowed'
                : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            <SwitchCamera className="w-6 h-6" strokeWidth={2.1} />
          </button>

          <button
            type="button"
            onClick={() => liveSession.toggleSpeaker()}
            aria-label={liveSession.isSpeakerOn ? 'Switch to earpiece' : 'Switch to speaker'}
            className={`w-[54px] h-[54px] rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
              !liveSession.isSpeakerOn ? 'bg-white text-[#0B0E2B]' : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            {!liveSession.isSpeakerOn ? <VolumeX className="w-6 h-6" strokeWidth={2.1} /> : <Volume2 className="w-6 h-6" strokeWidth={2.1} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
