import React, { useEffect, useState } from 'react';
import {
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../AuthWrapper';
import {
  API_KEY_UPDATED_EVENT,
  clearUserGeminiApiKey,
  getUserDeepSeekApiKey,
  getUserGeminiApiKey,
  maskApiKey,
  saveUserDeepSeekApiKey,
  saveUserGeminiApiKey,
  validateGeminiApiKey,
} from '../services/apiKeyService';

interface ApiKeySectionProps {
  onSuccess?: () => void;
  compact?: boolean;
  embedded?: boolean;
}

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const ApiKeySection: React.FC<ApiKeySectionProps> = ({
  onSuccess,
  compact = false,
  embedded = false,
}) => {
  const { user, isSigningIn, authError, login, logout, clearAuthError } = useAuth();
  const [savedKey, setSavedKey] = useState<string>(() => getUserGeminiApiKey(user?.uid));
  const [keyInput, setKeyInput] = useState<string>('');
  const [savedDeepSeekKey, setSavedDeepSeekKey] = useState<string>(() => getUserDeepSeekApiKey(user?.uid));
  const [deepSeekInput, setDeepSeekInput] = useState<string>(() => getUserDeepSeekApiKey(user?.uid));
  const [showKey, setShowKey] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(() => !getUserGeminiApiKey(user?.uid));
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const syncKey = () => {
      const current = getUserGeminiApiKey(user?.uid);
      const currentDs = getUserDeepSeekApiKey(user?.uid);
      setSavedKey(current);
      setSavedDeepSeekKey(currentDs);
      setDeepSeekInput(currentDs);
      if (!current) {
        setIsEditing(true);
      }
    };
    syncKey();
    window.addEventListener(API_KEY_UPDATED_EVENT, syncKey);
    return () => window.removeEventListener(API_KEY_UPDATED_EVENT, syncKey);
  }, [user?.uid]);

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsVerifying(true);
    const result = await validateGeminiApiKey(keyInput);
    setIsVerifying(false);

    if (!result.valid) {
      setStatusMessage({ type: 'error', text: result.error || 'Invalid API key.' });
      return;
    }

    saveUserGeminiApiKey(keyInput, user?.uid);
    setSavedKey(keyInput.trim());
    setKeyInput('');
    setIsEditing(false);
    setStatusMessage({ type: 'success', text: 'API key verified and saved to your account.' });
    onSuccess?.();
  };

  const handleRemoveKey = () => {
    clearUserGeminiApiKey(user?.uid);
    setSavedKey('');
    setKeyInput('');
    setIsEditing(true);
    setStatusMessage(null);
  };

  return (
    <div className="space-y-4">
      {/* Google Account Card */}
      <div className="space-y-2">
        {!compact && (
          <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] px-1">
            Cloud Sync
          </label>
        )}
        <div
          className={
            embedded
              ? 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4'
              : 'bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-2xl p-3.5'
          }
        >
          {user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Google User'}
                    className="w-10 h-10 rounded-full object-cover border border-[var(--border-strong)] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {user.displayName || 'Google Account'}
                    </p>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 ios-press shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Sign in with Google</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Keep your own profile & personal Gemini API key separate
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearAuthError();
                  login();
                }}
                disabled={isSigningIn}
                className="h-9 px-3.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center justify-center gap-2 ios-press shrink-0 disabled:opacity-60"
              >
                {isSigningIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GoogleIcon className="w-4 h-4" />
                )}
                <span>{isSigningIn ? 'Connecting...' : 'Continue with Google'}</span>
              </button>
            </div>
          )}

          {authError && (
            <div className="mt-2.5 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[12px] text-amber-400 flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Personal Gemini API Key Card */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Gemini AI Engine
          </label>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
              savedKey
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
                : 'bg-amber-500/10 text-amber-500 border-amber-500/25'
            }`}
          >
            {savedKey ? 'Active' : 'Required'}
          </span>
        </div>

        <div
          className={
            embedded
              ? 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3'
              : 'bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3'
          }
        >
          {savedKey && !isEditing ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Your Key is Connected</p>
                  <p className="text-[12px] font-mono-tabular text-[var(--text-secondary)] truncate">
                    {showKey ? savedKey : maskApiKey(savedKey)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center"
                  title={showKey ? 'Hide key' : 'Show key'}
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    setStatusMessage(null);
                  }}
                  className="px-2.5 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={handleRemoveKey}
                  className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/25 text-red-500 hover:bg-red-500/20 flex items-center justify-center"
                  title="Remove key"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveKey} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[var(--text-secondary)]">
                  Paste your own Gemini API key so all chats & calls run on your own quota.
                </p>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] font-semibold text-blue-500 hover:text-blue-400 inline-flex items-center gap-1 shrink-0"
                >
                  <span>Get Free Key</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] focus:border-blue-500 rounded-xl py-2.5 pl-3.5 pr-10 text-xs font-mono-tabular text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isVerifying || !keyInput.trim()}
                  className="flex-1 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 ios-press transition-colors"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify & Save Key</span>
                  )}
                </button>
                {savedKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setKeyInput('');
                      setStatusMessage(null);
                    }}
                    className="px-3 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {statusMessage && (
            <div
              className={`px-3 py-2 rounded-xl text-[12px] flex items-start gap-2 border ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-500'
                  : 'bg-red-500/10 border-red-500/25 text-red-400'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)] pt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Saved privately on this device only — never shared with anyone else.</span>
          </div>

          <div className="pt-2.5 mt-1 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  DeepSeek Engine (Optional)
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Powers Dark Master (120/day limit) · Auto-falls back to Gemini
                </p>
              </div>
              {savedDeepSeekKey && (
                <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">
                  Active
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={deepSeekInput}
                onChange={(e) => setDeepSeekInput(e.target.value)}
                placeholder="Paste sk-... DeepSeek API key"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-strong)] focus:border-blue-500 rounded-xl py-2 px-3 text-xs font-mono-tabular text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  saveUserDeepSeekApiKey(deepSeekInput, user?.uid);
                  setSavedDeepSeekKey(deepSeekInput.trim());
                  setStatusMessage({
                    type: 'success',
                    text: deepSeekInput.trim()
                      ? 'DeepSeek API key saved for Dark Master.'
                      : 'DeepSeek key cleared (Gemini fallback active).',
                  });
                }}
                className="h-9 px-3.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs font-semibold text-blue-400 shrink-0"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySection;
