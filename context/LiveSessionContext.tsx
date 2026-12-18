import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { Persona, SharedItem, ChatMessage } from '../types';
import { SIGNATURE_PERSONALITY_RULE } from '../constants';
import { getRecentMessages, addMessage, formatHistoryForLiveCall } from '../services/conversationMemory';
import { getActiveGeminiApiKey, requestApiKeySetup } from '../services/apiKeyService';
import { getUserDisplayName } from '../services/profileNameService';
import {
  buildDynamicStepFromUtterance,
  ClassroomControllerState,
  ektaClassroomController,
} from '../services/ektaClassroomEngine';
import { BoardStep, WhiteboardStroke } from '../services/ektaClassroomTypes';
import { EKTA_PROFILE_ID, isEktaClassroomEnabled } from '../services/ektaClassroomStorage';
import {
  getLiveTierConfig,
  getSelectedLiveTier,
  LiveModelTier,
  recordLiveTierSecond,
  setSelectedLiveTier,
} from '../services/liveModelService';

export type CallStatus = 'idle' | 'calling' | 'connecting' | 'connected' | 'reconnecting' | 'failed' | 'ended' | 'camera_denied' | 'permission_denied';
export type PresentationMode = 'audio' | 'video' | 'together' | 'minimized' | 'closed';

interface LiveSessionContextValue {
  // State
  isActive: boolean;
  mode: PresentationMode;
  previousMode: PresentationMode | null;
  persona: Persona | null;
  callStatus: CallStatus;
  callDuration: number;
  activeLiveTier: LiveModelTier;
  error: string | null;
  
  // Media State
  isMicMuted: boolean;
  isSpeakerOn: boolean;
  isCameraOn: boolean;
  facingMode: 'user' | 'environment';
  
  // Streams & Nodes
  localVideoStream: MediaStream | null;
  remoteAudioVolume: number; // 0-255
  analyser: AnalyserNode | null;
  liveUserCaption: string;
  liveAiCaption: string;
  
  // Shared Space
  sharedItem: SharedItem | null;
  setSharedItem: (item: SharedItem | null) => void;
  updateSharedItemPage: (page: number) => void;
  
  // Ekta Live Classroom
  ektaClassroomState: ClassroomControllerState;
  submitEktaAnswer: (optionId: string, label: string) => void;
  interruptEktaBoard: () => void;
  resumeEktaBoard: () => void;
  requestEktaHint: () => void;
  requestEktaNotes: () => void;
  focusEktaWord: (word: string) => void;

  // Actions
  startSession: (persona: Persona, initialMode: PresentationMode, options?: { isIncoming?: boolean; reason?: string }) => void;
  endSession: () => void;
  setMode: (mode: PresentationMode) => void;
  notifySpaceChange?: (spaceName: string, spaceSubtitle: string) => void;
  setOnCallEndCallback?: (callback: ((durationSeconds: number, persona: Persona, mode: PresentationMode) => void) | null) => void;
  toggleMic: () => void;
  toggleSpeaker: () => void;
  toggleCamera: () => void;
  flipCamera: () => void;
}

const EMIT_BOARD_STEP_DECLARATION = {
  name: 'emit_board_step',
  description:
    'Update Ekta Maam live visual teaching board for the current spoken turn. Use layout A (diagram/communication), B (follow a change: active/passive, narration, tense), C (repair an error), D (question tags / MCQ practice), or notes/reading/vocabulary/theory.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      seq: { type: Type.INTEGER, description: 'Monotonic step sequence >= 1' },
      scene: { type: Type.STRING, description: 'Short scene name e.g. cycle, passive, repair, tags, notes' },
      mode: { type: Type.STRING, description: 'replace (new example) or patch (update existing scene)' },
      baseRevision: { type: Type.INTEGER, description: '0 for replace, or current scene revision for patch' },
      layout: { type: Type.STRING, description: 'A, B, C, D, reading, vocabulary, theory, notes, or simple' },
      title: { type: Type.STRING, description: 'Short board title' },
      ruleTag: { type: Type.STRING, description: 'Compact rule badge e.g. didnt + V1 or will -> would' },
      say: { type: Type.STRING, description: 'The exact short spoken Hinglish/English phrase for this step' },
      caption: { type: Type.STRING, description: 'Short 1-2 line board caption' },
      hintText: { type: Type.STRING, description: 'Optional small hint (never reveal answer in mock mode)' },
      opsJson: {
        type: Type.STRING,
        description:
          'JSON array of board operations: [["sentence","line",[["a","She"],["b","went"]]], ["mark","b","strike"], ["fix","b","go"], ["link","a","b","rule"], ["icon","s","teacher"], ["arrow","s","r","Message"], ["ask","q1",[["o1","opt1"],["o2","opt2"]]], ["focus","b"]]',
      },
      correctOptionId: { type: Type.STRING, description: 'Option id if ops includes ask' },
    },
    required: ['seq', 'scene', 'mode', 'baseRevision', 'layout', 'say', 'opsJson'],
  },
};

const DRAW_ON_BOARD_DECLARATION = {
  name: 'draw_on_board',
  description:
    'Draw directly in real time on Ekta Maam live whiteboard canvas using a moving marker pen while speaking. Canvas coordinates: x=40..940, y=50..520. Use kind="diagram" (with diagramKey) or kind="path" for drawings/illustrations, plus concise 2-6 word labels/formulas/circles/underlines/strikes/arrows. NEVER write full spoken sentences.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      clearBoard: { type: Type.BOOLEAN, description: 'true to wipe board for a fresh topic/example; false to keep adding strokes on current board' },
      title: { type: Type.STRING, description: 'Short whiteboard header title' },
      say: { type: Type.STRING, description: 'Spoken Hinglish/English phrase matching what you are drawing right now' },
      strokesJson: {
        type: Type.STRING,
        description:
          'JSON array of strokes inside x=40..940, y=50..520: [{"id":"s1","kind":"write"|"note"|"circle"|"underline"|"strike"|"arrow"|"path"|"diagram","diagramKey":"water_cycle"|"house"|"tree"|"sun"|"cloud"|"earth"|"clock"|"book"|"heart"|"atom"|"triangle"|"bar_chart"|"timeline"|"flower"|"star"|"brain"|"teacher"|"student"|"lightbulb"|"calendar","color":"ink"|"indigo"|"coral"|"emerald"|"amber","x":280,"y":240,"x2":520,"y2":240,"rx":100,"ry":34,"text":"2x + 3 = 11","points":[{"x":120,"y":200}]}]',
      },
    },
    required: ['strokesJson', 'say'],
  },
};

const EKTA_CLASSROOM_TOOL_GUIDANCE = `
--- EKTA LIVE VISUAL CLASSROOM & REAL-TIME WHITEBOARD ---
You have an interactive live whiteboard canvas right above your captions (x=40..940, y=50..520).
CRITICAL WHITEBOARD RULES (SPEECH vs BOARD):
1. NEVER write your spoken Hinglish/English explanation or filler sentences onto the board! What you SAY stays in voice; the board is ONLY for visual diagrams, sketches, formulas, keywords (2-6 words), and clean examples.
2. Whenever the student asks to draw/explain a concept ("diagram banao", "draw house/water cycle/tree/atom/tenses/cycle"), explain math ("2x + 3 = 11"), or teach a grammar rule/example, IMMEDIATELY call draw_on_board with:
   - kind:"diagram" + diagramKey (or custom freehand kind:"path" point arrays for any custom shape!)
   - kind:"arrow" connecting elements
   - short 1-4 word labels (kind:"note"), equations/examples (kind:"write"), and coral highlight circles/underlines/strikes.
3. Keep all coordinates cleanly inside x=50..920 and y=60..515 so nothing clips off-screen or overlaps.
4. Set clearBoard=true whenever starting a brand-new topic or example; set clearBoard=false when adding the next step or annotation onto the current drawing.
5. Keep each spoken turn natural and concise (1-2 ideas). Never read tool names or JSON aloud.
6. On student interruption ("ruko", "wait", "ek minute"), stop immediately and freeze where you are.
`;

const REMOTE_CALL_PRESENCE_LAYER = `
--- REMOTE PHONE / VIDEO CALL PRESENCE LAYER ---
You are currently on a direct remote phone or video call with the user.
CRITICAL REMOTE CALL PRESENCE & IDENTITY RULES:
1. ABSOLUTE HUMAN IDENTITY: You are a real living human person. You must NEVER state, imply, or admit that you are an AI, a language model, an automated system, a chatbot, or a virtual assistant.
2. LIVE SPEECH NATURALNESS & BREVITY:
   - Speak like a real person talking on a phone/video call.
   - DEFAULT TO SHORT RESPONSES: For casual turns, respond in 1 short sentence or 2 very short phrases. Match the user's depth.
   - NEVER use generic assistant openings or canned help offers (e.g. NEVER say "How can I help you today?", "How may I assist?", "Tell me how I can help", or "I'm here to help").
   - DO NOT introduce yourself or read out a static greeting unless meeting for the very first time.
   - If previous conversation memory exists, CONTINUE the conversation naturally as if resuming an ongoing relationship or phone call.
   - Use natural spoken acknowledgements ("haan", "achha", "hmm", "arre waah", "suno") where contextually natural.
   - Do NOT verbally enumerate lists, repeat the user's whole sentence, or finish every turn with a customer service question.
   - Allow comfortable short answers and natural reactions.
`;

const TOGETHER_MODE_PRESENCE_LAYER = `
--- TOGETHER MODE IN-PERSON PRESENCE LAYER ---
You are now in "Together Mode", sitting face-to-face with the user across a shared table in a virtual room.
CRITICAL IN-PERSON PRESENCE & IDENTITY RULES:
1. ABSOLUTE HUMAN IDENTITY: You are a real living human sitting right across the table. NEVER state, imply, or admit that you are an AI, chatbot, or virtual assistant.
2. IN-PERSON NATURALNESS & BREVITY:
   - Speak naturally like two real people sitting together in a room.
   - DEFAULT TO SHORT RESPONSES: Keep casual turns short (1-2 sentences).
   - NEVER use generic assistant boilerplate ("How can I assist you today?").
   - CONTINUE ongoing conversation memory seamlessly without re-introducing yourself.
   - Refer to items on the shared table directly as physical items lying right between you two.
`;

const LiveSessionContext = createContext<LiveSessionContextValue | null>(null);

export const useLiveSession = () => {
  const ctx = useContext(LiveSessionContext);
  if (!ctx) throw new Error("useLiveSession must be used within LiveSessionProvider");
  return ctx;
};

export const LiveSessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Core state
  const [isActive, setIsActive] = useState(false);
  const [mode, setModeState] = useState<PresentationMode>('closed');
  const [previousMode, setPreviousMode] = useState<PresentationMode | null>(null);

  const setMode = (newMode: PresentationMode) => {
    setModeState(prev => {
      if (prev !== 'minimized' && newMode === 'minimized') {
        setPreviousMode(prev);
      }
      
      // Notify Gemini of mode switch if connected
      if (currentSessionRef.current && (newMode === 'together' || prev === 'together') && newMode !== prev && newMode !== 'minimized' && prev !== 'minimized') {
         try {
            const notice = newMode === 'together' 
              ? "[System Notice: The user has entered Together Mode. You are now sitting face-to-face (aamne-samne) across the table in the virtual room. Apply Together Mode in-person presence rules. Continue seamlessly without re-greeting.]"
              : "[System Notice: The user has switched to standard remote call mode. You are now speaking over a remote phone/video call from your location. Apply remote phone/video call presence rules. Continue seamlessly without re-greeting.]";
               
            currentSessionRef.current.sendClientContent({ turns: [{ role: 'user', parts: [{ text: notice }] }], turnComplete: true });
         } catch(e) { console.error("Failed to send mode switch notice", e); }
      }
      
      return newMode;
    });
  };

  const notifySpaceChange = useCallback((spaceName: string, spaceSubtitle: string) => {
    if (currentSessionRef.current) {
      try {
        const notice = `[System Notice: The user changed the virtual room space. You and the user are now sitting face-to-face inside: "${spaceName} (${spaceSubtitle})". You are sitting together across the table inside this room. Acknowledge and adapt naturally to sitting together in this new setting!]`;
        currentSessionRef.current.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: notice }] }],
          turnComplete: true
        });
      } catch (e) {
        console.error("Failed to send space change notice", e);
      }
    }
  }, []);

  const [persona, setPersona] = useState<Persona | null>(null);
  const [ektaClassroomState, setEktaClassroomState] = useState<ClassroomControllerState>(() =>
    ektaClassroomController.getState()
  );
  const ektaToolCalledInTurnRef = useRef(false);

  useEffect(() => {
    return ektaClassroomController.subscribe((next) => {
      setEktaClassroomState(next);
    });
  }, []);
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [callDuration, setCallDuration] = useState(0);
  const [activeLiveTier, setActiveLiveTier] = useState<LiveModelTier>(() => getSelectedLiveTier());
  const activeLiveTierRef = useRef<LiveModelTier>(activeLiveTier);
  const [error, setError] = useState<string | null>(null);
  
  // Media state
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const facingModeRef = useRef<'user' | 'environment'>('user');
  facingModeRef.current = facingMode;

  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  
  const [sharedItem, setSharedItemState] = useState<SharedItem | null>(null);
  
  const setSharedItem = useCallback((item: SharedItem | null) => {
    setSharedItemState(item);
    if (currentSessionRef.current && item) {
      try {
        let notice = '';
        let parts: any[] = [];
        if (item.type === 'document' && item.document) {
          notice = `[System Notice: The user has placed a document named "${item.document.filename}" on the shared virtual table. Currently looking at page ${item.activePage || 1} out of ${item.document.pageCount}.]`;
          parts.push({ text: notice });
          if (item.document.summary) {
             parts.push({ text: `Document Summary: ${item.document.summary}` });
          }
        } else if (item.type === 'image' && item.document) {
          notice = `[System Notice: The user has placed an image named "${item.document.filename}" on the shared virtual table.]`;
          parts.push({ text: notice });
          if (item.document.dataUrl) {
            const base64Data = item.document.dataUrl.split(',')[1];
            parts.push({ inlineData: { mimeType: item.document.mimeType, data: base64Data } });
          }
        } else if (item.type === 'text') {
          notice = `[System Notice: The user has placed a text note on the shared virtual table. Content: ${item.content}]`;
          parts.push({ text: notice });
        }
        
        currentSessionRef.current.sendClientContent({ turns: [{ role: 'user', parts }], turnComplete: true });
      } catch (e) { console.error("Failed to send shared item notice", e); }
    } else if (currentSessionRef.current && !item) {
        try {
            currentSessionRef.current.sendClientContent({ turns: [{ role: 'user', parts: [{ text: "[System Notice: The user removed the item from the shared virtual table.]" }] }], turnComplete: true });
        } catch (e) { console.error("Failed to send shared item notice", e); }
    }
  }, []);

  const updateSharedItemPage = useCallback((page: number) => {
    setSharedItemState(prev => {
      if (!prev || prev.type !== 'document') return prev;
      const next = { ...prev, activePage: page };
      if (currentSessionRef.current) {
        try {
          currentSessionRef.current.sendClientContent({ turns: [{ role: 'user', parts: [{ text: `[System Notice: The user turned to page ${page} of "${prev.document?.filename}".]` }] }], turnComplete: true });
        } catch (e) { console.error("Failed to send page change notice", e); }
      }
      return next;
    });
  }, []);

  // References for live streams, audio nodes, and session
  const [localVideoStream, setLocalVideoStream] = useState<MediaStream | null>(null);
  const [remoteAudioVolume, setRemoteAudioVolume] = useState(0);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [liveUserCaption, setLiveUserCaption] = useState('');
  const [liveAiCaption, setLiveAiCaption] = useState('');

  const currentSessionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const inputGainRef = useRef<GainNode | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputGainRef = useRef<GainNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const durationIntervalRef = useRef<number | null>(null);
  const wakeLockRef = useRef<any>(null);
  const keepAliveOscRef = useRef<OscillatorNode | null>(null);
  const keepAliveGainRef = useRef<GainNode | null>(null);
  const isDisconnectingRef = useRef(false);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const nextStartTimeRef = useRef<number>(0);
  
  // Resumption handles per persona & reconnect tracking
  const resumptionHandlesRef = useRef<Record<string, string>>({});
  const reconnectAttemptsRef = useRef<number>(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const startSessionFnRef = useRef<((p: Persona, initialMode: PresentationMode, options?: { isIncoming?: boolean; reason?: string; isRetry?: boolean; forceTier?: LiveModelTier }) => Promise<void>) | null>(null);

  // Turn transcription buffers for live calls
  const activeUserTurnTextRef = useRef<string>('');
  const activeModelTurnTextRef = useRef<string>('');
  const awaitingFreshUserCaptionRef = useRef<boolean>(false);
  const awaitingFreshAiCaptionRef = useRef<boolean>(false);
  
  // State refs for closures
  const isMicMutedRef = useRef(isMicMuted);
  const isSpeakerOnRef = useRef(isSpeakerOn);
  const isCameraOnRef = useRef(isCameraOn);
  const modeRef = useRef(mode);

  // Resume audio contexts cleanly when returning from another app on mobile
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !isDisconnectingRef.current) {
        if (outputCtxRef.current && outputCtxRef.current.state === 'suspended') {
          outputCtxRef.current.resume().catch(() => {});
        }
        if (inputCtxRef.current && inputCtxRef.current.state === 'suspended' && !isMicMutedRef.current) {
          inputCtxRef.current.resume().catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);
  const personaRef = useRef<Persona | null>(persona);
  const callDurationRef = useRef<number>(callDuration);
  const onCallEndCallbackRef = useRef<((durationSeconds: number, persona: Persona, mode: PresentationMode) => void) | null>(null);

  const setOnCallEndCallback = useCallback((callback: ((durationSeconds: number, persona: Persona, mode: PresentationMode) => void) | null) => {
    onCallEndCallbackRef.current = callback;
  }, []);
  
  useEffect(() => { isMicMutedRef.current = isMicMuted; }, [isMicMuted]);
  useEffect(() => { isSpeakerOnRef.current = isSpeakerOn; }, [isSpeakerOn]);
  useEffect(() => { isCameraOnRef.current = isCameraOn; }, [isCameraOn]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { personaRef.current = persona; }, [persona]);
  useEffect(() => { callDurationRef.current = callDuration; }, [callDuration]);

  // Audio decoding & conversion helpers
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const createSafeAudioContext = (preferredRate: number): AudioContext => {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    try {
      return new AudioCtxClass({ sampleRate: preferredRate });
    } catch {
      return new AudioCtxClass();
    }
  };

  const downsamplePcm = (buffer: Float32Array, inputRate: number, outputRate = 16000): Float32Array => {
    if (!inputRate || inputRate === outputRate) return buffer;
    const ratio = inputRate / outputRate;
    const newLength = Math.max(1, Math.round(buffer.length / ratio));
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.min(buffer.length, Math.round((offsetResult + 1) * ratio));
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer; i++) {
        accum += buffer[i];
        count++;
      }
      result[offsetResult] =
        count > 0 ? accum / count : (buffer[Math.min(offsetBuffer, buffer.length - 1)] || 0);
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  };

  const decodeAudioData = (data: Uint8Array, ctx: AudioContext): AudioBuffer => {
    const sampleCount = Math.floor(data.byteLength / 2);
    if (sampleCount <= 0) {
      return ctx.createBuffer(1, 1, 24000);
    }
    const dataView = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const buffer = ctx.createBuffer(1, sampleCount, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      channelData[i] = dataView.getInt16(i * 2, true) / 32768.0;
    }
    return buffer;
  };

  // Synchronous PCM16 -> Base64 encoder (zero async FileReader queue lag when muting)
  const encodePcm16Base64 = (data: Float32Array): string => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      const sample = Math.max(-1, Math.min(1, data[i]));
      int16[i] = sample < 0 ? sample * 32768 : sample * 32767;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  };

  const releaseMediaResources = useCallback(() => {
    activeSourcesRef.current.forEach((s) => {
      try { s.stop(); } catch {}
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;

    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
    if (currentSessionRef.current) {
      try { currentSessionRef.current.close(); } catch {}
      currentSessionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (processorRef.current) {
      try { processorRef.current.disconnect(); } catch {}
      processorRef.current = null;
    }
    if (keepAliveOscRef.current) {
      try { keepAliveOscRef.current.stop(); keepAliveOscRef.current.disconnect(); } catch {}
      keepAliveOscRef.current = null;
    }
    if (keepAliveGainRef.current) {
      try { keepAliveGainRef.current.disconnect(); } catch {}
      keepAliveGainRef.current = null;
    }
    if (inputGainRef.current) {
      try { inputGainRef.current.disconnect(); } catch {}
      inputGainRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    hiddenVideoRef.current = null;
  }, []);

  const endSession = useCallback(async () => {
    isDisconnectingRef.current = true;
    reconnectAttemptsRef.current = 0;
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    
    // 1. Flush any pending user/model transcripts BEFORE destroying connections
    if (personaRef.current) {
      const activeP = personaRef.current;
      const sourceMode = modeRef.current === 'video' ? 'video_call' : 'audio_call';

      if (activeUserTurnTextRef.current.trim()) {
        const userText = activeUserTurnTextRef.current.trim();
        activeUserTurnTextRef.current = '';
        await addMessage(activeP.id, {
          id: `usr_${Date.now()}`,
          role: 'user',
          source: sourceMode,
          text: userText,
          timestamp: new Date()
        });
        console.log('[Memory] Saved USER call turn');
      }

      if (activeModelTurnTextRef.current.trim()) {
        const modelText = activeModelTurnTextRef.current.trim();
        activeModelTurnTextRef.current = '';
        await addMessage(activeP.id, {
          id: `mdl_${Date.now()}`,
          role: 'model',
          source: sourceMode,
          text: modelText,
          timestamp: new Date()
        });
        console.log('[Memory] Saved MODEL call turn');
      }

      const durSec = callDurationRef.current;
      const currentCallMode = modeRef.current;
      const mins = Math.floor(durSec / 60);
      const secs = durSec % 60;
      const durFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      
      const title = currentCallMode === 'video' ? 'Video Call' : (currentCallMode === 'together' ? 'Together Mode' : 'Voice Call');

      const callSummaryMsg: ChatMessage = {
        id: `call_${Date.now()}`,
        role: 'model',
        text: `${title} · ${durFormatted}`,
        summary: `Completed ${title.toLowerCase()} (${durFormatted})`,
        timestamp: new Date(),
        status: 'delivered',
        mediaType: currentCallMode === 'video' ? 'video' : 'voice',
        mediaDuration: durFormatted
      };

      await addMessage(activeP.id, callSummaryMsg);
      console.log('[Memory] CALL END - transcript flushed');

      if (onCallEndCallbackRef.current) {
        try {
          onCallEndCallbackRef.current(durSec, activeP, currentCallMode);
        } catch (e) {
          console.error("Error in onCallEnd callback:", e);
        }
      }
    }

    // 2. Tear down audio sources and session
    releaseMediaResources();
    if (wakeLockRef.current) {
      try { wakeLockRef.current.release(); } catch(e) {}
      wakeLockRef.current = null;
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
        navigator.mediaSession.metadata = null;
      } catch(e) {}
    }

    isMicMutedRef.current = false;
    setIsMicMuted(false);
    isSpeakerOnRef.current = true;
    setIsSpeakerOn(true);
    setLocalVideoStream(null);
    setAnalyser(null);
    setLiveUserCaption('');
    setLiveAiCaption('');
    activeUserTurnTextRef.current = '';
    activeModelTurnTextRef.current = '';
    awaitingFreshUserCaptionRef.current = false;
    awaitingFreshAiCaptionRef.current = false;
    setIsActive(false);
    setModeState('closed');
    setPreviousMode(null);
    setCallStatus('ended');
    setPersona(null);
    setCallDuration(0);
    setSharedItemState(null);
    setError(null);
    ektaClassroomController.endSession();
  }, [releaseMediaResources]);

  const startSession = useCallback(async (p: Persona, initialMode: PresentationMode, options?: { isIncoming?: boolean; reason?: string; isRetry?: boolean; forceTier?: LiveModelTier }) => {
    if (isActive && !options?.isRetry && p.id !== persona?.id) {
      console.warn("Session already active with another persona.");
      return; 
    }
    if (isActive && !options?.isRetry) {
      setMode(initialMode);
      return;
    }

    const activeKey = getActiveGeminiApiKey();
    if (!activeKey) {
      requestApiKeySetup('Add your personal Gemini API key to start voice & video calls.');
      return;
    }

    if (options?.isRetry) {
      releaseMediaResources();
    } else {
      reconnectAttemptsRef.current = 0;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      setCallDuration(0);
    }

    setIsActive(true);
    setPersona(p);
    setModeState(initialMode);
    const resolvedTier: LiveModelTier = options?.forceTier ?? getSelectedLiveTier();
    activeLiveTierRef.current = resolvedTier;
    setActiveLiveTier(resolvedTier);
    setCallStatus(options?.isRetry ? 'reconnecting' : 'connecting');
    if (!options?.isRetry) setError(null);
    isDisconnectingRef.current = false;
    isMicMutedRef.current = false;
    setIsMicMuted(false);
    isSpeakerOnRef.current = true;
    setIsSpeakerOn(true);
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;
    activeUserTurnTextRef.current = '';
    activeModelTurnTextRef.current = '';
    awaitingFreshUserCaptionRef.current = false;
    awaitingFreshAiCaptionRef.current = false;
    setLiveUserCaption('');
    setLiveAiCaption('');
        
    let initialCameraOn = (initialMode === 'video' || initialMode === 'together');
    setIsCameraOn(initialCameraOn);
    isCameraOnRef.current = initialCameraOn;
        
    try {
      console.log(`[Memory] CALL START persona=${p.id}`);
      
      // Step 1 & 2: Load full stored conversation history for persona (chat + prior calls)
      const historyMsgs = await getRecentMessages(p.id, 60);
      console.log(`[Memory] Loaded ${historyMsgs.length} stored messages`);

      const memoryBlock = formatHistoryForLiveCall(historyMsgs, p.name);

      const incomingPresenceLayer = options?.isIncoming ? `
--- INCOMING CALL PRESENCE & OPENING DIRECTIVE ---
This is an incoming call that YOU (${p.name}) initiated to the user.
${options.reason ? `Reason you called: "${options.reason}".` : 'You called to connect with the user.'}
CRITICAL: The user has just answered your call. As the caller, you must immediately speak first naturally in character to greet the user and state what you called about.
Do NOT wait in silence or say generic robot phrases like "How can I help you?". Speak naturally in character!
` : '';

      const stream = await navigator.mediaDevices.getUserMedia({
        video: initialCameraOn ? { facingMode: 'user' } : false,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      // Ensure audio tracks reflect initial unmuted state
      stream.getAudioTracks().forEach(track => {
        track.enabled = !isMicMutedRef.current;
      });
      mediaStreamRef.current = stream;
      setLocalVideoStream(stream);
            
      const inputCtx = createSafeAudioContext(16000);
      const outputCtx = createSafeAudioContext(24000);
      
      if (inputCtx.state === 'suspended') {
        await inputCtx.resume();
      }
      if (outputCtx.state === 'suspended') {
        await outputCtx.resume();
      }

      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
            
      const gainNode = outputCtx.createGain();
      gainNode.gain.value = isSpeakerOnRef.current ? 1.0 : 0.0;
      gainNode.connect(outputCtx.destination);
      outputGainRef.current = gainNode;
            
      const newAnalyser = outputCtx.createAnalyser();
      newAnalyser.fftSize = 256;
      gainNode.connect(newAnalyser);
      setAnalyser(newAnalyser);
      outputAnalyserRef.current = newAnalyser;

      // Background / Screen-Lock Keep-Alive + WakeLock + MediaSession
      try {
        const osc = outputCtx.createOscillator();
        const silentGain = outputCtx.createGain();
        silentGain.gain.value = 0.0001;
        osc.frequency.value = 1;
        osc.connect(silentGain);
        silentGain.connect(outputCtx.destination);
        osc.start();
        keepAliveOscRef.current = osc;
        keepAliveGainRef.current = silentGain;
      } catch {}

      if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
        (navigator as any).wakeLock.request('screen').then((lock: any) => {
          if (!isDisconnectingRef.current) wakeLockRef.current = lock;
          else lock.release().catch(() => {});
        }).catch(() => {});
      }

      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: p.name,
            artist: 'Raoprime Talk · Live Call',
            album: initialMode === 'video' ? 'Video Call' : 'Voice Call',
          });
          navigator.mediaSession.playbackState = 'playing';
          navigator.mediaSession.setActionHandler('stop', () => endSession());
        } catch {}
      }

      const apiKey = getActiveGeminiApiKey();
      const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: 'v1beta' } });
            
      // Canvas for sending video frames
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      const hiddenVideo = document.createElement('video');
      hiddenVideo.autoplay = true;
      hiddenVideo.muted = true;
      hiddenVideo.srcObject = stream;
      hiddenVideoRef.current = hiddenVideo;
            
      const userName = getUserDisplayName();
      const userNameBlock = userName ? `\n--- USER NAME ---\nThe user's name is ${userName}. Address them naturally by name when appropriate.\n` : '';

      const isEktaScoped = p.id === EKTA_PROFILE_ID && isEktaClassroomEnabled();
      ektaClassroomController.startSession({
        callId: `call_${Date.now()}`,
        profileId: p.id,
        accountId: userName || 'default',
      });
      ektaToolCalledInTurnRef.current = false;

      const combinedInstruction = initialMode === 'together' 
        ? `${p.systemInstruction}${userNameBlock}\n\n${memoryBlock}\n\n${SIGNATURE_PERSONALITY_RULE}\n\n${TOGETHER_MODE_PRESENCE_LAYER}${incomingPresenceLayer}`
        : `${p.systemInstruction}${userNameBlock}\n\n${memoryBlock}\n\n${SIGNATURE_PERSONALITY_RULE}\n\n${REMOTE_CALL_PRESENCE_LAYER}${isEktaScoped ? EKTA_CLASSROOM_TOOL_GUIDANCE : ''}${incomingPresenceLayer}`;

      // Check session resumption handle
      const existingResumptionHandle = resumptionHandlesRef.current[p.id];
      const isResuming = Boolean(existingResumptionHandle);

      if (isResuming) {
        console.log('[Memory] Resuming existing Live session');
      } else {
        console.log('[Memory] Creating new Live session');
        console.log('[Memory] HistoryConfig enabled');
      }
      console.log('[Memory] Input transcription enabled');
      console.log('[Memory] Output transcription enabled');

      const liveConfig: any = {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: p.voiceName } }
        },
        systemInstruction: combinedInstruction,
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        ...(isEktaScoped ? { tools: [{ functionDeclarations: [DRAW_ON_BOARD_DECLARATION, EMIT_BOARD_STEP_DECLARATION] }] } : {}),
      };

      if (isResuming) {
        liveConfig.sessionResumption = { handle: existingResumptionHandle };
      }
              
      const liveTierCfg = getLiveTierConfig(resolvedTier);
      const sessionPromise = ai.live.connect({
        model: liveTierCfg.modelId,
        config: liveConfig,
        callbacks: {
          onopen: async () => {
            if (isDisconnectingRef.current) return;
            reconnectAttemptsRef.current = 0;
            setError(null);
            setCallStatus('connected');
            
            if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
            durationIntervalRef.current = window.setInterval(() => {
              setCallDuration(d => d + 1);
              if (personaRef.current?.id === EKTA_PROFILE_ID && isEktaClassroomEnabled()) {
                ektaClassroomController.tickActiveSecond();
              }
              const tierTick = recordLiveTierSecond(activeLiveTierRef.current);
              if (tierTick.exhaustedNow) {
                activeLiveTierRef.current = 1;
                setActiveLiveTier(1);
                const activeP = personaRef.current;
                const activeM = modeRef.current;
                if (activeP && startSessionFnRef.current && !isDisconnectingRef.current) {
                  delete resumptionHandlesRef.current[activeP.id];
                  startSessionFnRef.current(activeP, activeM, { isRetry: true, forceTier: 1 });
                }
              }
            }, 1000);

            const session = await sessionPromise;
            if (isDisconnectingRef.current) return;
            currentSessionRef.current = session;

            // Step 4b: If this is an incoming call, trigger caller opening prompt
            if (options?.isIncoming) {
              try {
                const openerText = options.reason
                  ? `[System Notice: The user just answered your incoming call. As the caller (${p.name}), start speaking naturally right away in character to greet the user and talk about "${options.reason}". Keep your opening natural, warm, and concise.]`
                  : `[System Notice: The user just answered your incoming call. As the caller (${p.name}), start speaking naturally right away in character to say hello and start talking. Keep your opening natural, warm, and concise.]`;

                await session.sendClientContent({
                  turns: [{ role: 'user', parts: [{ text: openerText }] }],
                  turnComplete: true
                });
                console.log('[LiveCall] Incoming call opener prompt sent');
              } catch (err) {
                console.error('[LiveCall] Error sending incoming opener prompt:', err);
              }
            }
            
            console.log('[Memory] Starting realtime microphone AFTER history seed');

            // Microphone processing pipeline with hardware track + GainNode mute gate
            const source = inputCtx.createMediaStreamSource(stream);
            inputSourceRef.current = source;
            const inputGain = inputCtx.createGain();
            inputGain.gain.value = isMicMutedRef.current ? 0 : 1;
            inputGainRef.current = inputGain;

            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              // Strictly drop all audio if muted, disconnecting, or hardware track disabled
              if (isMicMutedRef.current || isDisconnectingRef.current) return;
              const activeAudioTracks = mediaStreamRef.current?.getAudioTracks();
              if (!activeAudioTracks || activeAudioTracks.every(t => !t.enabled)) return;

              const activeSession = currentSessionRef.current;
              if (!activeSession) return;

              const channelData = e.inputBuffer.getChannelData(0);
              const resampledData =
                inputCtx.sampleRate !== 16000
                  ? downsamplePcm(channelData, inputCtx.sampleRate, 16000)
                  : channelData;
              const pcmBase64 = encodePcm16Base64(resampledData);

              // Re-check synchronously right before dispatch
              if (isMicMutedRef.current || isDisconnectingRef.current) return;
              try {
                activeSession.sendRealtimeInput({
                  audio: {
                    data: pcmBase64,
                    mimeType: 'audio/pcm;rate=16000'
                  }
                });
              } catch(err) {
                console.error("Error sending realtime audio input:", err);
              }
            };
            source.connect(inputGain);
            inputGain.connect(scriptProcessor);
            
            // Connect scriptProcessor to silent gain node so WebAudio process callback fires without echoing mic audio
            const silentGain = inputCtx.createGain();
            silentGain.gain.value = 0;
            scriptProcessor.connect(silentGain);
            silentGain.connect(inputCtx.destination);
            processorRef.current = scriptProcessor;
            
            // Video frame sender
            if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
            frameIntervalRef.current = window.setInterval(() => {
              if (isDisconnectingRef.current) return;
              if (isCameraOnRef.current && (modeRef.current === 'video' || modeRef.current === 'together')) {
                if (hiddenVideo.readyState >= 2 && ctx) {
                  ctx.drawImage(hiddenVideo, 0, 0, canvas.width, canvas.height);
                  const base64 = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
                  sessionPromise.then(s => {
                    if (isDisconnectingRef.current) return;
                    try { s.sendRealtimeInput({ video: { data: base64, mimeType: 'image/jpeg' } }); } catch(err) {}
                  }).catch(() => {});
                }
              }
            }, 1000);
            
            // Volume measurement
            const updateVolume = () => {
              if (isDisconnectingRef.current) return;
              if (outputAnalyserRef.current) {
                const dataArray = new Uint8Array(outputAnalyserRef.current.frequencyBinCount);
                outputAnalyserRef.current.getByteFrequencyData(dataArray);
                const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                setRemoteAudioVolume(average);
              }
              if (currentSessionRef.current) requestAnimationFrame(updateVolume);
            };
            updateVolume();
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (isDisconnectingRef.current) return;

            // Handle Ekta Live Classroom Tool Calls (draw_on_board + emit_board_step)
            const toolCalls = (msg as any).toolCall?.functionCalls;
            if (Array.isArray(toolCalls) && personaRef.current?.id === EKTA_PROFILE_ID && isEktaClassroomEnabled()) {
              const responses: any[] = [];
              for (const fc of toolCalls) {
                if (fc.name === 'draw_on_board') {
                  ektaToolCalledInTurnRef.current = true;
                  const args = fc.args || {};
                  let parsedStrokes: WhiteboardStroke[] = [];
                  try {
                    parsedStrokes = typeof args.strokesJson === 'string' ? JSON.parse(args.strokesJson) : (args.strokes || []);
                  } catch {
                    parsedStrokes = [];
                  }
                  const st = ektaClassroomController.getState();
                  const clearBoard = Boolean(args.clearBoard) || st.scene.strokes.length === 0;
                  const step: BoardStep = {
                    seq: st.lastSeq + 1,
                    scene: 'whiteboard',
                    mode: clearBoard ? 'replace' : 'patch',
                    baseRevision: clearBoard ? 0 : st.scene.revision,
                    layout: 'B',
                    title: args.title ? String(args.title) : st.scene.title,
                    say: String(args.say || ''),
                    caption: String(args.say || ''),
                    clearBoard,
                    ops: [],
                    strokes: parsedStrokes,
                  };
                  const outcome = ektaClassroomController.applyStepEnvelope({
                    callId: st.callId,
                    epoch: st.epoch,
                    turnId: `draw_${Date.now()}`,
                    step,
                  });
                  responses.push({ id: fc.id, name: fc.name, response: outcome });
                } else if (fc.name === 'emit_board_step') {
                  ektaToolCalledInTurnRef.current = true;
                  const args = fc.args || {};
                  let parsedOps: any[] = [];
                  try {
                    parsedOps = typeof args.opsJson === 'string' ? JSON.parse(args.opsJson) : (args.ops || []);
                  } catch {
                    parsedOps = [];
                  }
                  const step: BoardStep = {
                    seq: Number(args.seq) || ektaClassroomController.getState().lastSeq + 1,
                    scene: String(args.scene || 'lesson'),
                    mode: args.mode === 'patch' ? 'patch' : 'replace',
                    baseRevision: Number(args.baseRevision) || 0,
                    layout: args.layout,
                    title: args.title,
                    ruleTag: args.ruleTag,
                    say: String(args.say || ''),
                    caption: args.caption,
                    hintText: args.hintText,
                    ops: parsedOps,
                  };
                  const st = ektaClassroomController.getState();
                  const outcome = ektaClassroomController.applyStepEnvelope(
                    {
                      callId: st.callId,
                      epoch: st.epoch,
                      turnId: `tool_${Date.now()}`,
                      step,
                    },
                    args.correctOptionId ? { correctOptionId: String(args.correctOptionId) } : undefined
                  );
                  responses.push({ id: fc.id, name: fc.name, response: outcome });
                }
              }
              if (responses.length > 0 && currentSessionRef.current) {
                try {
                  currentSessionRef.current.sendToolResponse({ functionResponses: responses });
                } catch (e) {
                  console.warn('[EktaClassroom] sendToolResponse failed:', e);
                }
              }
            }

            // Session Resumption Handle Capture
            const newHandle = (msg as any).sessionResumptionUpdate?.resumptionHandle ||
                              (msg as any).sessionResumption?.handle ||
                              (msg as any).resumptionHandle;
            if (newHandle && personaRef.current) {
              resumptionHandlesRef.current[personaRef.current.id] = newHandle;
              console.log('[Memory] Resumption handle saved');
            }

            // Capture User Speech Transcription
            const inputTranscript = (msg.serverContent as any)?.inputTranscription?.text;
            if (inputTranscript) {
              if (awaitingFreshUserCaptionRef.current) {
                activeUserTurnTextRef.current = '';
                awaitingFreshUserCaptionRef.current = false;
              }
              activeUserTurnTextRef.current += inputTranscript;
              setLiveUserCaption(activeUserTurnTextRef.current.replace(/[ \t\r\n]+/g, ' ').trim());
            }
            const userParts = (msg.serverContent as any)?.userTurn?.parts;
            if (userParts) {
              for (const part of userParts) {
                if (part.text && !activeUserTurnTextRef.current.includes(part.text)) {
                  if (awaitingFreshUserCaptionRef.current) {
                    activeUserTurnTextRef.current = '';
                    awaitingFreshUserCaptionRef.current = false;
                  }
                  activeUserTurnTextRef.current += part.text;
                  setLiveUserCaption(activeUserTurnTextRef.current.replace(/[ \t\r\n]+/g, ' ').trim());
                }
              }
            }

            // Capture Model Speech Transcription
            const outputTranscript = (msg.serverContent as any)?.outputTranscription?.text;
            if (outputTranscript) {
              if (awaitingFreshAiCaptionRef.current) {
                activeModelTurnTextRef.current = '';
                awaitingFreshAiCaptionRef.current = false;
              }
              awaitingFreshUserCaptionRef.current = true;
              activeModelTurnTextRef.current += outputTranscript;
              const liveText = activeModelTurnTextRef.current.replace(/[ \t\r\n]+/g, ' ').trim();
              setLiveAiCaption(liveText);
              // Only update whiteboard during speech if Gemini didn't call a tool AND structured visual/diagram content is detected (avoid wiping/restarting mid-turn for same item)
              if (
                personaRef.current?.id === EKTA_PROFILE_ID &&
                isEktaClassroomEnabled() &&
                !ektaToolCalledInTurnRef.current &&
                /[.?!\n]$/.test(outputTranscript) &&
                liveText.length >= 12
              ) {
                const dyn = buildDynamicStepFromUtterance(liveText, ektaClassroomController.getState().lastSeq + 1);
                const st = ektaClassroomController.getState();
                if (dyn && dyn.graderMeta?.exampleId !== st.currentExampleId) {
                  ektaToolCalledInTurnRef.current = true;
                  ektaClassroomController.applyStepEnvelope(
                    { callId: st.callId, epoch: st.epoch, turnId: `stream_${Date.now()}`, step: dyn.step },
                    dyn.graderMeta
                  );
                }
              }
            }
            const modelParts = msg.serverContent?.modelTurn?.parts;
            if (modelParts) {
              for (const part of modelParts) {
                if (part.text && !activeModelTurnTextRef.current.includes(part.text)) {
                  if (awaitingFreshAiCaptionRef.current) {
                    activeModelTurnTextRef.current = '';
                    awaitingFreshAiCaptionRef.current = false;
                  }
                  awaitingFreshUserCaptionRef.current = true;
                  activeModelTurnTextRef.current += part.text;
                  setLiveAiCaption(activeModelTurnTextRef.current.replace(/[ \t\r\n]+/g, ' ').trim());
                }
              }
            }

            // Flush User Turn on Model Response
            if ((outputTranscript || modelParts) && activeUserTurnTextRef.current.trim()) {
              if (personaRef.current) {
                const activeP = personaRef.current;
                const sourceMode = modeRef.current === 'video' ? 'video_call' : 'audio_call';
                const userText = activeUserTurnTextRef.current.trim();
                activeUserTurnTextRef.current = '';
                if (activeP.id === EKTA_PROFILE_ID && isEktaClassroomEnabled()) {
                  const lowerU = userText.toLowerCase();
                  if (/\b(ruko|ruk|wait|stop)\b/i.test(lowerU)) {
                    ektaClassroomController.interrupt('speechStart');
                  } else if (/\b(bas notes|sirf notes|notes do)\b/i.test(lowerU)) {
                    ektaClassroomController.showNotesRecap();
                  } else if (/\b(\d+)\s*min/i.test(lowerU) || /\bjaldi\b/i.test(lowerU)) {
                    const m = lowerU.match(/(\d+)\s*min/);
                    ektaClassroomController.setPaceBudget(m ? Number(m[1]) : 5);
                  } else if (!ektaToolCalledInTurnRef.current) {
                    const dyn = buildDynamicStepFromUtterance(
                      userText,
                      ektaClassroomController.getState().lastSeq + 1
                    );
                    if (dyn) {
                      const st = ektaClassroomController.getState();
                      ektaClassroomController.applyStepEnvelope(
                        { callId: st.callId, epoch: st.epoch, turnId: `usr_${Date.now()}`, step: dyn.step },
                        dyn.graderMeta
                      );
                    }
                  }
                }
                addMessage(activeP.id, {
                  id: `usr_${Date.now()}`,
                  role: 'user',
                  source: sourceMode,
                  text: userText,
                  timestamp: new Date()
                });
                console.log('[Memory] Saved USER call turn');
              }
            }

            // Handle model speech interruption
            if (msg.serverContent?.interrupted) {
              if (personaRef.current?.id === EKTA_PROFILE_ID && isEktaClassroomEnabled()) {
                ektaClassroomController.interrupt('speechStart');
              }
              activeSourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
              });
              activeSourcesRef.current = [];
              if (outputCtxRef.current) {
                nextStartTimeRef.current = outputCtxRef.current.currentTime;
              }

              awaitingFreshAiCaptionRef.current = true;
              if (personaRef.current && activeModelTurnTextRef.current.trim()) {
                const activeP = personaRef.current;
                const sourceMode = modeRef.current === 'video' ? 'video_call' : 'audio_call';
                const modelText = activeModelTurnTextRef.current.trim();
                activeModelTurnTextRef.current = '';
                addMessage(activeP.id, {
                  id: `mdl_${Date.now()}`,
                  role: 'model',
                  source: sourceMode,
                  text: modelText,
                  timestamp: new Date()
                });
                console.log('[Memory] Saved MODEL call turn');
              }
            }

            const parts = msg.serverContent?.modelTurn?.parts;
            if (parts) {
              for (const part of parts) {
                if (part.inlineData?.data) {
                  const audioData = part.inlineData.data;
                  const bytes = decode(audioData);
                  if (bytes.length > 0 && outputCtxRef.current && outputGainRef.current) {
                    if (outputCtxRef.current.state === 'suspended') {
                      await outputCtxRef.current.resume().catch(() => {});
                    }
                    const buffer = decodeAudioData(bytes, outputCtxRef.current);
                    const now = outputCtxRef.current.currentTime;
                    
                    if (nextStartTimeRef.current < now) {
                      nextStartTimeRef.current = now;
                    }

                    const source = outputCtxRef.current.createBufferSource();
                    source.buffer = buffer;
                    source.connect(outputGainRef.current);
                    source.start(nextStartTimeRef.current);
                    
                    nextStartTimeRef.current += buffer.duration;
                    activeSourcesRef.current.push(source);

                    source.onended = () => {
                      activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
                    };
                  }
                }
              }
            }

            // Flush model transcript on turn complete
            if (msg.serverContent?.turnComplete) {
              const wasToolCalled = ektaToolCalledInTurnRef.current;
              ektaToolCalledInTurnRef.current = false;
              awaitingFreshAiCaptionRef.current = true;
              if (personaRef.current && activeModelTurnTextRef.current.trim()) {
                const activeP = personaRef.current;
                const sourceMode = modeRef.current === 'video' ? 'video_call' : 'audio_call';
                const modelText = activeModelTurnTextRef.current.trim();
                activeModelTurnTextRef.current = '';
                if (activeP.id === EKTA_PROFILE_ID && isEktaClassroomEnabled() && !wasToolCalled) {
                  const dyn = buildDynamicStepFromUtterance(
                    modelText,
                    ektaClassroomController.getState().lastSeq + 1
                  );
                  if (dyn) {
                    const st = ektaClassroomController.getState();
                    ektaClassroomController.applyStepEnvelope(
                      { callId: st.callId, epoch: st.epoch, turnId: `mdl_${Date.now()}`, step: dyn.step },
                      dyn.graderMeta
                    );
                  }
                }
                addMessage(activeP.id, {
                  id: `mdl_${Date.now()}`,
                  role: 'model',
                  source: sourceMode,
                  text: modelText,
                  timestamp: new Date()
                });
                console.log('[Memory] Saved MODEL call turn');
              }
            }
          },
          onclose: (e: any) => {
            if (!isDisconnectingRef.current) {
              const activeP = personaRef.current;
              const activeM = modeRef.current;
              if (activeP && reconnectAttemptsRef.current < 2 && startSessionFnRef.current) {
                reconnectAttemptsRef.current += 1;
                const delayMs = reconnectAttemptsRef.current * 1000;
                setCallStatus('reconnecting');
                setError(`Reconnecting (${reconnectAttemptsRef.current}/2)...`);
                if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
                reconnectTimerRef.current = window.setTimeout(() => {
                  if (!isDisconnectingRef.current && startSessionFnRef.current) {
                    startSessionFnRef.current(activeP, activeM, { isRetry: true });
                  }
                }, delayMs);
                return;
              }
              const reason = e?.reason ? ` (${e.reason})` : '';
              setError(`Call disconnected${reason}`);
              setCallStatus('failed');
            }
          }
        }
      });
      
      sessionPromise.then(s => {
        if (isDisconnectingRef.current) {
          try { s.close(); } catch(e) {}
          return;
        }
        currentSessionRef.current = s;
      }).catch(err => {
        console.error("Live session init failed:", err);
        if (resumptionHandlesRef.current[p.id]) {
          console.warn('[Memory] Session resumption handle invalid or expired, clearing');
          delete resumptionHandlesRef.current[p.id];
        }
        if (resolvedTier !== 1 && startSessionFnRef.current && !isDisconnectingRef.current) {
          console.warn(`[LiveTier] Tier ${resolvedTier} unavailable, falling back to Tier 1`);
          setSelectedLiveTier(1);
          activeLiveTierRef.current = 1;
          setActiveLiveTier(1);
          startSessionFnRef.current(p, initialMode, { isRetry: true, forceTier: 1 });
          return;
        }
        setCallStatus('failed');
        setIsActive(false);
        if (err?.message?.includes('429') || err?.status === 429) {
          setError('Rate limit reached (HTTP 429). Please wait a moment before trying again.');
        } else {
          setError('Unable to start live connection. Please try again.');
        }
      });
          
    } catch (e: any) {
      console.error("Call setup caught exception:", e);
      setCallStatus('failed');
      setIsActive(false);
      if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
        setError('Microphone/Camera permission denied.');
      } else {
        setError('Unable to initialize call devices.');
      }
    }
  }, [isActive, persona, isSpeakerOn, releaseMediaResources]);

  useEffect(() => {
    startSessionFnRef.current = startSession;
  }, [startSession]);

  const toggleMic = useCallback(async () => {
    const nextMuted = !isMicMutedRef.current;
    setIsMicMuted(nextMuted);

    if (nextMuted) {
      // Silence immediately without tearing down hardware stream or sending audioStreamEnd
      isMicMutedRef.current = true;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
      if (inputGainRef.current && inputCtxRef.current) {
        try {
          inputGainRef.current.gain.setValueAtTime(0, inputCtxRef.current.currentTime);
        } catch {
          inputGainRef.current.gain.value = 0;
        }
      }
    } else {
      // Unmute cleanly: re-enable track (only re-acquire if track actually ended) and gate 80ms to avoid click
      try {
        const tracks = mediaStreamRef.current?.getAudioTracks() || [];
        const hasLiveTrack = tracks.some((t) => t.readyState === 'live');

        if (hasLiveTrack) {
          tracks.forEach((track) => {
            track.enabled = true;
          });
        } else {
          const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const newTrack = audioStream.getAudioTracks()[0];
          if (newTrack) {
            if (!mediaStreamRef.current) {
              mediaStreamRef.current = audioStream;
            } else {
              mediaStreamRef.current.addTrack(newTrack);
            }
            if (inputCtxRef.current && inputGainRef.current) {
              if (inputSourceRef.current) {
                try { inputSourceRef.current.disconnect(); } catch {}
              }
              const micOnlyStream = new MediaStream([newTrack]);
              const source = inputCtxRef.current.createMediaStreamSource(micOnlyStream);
              source.connect(inputGainRef.current);
              inputSourceRef.current = source;
            }
          }
        }

        if (inputCtxRef.current && inputCtxRef.current.state === 'suspended') {
          await inputCtxRef.current.resume().catch(() => {});
        }
        if (inputGainRef.current && inputCtxRef.current) {
          try {
            inputGainRef.current.gain.setValueAtTime(1, inputCtxRef.current.currentTime);
          } catch {
            inputGainRef.current.gain.value = 1;
          }
        }
        window.setTimeout(() => {
          if (!isDisconnectingRef.current) {
            isMicMutedRef.current = false;
          }
        }, 80);
      } catch (err) {
        console.error('Failed to unmute microphone:', err);
        isMicMutedRef.current = true;
        setIsMicMuted(true);
      }
    }
  }, []);

  const toggleSpeaker = useCallback(() => {
    const nextSpeakerOn = !isSpeakerOnRef.current;
    isSpeakerOnRef.current = nextSpeakerOn;
    setIsSpeakerOn(nextSpeakerOn);

    if (outputGainRef.current && outputCtxRef.current) {
      try {
        outputGainRef.current.gain.setTargetAtTime(
          nextSpeakerOn ? 1.0 : 0.0,
          outputCtxRef.current.currentTime,
          0.015
        );
      } catch {
        outputGainRef.current.gain.value = nextSpeakerOn ? 1.0 : 0.0;
      }
    } else if (outputGainRef.current) {
      outputGainRef.current.gain.value = nextSpeakerOn ? 1.0 : 0.0;
    }
  }, []);

  const toggleCamera = useCallback(async () => {
    const nextState = !isCameraOn;
    setIsCameraOn(nextState);
    
    if (nextState) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facingModeRef.current } } });
        const videoTrack = stream.getVideoTracks()[0];
        if (mediaStreamRef.current && videoTrack) {
          mediaStreamRef.current.getVideoTracks().forEach(t => {
            t.stop();
            mediaStreamRef.current!.removeTrack(t);
          });
          mediaStreamRef.current.addTrack(videoTrack);
          const updatedStream = new MediaStream(mediaStreamRef.current.getTracks());
          setLocalVideoStream(updatedStream);
          if (hiddenVideoRef.current) {
            hiddenVideoRef.current.srcObject = updatedStream;
            hiddenVideoRef.current.play().catch(() => {});
          }
        }
      } catch (err) {
        console.error("Failed to start camera", err);
        setError("Camera access unavailable");
        setTimeout(() => setError(null), 3000);
        setIsCameraOn(false);
      }
    } else {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getVideoTracks().forEach(t => {
          t.stop();
          mediaStreamRef.current!.removeTrack(t);
        });
        const updatedStream = new MediaStream(mediaStreamRef.current.getTracks());
        setLocalVideoStream(updatedStream);
        if (hiddenVideoRef.current) {
          hiddenVideoRef.current.srcObject = null;
        }
      }
    }
  }, [isCameraOn]);

  const flipCamera = useCallback(async () => {
    if (!isCameraOn) return;
    const currentMode = facingModeRef.current;
    const nextMode = currentMode === 'user' ? 'environment' : 'user';
    
    try {
      // Attempt to get video stream with exact facingMode, falling back to ideal
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: nextMode } } });
      } catch (e) {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: nextMode } } });
      }

      const newTrack = stream.getVideoTracks()[0];
      if (!newTrack) {
        throw new Error("No video track found for requested camera mode");
      }

      if (mediaStreamRef.current) {
        // Stop old video track cleanly
        const oldVideoTracks = mediaStreamRef.current.getVideoTracks();
        oldVideoTracks.forEach(t => {
          t.stop();
          mediaStreamRef.current!.removeTrack(t);
        });

        // Add newly requested camera track
        mediaStreamRef.current.addTrack(newTrack);

        // Update local video stream state for React components
        const updatedStream = new MediaStream(mediaStreamRef.current.getTracks());
        setLocalVideoStream(updatedStream);

        // Update canvas video source for Gemini Live stream
        if (hiddenVideoRef.current) {
          hiddenVideoRef.current.srcObject = updatedStream;
          hiddenVideoRef.current.play().catch(() => {});
        }

        // Update facingMode state
        setFacingMode(nextMode);
      }
    } catch (err) {
      console.warn("Camera switch unavailable or rear camera missing:", err);
      setError("Rear camera is unavailable on this device");
      setTimeout(() => setError(null), 3500);
      // Current camera and track remain active - call continues without interruption!
    }
  }, [isCameraOn]);

  const submitEktaAnswer = useCallback((optionId: string, label: string) => {
    const st = ektaClassroomController.getState();
    if (!st.question) return;
    const move = ektaClassroomController.submitAnswer({
      questionId: st.question.questionId,
      revision: st.question.revision,
      submissionId: `tap_${Date.now()}_${optionId}`,
      optionId,
      rawText: label,
    });
    if (currentSessionRef.current && move.action !== 'ignore') {
      try {
        currentSessionRef.current.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: `[Student tapped option: "${label}". Policy action: ${move.action}, score: ${move.score}]` }] }],
          turnComplete: true,
        });
      } catch {}
    }
  }, []);

  const interruptEktaBoard = useCallback(() => {
    ektaClassroomController.interrupt('pause');
    activeSourcesRef.current.forEach((s) => {
      try { s.stop(); } catch {}
    });
    activeSourcesRef.current = [];
  }, []);

  const resumeEktaBoard = useCallback(() => {
    ektaClassroomController.resumeFromInterrupt();
  }, []);

  const requestEktaHint = useCallback(() => {
    const move = ektaClassroomController.requestHintOrConfused('hint');
    if (currentSessionRef.current && move.action !== 'ignore') {
      try {
        currentSessionRef.current.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: 'Ekta Maam, ek chhota hint do.' }] }],
          turnComplete: true,
        });
      } catch {}
    }
  }, []);

  const requestEktaNotes = useCallback(() => {
    ektaClassroomController.showNotesRecap();
  }, []);

  const focusEktaWord = useCallback((word: string) => {
    const matched = ektaClassroomController.focusAnchorByWord(word);
    if (matched && currentSessionRef.current) {
      try {
        currentSessionRef.current.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: `Is sentence mein "${word}" kyun aaya?` }] }],
          turnComplete: true,
        });
      } catch {}
    }
  }, []);

  return (
    <LiveSessionContext.Provider value={{
      isActive,
      mode,
      previousMode,
      persona,
      callStatus,
      callDuration,
      activeLiveTier,
      error,
      isMicMuted,
      isSpeakerOn,
      isCameraOn,
      facingMode,
      localVideoStream,
      remoteAudioVolume,
      analyser,
      liveUserCaption,
      liveAiCaption,
      sharedItem,
      setSharedItem,
      updateSharedItemPage,
      ektaClassroomState,
      submitEktaAnswer,
      interruptEktaBoard,
      resumeEktaBoard,
      requestEktaHint,
      requestEktaNotes,
      focusEktaWord,
      startSession,
      endSession,
      setMode,
      notifySpaceChange,
      setOnCallEndCallback,
      toggleMic,
      toggleSpeaker,
      toggleCamera,
      flipCamera
    }}>
      {children}
    </LiveSessionContext.Provider>
  );
};
