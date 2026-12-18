import { GoogleGenAI } from '@google/genai';

const KEY_PREFIX = 'raoprime_gemini_key_';
const DEEPSEEK_KEY_PREFIX = 'raoprime_deepseek_key_';
const ACTIVE_UID_KEY = 'raoprime_active_uid';

export const API_KEY_UPDATED_EVENT = 'raoprime_api_key_updated';
export const OPEN_API_KEY_MODAL_EVENT = 'raoprime_open_api_key_modal';

const storageKeyFor = (uid?: string | null) =>
  `${KEY_PREFIX}${uid && uid.trim() ? uid.trim() : 'guest'}`;

const deepSeekStorageKeyFor = (uid?: string | null) =>
  `${DEEPSEEK_KEY_PREFIX}${uid && uid.trim() ? uid.trim() : 'guest'}`;

export const setActiveAuthUid = (uid?: string | null) => {
  try {
    if (uid && uid.trim()) {
      localStorage.setItem(ACTIVE_UID_KEY, uid.trim());
    } else {
      localStorage.removeItem(ACTIVE_UID_KEY);
    }
    window.dispatchEvent(new Event(API_KEY_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
};

export const getActiveAuthUid = (): string | null => {
  try {
    return localStorage.getItem(ACTIVE_UID_KEY);
  } catch {
    return null;
  }
};

export const getUserGeminiApiKey = (uid?: string | null): string => {
  try {
    const targetUid = uid !== undefined ? uid : getActiveAuthUid();
    const userKey = localStorage.getItem(storageKeyFor(targetUid));
    if (userKey && userKey.trim()) return userKey.trim();
    const guestKey = localStorage.getItem(storageKeyFor('guest'));
    if (guestKey && guestKey.trim()) return guestKey.trim();
    // Fallback: recover any previously saved key on this device so user isn't re-prompted
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(KEY_PREFIX)) {
        const val = localStorage.getItem(k);
        if (val && val.trim()) return val.trim();
      }
    }
  } catch {
    // ignore storage errors
  }
  return '';
};

export const getActiveGeminiApiKey = (uid?: string | null): string => {
  const userKey = getUserGeminiApiKey(uid);
  if (userKey) return userKey;
  return (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
};

export const normalizeApiKey = (rawKey: string): string => {
  let k = rawKey.trim();
  if (k.includes('=') && /^([A-Z0-9_]+)=/i.test(k)) {
    k = k.split('=').slice(1).join('=').trim();
  }
  return k.replace(/^["']|["']$/g, '').trim();
};

export const saveUserGeminiApiKey = (key: string, uid?: string | null) => {
  const cleaned = normalizeApiKey(key);
  const targetUid = uid !== undefined ? uid : getActiveAuthUid();
  try {
    if (cleaned) {
      localStorage.setItem(storageKeyFor(targetUid), cleaned);
      // Mirror to guest fallback so auth timing or reloads never prompt again
      localStorage.setItem(storageKeyFor('guest'), cleaned);
    } else {
      localStorage.removeItem(storageKeyFor(targetUid));
    }
    window.dispatchEvent(new Event(API_KEY_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
};

export const clearUserGeminiApiKey = (uid?: string | null) => {
  const targetUid = uid !== undefined ? uid : getActiveAuthUid();
  try {
    localStorage.removeItem(storageKeyFor(targetUid));
    localStorage.removeItem(storageKeyFor('guest'));
    window.dispatchEvent(new Event(API_KEY_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
};

export const getUserDeepSeekApiKey = (uid?: string | null): string => {
  try {
    const targetUid = uid !== undefined ? uid : getActiveAuthUid();
    const userKey = localStorage.getItem(deepSeekStorageKeyFor(targetUid));
    if (userKey && userKey.trim()) return userKey.trim();
    const guestKey = localStorage.getItem(deepSeekStorageKeyFor('guest'));
    if (guestKey && guestKey.trim()) return guestKey.trim();
  } catch {
    // ignore storage errors
  }
  return '';
};

export const saveUserDeepSeekApiKey = (key: string, uid?: string | null) => {
  const cleaned = normalizeApiKey(key);
  const targetUid = uid !== undefined ? uid : getActiveAuthUid();
  try {
    if (cleaned) {
      localStorage.setItem(deepSeekStorageKeyFor(targetUid), cleaned);
      localStorage.setItem(deepSeekStorageKeyFor('guest'), cleaned);
    } else {
      localStorage.removeItem(deepSeekStorageKeyFor(targetUid));
      localStorage.removeItem(deepSeekStorageKeyFor('guest'));
    }
    window.dispatchEvent(new Event(API_KEY_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
};

export const maskApiKey = (key: string): string => {
  const k = key.trim();
  if (k.length <= 10) return '••••••••';
  return `${k.slice(0, 6)}••••••••${k.slice(-4)}`;
};

export const requestApiKeySetup = (reason?: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_API_KEY_MODAL_EVENT, { detail: { reason } }));
  }
};

export const validateGeminiApiKey = async (
  rawKey: string
): Promise<{ valid: boolean; error?: string }> => {
  const key = normalizeApiKey(rawKey);
  if (!key) {
    return { valid: false, error: 'Please paste your Gemini API key.' };
  }
  if (key.length < 15) {
    return { valid: false, error: 'This key looks too short. Please paste the full API key.' };
  }
  try {
    const ai = new GoogleGenAI({ apiKey: key });
    await ai.models.get({ model: 'gemini-3.5-flash-lite' });
    return { valid: true };
  } catch (err: any) {
    const msg = String(err?.message || err || '');
    if (msg.includes('API_KEY_INVALID') || msg.includes('400') || msg.includes('401') || msg.includes('403')) {
      return { valid: false, error: 'This API key was rejected by Google AI. Please double-check and try again.' };
    }
    return { valid: false, error: 'Could not verify key right now. Check your internet connection and retry.' };
  }
};
