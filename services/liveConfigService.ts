import { Persona } from '../types';

export interface PersonaOverrideSpec {
  id: string;
  name?: string;
  role?: string;
  description?: string;
  avatar?: string;
  voiceName?: string;
  useSearch?: boolean;
  systemInstructionAppend?: string;
  starterPrompts?: string[];
}

export interface LiveRemoteConfig {
  configVersion: number;
  publishedAt: string;
  textModels: string[];
  liveModels: string[];
  announcementBanner: string;
  showTogetherBarOnCalls: boolean;
  showQuickCallStrip: boolean;
  personaOverrides: PersonaOverrideSpec[];
  remotePersonas: Persona[];
}

const STORAGE_KEY = 'raoprime_live_config_v1';
const CONFIG_URL = '/android/remote-config.json';
const SYNC_COOLDOWN_MS = 5 * 60 * 1000;

export const LIVE_CONFIG_UPDATED_EVENT = 'raoprime_live_config_updated';

export const DEFAULT_LIVE_CONFIG: LiveRemoteConfig = {
  configVersion: 1,
  publishedAt: '',
  textModels: ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'],
  liveModels: ['gemini-3.1-flash-live-preview', 'gemini-3.8-live'],
  announcementBanner: '',
  showTogetherBarOnCalls: true,
  showQuickCallStrip: true,
  personaOverrides: [],
  remotePersonas: [],
};

let lastSyncMs = 0;

export const parseLiveConfig = (raw: unknown): LiveRemoteConfig | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const textModels = Array.isArray(obj.textModels)
    ? obj.textModels.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : DEFAULT_LIVE_CONFIG.textModels;
  const liveModels = Array.isArray(obj.liveModels)
    ? obj.liveModels.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : DEFAULT_LIVE_CONFIG.liveModels;
  return {
    configVersion: typeof obj.configVersion === 'number' && obj.configVersion > 0 ? obj.configVersion : 1,
    publishedAt: typeof obj.publishedAt === 'string' ? obj.publishedAt : '',
    textModels: textModels.length > 0 ? textModels : DEFAULT_LIVE_CONFIG.textModels,
    liveModels: liveModels.length > 0 ? liveModels : DEFAULT_LIVE_CONFIG.liveModels,
    announcementBanner: typeof obj.announcementBanner === 'string' ? obj.announcementBanner.trim() : '',
    showTogetherBarOnCalls: typeof obj.showTogetherBarOnCalls === 'boolean' ? obj.showTogetherBarOnCalls : true,
    showQuickCallStrip: typeof obj.showQuickCallStrip === 'boolean' ? obj.showQuickCallStrip : true,
    personaOverrides: Array.isArray(obj.personaOverrides) ? (obj.personaOverrides as PersonaOverrideSpec[]) : [],
    remotePersonas: Array.isArray(obj.remotePersonas) ? (obj.remotePersonas as Persona[]) : [],
  };
};

export const getCachedLiveConfig = (): LiveRemoteConfig => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LIVE_CONFIG;
    return parseLiveConfig(JSON.parse(raw)) || DEFAULT_LIVE_CONFIG;
  } catch {
    return DEFAULT_LIVE_CONFIG;
  }
};

export const mergeWebPersonasWithLiveConfig = (
  basePersonas: Persona[],
  customPersonas: Persona[],
  config: LiveRemoteConfig
): Persona[] => {
  const overrides = new Map<string, PersonaOverrideSpec>();
  for (const ov of config.personaOverrides || []) {
    if (ov && ov.id) overrides.set(ov.id, ov);
  }
  const baseIds = new Set(basePersonas.map((p) => p.id));
  const customIds = new Set(customPersonas.map((p) => p.id));
  const remote = (config.remotePersonas || []).filter(
    (p) => p && p.id && p.name && p.systemInstruction && !baseIds.has(p.id) && !customIds.has(p.id)
  );

  const patched = [...remote, ...basePersonas].map((p) => {
    const ov = overrides.get(p.id);
    if (!ov) return p;
    return {
      ...p,
      name: ov.name?.trim() || p.name,
      role: ov.role?.trim() || p.role,
      description: ov.description?.trim() || p.description,
      avatar: ov.avatar?.trim() || p.avatar,
      voiceName: ov.voiceName?.trim() || p.voiceName,
      useSearch: typeof ov.useSearch === 'boolean' ? ov.useSearch : p.useSearch,
      systemInstruction: ov.systemInstructionAppend?.trim()
        ? `${p.systemInstruction}\n\n${ov.systemInstructionAppend.trim()}`
        : p.systemInstruction,
      starterPrompts: Array.isArray(ov.starterPrompts) && ov.starterPrompts.length > 0 ? ov.starterPrompts : p.starterPrompts,
    };
  });

  return [...customPersonas, ...patched];
};

export const syncLiveConfigSilently = async (force = false): Promise<LiveRemoteConfig> => {
  const now = Date.now();
  if (!force && now - lastSyncMs < SYNC_COOLDOWN_MS) {
    return getCachedLiveConfig();
  }
  lastSyncMs = now;

  try {
    const res = await fetch(`${CONFIG_URL}?ts=${now}`, { cache: 'no-store' });
    if (!res.ok) return getCachedLiveConfig();
    const data = await res.json();
    const parsed = parseLiveConfig(data);
    if (!parsed) return getCachedLiveConfig();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    window.dispatchEvent(new CustomEvent(LIVE_CONFIG_UPDATED_EVENT, { detail: parsed }));
    return parsed;
  } catch {
    return getCachedLiveConfig();
  }
};
