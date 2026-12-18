import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import {
  ArrowLeft,
  Phone,
  Video,
  Image,
  Mic,
  Camera,
  Smile,
  BadgeCheck,
  Globe,
  Info,
  Sparkles,
  Copy,
  Check,
  CheckCheck,
  Send,
  MoreVertical,
  Paperclip,
  X,
  Reply,
  Star,
  ChevronDown,
  Clock,
  AlertCircle,
  Square,
  Search,
  FileText,
  Play,
  Zap,
  Brain,
  Volume2,
  VolumeX,
  ArrowUp,
  Users,
  Calendar,
  Compass,
  Briefcase,
  Sun,
  Heart,
  ChevronRight,
  Maximize2,
  Minimize2,
  Menu,
  MessageSquare
} from 'lucide-react';

import { ChatMessage, Persona, ChatReplyTarget, MediaType, AiGroup } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { SIGNATURE_PERSONALITY_RULE } from '../constants';
import { selectGroupResponders } from '../services/groupRouter';
import { saveMessages, loadMessages } from '../services/chatStorage';
import { getConversation, addMessage } from '../services/conversationMemory';
import { API_KEY_UPDATED_EVENT, getActiveGeminiApiKey, getUserDeepSeekApiKey, requestApiKeySetup } from '../services/apiKeyService';
import {
  CHAT_MODEL_UPDATED_EVENT,
  getAutoChatModelChain,
  getChatModelForPersona,
  isQuotaOrUnavailableError,
  markModelCooldown,
} from '../services/chatModelService';
import { getCachedLiveConfig } from '../services/liveConfigService';
import { getUserDisplayName, USER_NAME_UPDATED_EVENT } from '../services/profileNameService';
import { streamDeepSeekChat } from '../services/deepSeekClient';
import EktaClassroomBoard from './EktaClassroomBoard';
import { ektaClassroomController } from '../services/ektaClassroomEngine';
import AstroBirthDetailsPanel from './AstroBirthDetailsPanel';
import {
  AstroBirthDetails,
  formatBirthDetailsContext,
} from '../services/astroBirthVault';
import { formatAstroContextBlock } from '../services/astroKnowledgeBase';
import {
  finalizeAstroResponse,
  preCheckAstroInput,
} from '../services/astroSafetyGuard';
import {
  getPersonaDailyLimit,
  getPersonaRemainingQuota,
  recordPersonaMessageUsage,
} from '../services/usageLimitService';
import MarkdownRenderer from './MarkdownRenderer';
import MediaViewerModal from './MediaViewerModal';
import VoiceRecorder from './VoiceRecorder';
import VoiceNotePlayer from './VoiceNotePlayer';
import AttachmentSheet from './AttachmentSheet';
import VerifiedBadge from './VerifiedBadge';
import PersonaAvatar from './PersonaAvatar';

const springBubble = { type: 'spring' as const, stiffness: 420, damping: 28 };
const springButton = { type: 'spring' as const, stiffness: 480, damping: 26, mass: 0.7 };
import MessageActionsModal from './MessageActionsModal';
import ChatProfileDrawer from './ChatProfileDrawer';
import VideoCall from './VideoCall';
import MediaPreviewComposer from './MediaPreviewComposer';
import DepartmentIcon from './DepartmentIcon';

interface TextChatProps {
  onBack: () => void;
  onVoiceCall: () => void;
  onVideoCall?: () => void;
  onTogetherMode?: () => void;
  persona: Persona;
  group?: AiGroup;
  allPersonas?: Persona[];
  onSelectMember?: (member: Persona) => void;
  onDeleteGroup?: () => void;
  currentTime: Date;
}

const TextChat: React.FC<TextChatProps> = ({
  onBack,
  onVoiceCall,
  onVideoCall,
  onTogetherMode,
  persona,
  group,
  allPersonas = [],
  onSelectMember,
  onDeleteGroup,
  currentTime,
}) => {
  const isGroupChat = Boolean(group);
  const groupMembers = React.useMemo(() => {
    if (!group) return [] as Persona[];
    const ids = group.memberPersonaIds || [];
    return ids
      .map((id) => allPersonas.find((p) => p.id === id))
      .filter((p): p is Persona => Boolean(p));
  }, [group, allPersonas]);
  const [typingSpeakerName, setTypingSpeakerName] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'chat' | 'topics' | 'starred' | 'media' | 'board'>('chat');
  const [ektaBoardState, setEktaBoardState] = useState(() => ektaClassroomController.getState());
  useEffect(() => ektaClassroomController.subscribe(setEktaBoardState), []);
  const [isComposerExpanded, setIsComposerExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  
  const [showHeaderMenu, setShowHeaderMenu] = useState<boolean>(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // Active UI States
  const [activeReply, setActiveReply] = useState<ChatReplyTarget | null>(null);
  const [selectedMessageForAction, setSelectedMessageForAction] = useState<ChatMessage | null>(null);
  const [showAttachmentSheet, setShowAttachmentSheet] = useState<boolean>(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState<boolean>(false);
  const [isVideoCallActive, setIsVideoCallActive] = useState<boolean>(false);
  const [selectedMediaForViewer, setSelectedMediaForViewer] = useState<{ url: string; type: 'photo' | 'video'; name?: string; msg?: ChatMessage } | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<Array<{ url: string; file: File; type: MediaType }>>([]);
  const [mediaCaption, setMediaCaption] = useState<string>('');
  const [sendMediaError, setSendMediaError] = useState<string | null>(null);
  const [isVisionMode, setIsVisionMode] = useState<boolean>(false);
  const [astroBirthDetails, setAstroBirthDetails] = useState<AstroBirthDetails | null>(null);
  const [kundliModalOpenSignal, setKundliModalOpenSignal] = useState<number>(0);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState<boolean>(false);
  const [hasUnreadBelow, setHasUnreadBelow] = useState<boolean>(false);

  // Text-to-Speech (TTS) Speaking States
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [autoSpeakAI, setAutoSpeakAI] = useState<boolean>(() => {
    return localStorage.getItem('raoprime_auto_speak_ai') === 'true';
  });

  const toggleAutoSpeakAI = () => {
    const nextVal = !autoSpeakAI;
    setAutoSpeakAI(nextVal);
    localStorage.setItem('raoprime_auto_speak_ai', String(nextVal));
    if (!nextVal && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
  };

  // Strip Markdown/code/URL symbols for fast, natural speech synthesis
  const cleanMarkdownForSpeech = (text: string): string => {
    if (!text) return '';
    return text
      .replace(/```[\s\S]*?```/g, ' Code snippet omitted. ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#+\s?/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[-*+]\s+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const splitSpeechChunks = (text: string, maxLen = 170): string[] => {
    const sentences = text.split(/(?<=[.!?।])\s+/);
    const chunks: string[] = [];
    let current = '';
    for (const sentence of sentences) {
      if (!sentence) continue;
      if ((current + ' ' + sentence).trim().length <= maxLen) {
        current = (current + ' ' + sentence).trim();
      } else {
        if (current) chunks.push(current);
        if (sentence.length <= maxLen) {
          current = sentence;
        } else {
          // Split long clause safely on whitespace
          const words = sentence.split(/\s+/);
          let part = '';
          for (const w of words) {
            if ((part + ' ' + w).trim().length > maxLen && part) {
              chunks.push(part);
              part = w;
            } else {
              part = (part + ' ' + w).trim();
            }
          }
          current = part;
        }
      }
    }
    if (current) chunks.push(current);
    return chunks;
  };

  const ttsRunIdRef = useRef<number>(0);
  const cachedVoicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      cachedVoicesRef.current = window.speechSynthesis.getVoices();
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(prev => (prev === msg ? null : prev)), 2400);
  };

  // Reliable, fast, chunked Speak button (stable across mobile Chrome/Safari/desktop)
  const handleToggleSpeech = (msgId: string, rawText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Voice playback is unavailable in this browser.');
      return;
    }

    ttsRunIdRef.current += 1;
    const myRunId = ttsRunIdRef.current;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const textToSpeak = cleanMarkdownForSpeech(rawText);
    if (!textToSpeak) return;

    const chunks = splitSpeechChunks(textToSpeak);
    if (chunks.length === 0) return;

    const voices = cachedVoicesRef.current.length > 0
      ? cachedVoicesRef.current
      : window.speechSynthesis.getVoices();

    const pName = (persona.name || '').toLowerCase();
    const isFemale = pName.includes('mira') || pName.includes('ruhi') || pName.includes('ananya') || pName.includes('maya') || pName.includes('kavya') || pName.includes('priya') || pName.includes('tara') || pName.includes('riya');

    const preferredVoice = voices.find((v) => {
      const n = v.name.toLowerCase();
      if (!(v.lang.startsWith('en') || v.lang.startsWith('hi'))) return false;
      if (isFemale) {
        return n.includes('female') || n.includes('zira') || n.includes('samantha') || n.includes('google') || n.includes('heera') || n.includes('lekha');
      }
      return n.includes('male') || n.includes('david') || n.includes('alex') || n.includes('rishi') || n.includes('prabhat');
    }) || voices.find((v) => v.lang.startsWith('en-IN') || v.lang.startsWith('hi-IN'))
      || voices.find((v) => v.lang.startsWith('en') || v.lang.startsWith('hi'))
      || voices[0];

    setSpeakingMsgId(msgId);

    const speakNext = (idx: number) => {
      if (ttsRunIdRef.current !== myRunId) return;
      if (idx >= chunks.length) {
        setSpeakingMsgId(null);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(chunks[idx]);
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 1.02;
      utterance.pitch = 1.0;
      utterance.onend = () => speakNext(idx + 1);
      utterance.onerror = () => {
        if (ttsRunIdRef.current === myRunId) setSpeakingMsgId(null);
      };
      window.speechSynthesis.speak(utterance);
    };

    speakNext(0);
  };

  // Stop speech when component unmounts
  useEffect(() => {
    return () => {
      ttsRunIdRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const isUserScrolledUpRef = useRef<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const loadedPersonaIdRef = useRef<string | null>(null);

  // Load messages on mount & listen for live updates
  useEffect(() => {
    let mounted = true;
    const targetPersonaId = persona.id;
    loadedPersonaIdRef.current = null;
    setMessagesLoaded(false);
    setMessages([]);

    const fetchMessages = async () => {
      const stored = await getConversation(targetPersonaId);
      if (mounted) {
        if (stored && stored.length > 0) {
          setMessages(stored);
          console.log(`[Memory] Loaded ${stored.length} messages for ${persona.name}`);
          console.log(`[Memory] Injecting ${Math.min(stored.length, 30)} recent messages into TextChat`);
          setTimeout(() => scrollToBottom(false, true), 100);
        } else {
          setMessages([]);
        }
        loadedPersonaIdRef.current = targetPersonaId;
        setMessagesLoaded(true);
      }
    };
    fetchMessages();

    const handleExternalUpdate = async () => {
      const stored = await getConversation(targetPersonaId);
      if (mounted && stored) {
        setMessages(stored);
      }
    };

    window.addEventListener('raoprime_messages_updated', handleExternalUpdate);

    return () => {
      mounted = false;
      window.removeEventListener('raoprime_messages_updated', handleExternalUpdate);
    };
  }, [persona.id]);

  // Save messages to storage whenever they change
  useEffect(() => {
    if (messagesLoaded && loadedPersonaIdRef.current === persona.id) {
      saveMessages(persona.id, messages);
    }
  }, [messages, persona.id, messagesLoaded]);

  // Load unsent draft for this persona
  useEffect(() => {
    const savedDraft = localStorage.getItem(`raoprime_draft_${persona.id}`);
    setInput(savedDraft || '');
  }, [persona.id]);

  // Save draft on input change
  const handleInputChange = (text: string) => {
    setInput(text);
    if (text.trim()) {
      localStorage.setItem(`raoprime_draft_${persona.id}`, text);
    } else {
      localStorage.removeItem(`raoprime_draft_${persona.id}`);
    }
  };

  // Initialize Fast Gemini Chat Session (modes removed for instant low-latency responses)
  useEffect(() => {
    const onRefreshSession = () => setSessionKey((k) => k + 1);
    window.addEventListener(API_KEY_UPDATED_EVENT, onRefreshSession);
    window.addEventListener(USER_NAME_UPDATED_EVENT, onRefreshSession);
    window.addEventListener(CHAT_MODEL_UPDATED_EVENT, onRefreshSession);
    return () => {
      window.removeEventListener(API_KEY_UPDATED_EVENT, onRefreshSession);
      window.removeEventListener(USER_NAME_UPDATED_EVENT, onRefreshSession);
      window.removeEventListener(CHAT_MODEL_UPDATED_EVENT, onRefreshSession);
    };
  }, []);

  useEffect(() => {
    if (!messagesLoaded) return;
    const initChat = () => {
      const apiKey = getActiveGeminiApiKey();
      const ai = new GoogleGenAI({ apiKey });

      const liveCfg = getCachedLiveConfig();
      const model = getChatModelForPersona(persona.id, liveCfg.textModels);
      const userName = getUserDisplayName();
      const userNameDirective = userName
        ? `\n--- USER NAME ---\nThe user's name is ${userName}. Address them naturally by name when appropriate.\n`
        : '';

      const behaviorDirectives = persona.behavior ? `
--- PERSONA BEHAVIORAL DIRECTIVES ---
Speaking Style: ${persona.behavior.speakingStyle || 'Natural'}
Verbosity: ${persona.behavior.verbosity || 'short'} (Keep casual remarks lightweight and natural)
Formality: ${persona.behavior.formality || 'casual'}
Rule: Never use generic assistant bot phrases like "How can I assist you today?". Talk naturally like a real human.
` : '';

      const config: any = {
        systemInstruction: `${persona.systemInstruction}${userNameDirective}\n\n${behaviorDirectives}\n\n${SIGNATURE_PERSONALITY_RULE}`,
      };
      if (model.startsWith('gemini-3')) {
        config.thinkingConfig = { thinkingLevel: 'minimal' };
      }

      if (persona.useSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      // Reconstruct Gemini History with full multimodal attachments, document text context, and call logs
      const history = messages
        .filter(m => m.role === 'user' || m.role === 'model')
        .map(m => {
          const parts: any[] = [];

          // Image inline data if stored
          if (m.base64Data && (m.mediaType === 'photo' || m.mimeType?.startsWith('image/'))) {
            parts.push({
              inlineData: {
                mimeType: m.mimeType || 'image/jpeg',
                data: m.base64Data
              }
            });
          }

          // Document context or attached files
          if (m.attachmentContext) {
            parts.push({ text: m.attachmentContext });
          }

          // Sub-attachments
          if (m.attachments && m.attachments.length > 0) {
            m.attachments.forEach(att => {
              if (att.base64Data && att.type === 'photo') {
                parts.push({
                  inlineData: {
                    mimeType: att.mimeType || 'image/jpeg',
                    data: att.base64Data
                  }
                });
              }
              if (att.attachmentContext) {
                parts.push({ text: att.attachmentContext });
              }
            });
          }

          // Primary message text
          const textContent = m.text || (m.mediaName ? `[Uploaded File: ${m.mediaName}]` : 'Attached Media');
          parts.push({ text: textContent });

          return {
            role: m.role,
            parts
          };
        });

      const chat = ai.chats.create({
        model,
        config,
        history,
      });
      setChatSession(chat);
    };

    initChat();
  }, [persona, messagesLoaded, sessionKey]);

  // Lock-free Auto-scroll logic
  const scrollToBottom = (smooth = true, force = false) => {
    if (force) {
      isUserScrolledUpRef.current = false;
      setShowScrollBottomBtn(false);
      setHasUnreadBelow(false);
    }

    if (!chatContainerRef.current) return;

    if (smooth) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    if (!isUserScrolledUpRef.current) {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    } else {
      setHasUnreadBelow(true);
    }
  }, [messages, isLoading]);

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    const isUp = distanceToBottom > 120;

    if (!isUp) {
      isUserScrolledUpRef.current = false;
      setShowScrollBottomBtn(false);
      setHasUnreadBelow(false);
    } else {
      isUserScrolledUpRef.current = true;
      setShowScrollBottomBtn(true);
    }
  };

  // Convert File to base64 for Gemini Vision
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = error => reject(error);
    });
  };

  // Process attachment file to get base64 and text context
  const processAttachmentFile = async (att: { file: File; type: MediaType }) => {
    const b64 = await fileToBase64(att.file);
    let textContent = '';
    
    // Read text/code/document files directly if possible
    if (
      att.file.type.startsWith('text/') ||
      att.file.name.endsWith('.txt') ||
      att.file.name.endsWith('.csv') ||
      att.file.name.endsWith('.json') ||
      att.file.name.endsWith('.md')
    ) {
      try {
        textContent = await att.file.text();
      } catch (e) {
        console.warn("Could not read document text:", e);
      }
    }

    return {
      b64,
      textContent,
      mimeType: att.file.type || (att.type === 'photo' ? 'image/jpeg' : 'application/octet-stream')
    };
  };

  // Send Text or Multimodal Prompt
  const handleSendPrompt = async (
    textToSend: string,
    attachmentsToSend = pendingAttachments,
    replyToPass = activeReply
  ) => {
    if ((!textToSend.trim() && attachmentsToSend.length === 0) || !chatSession || isLoading) return;

    const deepSeekKey = getUserDeepSeekApiKey();
    const needsGeminiKey = isGroupChat
      ? !getActiveGeminiApiKey()
      : (persona.modelProvider !== 'deepseek' || !deepSeekKey);
    if (isGroupChat ? (!getActiveGeminiApiKey() && !deepSeekKey) : (needsGeminiKey && !getActiveGeminiApiKey())) {
      requestApiKeySetup('Add your personal Gemini API key to chat with specialists.');
      return;
    }

    if (!isGroupChat) {
      const dailyLimit = getPersonaDailyLimit(persona);
      const remainingBeforeSend = getPersonaRemainingQuota(persona);
      if (remainingBeforeSend <= 0) {
        setMessages(prev => [...prev, {
          id: `limit_${Date.now()}`,
          role: 'model',
          text: `Daily limit reached for ${persona.name} (${dailyLimit}/day). Switch to Dark Master (120/day limit) or try again tomorrow!`,
          timestamp: new Date(),
          status: 'failed'
        }]);
        return;
      }
      recordPersonaMessageUsage(persona.id);
    }

    // Save copy in case sending fails
    const savedAttachments = [...attachmentsToSend];
    const savedCaption = textToSend;

    // Clear input & states
    const promptText = textToSend.trim();
    setInput('');
    localStorage.removeItem(`raoprime_draft_${persona.id}`);
    setPendingAttachments([]);
    setMediaCaption('');
    setSendMediaError(null);
    setActiveReply(null);
    setIsVisionMode(false);
    setIsLoading(true);

    // If editing existing user message
    if (editingMessage) {
      setMessages(prev => prev.map(m => m.id === editingMessage.id ? { ...m, text: promptText, isEdited: true } : m));
      setEditingMessage(null);
      setIsLoading(false);
      return;
    }

    // Process all attachments into durable base64 and document context
    const processedAttachments = await Promise.all(
      attachmentsToSend.map(async att => {
        const processed = await processAttachmentFile(att);
        return {
          url: att.url,
          type: att.type,
          name: att.file.name,
          size: `${(att.file.size / (1024 * 1024)).toFixed(1)} MB`,
          base64Data: processed.b64,
          mimeType: processed.mimeType,
          attachmentContext: processed.textContent ? `[Attached Document (${att.file.name}) Content]:\n${processed.textContent}` : undefined
        };
      })
    );

    // Build user ChatMessage
    const userMsgId = Date.now().toString();
    const primaryAttachment = processedAttachments[0];

    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: promptText,
      timestamp: new Date(),
      status: 'sending',
      replyTo: replyToPass || undefined,
      mediaType: primaryAttachment?.type,
      mediaUrl: primaryAttachment?.url,
      mediaName: primaryAttachment?.name,
      mediaSize: primaryAttachment?.size,
      base64Data: primaryAttachment?.base64Data,
      mimeType: primaryAttachment?.mimeType,
      attachmentContext: primaryAttachment?.attachmentContext,
      attachments: processedAttachments.length > 0 ? processedAttachments : undefined,
    };

    setMessages(prev => [...prev, userMsg]);
    scrollToBottom(true, true);

    // Simulate message delivery state progression
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'sent' } : m));
    }, 400);

    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'delivered' } : m));
    }, 800);

    if (persona.id === 'astro_baba') {
      const astroGuard = preCheckAstroInput(promptText || 'Hello');
      if (!astroGuard.allowed && astroGuard.safeResponse) {
        setMessages(prev => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: astroGuard.safeResponse,
            timestamp: new Date(),
            status: 'read',
          }
        ]);
        setIsLoading(false);
        return;
      }
    }

    const botMsgId = (Date.now() + 1).toString();

    if (isGroupChat && group) {
      try {
        const finalPromptText = promptText || (processedAttachments.length > 0
          ? `Please examine the attached ${processedAttachments.map(a => a.name).join(', ')} and share each perspective.`
          : 'Hello team!');
        const membersPool = groupMembers.length > 0 ? groupMembers : [persona];
        const responders = selectGroupResponders(membersPool, finalPromptText, messages.length, 3);
        const userName = getUserDisplayName();
        const liveCfg = getCachedLiveConfig();
        const groupModelChain = getAutoChatModelChain(liveCfg.textModels);
        const geminiKey = getActiveGeminiApiKey();
        const rosterSummary = membersPool.map((m) => `${m.name} (${m.role})`).join(', ');
        let runningMsgs: ChatMessage[] = [...messages, userMsg];

        for (let rIdx = 0; rIdx < responders.length; rIdx++) {
          const speaker = responders[rIdx];
          setTypingSpeakerName(speaker.name);

          if (speaker.id === 'astro_baba') {
            const astroGuard = preCheckAstroInput(finalPromptText);
            if (!astroGuard.allowed && astroGuard.safeResponse) {
              const blockedMsg: ChatMessage = {
                id: `${Date.now()}_${speaker.id}`,
                role: 'model',
                senderId: speaker.id,
                senderName: speaker.name,
                text: astroGuard.safeResponse,
                timestamp: new Date(),
                status: 'read',
              };
              runningMsgs = [...runningMsgs, blockedMsg];
              setMessages(prev => [...prev, blockedMsg]);
              continue;
            }
          }

          const turnMsgId = `${Date.now()}_${speaker.id}_${rIdx}`;
          const placeholderMsg: ChatMessage = {
            id: turnMsgId,
            role: 'model',
            senderId: speaker.id,
            senderName: speaker.name,
            text: '',
            timestamp: new Date(),
            status: 'sending',
            statusText: `${speaker.name} is replying...`,
          };
          setMessages(prev => [...prev, placeholderMsg]);
          scrollToBottom(true, true);

          const groupSysPrompt = `${speaker.systemInstruction}\n\n${SIGNATURE_PERSONALITY_RULE}\n\n--- MULTI-EXPERT GROUP CHAT ---\nGroup Name: "${group.name}" (${group.description})\nMembers: ${rosterSummary}\nUser Name: "${userName || 'Friend'}"\nSpeak strictly as ${speaker.name} ONLY. Keep it crisp (2-4 natural human sentences), react smoothly to earlier speakers if relevant, and NEVER start with "${speaker.name}:".`;

          let outgoingTurnPrompt = finalPromptText;
          if (speaker.id === 'astro_baba') {
            const astroExtras = [formatBirthDetailsContext(astroBirthDetails), formatAstroContextBlock(finalPromptText)]
              .filter(Boolean)
              .join('\n');
            if (astroExtras) outgoingTurnPrompt = `${finalPromptText}\n\n${astroExtras}`;
          }

          const priorHistoryForTurn = runningMsgs.filter((m) => m.id !== userMsg.id && m.text.trim().length > 0);
          let turnText = '';
          const canDeepSeek = speaker.modelProvider === 'deepseek' && Boolean(deepSeekKey) && processedAttachments.length === 0;

          if (canDeepSeek) {
            const formattedDsHistory = priorHistoryForTurn.map((m) => ({
              ...m,
              text: m.role === 'model' && m.senderName ? `[${m.senderName}]: ${m.text}` : m.text,
            }));
            turnText = await streamDeepSeekChat({
              apiKey: deepSeekKey,
              systemInstruction: groupSysPrompt,
              history: formattedDsHistory,
              userText: outgoingTurnPrompt,
              onChunk: (partial) => {
                setMessages(prev => prev.map(m => m.id === turnMsgId ? { ...m, text: partial, status: 'delivered' } : m));
              },
            });
          } else {
            const ai = new GoogleGenAI({ apiKey: geminiKey });
            const contentsHistory = priorHistoryForTurn.slice(-14).map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.role === 'model' && m.senderName ? `[${m.senderName}]: ${m.text}` : m.text }],
            }));
            const currentParts: any[] = [];
            processedAttachments.forEach(att => {
              if (att.base64Data && att.type === 'photo') {
                currentParts.push({ inlineData: { mimeType: att.mimeType || 'image/jpeg', data: att.base64Data } });
              }
              if (att.attachmentContext) currentParts.push({ text: att.attachmentContext });
            });
            currentParts.push({ text: outgoingTurnPrompt });

            let sentOk = false;
            let lastGroupErr: unknown = null;
            for (const candidateModel of groupModelChain) {
              try {
                const result = await ai.models.generateContentStream({
                  model: candidateModel,
                  config: { systemInstruction: groupSysPrompt },
                  contents: [...contentsHistory, { role: 'user', parts: currentParts }],
                });
                turnText = '';
                for await (const chunk of result) {
                  const t = chunk.text;
                  if (t) {
                    turnText += t;
                    setMessages(prev => prev.map(m => m.id === turnMsgId ? { ...m, text: turnText, status: 'delivered' } : m));
                  }
                }
                sentOk = true;
                break;
              } catch (mErr) {
                lastGroupErr = mErr;
                if (isQuotaOrUnavailableError(mErr)) {
                  markModelCooldown(candidateModel, mErr);
                  continue;
                }
                throw mErr;
              }
            }
            if (!sentOk && lastGroupErr) throw lastGroupErr;
          }

          const prefixRegex = new RegExp(`^\\*?\\*?${speaker.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\*?\\*?:\\s*`, 'i');
          let cleanedTurn = turnText.replace(prefixRegex, '').trim() || 'Point noted!';
          if (speaker.id === 'astro_baba') {
            cleanedTurn = finalizeAstroResponse(finalPromptText, cleanedTurn);
          }

          const finalizedMsg: ChatMessage = {
            ...placeholderMsg,
            text: cleanedTurn,
            status: 'read',
          };
          runningMsgs = [...runningMsgs, finalizedMsg];
          setMessages(prev => prev.map(m => m.id === turnMsgId ? finalizedMsg : m));
        }

        setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'read' } : m));
      } catch (err: any) {
        const errMsg = err?.toString().toLowerCase().includes('quota')
          ? 'Quota exceeded. Please wait a moment.'
          : 'Group message failed. Please check your API key and try again.';
        setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'failed' } : m));
        setMessages(prev => [...prev, {
          id: `grp_err_${Date.now()}`,
          role: 'model',
          senderId: groupMembers[0]?.id,
          senderName: groupMembers[0]?.name || group.name,
          text: errMsg,
          timestamp: new Date(),
          status: 'failed',
        }]);
      } finally {
        setTypingSpeakerName(null);
        setIsLoading(false);
      }
      return;
    }

    try {
      let statusText = persona.id === 'astro_baba' ? 'बाबा विचार कर रहे हैं...' : 'Typing...';
      if (attachmentsToSend.length > 0) {
        const hasPhoto = attachmentsToSend.some(a => a.type === 'photo');
        const hasDoc = attachmentsToSend.some(a => a.type === 'document');
        if (hasPhoto) statusText = 'Reading photo...';
        else if (hasDoc) statusText = 'Reading document...';
        else statusText = 'Reading attachment...';
      } else if (persona.useThinking && persona.id !== 'astro_baba') {
        statusText = 'Thinking...';
      }

      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: new Date(),
        status: 'sending',
        statusText
      }]);

      let fullText = '';
      let collectedGroundingMetadata: any = null;

      // Construct Multimodal Message Payload Parts for Chat Session
      const messageParts: any[] = [];

      processedAttachments.forEach(att => {
        if (att.base64Data && att.type === 'photo') {
          messageParts.push({
            inlineData: {
              mimeType: att.mimeType || 'image/jpeg',
              data: att.base64Data
            }
          });
        }
        if (att.attachmentContext) {
          messageParts.push({ text: att.attachmentContext });
        }
      });

      const finalPromptText = promptText || (processedAttachments.length > 0
        ? `Please examine the attached ${processedAttachments.map(a => a.name).join(', ')} in detail and respond according to your persona.`
        : "Hello!");

      const astroContextAddendum = persona.id === 'astro_baba'
        ? [
            formatBirthDetailsContext(astroBirthDetails),
            formatAstroContextBlock(finalPromptText),
          ]
            .filter(Boolean)
            .join('\n')
        : '';

      const outgoingPromptText = astroContextAddendum
        ? `${finalPromptText}\n\n${astroContextAddendum}`
        : finalPromptText;

      messageParts.push({ text: outgoingPromptText });

      const promptForStream = outgoingPromptText;

      const canUseDeepSeek =
        persona.modelProvider === 'deepseek' &&
        Boolean(deepSeekKey) &&
        processedAttachments.length === 0;

      if (canUseDeepSeek) {
        const userName = getUserDisplayName();
        const dsSystemPrompt = `${persona.systemInstruction}${userName ? `\n--- USER NAME ---\nThe user's name is ${userName}.` : ''}\n\n${SIGNATURE_PERSONALITY_RULE}`;
        try {
          fullText = await streamDeepSeekChat({
            apiKey: deepSeekKey,
            systemInstruction: dsSystemPrompt,
            history: messages,
            userText: promptForStream,
            onChunk: (partial) => {
              setMessages(prev => prev.map(msg =>
                msg.id === botMsgId
                  ? { ...msg, text: partial, status: 'delivered' }
                  : msg
              ));
            },
          });
        } catch (dsErr) {
          if (!getActiveGeminiApiKey()) throw dsErr;
          const result = await chatSession.sendMessageStream({ message: messageParts });
          for await (const chunk of result) {
            const c = chunk as GenerateContentResponse;
            if (c.text) {
              fullText += c.text;
              setMessages(prev => prev.map(msg =>
                msg.id === botMsgId ? { ...msg, text: fullText, status: 'delivered' } : msg
              ));
            }
          }
        }
      } else {
        // Automatic High-Quota Gemini failover: silently rotates models if quota (429) or 404 hits
        const liveCfg = getCachedLiveConfig();
        const modelChain = getAutoChatModelChain(liveCfg.textModels);
        let streamedOk = false;
        let lastErr: unknown = null;

        // First try active chatSession on primary healthy model
        try {
          const result = await chatSession.sendMessageStream({ message: messageParts });
          for await (const chunk of result) {
            const c = chunk as GenerateContentResponse;
            const text = c.text;
            if (c.candidates?.[0]?.groundingMetadata) {
              collectedGroundingMetadata = c.candidates[0].groundingMetadata;
            }
            if (text) {
              fullText += text;
              setMessages(prev => prev.map(msg =>
                msg.id === botMsgId
                  ? {
                      ...msg,
                      text: fullText,
                      groundingMetadata: collectedGroundingMetadata || msg.groundingMetadata,
                      status: 'delivered'
                    }
                  : msg
              ));
            }
          }
          streamedOk = true;
        } catch (primaryErr) {
          lastErr = primaryErr;
          if (!isQuotaOrUnavailableError(primaryErr)) throw primaryErr;
          markModelCooldown(modelChain[0] || 'gemini-3.5-flash-lite', primaryErr);
        }

        if (!streamedOk) {
          const fallbackAi = new GoogleGenAI({ apiKey: getActiveGeminiApiKey() });
          const userName = getUserDisplayName();
          const sysInstr = `${persona.systemInstruction}${userName ? `\n--- USER NAME ---\nThe user's name is ${userName}. Address them naturally by name when appropriate.\n` : ''}\n\n${SIGNATURE_PERSONALITY_RULE}`;
          const priorHistory = messages
            .filter(m => m.role === 'user' || m.role === 'model')
            .slice(-16)
            .map(m => ({
              role: m.role,
              parts: [{ text: m.text || (m.mediaName ? `[Uploaded File: ${m.mediaName}]` : 'Attached Media') }],
            }));

          const remainingModels = getAutoChatModelChain(liveCfg.textModels);
          for (const candidateModel of remainingModels) {
            try {
              const fbChat = fallbackAi.chats.create({
                model: candidateModel,
                config: {
                  systemInstruction: sysInstr,
                  ...(persona.useSearch ? { tools: [{ googleSearch: {} }] } : {}),
                },
                history: priorHistory,
              });
              fullText = '';
              const fbResult = await fbChat.sendMessageStream({ message: messageParts });
              for await (const chunk of fbResult) {
                const c = chunk as GenerateContentResponse;
                if (c.candidates?.[0]?.groundingMetadata) {
                  collectedGroundingMetadata = c.candidates[0].groundingMetadata;
                }
                if (c.text) {
                  fullText += c.text;
                  setMessages(prev => prev.map(msg =>
                    msg.id === botMsgId
                      ? {
                          ...msg,
                          text: fullText,
                          groundingMetadata: collectedGroundingMetadata || msg.groundingMetadata,
                          status: 'delivered'
                        }
                      : msg
                  ));
                }
              }
              setChatSession(fbChat);
              streamedOk = true;
              break;
            } catch (fbErr) {
              lastErr = fbErr;
              if (isQuotaOrUnavailableError(fbErr)) {
                markModelCooldown(candidateModel, fbErr);
                continue;
              }
              throw fbErr;
            }
          }
          if (!streamedOk && lastErr) throw lastErr;
        }
      }

      // Apply deterministic Vedic safety guard + mandatory disclaimer for Astro Baba
      if (persona.id === 'astro_baba' && fullText.trim()) {
        const guardedText = finalizeAstroResponse(finalPromptText, fullText);
        if (guardedText !== fullText) {
          fullText = guardedText;
          setMessages(prev => prev.map(msg =>
            msg.id === botMsgId ? { ...msg, text: guardedText, status: 'delivered' } : msg
          ));
        }
      }

      // Mark user message as read by AI
      setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'read' } : m));

    } catch (error: any) {
      if (!(error?.toString().includes('429') || error?.toString().toLowerCase().includes('quota'))) { console.error("Error sending message:", error); }

      let errorMessage = "Message failed to send. Please try again.";
      const errStr = error?.toString() || '';
      if (errStr.includes('429') || errStr.toLowerCase().includes('quota')) {
        errorMessage = "Quota exceeded. Please wait a moment.";
      }

      if (savedAttachments.length > 0) {
        setPendingAttachments(savedAttachments);
        setMediaCaption(savedCaption);
        setSendMediaError(errorMessage);
      }

      setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'failed' } : m));
      setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: errorMessage, status: 'failed' } : m));
    } finally {
      setIsLoading(false);
    }
  };

  // Send Voice Note
  const handleSendVoiceNote = (audioBlob: Blob, durationSeconds: number) => {
    setIsRecordingVoice(false);
    const audioUrl = URL.createObjectURL(audioBlob);
    const mins = Math.floor(durationSeconds / 60);
    const secs = durationSeconds % 60;
    const durFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    const voiceMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: 'Voice Note',
      timestamp: new Date(),
      status: 'read',
      mediaType: 'voice',
      mediaUrl: audioUrl,
      mediaDuration: durFormatted,
    };

    setMessages(prev => [...prev, voiceMsg]);
    scrollToBottom(true, true);

    // Automatically trigger AI voice response transcription/reply
    handleSendPrompt("I just sent you a voice note. Please acknowledge and respond accordingly.");
  };

  // Handle selected files from AttachmentSheet
  const handleSelectFiles = (files: File[], isVision = false) => {
    const newAttachments = files.map(file => {
      let type: MediaType = 'document';
      if (file.type.startsWith('image/')) type = 'photo';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'voice';

      return {
        url: URL.createObjectURL(file),
        file,
        type
      };
    });

    setPendingAttachments(prev => [...prev, ...newAttachments]);
    if (isVision) setIsVisionMode(true);
  };

  // Jump to specific message
  const jumpToMessage = (msgId: string) => {
    setHighlightedMsgId(msgId);
    const elem = document.getElementById(`msg-${msgId}`);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => setHighlightedMsgId(null), 2500);
    }
  };

  // Stop active AI generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
  };

  // Date Separator Helper
  const formatDateSeparator = (date: Date | number) => {
    const now = new Date();
    const d = new Date(date);
    if (d.toDateString() === now.toDateString()) return 'Today';
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Shared VerifiedBadge imported from ./VerifiedBadge

  return (
    <div className="apple-glass-chat-bg flex flex-col h-full w-full bg-[var(--bg-app)] text-[var(--text-primary)] relative overflow-hidden font-sans select-none">
      {toastNotice && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] shadow-xl animate-ios-scale-in">
          {toastNotice}
        </div>
      )}

      {/* Media Viewer Lightbox Modal */}
      {selectedMediaForViewer && (
        <MediaViewerModal
          mediaUrl={selectedMediaForViewer.url}
          mediaType={selectedMediaForViewer.type}
          mediaName={selectedMediaForViewer.name}
          senderName={selectedMediaForViewer.msg?.role === 'user' ? 'You' : persona.name}
          timestamp={selectedMediaForViewer.msg?.timestamp}
          isStarred={selectedMediaForViewer.msg?.isStarred}
          onClose={() => setSelectedMediaForViewer(null)}
          onReply={() => selectedMediaForViewer.msg && setActiveReply({
            id: selectedMediaForViewer.msg.id,
            senderName: selectedMediaForViewer.msg.role === 'user' ? 'You' : persona.name,
            text: selectedMediaForViewer.msg.text,
            mediaType: selectedMediaForViewer.type,
            mediaUrl: selectedMediaForViewer.url
          })}
          onStarToggle={() => {
            if (selectedMediaForViewer.msg) {
              const msgId = selectedMediaForViewer.msg.id;
              setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isStarred: !m.isStarred } : m));
            }
          }}
          onDelete={() => {
            if (selectedMediaForViewer.msg) {
              const msgId = selectedMediaForViewer.msg.id;
              setMessages(prev => prev.filter(m => m.id !== msgId));
              setSessionKey(k => k + 1);
            }
          }}
        />
      )}

      {/* Context Action Menu Modal */}
      {selectedMessageForAction && (
        <MessageActionsModal
          message={selectedMessageForAction}
          onClose={() => setSelectedMessageForAction(null)}
          onReply={msg => setActiveReply({
            id: msg.id,
            senderName: msg.role === 'user' ? 'You' : persona.name,
            text: msg.text,
            mediaType: msg.mediaType,
            mediaUrl: msg.mediaUrl
          })}
          onCopy={text => navigator.clipboard.writeText(text)}
          onReact={(msgId, emoji) => {
            setMessages(prev => prev.map(m => {
              if (m.id === msgId) {
                const current = { ...(m.reactions || {}) };
                current[emoji] = (current[emoji] || 0) + 1;
                return { ...m, reactions: current };
              }
              return m;
            }));
          }}
          onStarToggle={msgId => {
            setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isStarred: !m.isStarred } : m));
          }}
          onForward={msg => {
            navigator.clipboard?.writeText(msg.text).catch(() => {});
            showToast('Message copied for forwarding');
          }}
          onDelete={msgId => {
            setMessages(prev => prev.filter(m => m.id !== msgId));
            setSessionKey(k => k + 1);
          }}
          onEdit={msg => {
            setEditingMessage(msg);
            setInput(msg.text);
          }}
          onSpeakText={msg => handleToggleSpeech(msg.id, msg.text)}
          isSpeaking={speakingMsgId === selectedMessageForAction.id}
          onRegenerate={() => {
            setMessages(prev => prev.filter(m => m.id !== selectedMessageForAction.id));
            handleSendPrompt("Please regenerate your previous response with deeper detail.");
          }}
          onExplainSimply={msg => {
            handleSendPrompt(`Please explain this in very simple, easy-to-understand terms: "${msg.text.slice(0, 300)}"`);
          }}
          onMakeShorter={msg => {
            handleSendPrompt(`Please summarize this key point briefly in 2 bullet points: "${msg.text.slice(0, 300)}"`);
          }}
          onContinue={() => {
            handleSendPrompt("Please continue where you left off.");
          }}
        />
      )}

      {/* Attachment Sheet Drawer */}
      {showAttachmentSheet && (
        <AttachmentSheet
          onSelectFiles={handleSelectFiles}
          onClose={() => setShowAttachmentSheet(false)}
        />
      )}

      {/* Chat Profile Drawer */}
      {showProfileDrawer && (
        <ChatProfileDrawer
          persona={persona}
          group={group}
          groupMembers={groupMembers}
          messages={messages}
          onClose={() => setShowProfileDrawer(false)}
          onStartVoiceCall={onVoiceCall}
          onStartVideoCall={onVideoCall || onVoiceCall}
          onStartTogetherMode={onTogetherMode}
          onJumpToMessage={jumpToMessage}
          onSelectMember={onSelectMember}
          onDeleteGroup={onDeleteGroup}
          onBookAppointment={() => {
            handleSendPrompt(`I would like to book an appointment at ${persona.clinicProfile?.name || 'your clinic'}. Please share available slots and confirm consultation & sample collection options.`);
          }}
        />
      )}

      {/* Chat Header (Clean v3.0 Bar: Back, Compact DP, Name, Large Video / Voice / Three-Line Menu) */}
      <div className="flex items-center justify-between px-2.5 md:px-4 min-h-[calc(64px+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] ios-glass z-30 sticky top-0 border-b border-[var(--border-subtle)] shrink-0">
        <div className="flex items-center gap-1.5 min-w-0 flex-1 pr-2">
          <button
            onClick={onBack}
            className="w-11 h-11 -ml-1 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors ios-press shrink-0 lg:hidden"
            aria-label="Back"
          >
            <ArrowLeft className="w-[22px] h-[22px]" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => setShowProfileDrawer(true)}
            className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1 text-left group"
          >
            <div className="shrink-0">
              {isGroupChat && groupMembers.length > 0 ? (
                <div className="flex items-center -space-x-2">
                  {groupMembers.slice(0, 3).map((m) => (
                    <img
                      key={m.id}
                      src={m.avatar}
                      onError={(e) => {
                        if (m.fallbackAvatar) e.currentTarget.src = m.fallbackAvatar;
                      }}
                      alt={m.name}
                      className="w-7 h-7 rounded-full object-cover border-2 border-[var(--bg-surface)]"
                    />
                  ))}
                </div>
              ) : (
                <PersonaAvatar
                  persona={persona}
                  sizeClass="w-9 h-9"
                  showOnlineDot
                  dotClass="w-2.5 h-2.5 bottom-0 right-0"
                />
              )}
            </div>

            <div className="flex flex-col justify-center min-w-0 flex-1">
              <h3 className={`font-display font-bold text-[var(--text-primary)] text-[16px] leading-tight flex items-center gap-1 truncate transition-colors ${!isGroupChat && persona.badgeTier === 'gold' ? 'group-hover:text-amber-400' : 'group-hover:text-[var(--accent-primary)]'}`}>
                <span className="truncate">{isGroupChat ? group?.name : persona.name}</span>
                {!isGroupChat && persona.isVerified && (
                  <VerifiedBadge
                    size="w-3.5 h-3.5"
                    variant={persona.badgeTier === 'gold' ? 'gold' : 'blue'}
                  />
                )}
              </h3>
              <p className={`text-[12px] font-medium leading-tight mt-0.5 truncate ${!isGroupChat && persona.badgeTier === 'gold' ? 'text-amber-400/90' : 'text-[var(--text-secondary)]'}`}>
                {isLoading ? (
                  <span className={persona.id === 'astro_baba' ? 'text-amber-400 font-medium' : 'text-emerald-500 font-medium'}>
                    {isGroupChat && typingSpeakerName
                      ? `${typingSpeakerName} typing...`
                      : persona.id === 'astro_baba'
                      ? 'विचार कर रहे हैं...'
                      : 'typing...'}
                  </span>
                ) : isGroupChat ? (
                  `${groupMembers.length} members`
                ) : (
                  persona.role
                )}
              </p>
            </div>
          </button>
        </div>

        {/* Right Action Cluster: Large Video, Voice & Three-Line Menu */}
        <div className="flex items-center gap-1 shrink-0">
          {!isGroupChat && (
            <>
              <button
                onClick={onVideoCall || onVoiceCall}
                title="Video Call"
                aria-label="Video Call"
                className="w-11 h-11 rounded-full bg-[var(--bg-input)]/70 hover:bg-blue-500/15 text-[var(--text-primary)] hover:text-blue-400 border border-[var(--border-subtle)] flex items-center justify-center transition-colors ios-press"
              >
                <Video className="w-[22px] h-[22px]" strokeWidth={2.05} />
              </button>

              <button
                onClick={onVoiceCall}
                title="Voice Call"
                aria-label="Voice Call"
                className="w-11 h-11 rounded-full bg-[var(--bg-input)]/70 hover:bg-emerald-500/15 text-[var(--text-primary)] hover:text-emerald-400 border border-[var(--border-subtle)] flex items-center justify-center transition-colors ios-press"
              >
                <Phone className="w-[21px] h-[21px]" strokeWidth={2.05} />
              </button>
            </>
          )}

          {/* Three-Line Menu (Contact Info, Search, Auto Voice Read) */}
          <div className="relative">
            <button
              onClick={() => setShowHeaderMenu((prev) => !prev)}
              title="Menu"
              aria-label="Menu"
              className="w-11 h-11 rounded-full bg-[var(--bg-input)]/70 hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] flex items-center justify-center transition-colors ios-press"
            >
              <Menu className="w-[22px] h-[22px]" strokeWidth={2.1} />
            </button>

            {showHeaderMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowHeaderMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-60 bg-[var(--bg-elevated)] border border-[var(--border-strong)] rounded-2xl p-1.5 shadow-2xl z-50 text-[13px]">
                  <button
                    onClick={() => { setShowProfileDrawer(true); setShowHeaderMenu(false); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <Info className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.9} />
                    <span className="font-medium">Contact Info</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowSearch((prev) => !prev);
                      if (showSearch) setSearchQuery('');
                      setShowHeaderMenu(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <Search className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.9} />
                    <span className="font-medium">{showSearch ? 'Hide Search' : 'Search Messages'}</span>
                  </button>

                  <button
                    onClick={() => { toggleAutoSpeakAI(); setShowHeaderMenu(false); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      {autoSpeakAI ? (
                        <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.9} />
                      ) : (
                        <VolumeX className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.9} />
                      )}
                      Auto Voice Read
                    </span>
                    <span className={`text-[12px] font-semibold px-2 py-0.5 rounded-full ${
                      autoSpeakAI ? 'bg-[var(--accent-light)] text-[var(--accent-primary)]' : 'bg-[var(--bg-input)] text-[var(--text-muted)]'
                    }`}>
                      {autoSpeakAI ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <div className="my-1.5 border-t border-[var(--border-subtle)]" />

                  {persona.id === 'english_teacher' && (
                    <button
                      onClick={() => { setActiveSection('board'); setShowHeaderMenu(false); }}
                      className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                    >
                      <Sparkles className="w-4 h-4 text-blue-400" strokeWidth={1.9} />
                      <span className="font-medium">Live Board</span>
                    </button>
                  )}

                  <button
                    onClick={() => { setActiveSection('topics'); setShowHeaderMenu(false); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.9} />
                    <span className="font-medium">Suggested Topics</span>
                  </button>

                  <button
                    onClick={() => { setActiveSection('starred'); setShowHeaderMenu(false); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      <Star className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.9} />
                      Saved Messages
                    </span>
                    {messages.filter((m) => m.isStarred).length > 0 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg-input)] text-[var(--text-muted)]">
                        {messages.filter((m) => m.isStarred).length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => { setActiveSection('media'); setShowHeaderMenu(false); }}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      <Image className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.9} />
                      Files &amp; Media
                    </span>
                    {messages.filter((m) => m.mediaType === 'photo' || m.mediaType === 'video' || m.mediaType === 'document').length > 0 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg-input)] text-[var(--text-muted)]">
                        {messages.filter((m) => m.mediaType === 'photo' || m.mediaType === 'video' || m.mediaType === 'document').length}
                      </span>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* In-Chat Search Bar */}
      {showSearch && (
        <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-center gap-2.5 animate-ios-fade-in z-20">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.85} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search in this conversation..."
            className="flex-1 bg-transparent border-none outline-none text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            autoFocus
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Astro Baba Consent-Gated Birth Details & Vedic Disclaimer Strip */}
      {persona.id === 'astro_baba' && (
        <AstroBirthDetailsPanel
          onDetailsChange={setAstroBirthDetails}
          externalOpenSignal={kundliModalOpenSignal}
        />
      )}

      {/* Calm Sub-View Return Bar (Only shown when viewing Topics / Saved / Files / Board — keeps Chat maximally clean!) */}
      {activeSection !== 'chat' && (
        <div className="px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 z-20 shrink-0">
          <button
            type="button"
            onClick={() => setActiveSection('chat')}
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)] hover:opacity-80 ios-press"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
            <span>Back to Chat</span>
          </button>
          <span className="text-xs font-semibold text-[var(--text-secondary)] capitalize">
            {activeSection === 'starred' ? 'Saved Messages' : activeSection === 'media' ? 'Files & Media' : activeSection === 'board' ? 'Live Board' : 'Suggested Topics'}
          </span>
        </div>
      )}

      {/* Messages Feed Area / Active Section */}
      {activeSection !== 'chat' ? (
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-5 custom-scrollbar z-10 bg-[var(--bg-app)]">
          <div className="max-w-3xl mx-auto w-full space-y-4">
            {activeSection === 'topics' && (
              <div className="space-y-4">
                {persona.expertise && persona.expertise.length > 0 && (
                  <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      Specializations
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {persona.expertise.join(' · ')}
                    </p>
                  </div>
                )}
                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden divide-y divide-[var(--border-subtle)]">
                  {(persona.starterPrompts && persona.starterPrompts.length > 0
                    ? persona.starterPrompts
                    : [`Introduce yourself, ${persona.name}`, `Give me a quick overview of what you can help with`]).map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setActiveSection('chat');
                        handleSendPrompt(prompt);
                      }}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[var(--bg-surface-hover)] transition-colors ios-press"
                    >
                      <span className="text-[13.5px] font-medium text-[var(--text-primary)] leading-snug">{prompt}</span>
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'starred' && (
              (() => {
                const starredMsgs = messages.filter((m) => m.isStarred);
                return starredMsgs.length === 0 ? (
                  <div className="py-14 text-center space-y-2">
                    <Star className="w-7 h-7 text-[var(--text-muted)] mx-auto" strokeWidth={1.6} />
                    <p className="text-sm font-semibold text-[var(--text-primary)]">No Starred Messages</p>
                    <p className="text-xs text-[var(--text-secondary)]">Long-press or open menu on any message to star it.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {starredMsgs.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setActiveSection('chat');
                          setTimeout(() => {
                            document.getElementById(`msg-${m.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }, 80);
                        }}
                        className="w-full text-left p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-[var(--accent-primary)]">
                            {m.role === 'user' ? 'You' : persona.name}
                          </span>
                          <span className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                            {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-primary)] line-clamp-3 leading-relaxed">{m.text}</p>
                      </button>
                    ))}
                  </div>
                );
              })()
            )}

            {activeSection === 'board' && persona.id === 'english_teacher' && (
              <div className="min-h-[420px] h-[64vh] flex flex-col">
                <EktaClassroomBoard
                  state={ektaBoardState}
                  onSubmitAnswer={(optionId, label) => {
                    const st = ektaClassroomController.getState();
                    if (st.question) {
                      ektaClassroomController.submitAnswer({
                        questionId: st.question.questionId,
                        revision: st.question.revision,
                        submissionId: `chat_tap_${Date.now()}_${optionId}`,
                        optionId,
                        rawText: label,
                      });
                    }
                  }}
                  onRequestHint={() => ektaClassroomController.requestHintOrConfused('hint')}
                  onRequestNotes={() => ektaClassroomController.showNotesRecap()}
                  onToggleFreeze={() =>
                    ektaBoardState.scene.isFrozen
                      ? ektaClassroomController.resumeFromInterrupt()
                      : ektaClassroomController.interrupt('pause')
                  }
                  onTokenTap={(_id, word) => ektaClassroomController.focusAnchorByWord(word)}
                />
              </div>
            )}

            {activeSection === 'media' && (
              (() => {
                const mediaMsgs = messages.filter((m) => m.mediaType === 'photo' || m.mediaType === 'video' || m.mediaType === 'document');
                return mediaMsgs.length === 0 ? (
                  <div className="py-14 text-center space-y-2">
                    <Image className="w-7 h-7 text-[var(--text-muted)] mx-auto" strokeWidth={1.6} />
                    <p className="text-sm font-semibold text-[var(--text-primary)]">No Media or Documents Yet</p>
                    <p className="text-xs text-[var(--text-secondary)]">Photos, videos, and files shared here will appear in this section.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {mediaMsgs.map((m) => (
                      <div key={m.id} className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{m.mediaName || m.mediaType || 'Media item'}</p>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">{m.text || m.mediaSize || 'Shared attachment'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      ) : (
      <div
        ref={chatContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-3.5 md:px-8 py-4 space-y-2.5 custom-scrollbar z-10 bg-[var(--bg-app)]"
      >
        <div className="max-w-3xl mx-auto w-full space-y-3.5">
        {/* Welcome Card & Starter Suggestions (only when chat is empty) */}
        {messages.length === 0 && (
        persona.id === 'astro_baba' ? (
          <div className="flex flex-col items-center mt-8 mb-6 text-center px-2">
            <div className="mb-4">
              <PersonaAvatar persona={persona} sizeClass="w-20 h-20" />
            </div>

            <h2 className="font-display text-[22px] font-semibold text-[var(--text-primary)] flex items-center gap-2 justify-center tracking-tight">
              <span>{persona.name}</span>
              <VerifiedBadge size="w-5 h-5" variant="gold" />
            </h2>
            <p className="text-[13px] font-medium text-[var(--text-secondary)] mt-1">
              Vedic Jyotish · Kundli · Panchang
            </p>
            <p className="text-[13.5px] text-[var(--text-muted)] mt-2 max-w-sm leading-relaxed">
              Ask about your birth chart, marriage timing, career path, or today&apos;s shubh muhurat.
            </p>

            {/* Clean Editorial Prompt Rows */}
            <div className="mt-6 w-full max-w-md divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 overflow-hidden text-left">
              {[
                {
                  icon: Calendar,
                  label: astroBirthDetails?.consentGranted
                    ? 'Analyze my birth chart & active dasha'
                    : 'Set birth details for Kundli analysis',
                  prompt: 'मेरी कुंडली और वर्तमान ग्रह दशा का संक्षिप्त विश्लेषण करें।',
                  opensKundliIfMissing: true,
                },
                {
                  icon: Heart,
                  label: 'Marriage compatibility & timing insights',
                  prompt: 'कुंडली में विवाह (शादी) और जीवनसाथी के योग कैसे देखें?',
                },
                {
                  icon: Briefcase,
                  label: 'Career trajectory, wealth & rajyoga',
                  prompt: 'करियर, नौकरी व धन उन्नति के बारे में बताएं।',
                },
                {
                  icon: Sun,
                  label: "Today's panchang & shubh muhurat",
                  prompt: 'आज का शुभ मुहूर्त और पंचांग संकेत बताएं।',
                },
              ].map((item) => {
                const RowIcon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.opensKundliIfMissing && !astroBirthDetails?.consentGranted) {
                        setKundliModalOpenSignal((prev) => prev + 1);
                        return;
                      }
                      handleSendPrompt(item.prompt);
                    }}
                    className="w-full px-4 py-3.5 hover:bg-[var(--bg-surface-hover)] transition-colors flex items-center gap-3 text-[13.5px] text-[var(--text-primary)] ios-press"
                  >
                    <RowIcon className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
                    <span className="flex-1 truncate font-medium">{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-[11.5px] text-[var(--text-muted)]">
              <span>Traditional Vedic guidance</span>
              <span>·</span>
              <button
                type="button"
                onClick={() => setShowProfileDrawer(true)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Profile &amp; limits
              </button>
            </div>
          </div>
        ) : (
        <div className="flex flex-col items-center mt-6 mb-6 text-center">
          <div className="relative mb-3">
            {isGroupChat && groupMembers.length > 0 ? (
              <div className="flex items-center justify-center -space-x-3">
                {groupMembers.slice(0, 4).map((m) => (
                  <img
                    key={m.id}
                    src={m.avatar}
                    onError={(e) => { if (m.fallbackAvatar) e.currentTarget.src = m.fallbackAvatar; }}
                    alt={m.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-[var(--bg-app)] shadow-md"
                  />
                ))}
              </div>
            ) : (
              <>
                <PersonaAvatar persona={persona} sizeClass="w-20 h-20" />
                {persona.department && (
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 bg-[var(--bg-surface)] rounded-full border border-[var(--border-strong)] flex items-center justify-center text-blue-500 shadow-sm">
                    <DepartmentIcon department={persona.department} iconName={persona.departmentIcon} className="w-3.5 h-3.5" />
                  </span>
                )}
              </>
            )}
          </div>

          <h2 className="font-display text-[22px] font-bold text-[var(--text-primary)] flex items-center gap-1.5 justify-center tracking-tight">
            {isGroupChat ? group?.name : persona.name}
            {!isGroupChat && persona.isVerified && (
              <VerifiedBadge
                size="w-5 h-5"
                variant={persona.badgeTier === 'gold' ? 'gold' : 'blue'}
              />
            )}
          </h2>
          <p className="text-[14px] font-semibold text-[var(--accent-primary)] mt-1">
            {isGroupChat ? `AI Council · ${groupMembers.length} Experts` : persona.role}
          </p>
          <p className="text-[14px] text-[var(--text-secondary)] max-w-sm leading-relaxed mt-1.5 px-2">
            {isGroupChat ? group?.description : persona.description}
          </p>

          <div className="flex items-center justify-center gap-5 mt-5">
            {!isGroupChat && (
              <>
                <button
                  type="button"
                  onClick={onVoiceCall}
                  className="flex flex-col items-center gap-1.5 group ios-press"
                >
                  <span className="w-12 h-12 rounded-full bg-emerald-500/15 group-hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-500 flex items-center justify-center">
                    <Phone className="w-5 h-5" strokeWidth={2} />
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Voice</span>
                </button>
                <button
                  type="button"
                  onClick={onVideoCall || onVoiceCall}
                  className="flex flex-col items-center gap-1.5 group ios-press"
                >
                  <span className="w-12 h-12 rounded-full bg-blue-500/15 group-hover:bg-blue-500/25 border border-blue-500/30 text-blue-500 flex items-center justify-center">
                    <Video className="w-5 h-5" strokeWidth={2} />
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Video</span>
                </button>
                {onTogetherMode && (
                  <button
                    type="button"
                    onClick={onTogetherMode}
                    className="flex flex-col items-center gap-1.5 group ios-press"
                  >
                    <span className="w-12 h-12 rounded-full bg-sky-500/15 group-hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 flex items-center justify-center">
                      <Users className="w-5 h-5" strokeWidth={2} />
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Virtual</span>
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => setShowProfileDrawer(true)}
              className="flex flex-col items-center gap-1.5 group ios-press"
            >
              <span className="w-12 h-12 rounded-full bg-[var(--bg-input)] group-hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center">
                <Info className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Info</span>
            </button>
          </div>

          {/* Starter Prompts */}
          {messages.length === 0 && persona.starterPrompts && persona.starterPrompts.length > 0 && (
            <div className="mt-6 w-full text-left space-y-2.5">
              <span className="text-[12px] font-semibold text-[var(--text-muted)] tracking-wide block px-1">
                Suggested Topics
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {persona.starterPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendPrompt(prompt)}
                    className="apple-glass-card w-full text-left px-3.5 py-3 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] transition-colors flex items-center justify-between gap-2 group ios-card-press"
                  >
                    <span className="leading-snug">{prompt}</span>
                    <Sparkles className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-blue-500 transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        )
        )}

        {/* Messages List with Date Separators */}
        {messages
          .filter(m => !searchQuery || m.text.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((msg, idx, arr) => {
            const isUser = msg.role === 'user';
            const showDateHeader =
              idx === 0 ||
              new Date(msg.timestamp).toDateString() !== new Date(arr[idx - 1].timestamp).toDateString();

            const isHighlighted = highlightedMsgId === msg.id;
            const speakerPersona = (isGroupChat && !isUser && msg.senderId)
              ? (groupMembers.find((m) => m.id === msg.senderId) || allPersonas.find((p) => p.id === msg.senderId) || persona)
              : persona;

            return (
              <React.Fragment key={msg.id}>
                {showDateHeader && (
                  <div className="flex justify-center my-3">
                    <span className="text-[12px] font-medium text-[#8E8E93] bg-[#1C1C1E]/80 border border-white/[0.06] px-3 py-0.5 rounded-full">
                      {formatDateSeparator(msg.timestamp)}
                    </span>
                  </div>
                )}

                {msg.id.startsWith('call_') ? (
                  <div id={`msg-${msg.id}`} className="flex justify-center my-2">
                    <div className="apple-glass-card inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                      {msg.mediaType === 'video' ? (
                        <Video className="w-3.5 h-3.5 text-blue-500" />
                      ) : (
                        <Phone className="w-3.5 h-3.5 text-emerald-500" />
                      )}
                      <span className="font-medium text-[var(--text-primary)]">
                        {msg.text.replace(/📞|📹|🤝|\*\*/g, '').split('\n')[0]}
                      </span>
                      <span className="text-[12px] font-mono-tabular text-[var(--text-muted)]">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ) : (
                <div
                  id={`msg-${msg.id}`}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start items-start gap-2.5'} group transition-colors ${
                    isHighlighted ? 'bg-[var(--accent-light)] p-1.5 rounded-[22px] ring-2 ring-[var(--accent-primary)]' : ''
                  }`}
                >
                  {!isUser && (
                    <PersonaAvatar persona={speakerPersona} sizeClass="w-7 h-7" className="mt-1" />
                  )}

                  <div className={`relative flex flex-col ${isUser ? 'max-w-[85%] items-end' : persona.id === 'english_teacher' && !isGroupChat ? 'w-full items-start' : 'max-w-[90%] md:max-w-[85%] items-start'}`}>
                    {/* ChatGPT-style Editorial Surface for Ekta Mam & Clean Bubble for others */}
                    <div
                      onContextMenu={e => {
                        e.preventDefault();
                        setSelectedMessageForAction(msg);
                      }}
                      className={`break-words transition-colors ${
                        isUser
                          ? 'apple-glass-user-bubble px-4 py-2.5 bg-[var(--user-bubble)] text-[var(--user-bubble-text)] rounded-2xl rounded-br-[6px] shadow-sm text-[15.5px] font-medium leading-[1.55]'
                          : persona.id === 'english_teacher' && !isGroupChat
                          ? 'w-full py-1 px-1 bg-transparent text-[var(--text-primary)]'
                          : 'apple-glass-ai-bubble px-4 py-3 bg-[var(--ai-bubble)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-2xl rounded-tl-[6px] shadow-xs'
                      }`}
                    >
                      {!isUser && persona.id === 'english_teacher' && !isGroupChat && (
                        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">
                          <span>{persona.name}</span>
                          {persona.isVerified && <VerifiedBadge size="w-3.5 h-3.5" variant="blue" />}
                        </div>
                      )}
                      {!isUser && isGroupChat && (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400 mb-1">
                          <span>{msg.senderName || speakerPersona.name}</span>
                          {speakerPersona.isVerified && (
                            <VerifiedBadge size="w-3 h-3" variant={speakerPersona.badgeTier === 'gold' ? 'gold' : 'blue'} />
                          )}
                          <span className="text-[10.5px] font-normal text-[var(--text-muted)]">· {speakerPersona.role.split('&')[0].trim()}</span>
                        </div>
                      )}
                      {/* Quoted Reply Target Preview */}
                      {msg.replyTo && (
                        <div
                          onClick={() => jumpToMessage(msg.replyTo!.id)}
                          className={`mb-2.5 p-2.5 rounded-xl text-[12.5px] border-l-[3px] cursor-pointer transition-colors ${
                            isUser
                              ? 'bg-black/20 border-white/80 text-white'
                              : 'bg-[var(--bg-input)] border-[var(--accent-primary)] text-[var(--text-secondary)]'
                          }`}
                        >
                          <span className="font-bold text-[var(--text-primary)] block">{msg.replyTo.senderName}</span>
                          <p className="line-clamp-1 truncate opacity-90">{msg.replyTo.text || 'Media'}</p>
                        </div>
                      )}

                      {/* Photo Attachment */}
                      {msg.mediaType === 'photo' && msg.mediaUrl && (
                        <div
                          onClick={() => setSelectedMediaForViewer({ url: msg.mediaUrl!, type: 'photo', name: msg.mediaName, msg })}
                          className="mb-2 rounded-[16px] overflow-hidden cursor-pointer hover:opacity-95 transition-opacity border border-white/[0.1] bg-black/40"
                        >
                          <img src={msg.mediaUrl} alt="" className="max-h-64 w-full object-cover rounded-[16px]" />
                        </div>
                      )}

                      {/* Video Attachment with Play Overlay */}
                      {msg.mediaType === 'video' && msg.mediaUrl && (
                        <div
                          onClick={() => setSelectedMediaForViewer({ url: msg.mediaUrl!, type: 'video', name: msg.mediaName, msg })}
                          className="mb-2 rounded-[16px] overflow-hidden cursor-pointer hover:opacity-95 transition-opacity border border-white/[0.1] bg-black/40 relative group"
                        >
                          <video src={msg.mediaUrl} className="max-h-64 w-full object-cover rounded-[16px] pointer-events-none" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition-colors group-hover:bg-black/30">
                            <div className="w-12 h-12 rounded-full bg-[#007AFF] text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-md text-[12px] font-semibold text-white border border-white/10">
                            0:15
                          </span>
                        </div>
                      )}

                      {/* Document Attachment */}
                      {msg.mediaType === 'document' && (
                        <div className="mb-2 p-2.5 rounded-[16px] bg-white/[0.06] border border-white/[0.08] flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-[#007AFF]/20 border border-[#007AFF]/30 flex items-center justify-center text-[#007AFF] shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-white truncate max-w-[170px]">{msg.mediaName || 'Document.pdf'}</p>
                              <p className="text-[12px] text-[#8E8E93]">{msg.mediaSize || '1.5 MB'}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Voice Note Attachment */}
                      {msg.mediaType === 'voice' && msg.mediaUrl ? (
                        <VoiceNotePlayer
                          audioUrl={msg.mediaUrl}
                          duration={msg.mediaDuration}
                          isAi={!isUser}
                          transcript={msg.transcript}
                          summary={msg.summary}
                          onTranscribe={() => {
                            setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, transcript: "Transcription: Voice note recorded." } : m));
                          }}
                          onSummarize={() => {
                            setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, summary: "Main point: Audio message notes." } : m));
                          }}
                        />
                      ) : msg.text ? (
                        /* Message Markdown / Text */
                        <MarkdownRenderer content={msg.text} isAi={!isUser} />
                      ) : !isUser ? (
                        /* Subtle Apple Typing Indicator */
                        <div className="flex items-center gap-1.5 py-1 px-1">
                          <span className="w-2 h-2 rounded-full bg-[#8E8E93] animate-typing-dot-1" />
                          <span className="w-2 h-2 rounded-full bg-[#8E8E93] animate-typing-dot-2" />
                          <span className="w-2 h-2 rounded-full bg-[#8E8E93] animate-typing-dot-3" />
                        </div>
                      ) : null}

                      {/* Search Grounding Live Sources */}
                      {msg.groundingMetadata?.groundingChunks && (
                        <div className="mt-2.5 pt-2 border-t border-white/[0.08] flex flex-col gap-1">
                          <div className="flex items-center gap-1 text-[12px] text-[#007AFF] font-semibold uppercase tracking-wider">
                            <Globe className="w-3 h-3" /> Verified Sources
                          </div>
                          {msg.groundingMetadata.groundingChunks.map((chunk: any, i: number) => {
                            if (chunk.web?.uri) {
                              return (
                                <a
                                  key={i}
                                  href={chunk.web.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[12px] text-[#007AFF] hover:underline flex items-center gap-1.5 bg-black/30 p-1.5 rounded-[10px] border border-white/[0.06] transition-colors"
                                >
                                  <span className="w-1.5 h-1.5 bg-[#007AFF] rounded-full shrink-0" />
                                  <span className="truncate">{chunk.web.title || chunk.web.uri}</span>
                                </a>
                              );
                            }
                            return null;
                          })}
                        </div>
                      )}

                      {/* Bottom Action Bar: Stable Speak + Copy + Reply + Timestamp */}
                      <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-[var(--border-subtle)]/60 text-[12px]">
                        {msg.text && !isUser && !msg.id.startsWith('call_') && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleSpeech(msg.id, msg.text);
                              }}
                              className={`px-2 py-1 rounded-lg transition-colors inline-flex items-center gap-1.5 font-semibold cursor-pointer ios-press ${
                                speakingMsgId === msg.id
                                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                                  : 'bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                              }`}
                              title={speakingMsgId === msg.id ? "Stop Speaking" : "Speak"}
                            >
                              {speakingMsgId === msg.id ? (
                                <Square className="w-3 h-3 fill-current" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" strokeWidth={2.1} />
                              )}
                              <span>{speakingMsgId === msg.id ? "Stop" : "Speak"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigator.clipboard?.writeText(msg.text).catch(() => {});
                                setCopiedMsgId(msg.id);
                                setTimeout(() => setCopiedMsgId(prev => prev === msg.id ? null : prev), 1600);
                              }}
                              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors ios-press"
                              title="Copy"
                              aria-label="Copy message"
                            >
                              {copiedMsgId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveReply({
                                  id: msg.id,
                                  text: msg.text,
                                  senderName: persona.name,
                                });
                              }}
                              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors ios-press"
                              title="Reply"
                              aria-label="Reply"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 ml-auto opacity-75">
                          {msg.source === 'audio_call' && (
                            <span className="inline-flex items-center gap-0.5 text-[12px] font-medium px-1.5 py-0.2 rounded bg-[#34C759]/20 text-[#34C759]">
                              <Phone className="w-2.5 h-2.5" /> Call
                            </span>
                          )}
                          {msg.source === 'video_call' && (
                            <span className="inline-flex items-center gap-0.5 text-[12px] font-medium px-1.5 py-0.2 rounded bg-[#007AFF]/20 text-[#007AFF]">
                              <Video className="w-2.5 h-2.5" /> Video
                            </span>
                          )}
                          {msg.isEdited && <span className="text-[#8E8E93] italic">edited</span>}
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>

                          {isUser && (
                            <span>
                              {msg.status === 'sending' && <Clock className="w-3 h-3 opacity-60 animate-spin" />}
                              {msg.status === 'sent' && <Check className="w-3.5 h-3.5 opacity-70" />}
                              {msg.status === 'delivered' && <CheckCheck className="w-3.5 h-3.5 opacity-70" />}
                              {msg.status === 'read' && <CheckCheck className="w-3.5 h-3.5 text-[var(--tick-read)]" />}
                              {msg.status === 'failed' && <AlertCircle className="w-3 h-3 text-[#FF3B30]" />}
                            </span>
                          )}

                          {msg.isStarred && <Star className="w-3 h-3 fill-[#FF9500] text-[#FF9500] ml-0.5" />}
                        </div>
                      </div>
                    </div>

                    {/* Emoji Reaction Pills */}
                    {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                      <div className="flex items-center gap-1 mt-1 -ml-1 z-10">
                        {Object.entries(msg.reactions).map(([emoji, count]) => (
                          <span
                            key={emoji}
                            className="bg-[#2C2C2E] border border-white/[0.08] px-2 py-0.5 rounded-full text-[12px] font-medium text-white shadow-sm"
                          >
                            {emoji} {count > 1 ? count : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Quick Action Trigger Button */}
                    <button
                      onClick={() => setSelectedMessageForAction(msg)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-[#8E8E93] hover:text-white mt-0.5"
                      title="Actions"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                )}
              </React.Fragment>
            );
          })}

        {/* AI Thinking Indicator (Apple iMessage style) */}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex justify-start items-center gap-2">
            <img
              src={persona.avatar} onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
              alt={persona.name}
              className="w-7 h-7 rounded-full object-cover border border-white/[0.1]"
            />
            <div className="bg-[#1C1C1E] border border-white/[0.08] rounded-[20px] rounded-tl-[4px] px-3.5 py-2.5 flex items-center gap-2 shadow-sm">
              <span className="text-xs text-[#8E8E93] font-medium">{persona.name.split(' ')[0]}</span>
              <div className="flex items-center gap-1 px-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-typing-dot-1" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-typing-dot-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-typing-dot-3" />
              </div>

              <button
                onClick={handleStopGeneration}
                className="ml-2 px-2 py-0.5 rounded-full bg-white/[0.08] text-[12px] text-[#FF3B30] font-semibold hover:bg-white/[0.14] transition-colors flex items-center gap-1 ios-press"
              >
                <Square className="w-2.5 h-2.5 fill-current" />
                <span>Stop</span>
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} className="h-2" />
        </div>
      </div>
      )}

      {/* Group @Mention Quick Chips */}
      {isGroupChat && groupMembers.length > 0 && (
        <div className="px-3.5 py-1.5 bg-[var(--bg-surface)]/75 border-t border-[var(--border-subtle)] flex items-center gap-1.5 overflow-x-auto scrollbar-hide shrink-0 z-20">
          <span className="text-[11px] font-semibold text-[var(--text-muted)] shrink-0">Ask @</span>
          {groupMembers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                const mention = `@${m.name} `;
                setInput((prev) => (prev.includes(`@${m.name}`) ? prev : `${mention}${prev}`));
              }}
              className="px-2.5 py-1 rounded-full bg-[var(--bg-app)] hover:bg-blue-600/15 border border-[var(--border-subtle)] hover:border-blue-500/40 text-[11px] font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors shrink-0"
            >
              @{m.name}
            </button>
          ))}
        </div>
      )}

      {/* Media Preview Composer Modal / Overlay */}
      {pendingAttachments.length > 0 && (
        <MediaPreviewComposer
          attachments={pendingAttachments}
          caption={mediaCaption}
          onCaptionChange={setMediaCaption}
          onRemoveAttachment={(index) => {
            setPendingAttachments(prev => prev.filter((_, i) => i !== index));
            if (pendingAttachments.length <= 1) {
              setSendMediaError(null);
            }
          }}
          onAddMoreFiles={(newFiles) => {
            const added = newFiles.map(file => {
              let type: MediaType = 'document';
              if (file.type.startsWith('image/')) type = 'photo';
              else if (file.type.startsWith('video/')) type = 'video';
              else if (file.type.startsWith('audio/')) type = 'voice';

              return {
                url: URL.createObjectURL(file),
                file,
                type
              };
            });
            setPendingAttachments(prev => [...prev, ...added]);
          }}
          onSend={() => {
            handleSendPrompt(mediaCaption, pendingAttachments);
          }}
          onCancel={() => {
            setPendingAttachments([]);
            setMediaCaption('');
            setSendMediaError(null);
            setIsVisionMode(false);
          }}
          isVisionMode={isVisionMode}
          personaName={persona.name}
          isLoading={isLoading}
          sendError={sendMediaError}
          onRetry={() => {
            setSendMediaError(null);
            handleSendPrompt(mediaCaption, pendingAttachments);
          }}
        />
      )}

      {/* Jump to Latest / Scroll to Bottom Button */}
      {showScrollBottomBtn && (
        <button
          onClick={() => scrollToBottom(true, true)}
          className="absolute bottom-20 right-4 z-20 px-3 py-1.5 rounded-full bg-[#1C1C1E]/90 hover:bg-[#2C2C2E] text-white shadow-xl flex items-center gap-1.5 text-xs font-medium border border-white/[0.12] backdrop-blur-md transition-transform active:scale-95 animate-ios-fade-in ios-press"
        >
          <ChevronDown className="w-4 h-4 stroke-[2.5] text-[#007AFF]" />
          <span>{hasUnreadBelow ? 'New messages' : 'Latest'}</span>
        </button>
      )}

      {/* Composer Area (WhatsApp Bottom Bar) */}
      <div className="apple-glass-composer-bar px-3 md:px-4 py-2.5 pb-[calc(env(safe-area-inset-bottom)+0.65rem)] bg-[var(--bg-rail)] border-t border-[var(--border-subtle)] z-20 sticky bottom-0">
        <div className="max-w-4xl mx-auto w-full">
        {/* Reply Preview Bar */}
        {activeReply && (
          <div className="mb-2 p-2.5 rounded-xl bg-[var(--bg-surface)] border-l-4 border-[var(--accent-primary)] flex items-center justify-between text-xs animate-ios-slide-up">
            <div className="min-w-0">
              <span className="font-semibold text-[var(--accent-primary)] block">Replying to {activeReply.senderName}</span>
              <p className="text-[var(--text-secondary)] line-clamp-1 truncate">{activeReply.text || 'Media'}</p>
            </div>
            <button
              onClick={() => setActiveReply(null)}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Cancel reply"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Voice Recording or Standard Input */}
        {isRecordingVoice ? (
          <VoiceRecorder
            onSendVoiceNote={handleSendVoiceNote}
            onCancel={() => setIsRecordingVoice(false)}
          />
        ) : (
          <div className="flex items-end gap-2">
            <div className={`apple-glass-composer-pill flex-1 flex ${isComposerExpanded ? 'flex-col items-stretch' : 'items-end'} gap-1.5 bg-[var(--bg-input)] border border-[var(--border-subtle)] focus-within:border-[var(--accent-primary)]/55 rounded-[24px] px-2.5 py-1.5 transition-all`}>
              {!isComposerExpanded && (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  transition={springButton}
                  onClick={() => setShowAttachmentSheet(true)}
                  className="w-9 h-9 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                  title="Attach Media or File"
                  aria-label="Attach Media or File"
                >
                  <Paperclip className="w-[18px] h-[18px]" strokeWidth={1.9} />
                </motion.button>
              )}

              <textarea
                value={input}
                onChange={e => handleInputChange(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey && !isComposerExpanded) {
                    e.preventDefault();
                    handleSendPrompt(input);
                  }
                }}
                placeholder={editingMessage ? 'Edit message...' : persona.id === 'english_teacher' ? 'Ask Ekta Mam...' : 'Message'}
                rows={isComposerExpanded ? 6 : 1}
                className={`flex-1 bg-transparent border-none outline-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-[15px] py-2 px-2 resize-none font-sans leading-5 scrollbar-hide ${
                  isComposerExpanded ? 'min-h-[150px] max-h-[280px] overflow-y-auto' : 'max-h-36 overflow-hidden'
                }`}
                disabled={isLoading}
              />

              <div className={`flex items-center gap-1 ${isComposerExpanded ? 'justify-between pt-1 border-t border-[var(--border-subtle)]/50' : 'shrink-0'}`}>
                {isComposerExpanded && (
                  <div className="flex items-center gap-1">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      transition={springButton}
                      onClick={() => setShowAttachmentSheet(true)}
                      className="w-8 h-8 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      title="Attach Media or File"
                      aria-label="Attach Media or File"
                    >
                      <Paperclip className="w-4 h-4" strokeWidth={1.9} />
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      transition={springButton}
                      onClick={() => setShowAttachmentSheet(true)}
                      className="w-8 h-8 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      title="Photo / Camera"
                      aria-label="Photo or Camera"
                    >
                      <Camera className="w-4 h-4" strokeWidth={1.9} />
                    </motion.button>
                  </div>
                )}

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setIsComposerExpanded(prev => !prev)}
                    className="w-8 h-8 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    title={isComposerExpanded ? 'Collapse input' : 'Expand input box'}
                    aria-label={isComposerExpanded ? 'Collapse input' : 'Expand input box'}
                  >
                    {isComposerExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>

                  {!isComposerExpanded && (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      transition={springButton}
                      onClick={() => setShowAttachmentSheet(true)}
                      className="w-9 h-9 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
                      title="Photo / Camera"
                      aria-label="Photo or Camera"
                    >
                      <Camera className="w-[18px] h-[18px]" strokeWidth={1.9} />
                    </motion.button>
                  )}
                </div>
              </div>
            </div>

            {input.trim() || pendingAttachments.length > 0 ? (
              <motion.button
                whileTap={{ scale: 0.9 }}
                transition={springButton}
                onClick={() => handleSendPrompt(input)}
                disabled={isLoading}
                className="w-10 h-10 rounded-full bg-[#0A84FF] hover:bg-[#007AFF] text-white flex items-center justify-center shrink-0 shadow-sm"
                title="Send Message"
                aria-label="Send Message"
              >
                <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
              </motion.button>
            ) : (
              <motion.button
                whileTap={{ scale: 0.9 }}
                transition={springButton}
                onClick={() => setIsRecordingVoice(true)}
                className="w-10 h-10 rounded-full bg-[var(--bg-input)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center shrink-0"
                title="Voice Note"
                aria-label="Record Voice Note"
              >
                <Mic className="w-[18px] h-[18px]" strokeWidth={1.9} />
              </motion.button>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default TextChat;
