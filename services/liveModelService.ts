export type LiveModelTier = 1 | 2 | 3;

export interface LiveTierConfig {
  tier: LiveModelTier;
  id: 'standard' | 'live_1' | 'duplex_1';
  modelId: string;
  label: string;
  subtitle: string;
  freeSeconds: number | null;
}

export const LIVE_TIER_CONFIGS: Record<LiveModelTier, LiveTierConfig> = {
  1: {
    tier: 1,
    id: 'standard',
    modelId: 'gemini-4-live',
    label: 'Gemini 4 Live',
    subtitle: 'Latest · Unlimited',
    freeSeconds: null,
  },
  2: {
    tier: 2,
    id: 'live_1',
    modelId: 'gemini-live-1',
    label: 'Gemini Live 1',
    subtitle: 'Low-latency · 1 min free',
    freeSeconds: 60,
  },
  3: {
    tier: 3,
    id: 'duplex_1',
    modelId: 'gemini-live-duplex-1',
    label: 'Gemini Live Duplex 1',
    subtitle: 'Full-duplex · 1 min free',
    freeSeconds: 60,
  },
};

export const LIVE_TIER_UPDATED_EVENT = 'raoprime_live_tier_updated';
const STORAGE_KEY = 'raoprime_live_tier_state_v1';

interface LiveTierStorageState {
  selectedTier: LiveModelTier;
  usedSeconds: {
    2: number;
    3: number;
  };
}

const DEFAULT_STATE: LiveTierStorageState = {
  selectedTier: 1,
  usedSeconds: { 2: 0, 3: 0 },
};

const readState = (): LiveTierStorageState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE, usedSeconds: { ...DEFAULT_STATE.usedSeconds } };
    const parsed = JSON.parse(raw);
    const tier: LiveModelTier =
      parsed?.selectedTier === 2 || parsed?.selectedTier === 3 ? parsed.selectedTier : 1;
    const used2 = Math.max(0, Math.min(60, Number(parsed?.usedSeconds?.[2] ?? 0) || 0));
    const used3 = Math.max(0, Math.min(60, Number(parsed?.usedSeconds?.[3] ?? 0) || 0));
    const normalizedTier: LiveModelTier =
      (tier === 2 && used2 >= 60) || (tier === 3 && used3 >= 60) ? 1 : tier;
    return {
      selectedTier: normalizedTier,
      usedSeconds: { 2: used2, 3: used3 },
    };
  } catch {
    return { ...DEFAULT_STATE, usedSeconds: { ...DEFAULT_STATE.usedSeconds } };
  }
};

const writeState = (state: LiveTierStorageState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LIVE_TIER_UPDATED_EVENT));
  }
};

export const getLiveTierConfig = (tier: LiveModelTier): LiveTierConfig =>
  LIVE_TIER_CONFIGS[tier] || LIVE_TIER_CONFIGS[1];

export const getLiveTierUsedSeconds = (tier: LiveModelTier): number => {
  if (tier === 1) return 0;
  const st = readState();
  return st.usedSeconds[tier];
};

export const getLiveTierRemainingSeconds = (tier: LiveModelTier): number | null => {
  const cfg = getLiveTierConfig(tier);
  if (cfg.freeSeconds === null) return null;
  const used = getLiveTierUsedSeconds(tier);
  return Math.max(0, cfg.freeSeconds - used);
};

export const getSelectedLiveTier = (): LiveModelTier => {
  return readState().selectedTier;
};

export const setSelectedLiveTier = (tier: LiveModelTier): LiveModelTier => {
  const st = readState();
  const rem = getLiveTierRemainingSeconds(tier);
  const nextTier: LiveModelTier = rem !== null && rem <= 0 ? 1 : tier;
  st.selectedTier = nextTier;
  writeState(st);
  return nextTier;
};

export const recordLiveTierSecond = (
  tier: LiveModelTier
): { remaining: number | null; exhaustedNow: boolean; activeTier: LiveModelTier } => {
  if (tier === 1) {
    return { remaining: null, exhaustedNow: false, activeTier: 1 };
  }
  const st = readState();
  const prevUsed = st.usedSeconds[tier];
  const nextUsed = Math.min(60, prevUsed + 1);
  st.usedSeconds[tier] = nextUsed;
  const remaining = Math.max(0, 60 - nextUsed);
  const exhaustedNow = prevUsed < 60 && remaining === 0;
  if (remaining === 0 && st.selectedTier === tier) {
    st.selectedTier = 1;
  }
  writeState(st);
  return {
    remaining,
    exhaustedNow,
    activeTier: remaining === 0 ? 1 : tier,
  };
};

export const formatLiveSeconds = (seconds: number): string => {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};
