import React, { useState } from 'react';
import { ThemeMode } from '../types';
import {
  X,
  Moon,
  Sun,
  Monitor,
  Trash2,
  Check,
  Smartphone,
  Download,
  Palette,
  HardDrive,
} from 'lucide-react';
import ApiKeySection from './ApiKeySection';
import { useAuth } from '../AuthWrapper';
import { getUserDisplayName, saveUserDisplayName } from '../services/profileNameService';
import { AppleGlassMode, isApplePlatform } from '../services/platformThemeService';
import BrandLogo from './BrandLogo';

interface ProfileSettingsModalProps {
  onClose: () => void;
  themeMode: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  appleGlassMode: AppleGlassMode;
  onSelectAppleGlassMode: (mode: AppleGlassMode) => void;
  onOpenAppleInstallGuide?: () => void;
  onClearAllData: () => void;
}

const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  onClose,
  themeMode,
  onSelectTheme,
  appleGlassMode,
  onSelectAppleGlassMode,
  onOpenAppleInstallGuide,
  onClearAllData,
}) => {
  const isApple = isApplePlatform();
  const { user } = useAuth();
  const [confirmReset, setConfirmReset] = useState(false);
  const [displayName, setDisplayName] = useState<string>(() => getUserDisplayName(user?.displayName));
  const [nameSaved, setNameSaved] = useState(false);

  const initialChar = (displayName.trim() || user?.displayName || 'F').charAt(0).toUpperCase();

  const handleSaveName = () => {
    saveUserDisplayName(displayName);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-[140] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="apple-glass-modal bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-ios-scale-in"
      >
        {/* Fixed Top Header (Clean spacing & v3.0 badge) */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 bg-[var(--bg-app)] border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={30} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] tracking-tight leading-none">
                  Settings
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 leading-none">
                  v3.0
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Account, look &amp; app controls</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center justify-center ios-press transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-5 space-y-6 custom-scrollbar">
          {/* Hero Account Banner Card */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center gap-3.5">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName || 'User'}
                  className="w-12 h-12 rounded-2xl object-cover border border-[var(--border-strong)] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-sm">
                  {initialChar}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {displayName.trim() || 'Friend'}
                </p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {user?.email ? `Synced • ${user.email}` : 'Local guest session'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
                placeholder="Your display name"
                maxLength={50}
                className="flex-1 h-10 bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl px-3.5 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
              />
              <button
                onClick={handleSaveName}
                className="h-10 px-4 rounded-xl bg-[var(--text-primary)] text-[var(--bg-app)] text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity hover:opacity-90 ios-press shrink-0"
              >
                {nameSaved ? <Check className="w-3.5 h-3.5" /> : null}
                <span>{nameSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Cloud Sync & Gemini API Key */}
          <ApiKeySection embedded />

          {/* Personalization Card */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] px-1">
              Personalization
            </label>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Appearance</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Choose OLED dark, light or system theme</p>
                </div>
              </div>

              <div className="p-1 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)] grid grid-cols-3 gap-1">
                {[
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'system', label: 'System', icon: Monitor },
                ].map(({ id, label, icon: Icon }) => {
                  const isActive = themeMode === id;
                  return (
                    <button
                      key={id}
                      onClick={() => onSelectTheme(id as ThemeMode)}
                      className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs font-semibold ios-press ${
                        isActive
                          ? 'bg-[var(--text-primary)] text-[var(--bg-app)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Apple Liquid Glass UI</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isApple ? 'Automatically active on Apple iOS' : 'Preview iPhone frosted glass style on any device'}
                    </p>
                  </div>
                  <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 shrink-0">
                    iOS 26 Style
                  </span>
                </div>
                <div className="p-1 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)] grid grid-cols-3 gap-1">
                  {[
                    { id: 'auto', label: 'Auto (iOS)' },
                    { id: 'on', label: 'Liquid Glass' },
                    { id: 'off', label: 'OLED' },
                  ].map(({ id, label }) => {
                    const isActive = appleGlassMode === id;
                    return (
                      <button
                        key={id}
                        onClick={() => onSelectAppleGlassMode(id as AppleGlassMode)}
                        className={`py-1.5 px-2.5 rounded-lg flex items-center justify-center transition-all text-xs font-semibold ios-press ${
                          isActive
                            ? 'bg-[#0A84FF] text-white shadow-sm'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* App & Storage Section */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] px-1">
              App & Data
            </label>
            <div className="apple-glass-card bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl divide-y divide-[var(--border-subtle)] overflow-hidden">
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Raoprime Android App</p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">Native OLED build • Direct APK</p>
                  </div>
                </div>
                <a
                  href="/android/raoprime-talk-latest.apk"
                  download
                  className="h-8 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 ios-press shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>APK</span>
                </a>
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Raoprime Apple iPhone (iOS)</p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">Liquid Glass Edition • Safari Home-Screen App</p>
                  </div>
                </div>
                {onOpenAppleInstallGuide && (
                  <button
                    type="button"
                    onClick={onOpenAppleInstallGuide}
                    className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 ios-press shrink-0"
                  >
                    <span>iPhone Guide</span>
                  </button>
                )}
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
                    <HardDrive className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Local Storage</p>
                    <p className="text-[11px] text-[var(--text-muted)]">Reset local chats, history &amp; custom contacts</p>
                  </div>
                </div>
                <button
                  onClick={() => setConfirmReset((v) => !v)}
                  className="h-8 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 text-xs font-semibold inline-flex items-center gap-1.5 ios-press shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmReset ? 'Cancel' : 'Clear'}</span>
                </button>
              </div>
              {confirmReset && (
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-red-300">Wipe all local chats &amp; call logs?</p>
                  <button
                    onClick={() => {
                      setConfirmReset(false);
                      onClearAllData();
                    }}
                    className="h-8 px-3.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shrink-0 ios-press"
                  >
                    Confirm Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsModal;
