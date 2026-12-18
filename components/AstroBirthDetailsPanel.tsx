import React, { useEffect, useState } from 'react';
import { Calendar, Check, ChevronRight, Clock, Info, Lock, MapPin, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  AstroBirthDetails,
  clearBirthDetails,
  formatFriendlyDob,
  getVedicSignFromDob,
  loadEncryptedBirthDetails,
  saveBirthDetailsWithConsent,
} from '../services/astroBirthVault';

interface AstroBirthDetailsPanelProps {
  onDetailsChange: (details: AstroBirthDetails | null) => void;
  externalOpenSignal?: number;
}

const POPULAR_CITIES = [
  'Delhi',
  'Mumbai',
  'Jaipur',
  'Lucknow',
  'Varanasi',
  'Patna',
  'Rohtak',
  'Bengaluru',
];

const UNKNOWN_TIME_LABEL = 'समय अज्ञात (Prashna)';

function toIsoDateValue(raw: string): string {
  const clean = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  const dmy = clean.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return '';
}

function to24hTimeValue(raw: string): string {
  const clean = raw.trim();
  if (/^\d{2}:\d{2}$/.test(clean)) return clean;
  const m = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return '';
  let hour = parseInt(m[1], 10);
  const minute = m[2];
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && hour < 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${minute}`;
}

const AstroBirthDetailsPanel: React.FC<AstroBirthDetailsPanelProps> = ({
  onDetailsChange,
  externalOpenSignal = 0,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [showInfoTip, setShowInfoTip] = useState(false);
  const [dob, setDob] = useState('');
  const [time, setTime] = useState('');
  const [unknownTime, setUnknownTime] = useState(false);
  const [place, setPlace] = useState('');
  const [consent, setConsent] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [hasSavedVault, setHasSavedVault] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadEncryptedBirthDetails().then((stored) => {
      if (!mounted || !stored) return;
      setDob(toIsoDateValue(stored.dob) || stored.dob);
      const isUnknown = stored.time === UNKNOWN_TIME_LABEL;
      setUnknownTime(isUnknown);
      setTime(isUnknown ? '' : (to24hTimeValue(stored.time) || stored.time));
      setPlace(stored.place);
      setConsent(stored.consentGranted);
      setHasSavedVault(true);
      onDetailsChange(stored);
    });
    return () => {
      mounted = false;
    };
  }, [onDetailsChange]);

  useEffect(() => {
    if (externalOpenSignal > 0) {
      setStatusError('');
      setModalOpen(true);
    }
  }, [externalOpenSignal]);

  const signPreview = getVedicSignFromDob(dob);

  const handleSave = async () => {
    if (!consent) {
      setStatusError('Enable device-only storage permission to save.');
      return;
    }
    const finalTime = unknownTime ? UNKNOWN_TIME_LABEL : time.trim();
    if (!dob.trim() && !place.trim()) {
      setStatusError('Select at least a date of birth or city.');
      return;
    }
    const ok = await saveBirthDetailsWithConsent(dob, finalTime, place, true);
    if (ok) {
      const updated: AstroBirthDetails = {
        dob: dob.trim(),
        time: finalTime,
        place: place.trim(),
        consentGranted: true,
        updatedAt: Date.now(),
      };
      setHasSavedVault(true);
      onDetailsChange(updated);
      setStatusError('');
      setModalOpen(false);
    } else {
      setStatusError('Local browser encryption unavailable — share details in chat instead.');
    }
  };

  const handleClear = () => {
    clearBirthDetails();
    setDob('');
    setTime('');
    setUnknownTime(false);
    setPlace('');
    setConsent(true);
    setHasSavedVault(false);
    setStatusError('');
    onDetailsChange(null);
    setModalOpen(false);
  };

  const summaryText = hasSavedVault
    ? `${signPreview ? `${signPreview.hindi} (${signPreview.english})` : 'Birth chart'}${dob ? ` · ${formatFriendlyDob(dob)}` : ''}${place ? ` · ${place}` : ''}`
    : 'Birth chart · Optional for Lagna & Dasha';

  return (
    <>
      <div className="bg-[var(--bg-surface)]/80 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 py-2 z-20 shrink-0 relative">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              setStatusError('');
              setModalOpen(true);
            }}
            className="flex items-center gap-2 min-w-0 text-left group ios-press"
          >
            <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors shrink-0" strokeWidth={1.75} />
            <span className="text-[12px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate transition-colors">
              {summaryText}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setStatusError('');
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[11.5px] font-medium text-[var(--text-primary)] transition-colors ios-press"
            >
              <span>{hasSavedVault ? 'Edit' : 'Add'}</span>
              <ChevronRight className="w-3 h-3 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={() => setShowInfoTip((prev) => !prev)}
              className="w-7 h-7 rounded-lg hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="Guidance disclaimer"
            >
              <Info className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {showInfoTip && (
          <div className="max-w-3xl mx-auto mt-2 px-3 py-2 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] text-[11.5px] text-[var(--text-secondary)] flex items-center justify-between gap-2">
            <span>Guidance rooted in traditional Vedic scriptures. Not a substitute for medical, legal, or financial counsel.</span>
            <button
              type="button"
              onClick={() => setShowInfoTip(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header + Live Rashi Preview */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-[17px] font-semibold text-[var(--text-primary)] tracking-tight">
                  Birth details
                </h3>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                  Used locally for accurate Lagna, Nakshatra & Dasha readings
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {signPreview && (
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] text-[11.5px] font-medium text-[#E5C158]">
                    {signPreview.english} · {signPreview.hindi}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 1. Native Date Picker */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                <span>Date of birth</span>
              </label>
              <input
                type="date"
                value={dob}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDob(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors"
                style={{ colorScheme: 'dark' }}
              />
            </div>

            {/* 2. Native Time Picker + Unknown Toggle */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[12px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                  <span>Birth time</span>
                </label>
                <button
                  type="button"
                  onClick={() => setUnknownTime((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    unknownTime
                      ? 'bg-white text-black border-white'
                      : 'bg-[var(--bg-app)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {unknownTime ? 'Unknown time selected' : 'Time unknown'}
                </button>
              </div>
              {!unknownTime ? (
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors"
                  style={{ colorScheme: 'dark' }}
                />
              ) : (
                <div className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                  Prashna chart analysis will be used alongside your date and birthplace.
                </div>
              )}
            </div>

            {/* 3. City Input + Quick Chips */}
            <div className="space-y-2">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                <span>Birthplace</span>
              </label>
              <input
                type="text"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="City, State (e.g. Jaipur)"
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
              />
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_CITIES.map((city) => {
                  const selected = place.trim().toLowerCase() === city.toLowerCase();
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setPlace(city)}
                      className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium border transition-colors ${
                        selected
                          ? 'bg-white text-black border-white'
                          : 'bg-[var(--bg-app)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Privacy Consent Pill */}
            <button
              type="button"
              onClick={() => setConsent((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" strokeWidth={1.75} />
                <span className="text-[12px] text-[var(--text-secondary)] leading-snug">
                  Encrypt with AES-256 on this device only
                </span>
              </div>
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                  consent
                    ? 'bg-white border-white text-black'
                    : 'bg-transparent border-[var(--border-strong)] text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            </button>

            {statusError && (
              <p className="text-[12px] text-amber-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{statusError}</span>
              </p>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 pt-1">
              {hasSavedVault ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-3 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-red-500/15"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={handleSave}
                className="shrink-0 whitespace-nowrap px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-semibold transition-colors shadow-sm"
              >
                Save birth details
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AstroBirthDetailsPanel;
