import { Capacitor } from '@capacitor/core';

export type AppleGlassMode = 'auto' | 'on' | 'off';

const APPLE_GLASS_STORAGE_KEY = 'raoprime_apple_glass_mode';
export const APPLE_GLASS_UPDATED_EVENT = 'raoprime_apple_glass_updated';

export const isApplePlatform = (): boolean => {
  try {
    if (Capacitor.getPlatform() === 'ios') return true;
  } catch {
    // Safe fallback outside native runtime
  }
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  // iPadOS reports MacIntel with touch points
  if (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1) return true;
  return false;
};

export const getAppleGlassMode = (): AppleGlassMode => {
  try {
    const saved = localStorage.getItem(APPLE_GLASS_STORAGE_KEY);
    if (saved === 'auto' || saved === 'on' || saved === 'off') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'auto';
};

export const saveAppleGlassMode = (mode: AppleGlassMode): void => {
  try {
    localStorage.setItem(APPLE_GLASS_STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent(APPLE_GLASS_UPDATED_EVENT, { detail: { mode } }));
  } catch {
    // Ignore storage write errors
  }
};

export const isAppleGlassActive = (mode: AppleGlassMode = getAppleGlassMode()): boolean => {
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return isApplePlatform();
};

export const applyAppleGlassTheme = (mode: AppleGlassMode = getAppleGlassMode()): boolean => {
  const enabled = isAppleGlassActive(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('apple-glass', enabled);
    document.documentElement.setAttribute('data-platform-ui', enabled ? 'apple-glass' : 'standard');
  }
  return enabled;
};
