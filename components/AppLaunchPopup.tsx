import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Sparkles, ShieldCheck, Zap, Share, PlusSquare, Smartphone, Copy, Check } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface AppLaunchPopupProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlatform?: 'android' | 'ios';
}

const APK_DOWNLOAD_URL = 'https://raoprime-talk.pages.dev/android/raoprime-talk-latest.apk';
const LIVE_APP_URL = 'https://raoprime-talk.pages.dev/';

const detectIOS = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
};

const AppLaunchPopup: React.FC<AppLaunchPopupProps> = ({ isOpen, onClose, initialPlatform }) => {
  const isIOSDevice = useMemo(() => detectIOS(), []);
  const [platform, setPlatform] = useState<'android' | 'ios'>(() => initialPlatform || (isIOSDevice ? 'ios' : 'android'));
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (isOpen && initialPlatform) {
      setPlatform(initialPlatform);
    }
  }, [isOpen, initialPlatform]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopySafariLink = async () => {
    try {
      await navigator.clipboard.writeText(LIVE_APP_URL);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-launch-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="apple-glass-modal relative w-full max-w-[385px] rounded-[28px] bg-[#09090B] border border-white/[0.12] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Subtle top sapphire ambient halo */}
            <div
              className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-40 rounded-full opacity-25 blur-3xl"
              style={{ background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)' }}
            />

            {/* Top-Right Close (X) Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close popup"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-zinc-300 hover:text-white flex items-center justify-center transition-colors ios-press cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={2.2} />
            </button>

            <div className="relative flex flex-col items-center text-center pt-1">
              <div className="relative mb-3.5">
                <BrandLogo size={54} />
                <span className="absolute -bottom-1.5 -right-2 px-2 py-0.5 rounded-full bg-[#3B82F6] text-white text-[10px] font-bold tracking-wide shadow-md">
                  {platform === 'ios' ? 'iOS' : 'v3.0'}
                </span>
              </div>

              <h2
                id="app-launch-title"
                className="font-display text-xl font-bold text-white tracking-tight"
              >
                {platform === 'ios' ? 'Apple iPhone Glass Edition' : 'Raoprime App is Live'}
              </h2>

              {/* Platform Switcher */}
              <div className="mt-3 p-1 rounded-full bg-[#141417] border border-white/[0.08] flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPlatform('android')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    platform === 'android'
                      ? 'bg-white text-black shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Android APK
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('ios')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    platform === 'ios'
                      ? 'bg-white text-black shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Apple iPhone</span>
                </button>
              </div>

              {platform === 'android' ? (
                <>
                  <p className="text-[13.5px] text-zinc-400 mt-3 leading-relaxed max-w-[300px]">
                    Website chhodo aur official Android app download karo — zyada fast, native voice calls, aur smooth Pure OLED experience.
                  </p>

                  {/* Feature Pills */}
                  <div className="w-full grid grid-cols-3 gap-2 mt-4">
                    <div className="rounded-2xl bg-[#141417] border border-white/[0.06] py-2.5 px-2 flex flex-col items-center gap-1">
                      <Zap className="w-4 h-4 text-[#3B82F6]" />
                      <span className="text-[11px] font-medium text-zinc-200">Native Speed</span>
                    </div>
                    <div className="rounded-2xl bg-[#141417] border border-white/[0.06] py-2.5 px-2 flex flex-col items-center gap-1">
                      <Sparkles className="w-4 h-4 text-[#3B82F6]" />
                      <span className="text-[11px] font-medium text-zinc-200">HD Calls</span>
                    </div>
                    <div className="rounded-2xl bg-[#141417] border border-white/[0.06] py-2.5 px-2 flex flex-col items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
                      <span className="text-[11px] font-medium text-zinc-200">Cloud Sync</span>
                    </div>
                  </div>

                  {/* Primary Download Button */}
                  <a
                    href={APK_DOWNLOAD_URL}
                    download="Raoprime-Talk-latest.apk"
                    onClick={onClose}
                    className="mt-5 w-full h-12 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-sm flex items-center justify-center gap-2 transition-colors ios-press shadow-lg"
                  >
                    <Download className="w-4 h-4" strokeWidth={2.2} />
                    <span>Download Android App</span>
                  </a>
                </>
              ) : (
                <>
                  <p className="text-[13px] text-zinc-400 mt-3 leading-relaxed max-w-[310px]">
                    iPhone par full <span className="text-sky-400 font-semibold">Apple Liquid Glass UI</span>, smooth live calls aur home-screen icon ke saath install karein:
                  </p>

                  <div className="w-full mt-3.5 space-y-2 text-left">
                    <div className="rounded-2xl bg-[#141417] border border-white/[0.07] px-3.5 py-2.5 flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B82F6]/20 text-[#60A5FA] text-xs font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <p className="text-xs text-zinc-200 leading-snug">
                        <span className="font-semibold text-white">Safari</span> browser mein{' '}
                        <span className="text-[#60A5FA] font-medium">raoprime-talk.pages.dev</span> kholein.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#141417] border border-white/[0.07] px-3.5 py-2.5 flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B82F6]/20 text-[#60A5FA] text-xs font-bold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <p className="text-xs text-zinc-200 leading-snug flex items-center gap-1 flex-wrap">
                        <span>Niche</span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">
                          <Share className="w-3 h-3 text-[#60A5FA]" /> Share
                        </span>
                        <span>button par tap karein.</span>
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#141417] border border-white/[0.07] px-3.5 py-2.5 flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3B82F6]/20 text-[#60A5FA] text-xs font-bold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <p className="text-xs text-zinc-200 leading-snug flex items-center gap-1 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 text-white font-semibold">
                          <PlusSquare className="w-3 h-3 text-[#60A5FA]" /> Add to Home Screen
                        </span>
                        <span>par tap karke</span>
                        <span className="font-semibold text-white">Add</span>
                        <span>dabayein.</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySafariLink}
                    className="mt-4 w-full h-11 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-sm flex items-center justify-center gap-2 transition-colors ios-press shadow-lg cursor-pointer"
                  >
                    {copiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedUrl ? 'Link Copied for Safari!' : 'Copy iPhone Safari Link'}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                className="mt-3 text-xs font-medium text-zinc-500 hover:text-zinc-300 transition-colors py-1 cursor-pointer"
              >
                Continue on website
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AppLaunchPopup;
