export type ChatModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-4-neon'
  | 'gemini-4-carbon'
  | 'gemini-3.8-flash'
  | 'gemini-3.5-flash-lite';

export interface ChatModelOption {
  id: ChatModelId;
  label: string;
  badge: string;
  subtitle: string;
  fallbackChain: string[];
}

export const CHAT_MODEL_OPTIONS: ChatModelOption[] = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    badge: 'Latest',
    subtitle: 'Smart, crisp & fast teaching',
    fallbackChain: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'],
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    badge: 'Frontier',
    subtitle: 'Deepest exam & grammar mastery',
    fallbackChain: ['gemini-4-neon', 'gemini-4-hydrogen', 'gemini-3.8-flash'],
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    badge: 'Reasoning',
    subtitle: 'Extended step-by-step analysis',
    fallbackChain: ['gemini-4-carbon', 'gemini-4-hydrogen', 'gemini-3.8-flash'],
  },
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    badge: 'Fast',
    subtitle: 'Balanced speed & quality',
    fallbackChain: ['gemini-3.8-flash', 'gemini-3.5-flash-lite'],
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    badge: 'Lite',
    subtitle: 'Ultra-lightweight quick replies',
    fallbackChain: ['gemini-3.5-flash-lite'],
  },
];

export const CHAT_MODEL_UPDATED_EVENT = 'raoprime_chat_model_updated';
const STORAGE_KEY = 'raoprime_chat_model_by_persona_v1';

const DEFAULT_MODEL_BY_PERSONA: Record<string, ChatModelId> = {
  english_teacher: 'gemini-4-hydrogen',
};

const readOverrides = (): Record<string, ChatModelId> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const getChatModelForPersona = (personaId?: string | null): ChatModelId => {
  const pid = (personaId || '').trim();
  const overrides = readOverrides();
  const saved = overrides[pid];
  if (saved && CHAT_MODEL_OPTIONS.some((o) => o.id === saved)) {
    return saved;
  }
  return DEFAULT_MODEL_BY_PERSONA[pid] || 'gemini-4-hydrogen';
};

export const setChatModelForPersona = (personaId: string, modelId: ChatModelId): void => {
  if (!personaId) return;
  try {
    const overrides = readOverrides();
    overrides[personaId] = modelId;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CHAT_MODEL_UPDATED_EVENT));
  }
};

export const getChatModelOption = (modelId: ChatModelId): ChatModelOption =>
  CHAT_MODEL_OPTIONS.find((o) => o.id === modelId) || CHAT_MODEL_OPTIONS[0];
