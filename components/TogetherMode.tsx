import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  PhoneOff, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Maximize2, 
  Minimize2, 
  Share2, 
  FileText, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Upload, 
  MoreHorizontal,
  SwitchCamera,
  Check,
  Plus,
  EyeOff,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Persona, UploadedDocument } from '../types';
import { loadAllDocuments } from '../services/documentStorage';
import { useLiveSession } from '../context/LiveSessionContext';
import { LivingAvatar } from './LivingAvatar';
import LiveCaptionsBox from './LiveCaptionsBox';

interface TogetherModeProps {
  persona: Persona;
  onEnd: () => void;
  onMinimize?: () => void;
  onRestore?: () => void;
  isMinimized?: boolean;
}

type Space = {
  id: string;
  name: string;
  subtitle: string;
  bgUrl: string;
};

const SPACES: Space[] = [
  { 
    id: 'consultation', 
    name: 'Consultation Room', 
    subtitle: 'Private Medical Suite',
    bgUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1600&auto=format&fit=crop' 
  },
  { 
    id: 'office', 
    name: 'Executive Office', 
    subtitle: 'High-rise Executive Suite',
    bgUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1600&auto=format&fit=crop' 
  },
  { 
    id: 'lounge', 
    name: 'Warm Lounge', 
    subtitle: 'Café & Conversation Lounge',
    bgUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1600&auto=format&fit=crop' 
  },
  { 
    id: 'study', 
    name: 'Private Study', 
    subtitle: 'Quiet Library & Study',
    bgUrl: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1600&auto=format&fit=crop' 
  },
  { 
    id: 'terrace', 
    name: 'Penthouse Terrace', 
    subtitle: 'Skyline Terrace View',
    bgUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1600&auto=format&fit=crop' 
  }
];

const getDefaultSpaceIdForPersona = (persona: Persona): string => {
  const pId = persona.id.toLowerCase();
  const role = (persona.role || '').toLowerCase();
  
  if (pId.includes('mira') || pId.includes('ruhi') || role.includes('doctor') || role.includes('health') || role.includes('medical')) {
    return 'consultation';
  }
  if (pId.includes('prime') || pId.includes('finance') || role.includes('executive') || role.includes('business') || role.includes('advisor') || role.includes('finance')) {
    return 'office';
  }
  if (pId.includes('tara') || role.includes('creative') || role.includes('lounge') || role.includes('friend')) {
    return 'lounge';
  }
  return 'study';
};

export const TogetherMode: React.FC<TogetherModeProps> = ({
  persona,
  onEnd,
  onMinimize,
  onRestore,
  isMinimized = false
}) => {
  const liveSession = useLiveSession();
  const [activeSpaceId, setActiveSpaceId] = useState(() => getDefaultSpaceIdForPersona(persona));
  const [showSpaceSelector, setShowSpaceSelector] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [recentDocs, setRecentDocs] = useState<UploadedDocument[]>([]);
  const [hideSelfView, setHideSelfView] = useState(false);
  const [showControls, setShowControls] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  const activeSpace = SPACES.find(s => s.id === activeSpaceId) || SPACES[0];

  useEffect(() => {
    if (activeSpace && liveSession.notifySpaceChange) {
      liveSession.notifySpaceChange(activeSpace.name, activeSpace.subtitle);
    }
  }, [activeSpaceId, liveSession.notifySpaceChange]);

  useEffect(() => {
    loadAllDocuments().then(setRecentDocs);
  }, []);

  useEffect(() => {
    if (localVideoRef.current && liveSession.localVideoStream) {
      localVideoRef.current.srcObject = liveSession.localVideoStream;
    }
  }, [liveSession.localVideoStream, liveSession.isCameraOn, hideSelfView]);

  // Keep controls visible when popovers are open; otherwise start auto-hide timer
  const resetInactivityTimer = useCallback(() => {
    setShowControls(true);
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = setTimeout(() => {
      setShowControls(prev => {
        // Only hide if popovers aren't active
        return (showShareMenu || showSpaceSelector) ? true : false;
      });
    }, 5000);
  }, [showShareMenu, showSpaceSelector]);

  useEffect(() => {
    resetInactivityTimer();
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [resetInactivityTimer, showShareMenu, showSpaceSelector]);

  const toggleControls = useCallback(() => {
    setShowControls(prev => {
      const next = !prev;
      if (next) resetInactivityTimer();
      return next;
    });
  }, [resetInactivityTimer]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const isPdf = file.type === 'application/pdf';
      const doc: UploadedDocument = {
        id: Date.now().toString(),
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl: result,
        uploadedAt: new Date().toISOString(),
        pageCount: 1
      };

      liveSession.setSharedItem({
        id: doc.id,
        type: isPdf ? 'document' : 'image',
        title: doc.filename,
        document: doc,
        activePage: 1
      });
      setShowShareMenu(false);
      resetInactivityTimer();
    };
    reader.readAsDataURL(file);
  };

  // Minimized Floating Pill Render
  if (isMinimized) {
    return (
      <div 
        onClick={onRestore}
        className="fixed top-4 right-4 z-50 bg-black/90 backdrop-blur-2xl border border-white/20 rounded-2xl p-3 shadow-2xl flex items-center gap-3 cursor-pointer hover:bg-black transition-all animate-in fade-in slide-in-from-top-4"
      >
        <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-white/20">
          <img src={persona.avatar} alt={persona.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex flex-col">
          <span className="text-white text-xs font-semibold">{persona.name}</span>
          <span className="text-white/60 text-[12px] font-medium">Virtual Mode</span>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onRestore?.(); }}
          className="min-w-[36px] min-h-[36px] p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors ml-1 flex items-center justify-center cursor-pointer"
          title="Restore Virtual Mode"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 z-50 bg-black pointer-events-auto overflow-hidden flex flex-col justify-between select-none"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (!showControls) {
          setShowControls(true);
          resetInactivityTimer();
        }
      }}
    >
      {/* Background Room Environment Canvas */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out scale-105 filter brightness-[0.82]"
        style={{ backgroundImage: `url(${activeSpace.bgUrl})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />
      </div>

      {/* Full-Screen Backdrop Touch Receiver when controls are hidden */}
      {!showControls && (
        <div 
          className="absolute inset-0 z-40 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setShowControls(true);
            resetInactivityTimer();
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
            setShowControls(true);
            resetInactivityTimer();
          }}
        />
      )}

      {/* Top Header Actions (Minimize, Live Tier, Audio | Video | Virtual Mode Track, Switch Camera) */}
      <div className={`relative z-30 p-4 sm:p-5 flex flex-col items-center gap-3 transition-all duration-300 ${
        showControls || showShareMenu || showSpaceSelector ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        <div className="w-full flex items-center justify-between gap-2">
          {/* Left Action: Minimize */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              if (onMinimize) onMinimize();
              else liveSession.setMode('minimized');
            }}
            className="w-10 h-10 rounded-full bg-white/95 border border-[#E6E9F2] text-[#0B0E2B] hover:bg-white transition-all shadow-md flex items-center justify-center cursor-pointer active:scale-95"
            title="Minimize Virtual Mode"
            aria-label="Minimize Virtual Mode"
          >
            <Minimize2 className="w-4 h-4" />
          </button>

          {/* Center Status & Tier Pill (1 / 2 / 3 only) */}
          <div className="h-10 px-4 rounded-full bg-white/95 border border-[#E6E9F2] shadow-md inline-flex items-center gap-2">
            <span className="text-[13.5px] font-bold text-[#0B0E2B]">Virtual Call</span>
            <span
              className="w-5 h-5 rounded-full border border-[#0255FB]/45 bg-[#E7F3FE] text-[11px] font-mono-tabular font-bold text-[#0255FB] inline-flex items-center justify-center"
              data-testid="call-live-tier-badge"
            >
              {liveSession.activeLiveTier}
            </span>
          </div>

          {/* Right Action: Switch Camera (or spacer) */}
          {liveSession.isCameraOn ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                resetInactivityTimer();
                liveSession.flipCamera();
              }}
              className="w-10 h-10 rounded-full bg-white/95 border border-[#E6E9F2] text-[#0B0E2B] hover:bg-white transition-all shadow-md flex items-center justify-center cursor-pointer active:scale-95"
              title={`Switch Camera (${liveSession.facingMode === 'user' ? 'Front' : 'Rear'})`}
              aria-label="Switch Camera"
            >
              <SwitchCamera className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-10 shrink-0" />
          )}
        </div>

        {/* Light Approved Audio | Video | Virtual Mode Track (Page 48) */}
        <div
          className="p-1 rounded-full bg-white/95 border border-[#E6E9F2] shadow-md inline-flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              resetInactivityTimer();
              liveSession.setMode('audio');
              if (liveSession.isCameraOn) liveSession.toggleCamera();
            }}
            className="px-5 py-1.5 rounded-full text-[#0B0E2B] hover:bg-[#F3F6FD] text-[13px] font-semibold transition-colors"
          >
            Audio
          </button>
          <button
            type="button"
            onClick={() => {
              resetInactivityTimer();
              liveSession.setMode('video');
            }}
            className="px-5 py-1.5 rounded-full text-[#0B0E2B] hover:bg-[#F3F6FD] text-[13px] font-semibold transition-colors"
          >
            Video
          </button>
          <button
            type="button"
            className="px-5 py-1.5 rounded-full bg-[#0255FB] text-white text-[13px] font-semibold"
          >
            Virtual
          </button>
        </div>
      </div>

      {/* Main Viewport: Seated Character Composition + Optional Shared Workspace Panel */}
      <div 
        className="relative z-20 flex-1 flex flex-col md:flex-row items-center justify-center p-4 gap-6 max-w-6xl mx-auto w-full cursor-pointer"
        onClick={(e) => {
          if (!showControls) {
            e.stopPropagation();
            setShowControls(true);
            resetInactivityTimer();
          }
        }}
      >
        {/* Floating Shared Table Panel (Only rendered when user shares an item) */}
        {liveSession.sharedItem && (
          <div 
            className="w-full max-w-sm sm:max-w-md bg-black/85 backdrop-blur-2xl border border-white/20 rounded-3xl p-4 shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-300 pointer-events-auto"
            onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); }}
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 text-white text-xs font-semibold truncate">
                <FileText className="w-4 h-4 text-white/80 flex-shrink-0" />
                <span className="truncate">{liveSession.sharedItem.title}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  resetInactivityTimer();
                  liveSession.setSharedItem(null);
                }}
                className="min-w-[32px] min-h-[32px] p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                title="Remove from shared space"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black/90 border border-white/10 relative flex items-center justify-center">
              {liveSession.sharedItem.type === 'image' && liveSession.sharedItem.document && (
                <img src={liveSession.sharedItem.document.dataUrl} alt="Shared Workspace Item" className="w-full h-full object-contain" />
              )}
              {liveSession.sharedItem.type === 'document' && (
                <div className="flex flex-col items-center justify-center text-white p-4 text-center">
                  <FileText className="w-12 h-12 mb-2 opacity-80 text-white" />
                  <span className="text-xs font-medium text-white">{liveSession.sharedItem.title}</span>
                  <span className="text-[12px] text-white/60 mt-1">Page {liveSession.sharedItem.activePage || 1}</span>
                </div>
              )}
              {liveSession.sharedItem.type === 'text' && (
                <div className="p-4 text-white text-xs sm:text-sm whitespace-pre-wrap overflow-y-auto w-full h-full leading-relaxed">
                  {liveSession.sharedItem.content}
                </div>
              )}
            </div>

            <div className="mt-3 flex justify-between items-center px-1 pt-1">
              {liveSession.sharedItem.type === 'document' ? (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      resetInactivityTimer();
                      liveSession.updateSharedItemPage(Math.max(1, (liveSession.sharedItem?.activePage || 1) - 1));
                    }}
                    className="min-w-[36px] min-h-[36px] p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    disabled={(liveSession.sharedItem.activePage || 1) <= 1}
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-white text-xs font-medium px-1">
                    Page {liveSession.sharedItem.activePage || 1}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      resetInactivityTimer();
                      liveSession.updateSharedItemPage((liveSession.sharedItem?.activePage || 1) + 1);
                    }}
                    className="min-w-[36px] min-h-[36px] p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                    title="Next Page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <span className="text-[12px] text-white/60">Shared on room table</span>
              )}

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  resetInactivityTimer();
                  setShowShareMenu(true);
                  setShowSpaceSelector(false);
                }}
                className="text-xs text-white px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Replace
              </button>
            </div>
          </div>
        )}

        {/* Character Natural Seated Position in Room */}
        <div className={`relative w-full max-w-xs sm:max-w-sm aspect-[3/4] flex items-end justify-center transition-all duration-500 ${
          liveSession.sharedItem ? 'scale-95 opacity-90' : 'scale-100'
        }`}>
          <LivingAvatar 
            persona={persona} 
            analyser={liveSession.analyser} 
            remoteAudioVolume={liveSession.remoteAudioVolume} 
            isMicMuted={liveSession.isMicMuted} 
            hideStatusBadge={true}
            className="border-0 shadow-none bg-transparent"
          />
        </div>
      </div>

      {/* User Self-View Corner Camera (Only shown when camera is ON and not manually hidden) */}
      {liveSession.isCameraOn && !hideSelfView && (
        <div 
          className="absolute bottom-28 right-4 w-28 sm:w-32 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-black/85 backdrop-blur-md z-30 group animate-in fade-in slide-in-from-right-4 pointer-events-auto"
          onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); }}
        >
          <video 
            ref={localVideoRef} 
            autoPlay 
            playsInline 
            muted 
            className={`w-full h-full object-cover ${liveSession.facingMode === 'user' ? 'mirror-x' : ''}`} 
          />
          <div className="absolute top-1.5 right-1.5 flex gap-1 z-10">
            <button 
              onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); liveSession.flipCamera(); }}
              className="p-1.5 rounded-lg bg-black/80 hover:bg-black text-white border border-white/20 shadow-md transition-all flex items-center justify-center cursor-pointer"
              title={`Switch Camera (${liveSession.facingMode === 'user' ? 'Front' : 'Rear'})`}
              aria-label="Switch Camera"
            >
              <SwitchCamera className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); setHideSelfView(true); }}
              className="p-1.5 rounded-lg bg-black/80 hover:bg-black text-white/90 hover:text-white border border-white/20 shadow-md transition-all flex items-center justify-center cursor-pointer"
              title="Hide Self View"
              aria-label="Hide Self View"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Live Captions anchored cleanly above dock */}
      <div className="relative z-30 px-4 pb-2 flex justify-center pointer-events-auto">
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

      {/* Bottom Translucent Black Glass Control Dock */}
      <div className={`absolute bottom-0 left-0 right-0 z-30 flex flex-col items-center pb-[calc(env(safe-area-inset-bottom)+1.5rem)] px-4 transition-all duration-300 ${
        showControls || showShareMenu || showSpaceSelector ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>

        {/* Share Popover Drawer */}
        {showShareMenu && (
          <div 
            className="mb-3 bg-black/90 backdrop-blur-2xl border border-white/20 rounded-3xl p-4 flex flex-col gap-3 animate-in slide-in-from-bottom-4 fade-in w-full max-w-sm shadow-2xl pointer-events-auto" 
            onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); }}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Share to Room</h4>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowShareMenu(false); resetInactivityTimer(); }}
                className="p-1 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*,application/pdf"
              onChange={handleFileUpload} 
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  resetInactivityTimer();
                  fileInputRef.current?.click();
                }}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors gap-2 text-xs font-medium cursor-pointer"
              >
                <Upload className="w-5 h-5 text-white" />
                <span>Upload File</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  resetInactivityTimer();
                  setShowNoteInput(prev => !prev);
                }}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors gap-2 text-xs font-medium cursor-pointer"
              >
                <FileText className="w-5 h-5 text-white" />
                <span>Add Note</span>
              </button>
            </div>

            {showNoteInput && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && noteDraft.trim()) {
                      liveSession.setSharedItem({
                        id: Date.now().toString(),
                        type: 'text',
                        title: 'Text Note',
                        content: noteDraft.trim(),
                      });
                      setNoteDraft('');
                      setShowNoteInput(false);
                      setShowShareMenu(false);
                    }
                  }}
                  placeholder="Write topic or note for table..."
                  className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-xs text-white placeholder-white/50 outline-none focus:border-blue-400"
                  autoFocus
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!noteDraft.trim()) return;
                    liveSession.setSharedItem({
                      id: Date.now().toString(),
                      type: 'text',
                      title: 'Text Note',
                      content: noteDraft.trim(),
                    });
                    setNoteDraft('');
                    setShowNoteInput(false);
                    setShowShareMenu(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0"
                >
                  Place
                </button>
              </div>
            )}

            {recentDocs.length > 0 && (
              <div className="pt-1">
                <span className="text-white/60 text-[12px] font-semibold uppercase tracking-wider block mb-1.5">Recent Documents</span>
                <div className="flex flex-col gap-1 max-h-36 overflow-y-auto hide-scrollbar">
                  {recentDocs.slice(0, 4).map(doc => (
                    <button
                      key={doc.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        resetInactivityTimer();
                        liveSession.setSharedItem({
                          id: doc.id,
                          type: doc.mimeType.startsWith('image/') ? 'image' : 'document',
                          title: doc.filename,
                          document: doc,
                          activePage: 1
                        });
                        setShowShareMenu(false);
                      }}
                      className="flex items-center gap-2.5 w-full p-2.5 rounded-xl hover:bg-white/15 text-white transition-colors text-left border border-transparent hover:border-white/10 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-white/70 flex-shrink-0" />
                      <span className="text-xs truncate flex-1">{doc.filename}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Environment Room Selector Popover */}
        {showSpaceSelector && (
          <div 
            className="mb-3 bg-black/90 backdrop-blur-2xl border border-white/20 rounded-3xl p-3 flex flex-col gap-2 animate-in slide-in-from-bottom-4 fade-in w-full max-w-sm shadow-2xl pointer-events-auto" 
            onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); }}
          >
            <div className="flex items-center justify-between pb-1 border-b border-white/10 px-1">
              <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Choose Virtual Room</h4>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowSpaceSelector(false); resetInactivityTimer(); }}
                className="p-1 text-white/70 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto hide-scrollbar">
              {SPACES.map(space => {
                const isSelected = activeSpaceId === space.id;
                return (
                  <button
                    key={space.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      resetInactivityTimer();
                      setActiveSpaceId(space.id);
                      setShowSpaceSelector(false);
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all text-left cursor-pointer ${
                      isSelected 
                        ? 'bg-white/20 border-white/40 text-white font-semibold' 
                        : 'bg-white/5 border-transparent text-white/80 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/15 relative flex-shrink-0">
                        <img src={space.bgUrl} alt={space.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-white">{space.name}</span>
                        <span className="text-[12px] text-white/60">{space.subtitle}</span>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-white mr-1" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Translucent Glass Dock (Min 48x48px touch targets) */}
        <div 
          className="px-4 py-3 rounded-full bg-black/75 backdrop-blur-2xl border border-white/20 shadow-2xl flex items-center justify-between gap-2.5 sm:gap-4 max-w-md w-full pointer-events-auto" 
          onClick={(e) => { e.stopPropagation(); resetInactivityTimer(); }}
        >
          {/* 1. Share Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              setShowShareMenu(!showShareMenu);
              setShowSpaceSelector(false);
            }}
            className={`min-w-[48px] min-h-[48px] w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              showShareMenu || liveSession.sharedItem 
                ? 'bg-white text-black' 
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title="Share to Table"
            aria-label="Share to Table"
          >
            <Share2 className="w-5 h-5" />
          </button>

          {/* 2. Mic Mute/Unmute */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              liveSession.toggleMic();
            }}
            className={`min-w-[48px] min-h-[48px] w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              liveSession.isMicMuted 
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' 
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={liveSession.isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
            aria-label={liveSession.isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {liveSession.isMicMuted ? <MicOff className="w-6 h-6" strokeWidth={2.25} /> : <Mic className="w-6 h-6" strokeWidth={2.2} />}
          </button>

          {/* 2b. Speaker Mute/Unmute */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              liveSession.toggleSpeaker();
            }}
            className={`min-w-[48px] min-h-[48px] w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              !liveSession.isSpeakerOn
                ? 'bg-amber-500/25 text-amber-300 border border-amber-400/40'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={!liveSession.isSpeakerOn ? "Unmute Speaker" : "Mute Speaker"}
            aria-label={!liveSession.isSpeakerOn ? "Unmute Speaker" : "Mute Speaker"}
          >
            {!liveSession.isSpeakerOn ? <VolumeX className="w-6 h-6" strokeWidth={2.25} /> : <Volume2 className="w-6 h-6" strokeWidth={2.2} />}
          </button>

          {/* 3. Camera ON/OFF */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              liveSession.toggleCamera();
            }}
            className={`min-w-[48px] min-h-[48px] w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              !liveSession.isCameraOn 
                ? 'bg-white/20 text-white/60 hover:text-white' 
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title={liveSession.isCameraOn ? "Turn Camera Off" : "Turn Camera On"}
            aria-label={liveSession.isCameraOn ? "Turn Camera On" : "Turn Camera On"}
          >
            {!liveSession.isCameraOn ? <VideoOff className="w-6 h-6" strokeWidth={2.25} /> : <Video className="w-6 h-6" strokeWidth={2.2} />}
          </button>

          {/* 4. More / Space Selector */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              setShowSpaceSelector(!showSpaceSelector);
              setShowShareMenu(false);
            }}
            className={`min-w-[48px] min-h-[48px] w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              showSpaceSelector 
                ? 'bg-white text-black' 
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
            title="Choose Room"
            aria-label="Choose Room"
          >
            <MoreHorizontal className="w-6 h-6" strokeWidth={2.2} />
          </button>

          {/* 5. End Call */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetInactivityTimer();
              if (onEnd) onEnd();
              else liveSession.endSession();
            }}
            className="min-w-[48px] min-h-[48px] w-12 h-12 rounded-full bg-[#FF3B30] hover:bg-[#FF453A] text-white shadow-lg shadow-red-600/35 flex items-center justify-center transition-all active:scale-95 cursor-pointer"
            title="End Session"
            aria-label="End Session"
          >
            <PhoneOff className="w-6 h-6" strokeWidth={2.25} />
          </button>

        </div>
      </div>
    </div>
  );
};

export default TogetherMode;
