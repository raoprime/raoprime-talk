import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  HelpCircle,
  Info,
  KeyRound,
  Languages,
  Mic,
  Bell,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  User,
  Layers,
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  Play,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { OrigamiBirdSvg, RaoprimeTopBar } from './RaoprimeDesignKit';

type SubPage = 'main' | 'ai' | 'updates' | 'language' | 'voice' | 'assistant' | 'classroom' | 'profile' | 'notifications' | 'privacy' | 'help' | 'about';

interface Props {
  geminiKey: string;
  deepSeekKey: string;
  preferredLanguage: string;
  userName: string;
  defaultProvider: 'gemini' | 'deepseek';
  fallbackPolicy: 'ask_first' | 'auto' | 'never';
  onClose: () => void;
  onSaveGeminiKey: (key: string) => Promise<{ ok: boolean; error?: string }>;
  onRemoveGeminiKey: () => void;
  onSaveDeepSeekKey: (key: string) => Promise<{ ok: boolean; error?: string }>;
  onRemoveDeepSeekKey: () => void;
  onSaveLanguage: (lang: string) => void;
  onSaveDefaultProvider: (p: 'gemini' | 'deepseek') => void;
  onSaveFallbackPolicy: (pol: 'ask_first' | 'auto' | 'never') => void;
}

const maskKey = (k: string) => {
  const clean = k.trim();
  if (!clean) return '';
  const tail = clean.length >= 8 ? clean.slice(-4) : '';
  return '•'.repeat(18) + tail;
};

const GeminiStar: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="rp_gemini_g" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBBC05" />
        <stop offset="35%" stopColor="#EA4335" />
        <stop offset="70%" stopColor="#34A853" />
        <stop offset="100%" stopColor="#4285F4" />
      </linearGradient>
    </defs>
    <path d="M12 1C12.9 8.2 15.8 11.1 23 12C15.8 12.9 12.9 15.8 12 23C11.1 15.8 8.2 12.9 1 12C8.2 11.1 11.1 8.2 12 1Z" fill="url(#rp_gemini_g)" />
  </svg>
);

export const ApprovedSettingsView: React.FC<Props> = ({
  geminiKey,
  deepSeekKey,
  preferredLanguage,
  userName,
  defaultProvider,
  fallbackPolicy,
  onClose,
  onSaveGeminiKey,
  onRemoveGeminiKey,
  onSaveDeepSeekKey,
  onRemoveDeepSeekKey,
  onSaveLanguage,
  onSaveDefaultProvider,
  onSaveFallbackPolicy,
}) => {
  const [page, setPage] = useState<SubPage>('main');
  const [gemDraft, setGemDraft] = useState('');
  const [replacingGemini, setReplacingGemini] = useState(false);
  const [dsDraft, setDsDraft] = useState('');
  const [showGem, setShowGem] = useState(false);
  const [showDs, setShowDs] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<'gemini' | 'deepseek' | null>(null);
  const [showUsageDialog, setShowUsageDialog] = useState(false);
  const [gemStatus, setGemStatus] = useState<string>('');
  const [dsStatus, setDsStatus] = useState<string>('');
  const [testing, setTesting] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateCheckMsg, setUpdateCheckMsg] = useState('Check for live release info');

  // Auto-mask revealed sensitive fields when tab/app goes to background
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        setShowGem(false);
        setShowDs(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const bgStyle = {
    background:
      'radial-gradient(circle at 4% 6%, rgba(228,255,252,0.85), transparent 50%), radial-gradient(circle at 96% 24%, rgba(244,237,253,0.9), transparent 60%), linear-gradient(180deg, #F6F6FE 0%, #F4F4FD 45%, #FFFFFF 100%)',
  };

  const back = () => (page === 'main' ? onClose() : setPage('main'));

  const Header = ({ title, bird = false }: { title: string; bird?: boolean }) => (
    <>
      <RaoprimeTopBar onOpenSettings={() => {}} showSettingsIcon={false} />
      <div className="relative h-[58px] flex items-center px-2 shrink-0">
        {bird && <OrigamiBirdSvg className="absolute right-2 top-0 w-[136px] h-[60px] pointer-events-none" />}
        <button type="button" onClick={back} aria-label="Back" className="w-10 h-10 flex items-center justify-center text-[#0B0E2B]">
          <ChevronLeft className="w-7 h-7" strokeWidth={1.8} />
        </button>
        <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#0B0E2B]">{title}</h2>
      </div>
    </>
  );

  const RowItem = ({
    icon: Icon,
    label,
    value,
    onClick,
    divider = true,
  }: {
    icon: React.ComponentType<any>;
    label: string;
    value?: string;
    onClick: () => void;
    divider?: boolean;
  }) => (
    <>
      <button type="button" onClick={onClick} className="w-full flex items-center py-2.5 text-left hover:bg-[#0255FB]/[0.03]">
        <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
          <Icon className="w-[20px] h-[20px]" strokeWidth={1.8} />
        </span>
        <span className="ml-3.5 flex-1 text-[15.5px] font-semibold text-[#0B0E2B]">{label}</span>
        {value && <span className="text-[14px] text-[#4B5568] mr-1.5">{value}</span>}
        <ChevronRight className="w-5 h-5 text-[#7D8597]" />
      </button>
      {divider && <div className="h-[0.8px] bg-[#E6E9F2]" />}
    </>
  );

  if (page === 'ai') {
    const fbLabel = fallbackPolicy === 'auto' ? 'Switch automatically' : fallbackPolicy === 'never' ? 'Never switch' : 'Ask first';
    return (
      <div className="flex flex-col h-full w-full overflow-hidden" style={bgStyle}>
        <Header title="AI connections" />
        <div className="flex-1 overflow-y-auto px-[18px] pb-6 space-y-3.5">
          {/* Gemini Card */}
          <div className="rounded-[20px] bg-white border border-[#EAEFF8] shadow-[0_8px_22px_rgba(66,84,150,0.09)] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <GeminiStar className="w-6 h-6" />
                <span className="text-[18px] font-bold text-[#0B0E2B]">Gemini</span>
              </div>
              {geminiKey ? (
                <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Connected
                </span>
              ) : (
                <span className="text-[13.5px] text-[#4B5568]">Not connected</span>
              )}
            </div>
            <div className="text-[13px] font-medium text-[#4B5568] mb-1.5">API key</div>
            {geminiKey && !replacingGemini ? (
              <>
                <div className="rounded-[12px] bg-[#F3F5FA] border border-[#E6E9F2] px-3.5 py-2.5 text-[14.5px] text-[#0B0E2B] truncate">
                  {maskKey(geminiKey)}
                </div>
                {gemStatus && <div className="text-[12px] text-[#4B5568] mt-1.5">{gemStatus}</div>}
                <div className="h-[0.8px] bg-[#E6E9F2] my-2.5" />
                <div className="flex items-center justify-between text-[13.5px] font-semibold text-[#0255FB]">
                  <button type="button" onClick={async () => { setTesting(true); const r = await onSaveGeminiKey(geminiKey); setTesting(false); setGemStatus(r.ok ? 'Verified with Gemini.' : r.error || 'Verification failed'); }} className="flex items-center gap-1.5 py-1">
                    <Play className="w-4 h-4" /> {testing ? 'Testing...' : 'Test connection'}
                  </button>
                  <button type="button" onClick={() => { setReplacingGemini(true); setGemDraft(''); setGemStatus(''); }} className="flex items-center gap-1.5 py-1">
                    <ArrowLeftRight className="w-4 h-4" /> Replace
                  </button>
                  <button type="button" aria-label="Remove Gemini key" onClick={() => setRemoveTarget('gemini')} className="p-1.5 text-[#4B5568]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="relative">
                  <input
                    type={showGem ? 'text' : 'password'}
                    value={gemDraft}
                    onChange={(e) => setGemDraft(e.target.value)}
                    onBlur={() => setShowGem(false)}
                    placeholder="Paste Gemini API key"
                    className="w-full rounded-[12px] bg-white border border-[#D7DEEE] px-3.5 py-2.5 pr-10 text-[14px] text-[#0B0E2B] outline-none"
                  />
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setShowGem(!showGem)} aria-label="Toggle Gemini key visibility" className="absolute right-2.5 top-2.5 text-[#7D8597]">
                    {showGem ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {gemStatus && <div className="text-[12px] text-[#C83434] mt-1.5">{gemStatus}</div>}
                <div className="flex gap-2 mt-2.5">
                  {geminiKey && (
                    <button
                      type="button"
                      onClick={() => { setReplacingGemini(false); setGemDraft(''); setShowGem(false); setGemStatus(''); }}
                      className="px-4 h-11 rounded-[12px] border border-[#E6E9F2] text-[#4B5568] font-semibold text-[14px]"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!gemDraft.trim() || testing}
                    onClick={async () => {
                      setTesting(true);
                      const r = await onSaveGeminiKey(gemDraft.trim());
                      setTesting(false);
                      if (r.ok) {
                        setGemStatus('Saved.');
                        setGemDraft('');
                        setReplacingGemini(false);
                        setShowGem(false);
                      } else {
                        setGemStatus(r.error || 'Verification failed. Previous key preserved.');
                      }
                    }}
                    className="flex-1 h-11 rounded-[12px] bg-[#0255FB] text-white font-semibold text-[15px] disabled:opacity-50"
                  >
                    {testing ? 'Testing...' : 'Test & save'}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* DeepSeek Card */}
          <div className="rounded-[20px] bg-white border border-[#EAEFF8] shadow-[0_8px_22px_rgba(66,84,150,0.09)] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#E7F3FE] text-[#0255FB] text-[11px] font-bold flex items-center justify-center">DS</span>
                <span className="text-[18px] font-bold text-[#0B0E2B]">DeepSeek</span>
              </div>
              {deepSeekKey ? (
                <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Connected
                </span>
              ) : (
                <span className="text-[13.5px] text-[#4B5568]">Not connected</span>
              )}
            </div>
            <div className="text-[13px] font-medium text-[#4B5568] mb-1.5">API key</div>
            <div className="relative">
              <input
                type={showDs ? 'text' : 'password'}
                value={dsDraft}
                onChange={(e) => setDsDraft(e.target.value)}
                onBlur={() => setShowDs(false)}
                placeholder={deepSeekKey ? maskKey(deepSeekKey) : 'Paste DeepSeek API key'}
                className="w-full rounded-[12px] bg-white border border-[#D7DEEE] px-3.5 py-2.5 pr-10 text-[14px] text-[#0B0E2B] outline-none"
              />
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setShowDs(!showDs)} aria-label="Toggle DeepSeek key visibility" className="absolute right-2.5 top-2.5 text-[#7D8597]">
                {showDs ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {dsStatus && <div className="text-[12px] text-[#4B5568] mt-1.5">{dsStatus}</div>}
            <div className="flex gap-2 mt-2.5">
              <button
                type="button"
                disabled={!dsDraft.trim() || testing}
                onClick={async () => { setTesting(true); const r = await onSaveDeepSeekKey(dsDraft.trim()); setTesting(false); setDsStatus(r.ok ? 'Saved.' : r.error || 'Failed'); if (r.ok) { setDsDraft(''); setShowDs(false); } }}
                className="flex-1 h-11 rounded-[12px] bg-[#0255FB] text-white font-semibold text-[15px] disabled:opacity-50"
              >
                {testing ? 'Testing...' : 'Test & save'}
              </button>
              {deepSeekKey && (
                <button type="button" onClick={() => setRemoveTarget('deepseek')} className="px-3 rounded-[12px] border border-[#E6E9F2] text-[#C83434] font-semibold text-[13.5px]">
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="pt-1">
            <div className="text-[14px] font-semibold text-[#4B5568] mb-1">Preferences</div>
            <RowItem icon={Layers} label="Default provider" value={defaultProvider === 'deepseek' ? 'DeepSeek' : 'Gemini'} onClick={() => onSaveDefaultProvider(defaultProvider === 'gemini' ? 'deepseek' : 'gemini')} />
            <RowItem icon={ArrowLeftRight} label="Switch if unavailable" value={fbLabel} onClick={() => onSaveFallbackPolicy(fallbackPolicy === 'ask_first' ? 'never' : fallbackPolicy === 'never' ? 'auto' : 'ask_first')} />
            <RowItem icon={BarChart3} label="Usage & limits" divider={false} onClick={() => setShowUsageDialog(true)} />
          </div>
        </div>

        {removeTarget && (
          <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-5" onClick={() => setRemoveTarget(null)}>
            <div className="w-full max-w-xs bg-white rounded-[20px] p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-[17px] font-bold text-[#0B0E2B]">
                Remove {removeTarget === 'gemini' ? 'Gemini' : 'DeepSeek'} key?
              </h3>
              <p className="text-[13.5px] text-[#4B5568] mt-1">
                This removes only this provider key from local storage. You can reconnect anytime.
              </p>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setRemoveTarget(null)} className="px-3.5 py-2 text-[14px] text-[#4B5568] font-medium">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    if (removeTarget === 'gemini') onRemoveGeminiKey();
                    else onRemoveDeepSeekKey();
                    setRemoveTarget(null);
                  }}
                  className="px-4 py-2 rounded-full bg-[#C83434] text-white text-[14px] font-semibold"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}

        {showUsageDialog && (
          <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-5" onClick={() => setShowUsageDialog(false)}>
            <div className="w-full max-w-xs bg-white rounded-[20px] p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-[17px] font-bold text-[#0B0E2B]">Usage & limits</h3>
              <p className="text-[13.5px] text-[#4B5568] mt-1.5 leading-relaxed">
                Active default provider: <b>{defaultProvider === 'deepseek' ? 'DeepSeek' : 'Gemini'}</b>.<br />
                Fallback policy: <b>{fbLabel}</b>.<br />
                Token totals are tracked only when returned by the provider; unknown usage is never displayed as zero.
              </p>
              <div className="flex justify-end mt-4">
                <button type="button" onClick={() => setShowUsageDialog(false)} className="px-4 py-2 rounded-full bg-[#0255FB] text-white text-[14px] font-semibold">Done</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (page === 'updates') {
    const runRealWebCheck = async () => {
      setCheckingUpdate(true);
      setUpdateCheckMsg('Checking latest release manifest...');
      try {
        const res = await fetch(`/android/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (typeof data?.latestVersionName === 'string' && typeof data?.latestVersionCode === 'number') {
          setUpdateCheckMsg(`Latest Android release: v${data.latestVersionName} (${data.latestVersionCode}). Web runs live build.`);
        } else {
          setUpdateCheckMsg('Release manifest returned incomplete version metadata.');
        }
      } catch {
        setUpdateCheckMsg('Could not verify updates right now. Check connection and retry.');
      } finally {
        setCheckingUpdate(false);
      }
    };
    return (
      <div className="flex flex-col h-full w-full overflow-hidden" style={bgStyle}>
        <Header title="App updates" bird />
        <div className="flex-1 overflow-y-auto px-5 pt-8 flex flex-col items-center text-center">
          <span className="w-16 h-16 rounded-[18px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center">
            <Download className="w-8 h-8" strokeWidth={1.8} />
          </span>
          <h3 className="text-[22px] font-bold text-[#0B0E2B] mt-4">App updates</h3>
          <p className="text-[14.5px] text-[#4B5568] mt-2 max-w-xs">{updateCheckMsg}</p>
          <button
            type="button"
            disabled={checkingUpdate}
            onClick={runRealWebCheck}
            className="mt-6 w-full h-12 rounded-[14px] bg-[#0255FB] text-white font-semibold text-[16px] disabled:opacity-60"
          >
            {checkingUpdate ? 'Checking...' : 'Check for updates'}
          </button>
        </div>
      </div>
    );
  }

  if (page === 'language') {
    return (
      <div className="flex flex-col h-full w-full overflow-hidden" style={bgStyle}>
        <Header title="Language" />
        <div className="px-5">
          {['Hinglish', 'English', 'Hindi'].map((lang, idx) => (
            <React.Fragment key={lang}>
              <button
                type="button"
                onClick={() => { onSaveLanguage(lang); setPage('main'); }}
                className="w-full flex items-center justify-between py-4 text-[16px] font-semibold text-[#0B0E2B]"
              >
                <span>{lang}</span>
                {lang === preferredLanguage && <CheckCircle2 className="w-5 h-5 text-[#0255FB]" />}
              </button>
              {idx < 2 && <div className="h-[0.8px] bg-[#E6E9F2]" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  if (page !== 'main') {
    const titleMap: Record<string, string> = {
      voice: 'Voice & calls',
      assistant: 'Assistant & memory',
      classroom: 'Classroom & board',
      profile: 'Profile',
      notifications: 'Notifications',
      privacy: 'Privacy & data',
      help: 'Help & support',
      about: 'About Raoprime Talk',
    };
    return (
      <div className="flex flex-col h-full w-full overflow-hidden" style={bgStyle}>
        <Header title={titleMap[page] || 'Settings'} />
        <div className="px-5 py-3 text-[14.5px] leading-relaxed text-[#4B5568]">
          {page === 'profile' ? `Signed in as ${userName}. Manage keys and app preferences from Settings.` : 'Managed cleanly inside Raoprime Talk preferences. All full native controls are live in the Android app.'}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden" style={bgStyle}>
      <Header title="Settings" bird />
      <div className="flex-1 overflow-y-auto px-[18px] pb-6 space-y-2.5">
        <button
          type="button"
          onClick={() => setPage('ai')}
          className="w-full flex items-center rounded-[18px] bg-white border border-[#EAEFF8] shadow-[0_8px_22px_rgba(66,84,150,0.09)] px-3.5 py-3.5 text-left"
        >
          <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </span>
          <span className="ml-3 flex-1 min-w-0 flex flex-col">
            <span className="text-[16px] font-bold text-[#0B0E2B] leading-tight truncate">AI connections</span>
            <span className="text-[12.5px] text-[#4B5568] leading-tight truncate mt-0.5">Gemini & DeepSeek</span>
          </span>
          <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setPage('updates')}
          className="w-full flex items-center rounded-[18px] bg-white border border-[#EAEFF8] shadow-[0_8px_22px_rgba(66,84,150,0.09)] px-3.5 py-3.5 text-left"
        >
          <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </span>
          <span className="ml-3 flex-1 text-[16px] font-bold text-[#0B0E2B]">App updates</span>
          <ChevronRight className="w-5 h-5 text-[#7D8597]" />
        </button>

        <div className="pt-3">
          <div className="text-[14px] font-semibold text-[#4B5568] mb-1">Preferences</div>
          <RowItem icon={Languages} label="Language" value={preferredLanguage} onClick={() => setPage('language')} />
          <RowItem icon={Mic} label="Voice & calls" onClick={() => setPage('voice')} />
          <RowItem icon={Sparkles} label="Assistant & memory" onClick={() => setPage('assistant')} />
          <RowItem icon={GraduationCap} label="Classroom & board" divider={false} onClick={() => setPage('classroom')} />
        </div>

        <div className="pt-3">
          <div className="text-[14px] font-semibold text-[#4B5568] mb-1">Account</div>
          <RowItem icon={User} label="Profile" onClick={() => setPage('profile')} />
          <RowItem icon={Bell} label="Notifications" onClick={() => setPage('notifications')} />
          <RowItem icon={ShieldCheck} label="Privacy & data" onClick={() => setPage('privacy')} />
          <RowItem icon={HelpCircle} label="Help & support" onClick={() => setPage('help')} />
          <RowItem icon={Info} label="About Raoprime Talk" divider={false} onClick={() => setPage('about')} />
        </div>
      </div>
    </div>
  );
};
