import { Persona } from '../types';

export const DEFAULT_STANDARD_DAILY_LIMIT = 40;
export const USAGE_LIMIT_UPDATED_EVENT = 'raoprime_usage_limit_updated';

const STORAGE_DATE_KEY = 'raoprime_usage_date';
const STORAGE_COUNTS_KEY = 'raoprime_usage_counts';

const todayKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const loadDailyUsageMap = (): Record<string, number> => {
  try {
    const today = todayKey();
    const storedDate = localStorage.getItem(STORAGE_DATE_KEY);
    if (storedDate !== today) {
      localStorage.setItem(STORAGE_DATE_KEY, today);
      localStorage.removeItem(STORAGE_COUNTS_KEY);
      return {};
    }
    const raw = localStorage.getItem(STORAGE_COUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const getPersonaDailyLimit = (persona: Pick<Persona, 'dailyLimit'>): number =>
  persona.dailyLimit && persona.dailyLimit > 0 ? persona.dailyLimit : DEFAULT_STANDARD_DAILY_LIMIT;

export const getPersonaUsedToday = (personaId: string): number => {
  const map = loadDailyUsageMap();
  return Math.max(0, Number(map[personaId] || 0));
};

export const getPersonaRemainingQuota = (persona: Pick<Persona, 'id' | 'dailyLimit'>): number => {
  const limit = getPersonaDailyLimit(persona);
  const used = getPersonaUsedToday(persona.id);
  return Math.max(0, limit - used);
};

export const recordPersonaMessageUsage = (personaId: string): Record<string, number> => {
  const map = loadDailyUsageMap();
  map[personaId] = Math.max(0, Number(map[personaId] || 0)) + 1;
  try {
    localStorage.setItem(STORAGE_DATE_KEY, todayKey());
    localStorage.setItem(STORAGE_COUNTS_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event(USAGE_LIMIT_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
  return map;
};
