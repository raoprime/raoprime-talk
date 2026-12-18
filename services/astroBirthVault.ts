/**
 * Consent-gated AES-256-GCM Encrypted Birth Details Vault (DOB, Time, Place).
 * Never persists any user birth details until explicit consent is granted.
 */

export interface AstroBirthDetails {
  dob: string;
  time: string;
  place: string;
  consentGranted: boolean;
  updatedAt: number;
}

const VAULT_DATA_KEY = 'raoprime_astro_birth_vault_v1';
const VAULT_SECRET_KEY = 'raoprime_astro_birth_aes_key_v1';

interface EncryptedPayload {
  iv: string;
  cipherText: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function getOrCreateAesKey(): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle || !window.localStorage) {
    return null;
  }
  let rawB64 = window.localStorage.getItem(VAULT_SECRET_KEY);
  if (!rawB64) {
    const keyBytes = new Uint8Array(32);
    window.crypto.getRandomValues(keyBytes);
    rawB64 = bytesToBase64(keyBytes);
    window.localStorage.setItem(VAULT_SECRET_KEY, rawB64);
  }
  const keyBuf = base64ToBytes(rawB64);
  return window.crypto.subtle.importKey(
    'raw',
    keyBuf.buffer as ArrayBuffer,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function saveBirthDetailsWithConsent(
  dob: string,
  time: string,
  place: string,
  consentGranted: boolean
): Promise<boolean> {
  if (!consentGranted) {
    clearBirthDetails();
    return false;
  }
  const payload: AstroBirthDetails = {
    dob: dob.trim(),
    time: time.trim(),
    place: place.trim(),
    consentGranted: true,
    updatedAt: Date.now()
  };
  const key = await getOrCreateAesKey();
  if (!key || typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
    key,
    encoded
  );
  const stored: EncryptedPayload = {
    iv: bytesToBase64(iv),
    cipherText: bytesToBase64(new Uint8Array(encrypted))
  };
  window.localStorage.setItem(VAULT_DATA_KEY, JSON.stringify(stored));
  return true;
}

export async function loadEncryptedBirthDetails(): Promise<AstroBirthDetails | null> {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  const raw = window.localStorage.getItem(VAULT_DATA_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as EncryptedPayload;
    const key = await getOrCreateAesKey();
    if (!key) return null;
    const iv = base64ToBytes(parsed.iv);
    const cipherBytes = base64ToBytes(parsed.cipherText);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      cipherBytes.buffer as ArrayBuffer
    );
    const json = new TextDecoder().decode(decrypted);
    const details = JSON.parse(json) as AstroBirthDetails;
    if (!details.consentGranted) return null;
    return details;
  } catch {
    return null;
  }
}

export function clearBirthDetails(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(VAULT_DATA_KEY);
  }
}

export interface VedicSignInfo {
  symbol: string;
  hindi: string;
  english: string;
}

export function getVedicSignFromDob(dob: string): VedicSignInfo | null {
  const clean = dob.trim();
  if (!clean) return null;
  let month = 0;
  let day = 0;

  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const dmyMatch = clean.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (isoMatch) {
    month = parseInt(isoMatch[2], 10);
    day = parseInt(isoMatch[3], 10);
  } else if (dmyMatch) {
    day = parseInt(dmyMatch[1], 10);
    month = parseInt(dmyMatch[2], 10);
  } else {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const mmdd = month * 100 + day;
  if (mmdd >= 414 && mmdd <= 514) return { symbol: '♈', hindi: 'मेष', english: 'Aries' };
  if (mmdd >= 515 && mmdd <= 614) return { symbol: '♉', hindi: 'वृषभ', english: 'Taurus' };
  if (mmdd >= 615 && mmdd <= 715) return { symbol: '♊', hindi: 'मिथुन', english: 'Gemini' };
  if (mmdd >= 716 && mmdd <= 816) return { symbol: '♋', hindi: 'कर्क', english: 'Cancer' };
  if (mmdd >= 817 && mmdd <= 916) return { symbol: '♌', hindi: 'सिंह', english: 'Leo' };
  if (mmdd >= 917 && mmdd <= 1016) return { symbol: '♍', hindi: 'कन्या', english: 'Virgo' };
  if (mmdd >= 1017 && mmdd <= 1115) return { symbol: '♎', hindi: 'तुला', english: 'Libra' };
  if (mmdd >= 1116 && mmdd <= 1215) return { symbol: '♏', hindi: 'वृश्चिक', english: 'Scorpio' };
  if (mmdd >= 1216 || mmdd <= 113) return { symbol: '♐', hindi: 'धनु', english: 'Sagittarius' };
  if (mmdd >= 114 && mmdd <= 212) return { symbol: '♑', hindi: 'मकर', english: 'Capricorn' };
  if (mmdd >= 213 && mmdd <= 313) return { symbol: '♒', hindi: 'कुंभ', english: 'Aquarius' };
  return { symbol: '♓', hindi: 'मीन', english: 'Pisces' };
}

export function formatFriendlyDob(dob: string): string {
  const clean = dob.trim();
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (isoMatch) {
    const year = isoMatch[1];
    const mIdx = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    if (mIdx >= 0 && mIdx < 12) return `${day} ${months[mIdx]} ${year}`;
  }
  return clean;
}

export function formatBirthDetailsContext(details: AstroBirthDetails | null): string {
  if (!details || !details.consentGranted) return '';
  if (!details.dob && !details.time && !details.place) return '';
  const sign = details.dob ? getVedicSignFromDob(details.dob) : null;
  const rashiLine = sign ? `\nApprox Surya Rashi: ${sign.symbol} ${sign.hindi} (${sign.english})` : '';
  return (
    `\n--- USER BIRTH DETAILS (CONSENTED FOR KUNDLI ANALYSIS) ---\n` +
    `Date of Birth: ${formatFriendlyDob(details.dob) || 'Not shared'}\n` +
    `Birth Time: ${details.time || 'Not shared'}\n` +
    `Birth Place: ${details.place || 'Not shared'}` +
    rashiLine
  );
}
