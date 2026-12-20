import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import {
  AppMode,
  Persona,
  MainNavTab,
  ChatFilter,
  CallLogItem,
  StatusUpdate,
  AiGroup,
  ThemeMode,
  IncomingCallData,
} from './types';
import { PERSONAS, DEPARTMENTS, SAMPLE_UPDATES, SAMPLE_CALL_LOGS } from './constants';
import { loadAllChatMetadata, saveMessages } from './services/chatStorage';
import { createGroupWelcomeMessage } from './services/groupRouter';
import TextChat from './components/TextChat';
import { useLiveSession } from './context/LiveSessionContext';
import SearchOverlay from './components/SearchOverlay';
import NewChatModal from './components/NewChatModal';
import CustomAiModal from './components/CustomAiModal';
import CreateGroupModal from './components/CreateGroupModal';
import ApiKeyModal from './components/ApiKeyModal';
import BrandLogo from './components/BrandLogo';
import { ApprovedHomeView } from './components/ApprovedHomeView';
import { ApprovedRoomView } from './components/ApprovedRoomView';
import { ApprovedAssistantView, AssistantBubbleMsg } from './components/ApprovedAssistantView';
import { ApprovedSettingsView } from './components/ApprovedSettingsView';
import { RaoprimeIconBottomNav, RaoprimeTopBar } from './components/RaoprimeDesignKit';
import { ApprovedRoom, findRoomById } from './services/roomCatalog';
import { AssistantActionCard, resolveAssistantLocalCommand } from './services/assistantActionEngine';
import {
  clearUserGeminiApiKey,
  getUserDeepSeekApiKey,
  getUserGeminiApiKey,
  saveUserDeepSeekApiKey,
  saveUserGeminiApiKey,
  validateGeminiApiKey,
} from './services/apiKeyService';
import AppLaunchPopup from './components/AppLaunchPopup';
import VerifiedBadge from './components/VerifiedBadge';
import {
  AppleChatsIcon,
  AppleThoughtsIcon,
  AppleCallsIcon,
  AppleDirectoryIcon,
  AppleDocsIcon,
  ApplePinIcon,
} from './components/AppleIcons';
import { useAuth } from './AuthWrapper';
import { API_KEY_UPDATED_EVENT, getActiveGeminiApiKey, OPEN_API_KEY_MODAL_EVENT } from './services/apiKeyService';
import {
  getCachedLiveConfig,
  LIVE_CONFIG_UPDATED_EVENT,
  LiveRemoteConfig,
  mergeWebPersonasWithLiveConfig,
  syncLiveConfigSilently,
} from './services/liveConfigService';
import IncomingCall from './components/IncomingCall';
import DepartmentIcon from './components/DepartmentIcon';
import PersonaAvatar from './components/PersonaAvatar';
import {
  AppleGlassMode,
  applyAppleGlassTheme,
  getAppleGlassMode,
  saveAppleGlassMode,
} from './services/platformThemeService';
import { incomingCallManager } from './services/incomingCallManager';
import UpdatesTab from './components/UpdatesTab';
import CallsTab from './components/CallsTab';

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const retries = 2;
    let lastError: unknown;
    for (let i = 0; i <= retries; i++) {
      try {
        return await importer();
      } catch (err) {
        lastError = err;
        if (i < retries) {
          await new Promise((r) => setTimeout(r, 400 * (i + 1)));
        }
      }
    }
    const reloadKey = 'raoprime_chunk_reload_once';
    if (!sessionStorage.getItem(reloadKey)) {
      sessionStorage.setItem(reloadKey, '1');
      if ('caches' in window) {
        const keys = await caches.keys().catch(() => [] as string[]);
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      window.location.reload();
    }
    throw lastError;
  });
}

const loadDocumentsWorkspace = () => import('./components/DocumentsWorkspace');
const DocumentsWorkspace = lazyWithRetry(loadDocumentsWorkspace);
const loadVoiceChat = () => import('./components/VoiceChat');
const VoiceChat = lazyWithRetry(loadVoiceChat);
const loadVideoCall = () => import('./components/VideoCall');
const VideoCall = lazyWithRetry(loadVideoCall);
const loadTogetherMode = () => import('./components/TogetherMode');
const TogetherMode = lazyWithRetry(loadTogetherMode);
const loadExpertProfileModal = () => import('./components/ExpertProfileModal');
const ExpertProfileModal = lazyWithRetry(loadExpertProfileModal);
const loadProfileSettingsModal = () => import('./components/ProfileSettingsModal');
const ProfileSettingsModal = lazyWithRetry(loadProfileSettingsModal);
const IncomingCallTestModal = lazy(() => import('./components/IncomingCallTestModal'));

import {
  Search,
  MessageSquare,
  Compass,
  User,
  BadgeCheck,
  Phone,
  Video,
  Settings,
  Plus,
  Pin,
  VolumeX,
  Archive,
  Star,
  CheckCheck,
  Users,
  FileText,
  Flame,
  BellRing,
  MoreHorizontal,
  X,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Stethoscope,
  Code2,
  Briefcase,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const safeReadStorage = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
};

const App: React.FC = () => {
  const liveSession = useLiveSession();
  const { user } = useAuth();
  const [hasApiKey, setHasApiKey] = useState<boolean>(() => Boolean(getActiveGeminiApiKey()));
  const [mode, setMode] = useState<AppMode>(AppMode.CONTACTS);
  const [activeTab, setActiveTab] = useState<MainNavTab>('chats');
  const [visitedTabs, setVisitedTabs] = useState<Set<MainNavTab>>(() => new Set(['chats']));
  const [activePersona, setActivePersona] = useState<Persona | null>(PERSONAS[0]);
  const [activeGroup, setActiveGroup] = useState<AiGroup | null>(null);
  const [activeRoom, setActiveRoom] = useState<ApprovedRoom | null>(null);
  const [showAssistantView, setShowAssistantView] = useState(false);
  const [showApprovedSettings, setShowApprovedSettings] = useState(false);
  const [prefLanguage, setPrefLanguage] = useState<string>(() => safeReadStorage<string>('raoprime_pref_lang', 'Hinglish'));
  const [prefProvider, setPrefProvider] = useState<'gemini' | 'deepseek'>(() => safeReadStorage<'gemini' | 'deepseek'>('raoprime_default_provider', 'gemini'));
  const [prefFallback, setPrefFallback] = useState<'ask_first' | 'auto' | 'never'>(() => safeReadStorage<'ask_first' | 'auto' | 'never'>('raoprime_fallback_policy', 'ask_first'));
  const [assistantMessages, setAssistantMessages] = useState<AssistantBubbleMsg[]>([
    {
      id: 'asst_welcome',
      isUser: false,
      text: 'Namaste! Main aapka Raoprime Talk Assistant hoon. Kisi expert, room, purani chat, group, ya settings ke liye bas puchho.',
      cards: [
        { id: 'w_study', type: 'OPEN_ROOM', title: 'English tutors', buttonLabel: 'Open Study Room →', targetId: 'study', iconKey: 'room_study', isPrimary: true },
        { id: 'w_calls', type: 'OPEN_CALLS', title: 'Calls', buttonLabel: 'Open calls →', iconKey: 'calls', isPrimary: false },
      ],
    },
  ]);

  const handleAssistantQuery = (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;
    const uMsg: AssistantBubbleMsg = { id: `u_${Date.now()}`, isUser: true, text: q };
    const resolved = resolveAssistantLocalCommand(q, allPersonas, aiGroups, callLogs);
    const aMsg: AssistantBubbleMsg = resolved
      ? { id: `a_${Date.now()}`, isUser: false, text: resolved.replyText, cards: resolved.cards }
      : {
          id: `a_${Date.now()}`,
          isUser: false,
          text: 'Kisi room (Study, Health, Tech, Career, Law, Life, Astrology), expert, group, ya settings ka naam likh kar seedha khol sakte hain.',
          cards: [{ id: `s_${Date.now()}`, type: 'OPEN_SETTINGS', title: 'Settings', buttonLabel: 'Open settings →', iconKey: 'settings', isPrimary: false }],
        };
    setAssistantMessages((prev) => [...prev, uMsg, aMsg]);
    if (resolved?.immediateAction && !resolved.immediateAction.requiresConfirmation) {
      executeWebAssistantAction(resolved.immediateAction);
    }
  };

  const navigateToMainTab = (tab: MainNavTab) => {
    setShowApprovedSettings(false);
    setActiveRoom(null);
    setShowAssistantView(false);
    setMode(AppMode.CONTACTS);
    setActiveTab(tab);
  };

  const executeWebAssistantAction = (card: AssistantActionCard) => {
    switch (card.type) {
      case 'OPEN_HOME':
        navigateToMainTab('chats');
        break;
      case 'OPEN_CALLS':
        navigateToMainTab('calls');
        break;
      case 'OPEN_SETTINGS':
        setShowApprovedSettings(true);
        break;
      case 'OPEN_ROOM': {
        const room = card.targetId ? findRoomById(card.targetId) : undefined;
        if (room) {
          setShowAssistantView(false);
          setActiveRoom(room);
          setActiveTab('chats');
        }
        break;
      }
      case 'OPEN_EXPERT':
      case 'OPEN_CONVERSATION': {
        const p = allPersonas.find((x) => x.id === card.targetId);
        if (p) {
          setShowAssistantView(false);
          setActiveRoom(null);
          startText(p);
        }
        break;
      }
      case 'OPEN_GROUP': {
        const g = aiGroups.find((x) => x.id === card.targetId);
        if (g) {
          setShowAssistantView(false);
          setActiveRoom(null);
          openAiGroup(g);
        }
        break;
      }
      case 'CREATE_GROUP':
        setShowCreateGroupModal(true);
        break;
      case 'START_VOICE_CALL': {
        const p = allPersonas.find((x) => x.id === card.targetId);
        if (p) startVoice(p);
        break;
      }
      case 'START_VIDEO_CALL': {
        const p = allPersonas.find((x) => x.id === card.targetId);
        if (p) startVideo(p);
        break;
      }
      case 'CHANGE_THEME':
        if (card.targetId === 'dark' || card.targetId === 'light') {
          setThemeMode(card.targetId);
        }
        break;
    }
  };
  const [showAppLaunchPopup, setShowAppLaunchPopup] = useState<boolean>(false);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;
    if (typeof window !== 'undefined' && window.location.search.includes('androidAuth=1')) return;
    const seen = sessionStorage.getItem('raoprime_app_popup_seen');
    if (seen) return;
    const timer = window.setTimeout(() => {
      setShowAppLaunchPopup(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissAppLaunchPopup = () => {
    setShowAppLaunchPopup(false);
    try {
      sessionStorage.setItem('raoprime_app_popup_seen', '1');
    } catch {}
  };

  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  // Instant-App Background Preloader: preloads all lazy chunks, tabs & SW offline assets silently on idle
  useEffect(() => {
    const runPreload = () => {
      Promise.allSettled([
        loadDocumentsWorkspace(),
        loadVoiceChat(),
        loadVideoCall(),
        loadTogetherMode(),
        loadExpertProfileModal(),
        loadProfileSettingsModal(),
        import('./components/IncomingCallTestModal'),
      ]).then(() => {
        // Pre-warm lightweight tabs in DOM; keep Docs preloaded as JS module to save mobile RAM
        setVisitedTabs(new Set<MainNavTab>(['chats', 'thoughts', 'calls', 'experts']));

        if ('serviceWorker' in navigator) {
          const urls = new Set<string>([
            '/dr_mira_avatar.jpg',
            '/haryanvi_boy.jpg',
            '/haryanvi_tau.jpg',
            '/modi_avatar.jpg',
            '/old_man_tau.jpg',
            '/tau.jpg',
            '/icon.svg',
            '/manifest.json',
          ]);
          document.querySelectorAll('script[src], link[href]').forEach((el) => {
            const raw = el.getAttribute('src') || el.getAttribute('href') || '';
            if (raw.startsWith('/assets/')) urls.add(raw);
          });
          navigator.serviceWorker.ready
            .then((reg) => {
              const target = navigator.serviceWorker.controller || reg.active;
              target?.postMessage({ type: 'PRECACHE_URLS', urls: Array.from(urls) });
            })
            .catch(() => {});
        }
      });
    };

    const win = window as any;
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(runPreload, { timeout: 1500 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(runPreload, 700);
    return () => window.clearTimeout(timer);
  }, []);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [appToast, setAppToast] = useState<string | null>(null);

  const triggerToast = (message: string) => {
    setAppToast(message);
    setTimeout(() => {
      setAppToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const [chatMetadata, setChatMetadata] = useState<Record<string, { lastMessage: any; updatedAt: number }>>({});

  useEffect(() => {
    loadAllChatMetadata().then((data) => {
      const metadata: Record<string, { lastMessage: any; updatedAt: number }> = {};
      data.forEach((d) => {
        metadata[d.personaId] = { lastMessage: d.lastMessage, updatedAt: d.updatedAt };
      });
      setChatMetadata(metadata);
    });
  }, [activeTab, mode, activePersona]);

  // Persistent State
  const [customPersonas, setCustomPersonas] = useState<Persona[]>(() =>
    safeReadStorage<Persona[]>('raoprime_custom_personas', [])
  );

  const [aiGroups, setAiGroups] = useState<AiGroup[]>(() =>
    safeReadStorage<AiGroup[]>('raoprime_ai_groups', [])
  );

  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    try {
      if (typeof window !== 'undefined' && !window.localStorage.getItem('raoprime_astro_only_pin_v3')) {
        window.localStorage.setItem('raoprime_astro_only_pin_v3', '1');
        window.localStorage.setItem('raoprime_pinned_ids', JSON.stringify(['astro_baba']));
        return ['astro_baba'];
      }
    } catch {
      // Ignore storage edge cases
    }
    return safeReadStorage<string[]>('raoprime_pinned_ids', ['astro_baba']);
  });

  const [mutedIds, setMutedIds] = useState<string[]>(() =>
    safeReadStorage<string[]>('raoprime_muted_ids', [])
  );

  const [archivedIds, setArchivedIds] = useState<string[]>(() =>
    safeReadStorage<string[]>('raoprime_archived_ids', [])
  );

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    safeReadStorage<string[]>('raoprime_favorite_ids', ['dr_mira', 'dr_ruhi_rao', 'prof_aryan'])
  );

  const [unreadIds, setUnreadIds] = useState<string[]>(() =>
    safeReadStorage<string[]>('raoprime_unread_ids', ['dr_ruhi_rao', 'doctor'])
  );

  const [callLogs, setCallLogs] = useState<CallLogItem[]>(() => {
    const saved = safeReadStorage<CallLogItem[]>('raoprime_call_logs', []);
    if (!Array.isArray(saved)) return [];
    return saved.filter(log => log && typeof log.id === 'string' &&
      !SAMPLE_CALL_LOGS.some(sample => sample.id === log.id &&
        sample.personaId === log.personaId && sample.duration === log.duration)
    );
  });

  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>(() =>
    safeReadStorage<StatusUpdate[]>('raoprime_status_updates', SAMPLE_UPDATES)
  );

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('raoprime_theme') as ThemeMode;
    return saved || 'dark';
  });
  const [appleGlassMode, setAppleGlassMode] = useState<AppleGlassMode>(() => getAppleGlassMode());
  const [launchPopupPlatform, setLaunchPopupPlatform] = useState<'android' | 'ios' | undefined>(undefined);

  // UI Filters & Modals
  const [chatFilter, setChatFilter] = useState<ChatFilter>('all');
  const [homeSectionFilter, setHomeSectionFilter] = useState<string>('all');
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [inspectingPersona, setInspectingPersona] = useState<Persona | null>(null);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showCustomAiModal, setShowCustomAiModal] = useState(false);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showProfileSettingsModal, setShowProfileSettingsModal] = useState(false);
  const [apiKeyModalReason, setApiKeyModalReason] = useState<string | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    const onSwUpdate = () => setUpdateAvailable(true);
    window.addEventListener('raoprime_sw_update_available', onSwUpdate);
    return () => window.removeEventListener('raoprime_sw_update_available', onSwUpdate);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ reason?: string }>).detail;
      setApiKeyModalReason(detail?.reason || '');
    };
    const keySync = () => setHasApiKey(Boolean(getActiveGeminiApiKey()));
    window.addEventListener(OPEN_API_KEY_MODAL_EVENT, handler);
    window.addEventListener(API_KEY_UPDATED_EVENT, keySync);
    return () => {
      window.removeEventListener(OPEN_API_KEY_MODAL_EVENT, handler);
      window.removeEventListener(API_KEY_UPDATED_EVENT, keySync);
    };
  }, []);
  const [showIncomingTestModal, setShowIncomingTestModal] = useState<boolean>(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [contextMenuPersona, setContextMenuPersona] = useState<Persona | null>(null);

  // Sync Apple Liquid Glass mode (Auto on iOS/iPadOS, or manual On/Off)
  useEffect(() => {
    saveAppleGlassMode(appleGlassMode);
    applyAppleGlassTheme(appleGlassMode);
  }, [appleGlassMode]);

  // Real Theme Synchronization (dark / light / system)
  useEffect(() => {
    localStorage.setItem('raoprime_theme', themeMode);
    const applyTheme = () => {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    };
    applyTheme();
    if (themeMode === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [themeMode]);

  // Capacitor hardware back button + Browser/PWA History API back navigation
  const isHandlingPopStateRef = useRef(false);
  const navSnapshotRef = useRef({
    mode,
    activeTab,
    hasModal: false,
    hasFullCall: false,
  });

  const hasAnyModalOpen = Boolean(
    inspectingPersona ||
    showSearchOverlay ||
    showNewChatModal ||
    showCustomAiModal ||
    showCreateGroupModal ||
    showProfileSettingsModal ||
    showIncomingTestModal ||
    apiKeyModalReason !== null ||
    contextMenuPersona
  );

  const hasFullCallOverlay = Boolean(liveSession.isActive && liveSession.mode !== 'minimized');

  useEffect(() => {
    navSnapshotRef.current = {
      mode,
      activeTab,
      hasModal: hasAnyModalOpen,
      hasFullCall: hasFullCallOverlay,
    };
  }, [mode, activeTab, hasAnyModalOpen, hasFullCallOverlay]);

  const prevNavDepthRef = useRef(0);
  useEffect(() => {
    const isForwardScreen =
      mode === AppMode.TEXT ||
      mode === AppMode.VOICE ||
      hasFullCallOverlay ||
      activeTab !== 'chats' ||
      hasAnyModalOpen;

    const currentDepth =
      (activeTab !== 'chats' ? 1 : 0) +
      (mode === AppMode.TEXT ? 1 : 0) +
      (mode === AppMode.VOICE || hasFullCallOverlay ? 1 : 0) +
      (hasAnyModalOpen ? 1 : 0);

    if (!isHandlingPopStateRef.current && isForwardScreen && currentDepth > prevNavDepthRef.current) {
      try {
        window.history.pushState({ rpNav: true, depth: currentDepth }, '');
      } catch {
        // Ignore restricted history environments
      }
    }
    prevNavDepthRef.current = currentDepth;
    isHandlingPopStateRef.current = false;
  }, [mode, activeTab, hasAnyModalOpen, hasFullCallOverlay]);

  useEffect(() => {
    const onPopState = () => {
      const snap = navSnapshotRef.current;
      isHandlingPopStateRef.current = true;

      if (snap.hasModal) {
        setContextMenuPersona(null);
        setApiKeyModalReason(null);
        setShowIncomingTestModal(false);
        setShowProfileSettingsModal(false);
        setShowCreateGroupModal(false);
        setShowCustomAiModal(false);
        setShowNewChatModal(false);
        setShowSearchOverlay(false);
        setInspectingPersona(null);
        return;
      }

      if (snap.hasFullCall || snap.mode === AppMode.VOICE) {
        liveSession.setMode('minimized');
        setMode(activePersona ? AppMode.TEXT : AppMode.CONTACTS);
        return;
      }

      if (snap.mode === AppMode.TEXT) {
        setMode(AppMode.CONTACTS);
        return;
      }

      if (snap.activeTab !== 'chats') {
        setActiveTab('chats');
        return;
      }

      isHandlingPopStateRef.current = false;
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activePersona, liveSession]);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const backListener = CapApp.addListener('backButton', ({ canGoBack }) => {
        const snap = navSnapshotRef.current;
        if (snap.hasModal || snap.hasFullCall || snap.mode !== AppMode.CONTACTS || snap.activeTab !== 'chats') {
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
        if (!canGoBack) CapApp.exitApp();
      });
      return () => {
        backListener.then((l) => l.remove());
      };
    }
    localStorage.setItem('raoprime_custom_personas', JSON.stringify(customPersonas));
  }, [customPersonas]);

  useEffect(() => { localStorage.setItem('raoprime_ai_groups', JSON.stringify(aiGroups)); }, [aiGroups]);
  useEffect(() => { localStorage.setItem('raoprime_pinned_ids', JSON.stringify(pinnedIds)); }, [pinnedIds]);
  useEffect(() => { localStorage.setItem('raoprime_muted_ids', JSON.stringify(mutedIds)); }, [mutedIds]);
  useEffect(() => { localStorage.setItem('raoprime_archived_ids', JSON.stringify(archivedIds)); }, [archivedIds]);
  useEffect(() => { localStorage.setItem('raoprime_favorite_ids', JSON.stringify(favoriteIds)); }, [favoriteIds]);
  useEffect(() => { localStorage.setItem('raoprime_unread_ids', JSON.stringify(unreadIds)); }, [unreadIds]);
  useEffect(() => { localStorage.setItem('raoprime_call_logs', JSON.stringify(callLogs)); }, [callLogs]);
  useEffect(() => { localStorage.setItem('raoprime_status_updates', JSON.stringify(statusUpdates)); }, [statusUpdates]);

  // Record final live call duration
  useEffect(() => {
    if (liveSession.setOnCallEndCallback) {
      liveSession.setOnCallEndCallback((durationSeconds, p) => {
        const mins = Math.floor(durationSeconds / 60);
        const secs = durationSeconds % 60;
        const durFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        setCallLogs((prev) => {
          const idx = prev.findIndex((log) => log.personaId === p.id);
          if (idx !== -1) {
            const updated = [...prev];
            updated[idx] = { ...updated[idx], duration: durFormatted };
            return updated;
          }
          return prev;
        });
      });
    }
  }, [liveSession.setOnCallEndCallback]);

  // Incoming Call Manager Integration
  useEffect(() => {
    incomingCallManager.setLiveSessionActiveChecker(() => liveSession.isActive);
    incomingCallManager.setCustomPersonasGetter(() => customPersonas);

    const unsubscribe = incomingCallManager.subscribe((call) => {
      if (call && mutedIds.includes(call.personaId)) {
        incomingCallManager.declineCall();
        return;
      }
      setIncomingCall(call);
    });

    incomingCallManager.setActionCallback((action, call) => {
      if (action === 'accept') {
        const newCallLog: CallLogItem = {
          id: `call_${Date.now()}`,
          personaId: call.persona.id,
          personaName: call.persona.name,
          personaAvatar: call.persona.avatar,
          personaRole: call.persona.role,
          type: call.type === 'video' ? 'video' : 'voice',
          direction: 'incoming',
          status: 'answered',
          timestamp: new Date(),
          duration: '00:00',
          reason: call.reason,
        };
        setCallLogs((prev) => [newCallLog, ...prev]);
        setActivePersona(call.persona);
        const targetMode = call.type === 'video' ? 'video' : 'audio';
        liveSession.startSession(call.persona, targetMode, {
          isIncoming: true,
          reason: call.reason,
        });
      } else if (action === 'decline' || action === 'missed') {
        const newCallLog: CallLogItem = {
          id: `call_${Date.now()}`,
          personaId: call.persona.id,
          personaName: call.persona.name,
          personaAvatar: call.persona.avatar,
          personaRole: call.persona.role,
          type: call.type === 'video' ? 'video' : 'voice',
          direction: action === 'missed' ? 'missed' : 'incoming',
          status: action === 'missed' ? 'missed' : 'declined',
          timestamp: new Date(),
          duration: '00:00',
          reason: call.reason,
        };
        setCallLogs((prev) => [newCallLog, ...prev]);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [liveSession.isActive, customPersonas, liveSession.startSession, mutedIds]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [liveConfig, setLiveConfig] = useState<LiveRemoteConfig>(() => getCachedLiveConfig());

  useEffect(() => {
    const onLiveUpdate = (e: Event) => {
      const detail = (e as CustomEvent<LiveRemoteConfig>).detail;
      if (detail) setLiveConfig(detail);
      else setLiveConfig(getCachedLiveConfig());
    };
    window.addEventListener(LIVE_CONFIG_UPDATED_EVENT, onLiveUpdate);
    syncLiveConfigSilently(false);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncLiveConfigSilently(false);
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener(LIVE_CONFIG_UPDATED_EVENT, onLiveUpdate);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const allPersonas = mergeWebPersonasWithLiveConfig(PERSONAS, customPersonas, liveConfig);

  const startText = (persona: Persona) => {
    setUnreadIds((prev) => prev.filter((id) => id !== persona.id));
    setActiveGroup(null);
    setActivePersona(persona);
    setActiveTab('chats');
    setMode(AppMode.TEXT);
  };

  const openAiGroup = (group: AiGroup) => {
    const memberIds = group.memberPersonaIds || [];
    const members = memberIds
      .map((id) => allPersonas.find((p) => p.id === id))
      .filter((p): p is Persona => Boolean(p));
    const memberNames = members.map((m) => m.name).join(', ');
    const lead = members[0] || PERSONAS[0];

    const groupPersona: Persona = {
      id: group.id,
      name: group.name,
      role: memberNames ? `Council · ${memberNames}` : 'Multi-Specialist Council',
      description: group.description || 'Collaborative discussion room with selected specialists.',
      voiceName: lead?.voiceName || 'Aoede',
      systemInstruction: `Collaborative council discussion for ${group.name}.`,
      avatar: lead?.avatar || PERSONAS[0].avatar,
      color: 'from-blue-600 to-amber-500',
      avatarColor: '#3B82F6',
      department: 'all',
      departmentName: 'Council Group',
      departmentIcon: 'Users',
      isVerified: true,
    };
    setUnreadIds((prev) => prev.filter((id) => id !== group.id));
    setActiveGroup(group);
    setActivePersona(groupPersona);
    setActiveTab('chats');
    setMode(AppMode.TEXT);
  };

  const handleCreateGroup = async (group: AiGroup) => {
    const members = (group.memberPersonaIds || [])
      .map((id) => allPersonas.find((p) => p.id === id))
      .filter((p): p is Persona => Boolean(p));
    const seedMsg = createGroupWelcomeMessage(group, members);
    await saveMessages(group.id, [seedMsg]);
    setAiGroups((prev) => [group, ...prev]);
    openAiGroup(group);
    triggerToast(`${group.name} created with ${members.length} AI experts`);
  };

  const deleteAiGroup = (groupId: string) => {
    setAiGroups((prev) => prev.filter((g) => g.id !== groupId));
    setPinnedIds((prev) => prev.filter((id) => id !== groupId));
    if (activeGroup?.id === groupId || activePersona?.id === groupId) {
      setActiveGroup(null);
      setMode(AppMode.CONTACTS);
    }
    triggerToast('Group deleted');
  };

  // Handle PWA Home-Screen Shortcut launch URLs (?action=new-chat, ?chat=dr_mira, ?call=prime, ?tab=calls)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const chatId = params.get('chat');
    const callId = params.get('call');
    const tab = params.get('tab') as MainNavTab | null;

    if (!action && !chatId && !callId && !tab) return;

    if (action === 'new-chat') {
      setShowNewChatModal(true);
    } else if (chatId) {
      const target = [...PERSONAS, ...customPersonas].find((p) => p.id === chatId);
      if (target) startText(target);
    } else if (callId) {
      const target = [...PERSONAS, ...customPersonas].find((p) => p.id === callId);
      if (target) startVoice(target);
    } else if (tab && ['chats', 'thoughts', 'calls', 'experts', 'docs'].includes(tab)) {
      setActiveTab(tab);
      if (tab !== 'chats') setMode(AppMode.CONTACTS);
    }

    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {}
  }, []);

  const startVoice = (persona: Persona) => {
    if (liveSession.isActive && liveSession.persona?.id !== persona.id) {
      triggerToast(`Active call with ${liveSession.persona?.name}. End it before starting a new call.`);
      return;
    }
    const newCall: CallLogItem = {
      id: `call_${Date.now()}`,
      personaId: persona.id,
      personaName: persona.name,
      personaAvatar: persona.avatar,
      personaRole: persona.role,
      type: 'voice',
      direction: 'outgoing',
      timestamp: new Date(),
      duration: '00:00',
    };
    setCallLogs((prev) => [newCall, ...prev]);
    setActivePersona(persona);
    liveSession.startSession(persona, 'audio');
  };

  const startVideo = (persona: Persona) => {
    if (liveSession.isActive && liveSession.persona?.id !== persona.id) {
      triggerToast(`Active call with ${liveSession.persona?.name}. End it before starting a new call.`);
      return;
    }
    const newCall: CallLogItem = {
      id: `call_${Date.now()}`,
      personaId: persona.id,
      personaName: persona.name,
      personaAvatar: persona.avatar,
      personaRole: persona.role,
      type: 'together',
      direction: 'outgoing',
      timestamp: new Date(),
      duration: '00:00',
    };
    setCallLogs((prev) => [newCall, ...prev]);
    setActivePersona(persona);
    liveSession.startSession(persona, 'video');
  };

  const startTogether = (persona: Persona) => {
    if (liveSession.isActive && liveSession.persona?.id !== persona.id) {
      triggerToast(`Active call with ${liveSession.persona?.name}. End it before starting a new call.`);
      return;
    }
    const newCall: CallLogItem = {
      id: `call_${Date.now()}`,
      personaId: persona.id,
      personaName: persona.name,
      personaAvatar: persona.avatar,
      personaRole: persona.role,
      type: 'together',
      direction: 'outgoing',
      timestamp: new Date(),
      duration: '00:00',
    };
    setCallLogs((prev) => [newCall, ...prev]);
    setActivePersona(persona);
    liveSession.startSession(persona, 'together');
  };

  // Filtering & Sorting
  const filteredPersonas = allPersonas.filter((p) => {
    const isArchived = archivedIds.includes(p.id);
    if (chatFilter === 'archived') return isArchived;
    if (isArchived) return false;

    if (chatFilter === 'unread' && !unreadIds.includes(p.id)) return false;
    if (chatFilter === 'favorites' && !favoriteIds.includes(p.id)) return false;
    if (chatFilter === 'friends' && p.department !== 'bhaichara' && p.department !== 'enjoy') return false;
    if (chatFilter === 'doctors' && p.department !== 'medical') return false;
    if (chatFilter === 'experts' && (p.department === 'medical' || p.department === 'bhaichara' || p.department === 'enjoy')) return false;

    const matchesDept = selectedDept === 'all' || p.department === selectedDept;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.departmentName && p.departmentName.toLowerCase().includes(q));

    return matchesDept && matchesSearch;
  });

  const sortedPersonas = [...filteredPersonas].sort((a, b) => {
    const aPinned = pinnedIds.includes(a.id) ? 1 : 0;
    const bPinned = pinnedIds.includes(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;

    if (aPinned && bPinned) {
      if (a.id === 'astro_baba' && b.id !== 'astro_baba') return -1;
      if (b.id === 'astro_baba' && a.id !== 'astro_baba') return 1;
    }

    const aTime = chatMetadata[a.id]?.updatedAt || 0;
    const bTime = chatMetadata[b.id]?.updatedAt || 0;
    if (aTime !== bTime && (aTime > 0 || bTime > 0)) {
      return bTime - aTime;
    }

    return 0;
  });

  // Action Toggles
  const togglePin = (id: string) => {
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    setContextMenuPersona(null);
  };

  const toggleMute = (id: string) => {
    const willMute = !mutedIds.includes(id);
    setMutedIds((prev) => (willMute ? [...prev, id] : prev.filter((i) => i !== id)));
    setContextMenuPersona(null);
    triggerToast(willMute ? 'Chat muted' : 'Chat unmuted');
  };

  const toggleArchive = (id: string) => {
    setArchivedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    setContextMenuPersona(null);
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    setContextMenuPersona(null);
  };

  const toggleUnread = (id: string) => {
    setUnreadIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    setContextMenuPersona(null);
  };

  const handleLikeUpdate = (updateId: string) => {
    setStatusUpdates((prev) =>
      prev.map((u) => (u.id === updateId ? { ...u, isLiked: !u.isLiked } : u))
    );
  };

  const handleAddStatus = (content: string) => {
    const newUpdate: StatusUpdate = {
      id: `status_${Date.now()}`,
      personaId: 'user_self',
      personaName: 'You',
      personaAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
      personaRole: 'Personal Status',
      content,
      timestamp: new Date(),
      likesCount: 0,
      isLiked: false,
      hasSeen: true,
    };
    setStatusUpdates((prev) => [newUpdate, ...prev]);
    triggerToast('Status published to Thoughts');
  };

  const handleClearAllData = () => {
    const preserved: Record<string, string> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('raoprime_gemini_key_') || k === 'raoprime_active_uid')) {
          const val = localStorage.getItem(k);
          if (val) preserved[k] = val;
        }
      }
      localStorage.clear();
      Object.entries(preserved).forEach(([k, v]) => localStorage.setItem(k, v));
    } catch {
      // ignore storage errors
    }
    setCustomPersonas([]);
    setAiGroups([]);
    setPinnedIds([]);
    setMutedIds([]);
    setArchivedIds([]);
    setFavoriteIds([]);
    setUnreadIds([]);
    setCallLogs([]);
    setStatusUpdates(SAMPLE_UPDATES);
    setShowProfileSettingsModal(false);
    triggerToast('Local data reset complete');
  };

  // Active Live Call Layer
  const renderActiveCall = () => {
    if (!liveSession.isActive || !liveSession.persona) return null;
    if (liveSession.mode === 'minimized') {
      return (
        <VoiceChat
          key="active-call"
          persona={liveSession.persona}
          initialType={liveSession.isCameraOn ? 'video' : 'voice'}
          isMinimized={true}
          onRestore={() =>
            liveSession.setMode(liveSession.previousMode || (liveSession.isCameraOn ? 'video' : 'audio'))
          }
          onEndCall={() => liveSession.endSession()}
          onBack={() => liveSession.setMode('minimized')}
          currentTime={currentTime}
        />
      );
    }
    if (liveSession.mode === 'audio') {
      return (
        <VoiceChat
          key="active-call"
          persona={liveSession.persona}
          initialType="voice"
          isMinimized={false}
          onMinimize={() => liveSession.setMode('minimized')}
          onRestore={() => liveSession.setMode('audio')}
          onEndCall={() => liveSession.endSession()}
          onBack={() => liveSession.setMode('minimized')}
          currentTime={currentTime}
        />
      );
    }
    if (liveSession.mode === 'video') {
      return (
        <VideoCall
          key="active-call"
          persona={liveSession.persona}
          onEnd={() => liveSession.endSession()}
          onMinimize={() => liveSession.setMode('minimized')}
          onRestore={() => liveSession.setMode('video')}
          isMinimized={false}
        />
      );
    }
    if (liveSession.mode === 'together') {
      return (
        <TogetherMode
          key="active-call"
          persona={liveSession.persona}
          onEnd={() => liveSession.endSession()}
          onMinimize={() => liveSession.setMode('minimized')}
          onRestore={() => liveSession.setMode('together')}
          isMinimized={false}
        />
      );
    }
    return null;
  };

  // Strict 2-destination navigation lock across mobile AND desktop (Home | Calls only)
  const navItems: { id: MainNavTab; label: string; icon: React.ComponentType<{ active?: boolean; className?: string }> }[] = [
    { id: 'chats', label: 'Home', icon: AppleChatsIcon },
    { id: 'calls', label: 'Calls', icon: AppleCallsIcon },
  ];

  // Reusable Chats Inbox Column (WhatsApp Desktop / Mobile List)
  const renderInboxList = () => (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] relative">
      {/* Desktop 60px Inbox Header */}
      <div className="hidden md:flex h-[60px] px-4 items-center justify-between gap-2 shrink-0">
        <h2 className="font-display text-[20px] font-bold text-[var(--text-primary)] tracking-tight">Chats</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowNewChatModal(true)}
            className="w-9 h-9 rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors ios-press"
            title="New Chat"
            aria-label="New Chat"
          >
            <Plus className="w-5 h-5" strokeWidth={2} />
          </button>
          <button
            onClick={() => setShowCreateGroupModal(true)}
            className="w-9 h-9 rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors ios-press"
            title="New Council Group"
            aria-label="New Council Group"
          >
            <Users className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Calm Single Search + Slim View Switcher */}
      <div className="px-4 pt-3.5 md:pt-0 pb-3 space-y-3 shrink-0">
        {homeSectionFilter !== 'all' && !searchQuery ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setHomeSectionFilter('all')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors ios-press"
            >
              <span className="w-8 h-8 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] flex items-center justify-center">
                <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
              </span>
              <span>Back to Explore</span>
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[var(--text-muted)] pointer-events-none" strokeWidth={2} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask anyone or search..."
                aria-label="Filter chats"
                className="apple-glass-pill w-full h-11 bg-[var(--bg-input)] border border-[var(--border-subtle)] focus:border-[var(--accent-primary)] rounded-2xl pl-11 pr-9 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  aria-label="Clear filter"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-1 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-subtle)] grid grid-cols-3 gap-1">
              {([
                { id: 'all', label: 'Explore' },
                { id: 'unread', label: 'Unread' },
                { id: 'groups', label: 'Groups' },
              ] as const).map(({ id, label }) => {
                const isSelected = chatFilter === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      setChatFilter(id);
                      setHomeSectionFilter('all');
                    }}
                    className={`h-8 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all ios-press ${
                      isSelected
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{label}</span>
                    {id === 'unread' && unreadIds.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--accent-primary)] text-white leading-none">
                        {unreadIds.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Scrollable Hub / Room View */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain custom-scrollbar pb-28 md:pb-6">
        {chatFilter === 'archived' && (
          <button
            onClick={() => setChatFilter('all')}
            className="w-full px-3 py-2 mb-1 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] text-xs font-semibold text-blue-500 flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Inbox</span>
          </button>
        )}

        {archivedIds.length > 0 && chatFilter === 'all' && (
          <button
            onClick={() => setChatFilter('archived')}
            className="w-full px-3 py-2.5 rounded-xl hover:bg-[var(--bg-surface-hover)] flex items-center gap-3 text-left transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
              <Archive className="w-4 h-4" strokeWidth={1.85} />
            </div>
            <span className="text-xs font-semibold text-[var(--text-primary)] flex-1">Archived Chats</span>
            <span className="text-xs font-mono-tabular text-[var(--text-muted)]">{archivedIds.length}</span>
          </button>
        )}

        {/* Unified Inbox Rows: Pinned Contacts (#1 Astro Baba always first) -> Groups -> Unpinned Contacts */}
        {(() => {
          const renderPersonaRow = (persona: Persona) => {
            const isPinned = pinnedIds.includes(persona.id);
            const isMuted = mutedIds.includes(persona.id);
            const isUnread = unreadIds.includes(persona.id);
            const isSelected = activePersona?.id === persona.id && !activeGroup && activeTab === 'chats';

            return (
              <div
                key={persona.id}
                onClick={() => startText(persona)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenuPersona(persona);
                }}
                data-selected={isSelected ? 'true' : 'false'}
                className={`apple-glass-row group px-4 flex items-center gap-3.5 cursor-pointer select-none transition-all duration-150 active:scale-[0.985] active:bg-[var(--bg-surface-hover)] ios-press ${
                  isSelected
                    ? 'md:bg-[var(--bg-surface-hover)]'
                    : 'hover:bg-[var(--bg-surface-hover)]/65'
                }`}
              >
                <div className="relative w-[54px] flex items-center justify-center shrink-0 py-3">
                  <PersonaAvatar
                    persona={persona}
                    sizeClass="w-[50px] h-[50px]"
                    showOnlineDot
                    dotClass="w-3 h-3 bottom-0 right-0"
                  />
                </div>

                <div className="flex-1 min-w-0 py-3 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[16px] font-bold text-[var(--text-primary)] truncate flex items-center gap-1.5 leading-snug">
                      <span className="truncate">{persona.name}</span>
                      {persona.isVerified && (
                        <VerifiedBadge
                          size="w-4 h-4"
                          variant={persona.badgeTier === 'gold' ? 'gold' : 'blue'}
                        />
                      )}
                      {persona.isCustom && (
                        <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 shrink-0">
                          Custom
                        </span>
                      )}
                    </h3>
                    <span className={`text-[12px] font-mono-tabular font-semibold shrink-0 ${isUnread ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}>
                      {chatMetadata[persona.id]?.updatedAt
                        ? new Date(chatMetadata[persona.id].updatedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className={`text-[13.5px] truncate leading-snug ${isUnread ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)] font-medium'}`}>
                      {persona.role}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isPinned && (
                        <ApplePinIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            persona.badgeTier === 'gold' ? 'text-amber-400' : 'text-[var(--accent-primary)]'
                          }`}
                        />
                      )}
                      {isMuted && <VolumeX className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" strokeWidth={2} />}
                      {isUnread && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setContextMenuPersona(persona);
                        }}
                        className="w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 hover:bg-[var(--bg-rail)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-opacity"
                        title="Chat Options"
                        aria-label="Chat Options"
                      >
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          };

          const pinnedList = chatFilter !== 'groups' ? sortedPersonas.filter((p) => pinnedIds.includes(p.id)) : [];
          const unpinnedList = chatFilter !== 'groups' ? sortedPersonas.filter((p) => !pinnedIds.includes(p.id)) : [];
          const visibleGroups = (chatFilter === 'all' || chatFilter === 'groups')
            ? aiGroups.filter((g) => {
                const q = searchQuery.toLowerCase().trim();
                return !q || g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q);
              })
            : [];

          const isCategorizedHome = chatFilter === 'all' && !searchQuery.trim();
          const sectionDefs: Array<{
            id: string;
            title: string;
            subtitle: string;
            icon: React.FC<{ className?: string; strokeWidth?: number }>;
            accent: string;
            depts: string[];
          }> = [
            {
              id: 'study',
              title: 'Study & Exams',
              subtitle: 'English, coding & exam prep',
              icon: GraduationCap,
              accent: 'text-blue-400',
              depts: ['education'],
            },
            {
              id: 'health',
              title: 'Health & Fitness',
              subtitle: 'Doctors, wellness & nutrition',
              icon: Stethoscope,
              accent: 'text-emerald-400',
              depts: ['medical', 'fitness'],
            },
            {
              id: 'tech',
              title: 'Tech & Cyber',
              subtitle: 'Software, AI & cybersecurity',
              icon: Code2,
              accent: 'text-sky-400',
              depts: ['tech'],
            },
            {
              id: 'career',
              title: 'Career & Money',
              subtitle: 'Jobs, startups & finance',
              icon: Briefcase,
              accent: 'text-amber-400',
              depts: ['career', 'finance', 'business', 'creative'],
            },
            {
              id: 'law',
              title: 'Law & Leaders',
              subtitle: 'Legal, safety & leaders',
              icon: ShieldCheck,
              accent: 'text-orange-400',
              depts: ['legal', 'leaders'],
            },
            {
              id: 'talks',
              title: 'Life & Friends',
              subtitle: 'Mindset & casual talks',
              icon: Sparkles,
              accent: 'text-cyan-400',
              depts: ['lifestyle', 'bhaichara', 'enjoy', 'all'],
            },
          ];

          const customUnpinned = unpinnedList.filter((p) => p.isCustom);
          const standardUnpinned = unpinnedList.filter((p) => !p.isCustom);
          const toggleSection = (sid: string) =>
            setCollapsedSections((prev) => ({ ...prev, [sid]: !prev[sid] }));

          const renderGroupRow = (g: AiGroup) => {
            const members = (g.memberPersonaIds || [])
              .map((id) => allPersonas.find((p) => p.id === id))
              .filter((p): p is Persona => Boolean(p));
            const groupSubtitle = g.description?.trim() || members.map((m) => m.name.split(' ')[0]).join(', ');
            const isGroupSelected = mode === AppMode.TEXT && activeGroup?.id === g.id;
            return (
              <div
                key={g.id}
                onClick={() => openAiGroup(g)}
                className={`apple-glass-row w-full px-4 flex items-center gap-3.5 text-left cursor-pointer group transition-colors ${
                  isGroupSelected ? 'bg-[var(--bg-surface-hover)]' : 'hover:bg-[var(--bg-surface-hover)]/70'
                }`}
              >
                <div className="py-3 shrink-0">
                  {members.length > 0 ? (
                    <div className="w-[50px] h-[50px] relative flex items-center justify-center">
                      <img
                        src={members[0].avatar}
                        alt={members[0].name}
                        className="w-8 h-8 rounded-full object-cover border-2 border-[var(--bg-app)] absolute top-0.5 left-0.5"
                      />
                      {members[1] && (
                        <img
                          src={members[1].avatar}
                          alt={members[1].name}
                          className="w-8 h-8 rounded-full object-cover border-2 border-[var(--bg-app)] absolute bottom-0.5 right-0.5"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="w-[50px] h-[50px] rounded-full bg-[var(--accent-light)] border border-[var(--accent-primary)]/25 flex items-center justify-center text-[var(--accent-primary)]">
                      <Users className="w-5 h-5" strokeWidth={2} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 py-3 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)] truncate">{g.name}</h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/25 shrink-0">
                      {members.length || 2} Group
                    </span>
                  </div>
                  <p className="text-[13.5px] text-[var(--text-secondary)] truncate mt-0.5">{groupSubtitle}</p>
                </div>
              </div>
            );
          };

          const renderSectionHeader = (
            id: string,
            title: string,
            subtitle: string,
            count: number,
            IconComp: React.FC<{ className?: string; strokeWidth?: number }>,
            accent: string,
            extraAction?: React.ReactNode
          ) => {
            const isCollapsed = Boolean(collapsedSections[id]) && homeSectionFilter === 'all';
            return (
              <div className="px-4 pt-4 pb-1.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleSection(id)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
                >
                  <span className={`w-7 h-7 rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 ${accent}`}>
                    <IconComp className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] font-bold tracking-tight text-[var(--text-primary)]">
                        {title}
                      </span>
                      <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded-full bg-[var(--bg-input)] text-[var(--text-muted)]">
                        {count}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] truncate leading-tight">
                      {subtitle}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  {extraAction}
                  <button
                    type="button"
                    onClick={() => toggleSection(id)}
                    aria-label={isCollapsed ? `Expand ${title}` : `Collapse ${title}`}
                    className="w-7 h-7 rounded-full hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-muted)]"
                  >
                    {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          };

          if (isCategorizedHome) {
            const categoryCards = sectionDefs.map((sec) => ({
              ...sec,
              items: standardUnpinned.filter((p) => sec.depts.includes(p.department || 'all')),
              tint:
                sec.id === 'study'
                  ? 'from-blue-500/[0.14] to-blue-600/[0.04] border-blue-500/20'
                  : sec.id === 'health'
                  ? 'from-emerald-500/[0.14] to-emerald-600/[0.04] border-emerald-500/20'
                  : sec.id === 'tech'
                  ? 'from-sky-500/[0.14] to-cyan-600/[0.04] border-sky-500/20'
                  : sec.id === 'career'
                  ? 'from-amber-500/[0.14] to-orange-500/[0.04] border-amber-500/20'
                  : sec.id === 'law'
                  ? 'from-orange-500/[0.14] to-amber-600/[0.04] border-orange-500/20'
                  : 'from-cyan-500/[0.14] to-blue-500/[0.04] border-cyan-500/20',
            }));

            // Dedicated Category Room View (big, calm, spacious expert cards!)
            if (homeSectionFilter !== 'all') {
              const activeCat = categoryCards.find((c) => c.id === homeSectionFilter);
              if (activeCat) {
                const CatIcon = activeCat.icon;
                return (
                  <div className="px-4 py-2 space-y-4 animate-ios-fade-in">
                    <div className={`rounded-3xl border bg-gradient-to-br p-4 flex items-center gap-3.5 ${activeCat.tint}`}>
                      <span className={`w-12 h-12 rounded-2xl bg-[var(--bg-surface)]/80 border border-[var(--border-subtle)] flex items-center justify-center shrink-0 ${activeCat.accent}`}>
                        <CatIcon className="w-6 h-6" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-bold text-[var(--text-primary)] tracking-tight leading-tight">
                          {activeCat.title}
                        </h3>
                        <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                          {activeCat.items.length} experts · {activeCat.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {activeCat.items.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => startText(p)}
                          className="apple-glass-card rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-4 space-y-3.5 cursor-pointer transition-all ios-card-press"
                        >
                          <div className="flex items-start gap-3.5">
                            <PersonaAvatar
                              persona={p}
                              sizeClass="w-14 h-14"
                              showOnlineDot
                              dotClass="w-3 h-3 bottom-0 right-0"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-[17px] font-bold text-[var(--text-primary)] flex items-center gap-1.5 truncate">
                                <span className="truncate">{p.name}</span>
                                {p.isVerified && (
                                  <VerifiedBadge size="w-4 h-4" variant={p.badgeTier === 'gold' ? 'gold' : 'blue'} />
                                )}
                              </h4>
                              <p className="text-[13px] font-semibold text-[var(--accent-primary)] truncate mt-0.5">
                                {p.role}
                              </p>
                              <p className="text-[12.5px] text-[var(--text-secondary)] line-clamp-2 mt-1 leading-relaxed">
                                {p.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-0.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => startText(p)}
                              className="flex-1 h-10 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 ios-press"
                            >
                              <MessageSquare className="w-4 h-4" strokeWidth={2.1} />
                              <span>Chat</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => startVoice(p)}
                              className="w-10 h-10 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-500 flex items-center justify-center ios-press"
                              aria-label={`Voice call ${p.name}`}
                            >
                              <Phone className="w-4 h-4" strokeWidth={2.1} />
                            </button>
                            <button
                              type="button"
                              onClick={() => startVideo(p)}
                              className="w-10 h-10 rounded-full bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-400 flex items-center justify-center ios-press"
                              aria-label={`Video call ${p.name}`}
                            >
                              <Video className="w-4 h-4" strokeWidth={2.1} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }
            }

            // Default Calm Spacious Hub View (Spotlight + 2x3 Category Grid + Your Rooms)
            const heroPinned = pinnedList[0] || allPersonas.find((p) => p.id === 'astro_baba');
            const otherPinned = pinnedList.slice(1);

            return (
              <div className="px-4 py-1.5 space-y-5">
                {/* Pinned Spotlight Card (Astro Baba) */}
                {heroPinned && (
                  <div
                    onClick={() => startText(heroPinned)}
                    className="apple-glass-card rounded-3xl p-4 border border-amber-400/30 bg-gradient-to-br from-amber-500/[0.13] via-amber-500/[0.04] to-transparent cursor-pointer transition-all ios-card-press"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <PersonaAvatar
                          persona={heroPinned}
                          sizeClass="w-14 h-14"
                          showOnlineDot
                          dotClass="w-3 h-3 bottom-0 right-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-400 inline-flex items-center gap-1">
                              <ApplePinIcon className="w-3 h-3 text-amber-400" />
                              Pinned
                            </span>
                          </div>
                          <h3 className="font-display text-[17.5px] font-bold text-[var(--text-primary)] flex items-center gap-1.5 truncate mt-0.5">
                            <span className="truncate">{heroPinned.name}</span>
                            {heroPinned.isVerified && (
                              <VerifiedBadge size="w-4 h-4" variant={heroPinned.badgeTier === 'gold' ? 'gold' : 'blue'} />
                            )}
                          </h3>
                          <p className="text-[12.5px] text-[var(--text-secondary)] truncate">{heroPinned.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => startVoice(heroPinned)}
                          className="w-10 h-10 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-400 flex items-center justify-center ios-press"
                          aria-label={`Call ${heroPinned.name}`}
                        >
                          <Phone className="w-4 h-4" strokeWidth={2.1} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Other User-Pinned Contacts */}
                {otherPinned.length > 0 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-hide -mx-1 px-1">
                    {otherPinned.map((p) => (
                      <button
                        key={`pin_${p.id}`}
                        type="button"
                        onClick={() => startText(p)}
                        className="apple-glass-pill shrink-0 flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] ios-press"
                      >
                        <img src={p.avatar} alt={p.name} className="w-7 h-7 rounded-full object-cover" />
                        <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">{p.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Spacious 2x3 Visual Category Grid */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h3 className="font-display text-[15px] font-bold text-[var(--text-primary)] tracking-tight">
                      Explore by Need
                    </h3>
                    <span className="text-[11.5px] text-[var(--text-muted)] font-medium">Tap a room</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {categoryCards.filter((c) => c.items.length > 0).map((cat) => {
                      const CatIcon = cat.icon;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setHomeSectionFilter(cat.id)}
                          className={`apple-glass-card rounded-[24px] border bg-gradient-to-br p-4 text-left flex flex-col justify-between min-h-[132px] transition-transform ios-card-press ${cat.tint}`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <span className={`w-10 h-10 rounded-2xl bg-[var(--bg-surface)]/80 border border-[var(--border-subtle)] flex items-center justify-center shrink-0 ${cat.accent}`}>
                              <CatIcon className="w-5 h-5" strokeWidth={2.1} />
                            </span>
                            <div className="flex items-center -space-x-2">
                              {cat.items.slice(0, 3).map((m) => (
                                <img
                                  key={m.id}
                                  src={m.avatar}
                                  alt={m.name}
                                  className="w-6 h-6 rounded-full object-cover border-2 border-[var(--bg-surface)]"
                                />
                              ))}
                            </div>
                          </div>

                          <div className="mt-3">
                            <p className="font-display text-[15px] font-bold text-[var(--text-primary)] leading-tight truncate">
                              {cat.title}
                            </p>
                            <p className="text-[11.5px] text-[var(--text-secondary)] mt-0.5 truncate">
                              {cat.items.length} experts · {cat.subtitle.split(',')[0]}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Your Rooms: Groups & Custom Contacts */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h3 className="font-display text-[15px] font-bold text-[var(--text-primary)] tracking-tight">
                      Your Rooms
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowCreateGroupModal(true)}
                        className="h-7 px-3 rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-[11.5px] font-semibold ios-press"
                      >
                        + Group
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCustomAiModal(true)}
                        className="h-7 px-3 rounded-full bg-[var(--accent-primary)] text-white text-[11.5px] font-semibold ios-press"
                      >
                        + New AI
                      </button>
                    </div>
                  </div>

                  {visibleGroups.length === 0 && customUnpinned.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => setShowCreateGroupModal(true)}
                      className="apple-glass-card w-full rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/60 p-4 flex items-center gap-3.5 text-left hover:bg-[var(--bg-surface-hover)]/60 transition-colors ios-card-press"
                    >
                      <span className="w-11 h-11 rounded-2xl bg-[var(--accent-light)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5" strokeWidth={2.1} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-bold text-[var(--text-primary)]">Create a Group Room</p>
                        <p className="text-[12px] text-[var(--text-secondary)] truncate">Mix 2–5 experts in one shared chat</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    </button>
                  ) : (
                    <div className="apple-glass-card rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden divide-y divide-[var(--border-subtle)]">
                      {visibleGroups.map(renderGroupRow)}
                      {customUnpinned.map(renderPersonaRow)}
                    </div>
                  )}
                </section>
              </div>
            );
          }

          return (
            <>
              {pinnedList.map(renderPersonaRow)}
              {visibleGroups.map(renderGroupRow)}

              {chatFilter === 'groups' && aiGroups.length === 0 && (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
                    <Users className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">No council groups created yet.</p>
                  <button
                    onClick={() => setShowCreateGroupModal(true)}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold ios-press"
                  >
                    Create Council Group
                  </button>
                </div>
              )}

              {unpinnedList.map(renderPersonaRow)}

              {chatFilter !== 'groups' && sortedPersonas.length === 0 && (
                <div className="py-16 px-6 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
                    <MessageSquare className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">No matching conversations</p>
                  <p className="text-xs text-[var(--text-secondary)]">Try another filter or start a new conversation.</p>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );

  // Directory Tab View
  const renderDirectory = () => (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-5 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] md:text-[28px] font-bold text-[var(--text-primary)] tracking-tight leading-tight">Directory</h2>
          <p className="text-[14px] text-[var(--text-secondary)] mt-0.5">
            Direct messaging, live voice, video, and Virtual Mode consultations
          </p>
        </div>
        <button
          onClick={() => setShowCustomAiModal(true)}
          className="h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ios-press shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          <span className="hidden sm:inline">Custom Contact</span>
        </button>
      </div>

      {/* Department Filter Bar */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept.id}
            onClick={() => setSelectedDept(dept.id)}
            className={`px-3.5 py-2 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ios-press ${
              selectedDept === dept.id
                ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                : 'bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <DepartmentIcon department={dept.id} className="w-4 h-4" />
            <span>{dept.name.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Responsive Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-6">
        {filteredPersonas.map((persona) => (
          <div
            key={persona.id}
            className="apple-glass-card bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={persona.avatar}
                    onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                    alt={persona.name}
                    className="w-13 h-13 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                      <span className="truncate">{persona.name}</span>
                      {persona.isVerified && <VerifiedBadge size="w-4 h-4" />}
                    </h3>
                    <p className="text-[13px] font-medium text-[var(--accent-primary)] truncate">{persona.role}</p>
                    {persona.departmentName && (
                      <div className="flex items-center gap-1 text-[12px] text-[var(--text-muted)] mt-0.5">
                        <DepartmentIcon department={persona.department} iconName={persona.departmentIcon} className="w-3.5 h-3.5" />
                        <span className="truncate">{persona.departmentName}</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setInspectingPersona(persona)}
                  className="px-3 py-1.5 rounded-full bg-[var(--bg-input)] hover:bg-[var(--bg-surface-hover)] text-[12px] font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors shrink-0"
                >
                  Details
                </button>
              </div>

              <p className="text-[13.5px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                {persona.description}
              </p>

              {persona.clinicProfile && (
                <div className="text-[12px] text-[var(--text-secondary)] bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                  <span>Consult {persona.clinicProfile.consultationFee}</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span>Dr. Sample {persona.clinicProfile.doctorSampleCollectionFee || '₹13,500'}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => startText(persona)}
                className="flex-1 h-10 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ios-press"
              >
                <MessageSquare className="w-4 h-4" strokeWidth={2} />
                <span>Chat</span>
              </button>
              <button
                onClick={() => startVoice(persona)}
                className="w-10 h-10 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-500 flex items-center justify-center transition-colors ios-press"
                title="Voice Call"
                aria-label={`Voice call ${persona.name}`}
              >
                <Phone className="w-[18px] h-[18px]" strokeWidth={2} />
              </button>
              <button
                onClick={() => startVideo(persona)}
                className="w-10 h-10 rounded-xl bg-[var(--accent-light)] hover:opacity-90 border border-[var(--accent-primary)]/35 text-[var(--accent-primary)] flex items-center justify-center transition-colors ios-press"
                title="Video Call"
                aria-label={`Video call ${persona.name}`}
              >
                <Video className="w-[18px] h-[18px]" strokeWidth={2} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="apple-shell-bg h-[100dvh] w-full bg-[var(--bg-app)] text-[var(--text-primary)] flex overflow-hidden relative select-none">
      {/* Global Toast */}
      {appToast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] shadow-2xl animate-ios-scale-in">
          {appToast}
        </div>
      )}

      {/* In-App PWA Update Banner (Positioned above bottom dock — never blocks top header!) */}
      {updateAvailable && (
        <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] md:bottom-6 left-1/2 -translate-x-1/2 z-[125] px-4 py-2.5 rounded-full apple-solid-menu border border-[var(--border-strong)] shadow-2xl flex items-center gap-3 animate-ios-slide-up">
          <span className="text-[13px] font-medium text-[var(--text-primary)]">New update ready</span>
          <button
            onClick={() => window.location.reload()}
            className="px-3 py-1 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold ios-press"
          >
            Update
          </button>
        </div>
      )}

      <Suspense fallback={null}>
      {/* STABLE ACTIVE CALL OVERLAY */}
      <div
        className={`fixed inset-0 z-[100] flex flex-col ${
          liveSession.isActive && liveSession.mode !== 'minimized'
            ? 'pointer-events-auto bg-black'
            : 'pointer-events-none'
        }`}
        onClick={(e) => {
          if (liveSession.isActive && liveSession.mode !== 'minimized') e.stopPropagation();
        }}
        onPointerDown={(e) => {
          if (liveSession.isActive && liveSession.mode !== 'minimized') e.stopPropagation();
        }}
      >
        {renderActiveCall()}
      </div>

      {/* INCOMING CALL OVERLAY */}
      {incomingCall && (
        <IncomingCall
          incomingCall={incomingCall}
          onAccept={() => incomingCallManager.acceptCall()}
          onDecline={() => incomingCallManager.declineCall()}
        />
      )}

      {/* MODALS */}
      {showIncomingTestModal && (
        <IncomingCallTestModal personas={allPersonas} onClose={() => setShowIncomingTestModal(false)} />
      )}
      {showSearchOverlay && (
        <SearchOverlay
          personas={allPersonas}
          onClose={() => setShowSearchOverlay(false)}
          onStartText={startText}
          onStartVoice={startVoice}
        />
      )}
      {showNewChatModal && (
        <NewChatModal
          personas={allPersonas}
          onClose={() => setShowNewChatModal(false)}
          onStartText={startText}
          onOpenCustomAi={() => setShowCustomAiModal(true)}
          onOpenCreateGroup={() => setShowCreateGroupModal(true)}
        />
      )}
      {showCustomAiModal && (
        <CustomAiModal
          onClose={() => setShowCustomAiModal(false)}
          onCreatePersona={(newPersona) => {
            setCustomPersonas((prev) => [newPersona, ...prev]);
            startText(newPersona);
          }}
        />
      )}
      {showCreateGroupModal && (
        <CreateGroupModal
          personas={allPersonas}
          onClose={() => setShowCreateGroupModal(false)}
          onCreateGroup={handleCreateGroup}
        />
      )}
      {apiKeyModalReason !== null && (
        <ApiKeyModal
          reason={apiKeyModalReason || undefined}
          onClose={() => setApiKeyModalReason(null)}
        />
      )}

      {showProfileSettingsModal && (
        <ProfileSettingsModal
          onClose={() => setShowProfileSettingsModal(false)}
          themeMode={themeMode}
          onSelectTheme={setThemeMode}
          appleGlassMode={appleGlassMode}
          onSelectAppleGlassMode={setAppleGlassMode}
          onOpenAppleInstallGuide={() => {
            setShowProfileSettingsModal(false);
            setLaunchPopupPlatform('ios');
            setShowAppLaunchPopup(true);
          }}
          onClearAllData={handleClearAllData}
        />
      )}
      <AppLaunchPopup
        isOpen={showAppLaunchPopup && !liveSession.isActive && !incomingCall}
        initialPlatform={launchPopupPlatform}
        onClose={() => {
          setLaunchPopupPlatform(undefined);
          dismissAppLaunchPopup();
        }}
      />
      {inspectingPersona && (
        <ExpertProfileModal
          persona={inspectingPersona}
          onClose={() => setInspectingPersona(null)}
          onStartText={startText}
          onStartVoice={startVoice}
          onStartVideo={startVideo}
          onStartTogether={startTogether}
        />
      )}

      {/* CHAT CONTEXT MENU MODAL */}
      {contextMenuPersona && (
        <div
          onClick={() => setContextMenuPersona(null)}
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-ios-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl animate-ios-slide-up"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <img
                src={contextMenuPersona.avatar}
                alt={contextMenuPersona.name}
                className="w-11 h-11 rounded-full object-cover border border-[var(--border-subtle)]"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-display text-sm font-bold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                  {contextMenuPersona.name}
                  {contextMenuPersona.isVerified && <VerifiedBadge size="w-3.5 h-3.5" />}
                </h4>
                <p className="text-xs text-[var(--text-secondary)] truncate">{contextMenuPersona.role}</p>
              </div>
              <button
                onClick={() => setContextMenuPersona(null)}
                className="w-8 h-8 rounded-xl bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => togglePin(contextMenuPersona.id)}
                className="p-3 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center gap-2 font-medium text-[var(--text-primary)]"
              >
                <Pin className="w-4 h-4 text-blue-500" strokeWidth={1.85} />
                <span>{pinnedIds.includes(contextMenuPersona.id) ? 'Unpin' : 'Pin'}</span>
              </button>

              <button
                onClick={() => toggleMute(contextMenuPersona.id)}
                className="p-3 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center gap-2 font-medium text-[var(--text-primary)]"
              >
                <VolumeX className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.85} />
                <span>{mutedIds.includes(contextMenuPersona.id) ? 'Unmute' : 'Mute'}</span>
              </button>

              <button
                onClick={() => toggleFavorite(contextMenuPersona.id)}
                className="p-3 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center gap-2 font-medium text-[var(--text-primary)]"
              >
                <Star className="w-4 h-4 text-amber-500" strokeWidth={1.85} />
                <span>{favoriteIds.includes(contextMenuPersona.id) ? 'Unfavorite' : 'Favorite'}</span>
              </button>

              <button
                onClick={() => toggleUnread(contextMenuPersona.id)}
                className="p-3 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center gap-2 font-medium text-[var(--text-primary)]"
              >
                <CheckCheck className="w-4 h-4 text-emerald-500" strokeWidth={1.85} />
                <span>{unreadIds.includes(contextMenuPersona.id) ? 'Mark Read' : 'Unread'}</span>
              </button>

              <button
                onClick={() => toggleArchive(contextMenuPersona.id)}
                className="col-span-2 p-3 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-center gap-2 font-medium text-[var(--text-secondary)]"
              >
                <Archive className="w-4 h-4" strokeWidth={1.85} />
                <span>{archivedIds.includes(contextMenuPersona.id) ? 'Unarchive Conversation' : 'Archive Conversation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DESKTOP WHATSAPP ICON RAIL (md+) ================= */}
      <aside className="apple-desktop-rail hidden md:flex flex-col items-center w-[64px] bg-[var(--bg-rail)] border-r border-[var(--border-subtle)] py-3 shrink-0 z-20">
        {/* Brand Monogram */}
        <div className="mb-4">
          <BrandLogo size={34} />
        </div>

        {/* Navigation Icons */}
        <nav className="flex-1 flex flex-col items-center gap-2 w-full px-2">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => navigateToMainTab(id)}
                className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors ios-press ${
                  isActive
                    ? 'bg-[var(--accent-light)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                }`}
                title={label}
                aria-label={label}
              >
                <Icon
                  active={isActive}
                  className="w-[21px] h-[21px]"
                />
                {id === 'chats' && unreadIds.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--accent-primary)] text-white text-[12px] font-mono-tabular font-bold flex items-center justify-center">
                    {unreadIds.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Utility Icons & Account */}
        <div className="flex flex-col items-center gap-2 w-full px-2 pt-3 border-t border-[var(--border-subtle)]">
          <button
            onClick={() => setShowSearchOverlay(true)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
            title="Global Search"
            aria-label="Global Search"
          >
            <Search className="w-[19px] h-[19px]" strokeWidth={1.85} />
          </button>

          <button
            onClick={() => setShowIncomingTestModal(true)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
            title="Call Simulator"
            aria-label="Call Simulator"
          >
            <BellRing className="w-[19px] h-[19px]" strokeWidth={1.85} />
          </button>

          <button
            onClick={() => setShowProfileSettingsModal(true)}
            className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--bg-surface-hover)] transition-colors ios-press"
            title={hasApiKey ? 'Account & Settings (API Key Active)' : 'Account & Settings (Add Gemini Key)'}
            aria-label="Account & Settings"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Account'}
                className="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)]"
              />
            ) : (
              <Settings className="w-[20px] h-[20px] text-[var(--text-secondary)]" strokeWidth={1.85} />
            )}
            <span
              className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-rail)] ${
                hasApiKey ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </button>
        </div>
      </aside>

      {/* ================= MAIN WORKSPACE AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* MOBILE TOP BAR: Only shown on secondary Calls/Docs views; Home, Room & Assistant render the locked RaoprimeTopBar */}
        {!(mode === AppMode.TEXT && activePersona) && activeTab !== 'chats' && (
          <div className="md:hidden shrink-0 z-20 bg-white">
            <RaoprimeTopBar onOpenSettings={() => { setShowApprovedSettings(true); setActiveTab('chats'); }} />
          </div>
        )}

        {/* CONTENT BODY (Persistent Tab Caching: visited tabs stay mounted in memory) */}
        <main className="flex-1 min-h-0 flex overflow-hidden relative">
          {/* CHATS TAB: Responsive Split View on lg+, Single Pane on mobile/tablet */}
          <div className={`${activeTab === 'chats' ? 'flex' : 'hidden'} flex-1 min-w-0 h-full overflow-hidden`}>
              {/* Approved Visual Lock Home / Assistant / Room Column */}
              <div
                className={`w-full lg:w-[390px] xl:w-[412px] lg:border-r border-[var(--border-subtle)] shrink-0 h-full overflow-hidden ${
                  mode === AppMode.TEXT && activePersona ? 'hidden lg:flex flex-col' : 'flex flex-col'
                }`}
              >
                {showApprovedSettings ? (
                  <ApprovedSettingsView
                    geminiKey={getUserGeminiApiKey(user?.uid)}
                    deepSeekKey={getUserDeepSeekApiKey(user?.uid)}
                    preferredLanguage={prefLanguage}
                    userName={user?.displayName || 'Friend'}
                    defaultProvider={prefProvider}
                    fallbackPolicy={prefFallback}
                    onClose={() => setShowApprovedSettings(false)}
                    onSaveGeminiKey={async (k) => {
                      const res = await validateGeminiApiKey(k);
                      if (res.valid) { saveUserGeminiApiKey(k, user?.uid); setHasApiKey(true); }
                      return { ok: res.valid, error: res.error };
                    }}
                    onRemoveGeminiKey={() => { clearUserGeminiApiKey(user?.uid); setHasApiKey(Boolean(getActiveGeminiApiKey())); }}
                    onSaveDeepSeekKey={async (k) => {
                      try {
                        const r = await fetch('https://api.deepseek.com/models', { headers: { Authorization: `Bearer ${k}` } });
                        if (!r.ok) return { ok: false, error: `HTTP ${r.status}: DeepSeek rejected this API key` };
                        saveUserDeepSeekApiKey(k, user?.uid);
                        return { ok: true };
                      } catch {
                        return { ok: false, error: 'Network error while verifying DeepSeek key' };
                      }
                    }}
                    onRemoveDeepSeekKey={() => saveUserDeepSeekApiKey('', user?.uid)}
                    onSaveLanguage={(lang) => { setPrefLanguage(lang); try { localStorage.setItem('raoprime_pref_lang', JSON.stringify(lang)); } catch {} }}
                    onSaveDefaultProvider={(p) => { setPrefProvider(p); try { localStorage.setItem('raoprime_default_provider', JSON.stringify(p)); } catch {} }}
                    onSaveFallbackPolicy={(pol) => { setPrefFallback(pol); try { localStorage.setItem('raoprime_fallback_policy', JSON.stringify(pol)); } catch {} }}
                  />
                ) : showAssistantView ? (
                  <ApprovedAssistantView
                    messages={assistantMessages}
                    onBack={() => setShowAssistantView(false)}
                    onOpenSettings={() => setShowApprovedSettings(true)}
                    onOpenTools={() => setShowNewChatModal(true)}
                    onStartVoice={() => {
                      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                      if (!SpeechRec) { triggerToast('Voice input is not supported in this browser'); return; }
                      const rec = new SpeechRec();
                      rec.lang = 'en-IN';
                      rec.onresult = (e: any) => {
                        const txt = e?.results?.[0]?.[0]?.transcript;
                        if (txt) handleAssistantQuery(txt);
                      };
                      rec.start();
                    }}
                    onSend={handleAssistantQuery}
                    onAction={executeWebAssistantAction}
                  />
                ) : activeRoom ? (
                  <ApprovedRoomView
                    room={activeRoom}
                    allPersonas={allPersonas}
                    groups={aiGroups}
                    onClose={() => setActiveRoom(null)}
                    onOpenSettings={() => setShowApprovedSettings(true)}
                    onOpenPersona={(p) => startText(p)}
                    onOpenGroup={(g) => openAiGroup(g)}
                    onCreateGroup={() => setShowCreateGroupModal(true)}
                  />
                ) : (
                  <ApprovedHomeView
                    groups={aiGroups}
                    onOpenSettings={() => setShowApprovedSettings(true)}
                    onOpenAssistant={(q, voice) => {
                      setActiveRoom(null);
                      setShowAssistantView(true);
                      if (q) handleAssistantQuery(q);
                      if (voice) {
                        const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                        if (!SpeechRec) {
                          triggerToast('Voice input is not supported in this browser. Type your message instead.');
                        } else {
                          try {
                            const rec = new SpeechRec();
                            rec.lang = 'en-IN';
                            rec.onresult = (e: any) => {
                              const txt = e?.results?.[0]?.[0]?.transcript;
                              if (txt) handleAssistantQuery(txt);
                            };
                            rec.onerror = () => triggerToast('Microphone access denied. You can continue typing.');
                            rec.start();
                          } catch {
                            triggerToast('Could not access microphone. You can continue typing.');
                          }
                        }
                      }
                    }}
                    onOpenTools={() => setShowNewChatModal(true)}
                    onOpenRoom={(r) => { setShowAssistantView(false); setActiveRoom(r); }}
                    onOpenGroup={(g) => openAiGroup(g)}
                    onOpenCreateGroup={() => setShowCreateGroupModal(true)}
                  />
                )}
              </div>

              {/* Active Conversation Column */}
              <div
                className={`flex-1 min-w-0 h-full overflow-hidden ${
                  mode === AppMode.TEXT && activePersona ? 'flex flex-col' : 'hidden lg:flex flex-col'
                }`}
              >
                {activePersona ? (
                  <TextChat
                    key={activePersona.id}
                    persona={activePersona}
                    group={activeGroup || undefined}
                    allPersonas={allPersonas}
                    onSelectMember={startText}
                    onDeleteGroup={activeGroup ? () => deleteAiGroup(activeGroup.id) : undefined}
                    onBack={() => {
                      setActiveGroup(null);
                      setMode(AppMode.CONTACTS);
                    }}
                    onVoiceCall={() => startVoice(activePersona)}
                    onVideoCall={() => startVideo(activePersona)}
                    onTogetherMode={() => startTogether(activePersona)}
                    currentTime={currentTime}
                  />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--accent-light)] border border-[var(--accent-primary)]/25 flex items-center justify-center text-[var(--accent-primary)] mb-4">
                      <MessageSquare className="w-6 h-6" strokeWidth={1.85} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      Select a conversation
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] max-w-xs mt-1">
                      Choose any specialist from the left inbox or start a new chat.
                    </p>
                  </div>
                )}
              </div>
          </div>

          {/* THOUGHTS TAB (Cached once visited) */}
          {visitedTabs.has('thoughts') && (
            <div className={`${activeTab === 'thoughts' ? 'flex-1' : 'hidden'} overflow-y-auto custom-scrollbar pb-24 md:pb-6`}>
              <UpdatesTab
                personas={allPersonas}
                updates={statusUpdates}
                onStartText={startText}
                onLikeUpdate={handleLikeUpdate}
                onAddStatus={handleAddStatus}
              />
            </div>
          )}

          {/* CALLS TAB (Cached once visited) */}
          {visitedTabs.has('calls') && (
            <div className={`${activeTab === 'calls' ? 'flex-1' : 'hidden'} bg-white overflow-y-auto custom-scrollbar pb-[56px] md:pb-0`}>
              <CallsTab
                personas={allPersonas}
                callLogs={callLogs}
                onStartVoice={startVoice}
                onStartVideo={startVideo}
                onStartTogether={startTogether}
                onClearLogs={() => {
                  setCallLogs([]);
                  triggerToast('Call history cleared');
                }}
                onRemoveLog={(id) => {
                  setCallLogs((prev) => prev.filter((l) => l.id !== id));
                  triggerToast('Removed from call history');
                }}
                onOpenConversation={(p) => startText(p)}
                onOpenTestSimulator={() => setShowIncomingTestModal(true)}
              />
            </div>
          )}

          {/* DIRECTORY TAB (Cached once visited) */}
          {visitedTabs.has('experts') && (
            <div className={`${activeTab === 'experts' ? 'flex-1' : 'hidden'} overflow-y-auto custom-scrollbar pb-24 md:pb-6`}>
              {renderDirectory()}
            </div>
          )}

          {/* DOCUMENTS TAB (Cached once visited) */}
          {visitedTabs.has('docs') && (
            <div className={`${activeTab === 'docs' ? 'flex-1' : 'hidden'} overflow-y-auto custom-scrollbar pb-24 md:pb-6`}>
              <DocumentsWorkspace />
            </div>
          )}
        </main>

        {/* MOBILE FLOATING NEW CHAT FAB (Hidden on Explore Hub & Category Rooms so zero card/button overlap) */}
        {activeTab === 'chats' && !showApprovedSettings && !activeRoom && !showAssistantView && chatFilter !== 'all' && !(mode === AppMode.TEXT && activePersona) && (
          <button
            onClick={() => setShowNewChatModal(true)}
            className="md:hidden fixed bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] right-4 w-14 h-14 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white shadow-xl shadow-black/30 flex items-center justify-center z-30 ios-press"
            title="New Chat"
            aria-label="New Chat"
          >
            <Plus className="w-6 h-6" strokeWidth={2.4} />
          </button>
        )}

        {/* MOBILE BOTTOM NAVIGATION BAR — STRICT VISUAL LOCK: Icon-only Home | Calls */}
        {!(mode === AppMode.TEXT && activePersona) && (
          <div className="md:hidden shrink-0 z-30">
            <RaoprimeIconBottomNav
              active={activeTab === 'calls' ? 'calls' : 'home'}
              onSelect={(tab) => navigateToMainTab(tab === 'calls' ? 'calls' : 'chats')}
            />
          </div>
        )}
      </div>
      </Suspense>
    </div>
  );
};

export default App;
