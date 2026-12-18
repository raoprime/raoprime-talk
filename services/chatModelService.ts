/**
 * Automatic High-Quota Gemini Chat Model Router.
 * Silently picks the highest-quota healthy Gemini model and rotates automatically
 * when any model hits rate limits (429 / quota / RESOURCE_EXHAUSTED) or 404.
 */

export const AUTO_HIGH_QUOTA_CHAT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-2.5-flash',
] as const;

export type ChatModelId = string;

export interface ChatModelOption {
  id: ChatModelId;
  label: string;
  badge: string;
  subtitle: string;
  fallbackChain: string[];
}

export const CHAT_MODEL_OPTIONS: ChatModelOption[] = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Auto High-Quota',
    badge: 'Auto',
    subtitle: 'Smart high-quota Gemini routing with automatic failover',
    fallbackChain: [...AUTO_HIGH_QUOTA_CHAT_MODELS],
  },
];

export const CHAT_MODEL_UPDATED_EVENT = 'raoprime_chat_model_updated';
const COOLDOWN_STORAGE_KEY = 'raoprime_model_cooldowns_v3';

const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 90 * 1000; // 90 seconds
const DEFAULT_UNAVAILABLE_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

const memoryCooldowns = new Map<string, number>();

const readCooldowns = (): Record<string, number> => {
  const out: Record<string, number> = {};
  memoryCooldowns.forEach((until, id) => {
    out[id] = until;
  });
  try {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, number>;
      if (parsed && typeof parsed === 'object') {
        Object.entries(parsed).forEach(([k, v]) => {
          if (typeof v === 'number' && v > (out[k] || 0)) {
            out[k] = v;
          }
        });
      }
    }
  } catch {
    // ignore storage errors in private/node contexts
  }
  return out;
};

const writeCooldowns = (map: Record<string, number>) => {
  try {
    localStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
};

export const isQuotaOrUnavailableError = (err: unknown): boolean => {
  const msg = String((err as { message?: string })?.message || err || '').toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('quota') ||
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit') ||
    msg.includes('too many requests') ||
    msg.includes('404') ||
    msg.includes('not found') ||
    msg.includes('overloaded') ||
    msg.includes('503')
  );
};

export const markModelCooldown = (modelId: string, err?: unknown, customMs?: number): void => {
  if (!modelId) return;
  const msg = String((err as { message?: string })?.message || err || '').toLowerCase();
  const isMissing = msg.includes('404') || msg.includes('not found');
  const duration = customMs ?? (isMissing ? DEFAULT_UNAVAILABLE_COOLDOWN_MS : DEFAULT_RATE_LIMIT_COOLDOWN_MS);
  const until = Date.now() + duration;
  memoryCooldowns.set(modelId, until);
  const existing = readCooldowns();
  existing[modelId] = until;
  writeCooldowns(existing);
};

export const clearModelCooldowns = (): void => {
  memoryCooldowns.clear();
  try {
    localStorage.removeItem(COOLDOWN_STORAGE_KEY);
  } catch {
    // ignore
  }
};

/**
 * Returns the ordered failover chain of high-quota models, placing healthy
 * (non-rate-limited) models first and cooling-down models last as a safety net.
 */
export const getAutoChatModelChain = (remotePreferred: string[] = []): string[] => {
  const merged = Array.from(
    new Set(
      [...remotePreferred, ...AUTO_HIGH_QUOTA_CHAT_MODELS].filter(
        (m): m is string => typeof m === 'string' && m.trim().length > 0
      )
    )
  );
  const now = Date.now();
  const cooldowns = readCooldowns();
  const healthy: string[] = [];
  const cooling: Array<{ id: string; until: number }> = [];

  for (const id of merged) {
    const until = cooldowns[id] || 0;
    if (until > now) {
      cooling.push({ id, until });
    } else {
      healthy.push(id);
    }
  }

  cooling.sort((a, b) => a.until - b.until);
  return [...healthy, ...cooling.map((c) => c.id)];
};

export const getChatModelForPersona = (_personaId?: string | null, remotePreferred: string[] = []): ChatModelId => {
  const chain = getAutoChatModelChain(remotePreferred);
  return chain[0] || AUTO_HIGH_QUOTA_CHAT_MODELS[0];
};

// Kept as a no-op export for backwards compatibility
export const setChatModelForPersona = (_personaId: string, _modelId: ChatModelId): void => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CHAT_MODEL_UPDATED_EVENT));
  }
};

export const getChatModelOption = (modelId: ChatModelId): ChatModelOption => ({
  id: modelId,
  label: 'Auto High-Quota',
  badge: 'Auto',
  subtitle: 'Smart high-quota Gemini routing with automatic failover',
  fallbackChain: getAutoChatModelChain([modelId]),
});
