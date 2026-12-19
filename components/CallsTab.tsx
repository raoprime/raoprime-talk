import React, { useMemo, useState } from 'react';
import { Persona, CallLogItem } from '../types';
import {
  Phone,
  Video,
  Users,
  ChevronRight,
  MoreVertical,
  BellRing,
  Trash2,
  X,
  Check,
} from 'lucide-react';
import { OrigamiBirdSvg } from './RaoprimeDesignKit';

interface CallsTabProps {
  personas: Persona[];
  callLogs: CallLogItem[];
  onStartVoice: (persona: Persona) => void;
  onStartVideo?: (persona: Persona) => void;
  onStartTogether?: (persona: Persona) => void;
  onClearLogs: () => void;
  onRemoveLog?: (logId: string) => void;
  onOpenConversation?: (persona: Persona) => void;
  onOpenTestSimulator?: () => void;
}

type CallFilter = 'all' | 'voice' | 'video' | 'together' | 'missed';

const FILTER_OPTIONS: { id: CallFilter; label: string }[] = [
  { id: 'all', label: 'All calls' },
  { id: 'voice', label: 'Voice' },
  { id: 'video', label: 'Video' },
  { id: 'together', label: 'Virtual' },
  { id: 'missed', label: 'Missed' },
];

const getInitials = (name: string): string => {
  const clean = name.replace(/\([^)]*\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'AI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const TINTS: [string, string][] = [
  ['#E7F5F2', '#0E6F5E'],
  ['#EDEAFE', '#4F46B5'],
  ['#E8F1FE', '#1D5BC8'],
  ['#FDF0E6', '#9A4E1C'],
  ['#EAF3FD', '#2563A6'],
];

const tintForId = (id: string): [string, string] => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return TINTS[Math.abs(h) % TINTS.length];
};

const formatCompactTimestamp = (dateInput: any): string => {
  if (!dateInput) return '';
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'short' });
};

/**
 * PAGES 38–40 — Approved Light Calls Experience.
 * Soft lavender/ice-blue banner header, elevated Virtual Mode card + Start,
 * Recent calls + Filter bottom sheet, clean rows, and bottom cobalt New call sheet.
 */
const CallsTab: React.FC<CallsTabProps> = ({
  personas,
  callLogs,
  onStartVoice,
  onStartVideo,
  onStartTogether,
  onClearLogs,
  onRemoveLog,
  onOpenConversation,
  onOpenTestSimulator,
}) => {
  const [filter, setFilter] = useState<CallFilter>('all');
  const [pendingFilter, setPendingFilter] = useState<CallFilter>('all');
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [showNewCallSheet, setShowNewCallSheet] = useState(false);
  const [showVirtualSetup, setShowVirtualSetup] = useState(false);
  const [pickExpertForVirtual, setPickExpertForVirtual] = useState(false);
  const [virtualExpertId, setVirtualExpertId] = useState<string | null>(null);
  const [selectedCallLog, setSelectedCallLog] = useState<CallLogItem | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  const getPersona = (personaId: string) => personas.find((p) => p.id === personaId) || personas[0];
  const virtualTarget = virtualExpertId ? personas.find((p) => p.id === virtualExpertId) || null : null;

  const filteredLogs = useMemo(() => {
    const sorted = [...callLogs].sort(
      (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
    );
    return sorted.filter((log) => {
      if (filter === 'voice') return log.type === 'voice';
      if (filter === 'video') return log.type === 'video';
      if (filter === 'together') return log.type === 'together';
      if (filter === 'missed') {
        return log.direction === 'missed' || log.status === 'missed' || log.status === 'declined';
      }
      return true;
    });
  }, [callLogs, filter]);

  const activeFilterLabel =
    filter === 'all' ? 'Filter' : FILTER_OPTIONS.find((f) => f.id === filter)?.label || 'Filter';

  return (
    <div className="min-h-full w-full bg-white flex flex-col">
      {/* Soft lavender/ice-blue banner header matching Page 38 */}
      <div
        className="relative flex items-center justify-between h-[64px] px-5 pr-3 shrink-0 overflow-hidden"
        style={{
          background: 'linear-gradient(90deg, #F6F5FE 0%, #ECEBFE 55%, #E6F0FE 100%)',
        }}
      >
        <OrigamiBirdSvg className="absolute right-11 top-1/2 -translate-y-1/2 w-[108px] h-[50px] pointer-events-none" />
        <h2 className="relative z-10 text-[22px] font-bold tracking-[-0.02em] text-[#0B0E2B]">
          Calls
        </h2>
        <div className="relative z-20">
          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            aria-label="Calls options"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#0B0E2B] hover:bg-black/5"
          >
            <MoreVertical className="w-5 h-5" strokeWidth={1.9} />
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-1 w-48 rounded-2xl bg-white border border-[#E6E9F2] shadow-xl py-1.5 z-40">
                {onOpenTestSimulator && (
                  <button
                    type="button"
                    onClick={() => { setShowMenu(false); onOpenTestSimulator(); }}
                    className="w-full px-4 py-2.5 text-left text-[13.5px] font-medium text-[#0B0E2B] hover:bg-[#F3F6FD] flex items-center gap-2.5"
                  >
                    <BellRing className="w-4 h-4 text-[#0255FB]" />
                    <span>Test incoming call</span>
                  </button>
                )}
                {callLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => { setShowMenu(false); onClearLogs(); }}
                    className="w-full px-4 py-2.5 text-left text-[13.5px] font-medium text-[#E55353] hover:bg-red-50 flex items-center gap-2.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear call history</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 w-full max-w-2xl mx-auto px-5 py-5 flex flex-col gap-5">
        {/* Elevated Virtual Mode Card + Start Button (Page 38 -> opens Page 47 setup, never auto-dials) */}
        {onStartTogether && personas.length > 0 && (
          <div
            className="rounded-[22px] bg-white border border-[#E6E9F2] p-4 flex items-center justify-between gap-3"
            style={{ boxShadow: '0 8px 24px rgba(11, 14, 43, 0.06)' }}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-[13px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
                <Users className="w-[22px] h-[22px]" strokeWidth={1.85} />
              </div>
              <div className="min-w-0">
                <h3 className="text-[16.5px] font-bold tracking-[-0.015em] text-[#0B0E2B] truncate">
                  Virtual Mode
                </h3>
                <p className="text-[13px] text-[#4B5568] truncate">
                  Voice and documents
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowVirtualSetup(true)}
              className="h-10 px-5 rounded-full bg-[#0255FB] hover:bg-[#0045D6] text-white text-[14px] font-semibold transition-colors shrink-0"
            >
              Start
            </button>
          </div>
        )}

        {/* Recent calls header + Filter trigger */}
        <div className="flex items-center justify-between pt-1">
          <h3 className="text-[15.5px] font-semibold text-[#4B5568]">Recent calls</h3>
          <button
            type="button"
            onClick={() => {
              setPendingFilter(filter);
              setShowFilterSheet(true);
            }}
            className="text-[14.5px] font-semibold text-[#0255FB] hover:opacity-80"
          >
            {activeFilterLabel}
          </button>
        </div>

        {/* Clean history list */}
        <div className="flex flex-col -mt-2">
          {filteredLogs.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center">
                <Phone className="w-5 h-5" strokeWidth={1.85} />
              </div>
              <p className="text-[15px] font-semibold text-[#0B0E2B]">
                {filter === 'all' ? 'No recent calls' : `No ${activeFilterLabel.toLowerCase()} calls`}
              </p>
              <p className="text-[13px] text-[#7D8597] max-w-[240px]">
                Tap New call below to start a Voice, Video, or Virtual conversation.
              </p>
            </div>
          ) : (
            filteredLogs.map((log, idx) => {
              const persona = getPersona(log.personaId);
              const [bg, fg] = tintForId(log.personaId);
              const isMissed =
                log.direction === 'missed' || log.status === 'missed' || log.status === 'declined';
              const modeLabel =
                isMissed
                  ? 'Missed call'
                  : log.type === 'together'
                    ? 'Virtual'
                    : log.type === 'video'
                      ? 'Video'
                      : 'Voice';
              const meta =
                !isMissed && log.duration ? `${modeLabel} · ${log.duration}` : modeLabel;

              return (
                <React.Fragment key={log.id}>
                  <button
                    type="button"
                    onClick={() => {
                      // P1-04: Never dial from a history row tap. Open Call details (41).
                      setSelectedCallLog(log);
                    }}
                    className="w-full py-3 flex items-center text-left hover:bg-[#F7F9FE] transition-colors rounded-xl"
                  >
                    {log.personaAvatar ? (
                      <img
                        src={log.personaAvatar}
                        alt={log.personaName}
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                        style={{ backgroundColor: bg }}
                      />
                    ) : (
                      <span
                        className="w-11 h-11 rounded-full flex items-center justify-center text-[13.5px] font-bold shrink-0"
                        style={{ backgroundColor: bg, color: fg }}
                      >
                        {getInitials(log.personaName)}
                      </span>
                    )}
                    <div className="ml-3.5 flex-1 min-w-0">
                      <div className={`text-[15.5px] font-bold truncate ${isMissed ? 'text-[#E55353]' : 'text-[#0B0E2B]'}`}>
                        {log.personaName}
                      </div>
                      <div className={`text-[13px] truncate ${isMissed ? 'text-[#E55353]/90' : 'text-[#4B5568]'}`}>
                        {meta}
                      </div>
                    </div>
                    <span className="text-[12.5px] text-[#7D8597] ml-2 shrink-0">
                      {formatCompactTimestamp(log.timestamp)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#7D8597] ml-1 shrink-0" strokeWidth={1.8} />
                  </button>
                  {idx < filteredLogs.length - 1 && (
                    <div className="h-[0.7px] bg-[#E6E9F2] ml-[58px]" />
                  )}
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Bottom Cobalt New call button (Page 38) */}
        <div className="mt-auto pt-4 pb-2">
          <button
            type="button"
            onClick={() => setShowNewCallSheet(true)}
            className="w-full h-[50px] rounded-full bg-[#0255FB] hover:bg-[#0045D6] text-white text-[15.5px] font-semibold shadow-sm transition-colors"
          >
            New call
          </button>
        </div>
      </div>

      {/* Filter Bottom Sheet (Page 39) */}
      {showFilterSheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0E2B]/35 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-[#D8DEE9] mx-auto mb-4" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[18px] font-bold text-[#0B0E2B]">Filter calls</h3>
              <button
                type="button"
                onClick={() => setShowFilterSheet(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5568] hover:bg-[#F3F6FD]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col divide-y divide-[#E6E9F2]">
              {FILTER_OPTIONS.map((opt) => {
                const selected = pendingFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPendingFilter(opt.id)}
                    className="py-3.5 flex items-center justify-between text-left"
                  >
                    <span className={`text-[15.5px] ${selected ? 'font-bold text-[#0255FB]' : 'font-medium text-[#0B0E2B]'}`}>
                      {opt.label}
                    </span>
                    {selected && <Check className="w-5 h-5 text-[#0255FB]" strokeWidth={2.4} />}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setFilter(pendingFilter);
                setShowFilterSheet(false);
              }}
              className="mt-5 w-full h-[48px] rounded-full bg-[#0255FB] hover:bg-[#0045D6] text-white text-[15px] font-semibold"
            >
              Apply filter
            </button>
          </div>
        </div>
      )}

      {/* Call Details Sheet (Page 41) */}
      {selectedCallLog && (() => {
        const detailPersona = getPersona(selectedCallLog.personaId);
        const [dbg, dfg] = tintForId(selectedCallLog.personaId);
        const isMissed =
          selectedCallLog.direction === 'missed' ||
          selectedCallLog.status === 'missed' ||
          selectedCallLog.status === 'declined';
        const mLabel = isMissed
          ? 'Missed call'
          : selectedCallLog.type === 'together'
            ? 'Virtual'
            : selectedCallLog.type === 'video'
              ? 'Video'
              : 'Voice';
        return (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0E2B]/35 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl space-y-4">
              <div className="w-10 h-1 rounded-full bg-[#D8DEE9] mx-auto" />
              <div className="flex items-center gap-3.5">
                {selectedCallLog.personaAvatar ? (
                  <img src={selectedCallLog.personaAvatar} alt={selectedCallLog.personaName} className="w-12 h-12 rounded-full object-cover shrink-0" />
                ) : (
                  <span className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{ backgroundColor: dbg, color: dfg }}>
                    {getInitials(selectedCallLog.personaName)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-[18px] font-bold text-[#0B0E2B] truncate">{selectedCallLog.personaName}</h3>
                  <p className={`text-[13px] ${isMissed ? 'text-[#E55353]' : 'text-[#4B5568]'}`}>
                    {mLabel}{!isMissed && selectedCallLog.duration ? ` · ${selectedCallLog.duration}` : ''} · {formatCompactTimestamp(selectedCallLog.timestamp)}
                  </p>
                </div>
                <button type="button" onClick={() => setSelectedCallLog(null)} className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5568] hover:bg-[#F3F6FD]">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {detailPersona && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => { setSelectedCallLog(null); onStartVoice(detailPersona); }}
                      className="h-11 rounded-full bg-[#E7F3FE] text-[#0255FB] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-4 h-4" /> Voice
                    </button>
                    {onStartVideo && (
                      <button
                        type="button"
                        onClick={() => { setSelectedCallLog(null); onStartVideo(detailPersona); }}
                        className="h-11 rounded-full bg-[#E7F3FE] text-[#0255FB] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <Video className="w-4 h-4" /> Video
                      </button>
                    )}
                    {onStartTogether && (
                      <button
                        type="button"
                        onClick={() => { setSelectedCallLog(null); setVirtualExpertId(detailPersona.id); setShowVirtualSetup(true); }}
                        className="h-11 rounded-full bg-[#0255FB] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <Users className="w-4 h-4" /> Virtual
                      </button>
                    )}
                  </div>
                  {onOpenConversation && (
                    <button
                      type="button"
                      onClick={() => { setSelectedCallLog(null); onOpenConversation(detailPersona); }}
                      className="w-full h-11 rounded-[14px] border border-[#E6E9F2] text-[#0255FB] text-[14.5px] font-semibold"
                    >
                      Open conversation
                    </button>
                  )}
                </>
              )}
              {onRemoveLog && (
                <button
                  type="button"
                  onClick={() => { onRemoveLog(selectedCallLog.id); setSelectedCallLog(null); }}
                  className="w-full py-2 text-[13.5px] font-semibold text-[#E55353]"
                >
                  Remove from call history
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Virtual Mode Pre-Call Setup Sheet (Page 47 — never hardcodes expert or auto-dials) */}
      {showVirtualSetup && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0E2B]/35 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl space-y-4">
            <div className="w-10 h-1 rounded-full bg-[#D8DEE9] mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-[19px] font-bold text-[#0B0E2B]">Virtual Mode</h3>
              <button type="button" onClick={() => setShowVirtualSetup(false)} className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5568] hover:bg-[#F3F6FD]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13.5px] text-[#4B5568] -mt-2">Choose your expert before connecting.</p>
            <button
              type="button"
              onClick={() => { setPickExpertForVirtual(true); setShowNewCallSheet(true); }}
              className="w-full rounded-[16px] bg-[#F3F6FD] px-4 py-3 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                {virtualTarget?.avatar ? (
                  <img src={virtualTarget.avatar} alt={virtualTarget.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-[#0B0E2B] truncate">{virtualTarget?.name || 'Choose an expert'}</div>
                  <div className="text-[12.5px] text-[#4B5568] truncate">{virtualTarget?.role || 'Select without dialing'}</div>
                </div>
              </div>
              <span className="text-[13.5px] font-semibold text-[#0255FB] ml-2 shrink-0">{virtualTarget ? 'Change' : 'Pick'}</span>
            </button>
            <button
              type="button"
              disabled={!virtualTarget}
              onClick={() => {
                if (!virtualTarget || !onStartTogether) return;
                setShowVirtualSetup(false);
                onStartTogether(virtualTarget);
              }}
              className="w-full h-[48px] rounded-full bg-[#0255FB] hover:bg-[#0045D6] disabled:opacity-45 text-white text-[15px] font-semibold"
            >
              {virtualTarget ? 'Start Virtual Call' : 'Select an expert first'}
            </button>
          </div>
        </div>
      )}

      {/* New Call Picker Sheet (Page 40 — or select-only for Page 47) */}
      {showNewCallSheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0E2B]/35 backdrop-blur-[2px]">
          <div className="w-full max-w-md max-h-[80vh] flex flex-col bg-white rounded-t-[28px] px-5 pt-3 pb-6 shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-[#D8DEE9] mx-auto mb-3 shrink-0" />
            <div className="flex items-center justify-between mb-2 shrink-0">
              <h3 className="text-[18px] font-bold text-[#0B0E2B]">{pickExpertForVirtual ? 'Choose expert' : 'New call'}</h3>
              <button
                type="button"
                onClick={() => { setShowNewCallSheet(false); setPickExpertForVirtual(false); }}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5568] hover:bg-[#F3F6FD]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#E6E9F2] pr-1">
              {personas.map((persona) => {
                const [bg, fg] = tintForId(persona.id);
                return (
                  <div
                    key={persona.id}
                    onClick={() => {
                      if (!pickExpertForVirtual) return;
                      setVirtualExpertId(persona.id);
                      setPickExpertForVirtual(false);
                      setShowNewCallSheet(false);
                    }}
                    className={`py-3 flex items-center justify-between gap-2 ${pickExpertForVirtual ? 'cursor-pointer hover:bg-[#F7F9FE] rounded-xl px-1' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {persona.avatar ? (
                        <img
                          src={persona.avatar}
                          alt={persona.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                          style={{ backgroundColor: bg }}
                        />
                      ) : (
                        <span
                          className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
                          style={{ backgroundColor: bg, color: fg }}
                        >
                          {getInitials(persona.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold text-[#0B0E2B] truncate">{persona.name}</div>
                        <div className="text-[12.5px] text-[#4B5568] truncate">{persona.role}</div>
                      </div>
                    </div>
                    {pickExpertForVirtual ? (
                      <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0" />
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => { setShowNewCallSheet(false); onStartVoice(persona); }}
                          aria-label={`Voice call ${persona.name}`}
                          className="w-9 h-9 rounded-full bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center hover:bg-[#D5E9FE]"
                        >
                          <Phone className="w-4 h-4" strokeWidth={2} />
                        </button>
                        {onStartVideo && (
                          <button
                            type="button"
                            onClick={() => { setShowNewCallSheet(false); onStartVideo(persona); }}
                            aria-label={`Video call ${persona.name}`}
                            className="w-9 h-9 rounded-full bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center hover:bg-[#D5E9FE]"
                          >
                            <Video className="w-4 h-4" strokeWidth={2} />
                          </button>
                        )}
                        {onStartTogether && (
                          <button
                            type="button"
                            onClick={() => { setShowNewCallSheet(false); setVirtualExpertId(persona.id); setShowVirtualSetup(true); }}
                            aria-label={`Virtual call ${persona.name}`}
                            className="w-9 h-9 rounded-full bg-[#EDEAFE] text-[#4F46B5] flex items-center justify-center hover:bg-[#DFD9FD]"
                          >
                            <Users className="w-4 h-4" strokeWidth={2} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CallsTab;
