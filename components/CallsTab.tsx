import React, { useState } from 'react';
import { Persona, CallLogItem } from '../types';
import {
  Phone,
  Video,
  Users,
  ArrowRight,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  PhoneOff,
  Trash2,
  BellRing,
} from 'lucide-react';

interface CallsTabProps {
  personas: Persona[];
  callLogs: CallLogItem[];
  onStartVoice: (persona: Persona) => void;
  onStartVideo?: (persona: Persona) => void;
  onStartTogether?: (persona: Persona) => void;
  onClearLogs: () => void;
  onOpenTestSimulator?: () => void;
}

const CallsTab: React.FC<CallsTabProps> = ({
  personas,
  callLogs,
  onStartVoice,
  onStartVideo,
  onStartTogether,
  onClearLogs,
  onOpenTestSimulator,
}) => {
  const [filter, setFilter] = useState<'all' | 'voice' | 'video' | 'together' | 'missed'>('all');

  const getPersona = (personaId: string) => personas.find((p) => p.id === personaId) || personas[0];

  const sortedLogs = [...callLogs].sort(
    (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
  );

  const filteredLogs = sortedLogs.filter((log) => {
    if (filter === 'voice') return log.type === 'voice';
    if (filter === 'video') return log.type === 'video';
    if (filter === 'together') return log.type === 'together';
    if (filter === 'missed') return log.direction === 'missed' || log.status === 'missed' || log.status === 'declined';
    return true;
  });

  const recentIds = new Set(sortedLogs.map((l) => l.personaId));
  const otherSpecialists = filter === 'all' ? personas.filter((p) => !recentIds.has(p.id)) : [];

  const renderTogetherBar = (persona: Persona) => {
    if (!onStartTogether) return null;
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onStartTogether(persona);
        }}
        className="w-full px-4 py-2.5 border-t border-[var(--border-subtle)] bg-gradient-to-r from-blue-600/[0.14] via-blue-500/[0.06] to-transparent hover:from-blue-600/[0.22] hover:via-blue-500/[0.11] active:scale-[0.99] flex items-center justify-between transition-all ios-press"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Users className="w-3.5 h-3.5" strokeWidth={2.2} />
          </span>
          <span className="text-left min-w-0">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <span>Together Mode</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            </span>
            <span className="block text-[11px] text-[var(--text-muted)] leading-tight truncate">
              Shared AI workspace
            </span>
          </span>
        </span>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white text-[11px] font-semibold shadow-xs shrink-0">
          <span>Open</span>
          <ArrowRight className="w-3 h-3" />
        </span>
      </button>
    );
  };

  const formatTimestamp = (dateInput: any) => {
    if (!dateInput) return '';
    const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (isToday) return timeStr;
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] md:text-[28px] font-bold text-[var(--text-primary)] tracking-tight leading-tight">Calls</h2>
          <p className="text-[13.5px] text-[var(--text-secondary)] mt-0.5">Voice, video &amp; Together</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenTestSimulator && (
            <button
              onClick={onOpenTestSimulator}
              className="h-9 px-3.5 rounded-xl bg-[var(--accent-light)] hover:opacity-90 text-[var(--accent-primary)] text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ios-press shrink-0"
              title="Simulate Incoming Call"
            >
              <BellRing className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>Test Call</span>
            </button>
          )}

          {callLogs.length > 0 && (
            <button
              onClick={onClearLogs}
              className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-500 hover:border-red-500/30 flex items-center justify-center transition-colors ios-press shrink-0"
              title="Clear Call History"
              aria-label="Clear Call History"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.85} />
            </button>
          )}
        </div>
      </div>

      {/* Apple iOS Segmented Filter */}
      <div className="p-1 bg-[var(--bg-input)] rounded-xl border border-[var(--border-subtle)] grid grid-cols-5 gap-1 max-w-lg">
        {(['all', 'voice', 'video', 'together', 'missed'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`py-2 px-2 rounded-lg text-[12px] capitalize font-semibold transition-all ios-press ${
              filter === type
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Call List */}
      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden divide-y divide-[var(--border-subtle)]">
        {filteredLogs.length > 0 ? (
          filteredLogs.map((log) => {
            const persona = getPersona(log.personaId);
            const isMissed = log.direction === 'missed' || log.status === 'missed';
            const isDeclined = log.status === 'declined';
            const isIncomingAnswered = log.direction === 'incoming' && log.status === 'answered';

            return (
              <div
                key={log.id}
                onClick={() => {
                  if (log.type === 'together' && onStartTogether) {
                    onStartTogether(persona);
                  } else if (log.type === 'video' && onStartVideo) {
                    onStartVideo(persona);
                  } else {
                    onStartVoice(persona);
                  }
                }}
                className="hover:bg-[var(--bg-surface-hover)] active:scale-[0.99] transition-all select-none cursor-pointer"
              >
                <div className="py-3.5 px-4 flex items-center justify-between">
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={log.personaAvatar}
                        alt={log.personaName}
                        className="w-11 h-11 rounded-full object-cover border border-[var(--border-subtle)]"
                      />
                      {log.type === 'video' && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 bg-blue-600 rounded-full border-2 border-[var(--bg-surface)] text-white flex items-center justify-center">
                          <Video className="w-2.5 h-2.5" strokeWidth={2.2} />
                        </div>
                      )}
                      {log.type === 'together' && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 bg-indigo-600 rounded-full border-2 border-[var(--bg-surface)] text-white flex items-center justify-center">
                          <Users className="w-2.5 h-2.5" strokeWidth={2.2} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      <h4 className={`text-[15px] font-semibold truncate ${isMissed ? 'text-red-500' : 'text-[var(--text-primary)]'}`}>
                        {log.personaName}
                      </h4>

                      <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[var(--text-secondary)] min-w-0">
                        {isMissed && (
                          <>
                            <PhoneMissed className="w-3.5 h-3.5 text-red-500 shrink-0" strokeWidth={2} />
                            <span className="text-red-500 font-medium shrink-0">Missed</span>
                          </>
                        )}
                        {isDeclined && (
                          <>
                            <PhoneOff className="w-3.5 h-3.5 text-amber-500 shrink-0" strokeWidth={2} />
                            <span className="text-amber-500 font-medium shrink-0">Declined</span>
                          </>
                        )}
                        {!isMissed && !isDeclined && log.direction !== 'outgoing' && (
                          <>
                            <PhoneIncoming className="w-3.5 h-3.5 text-emerald-500 shrink-0" strokeWidth={2} />
                            <span className="shrink-0">Incoming</span>
                          </>
                        )}
                        {log.direction === 'outgoing' && (
                          <>
                            <PhoneOutgoing className="w-3.5 h-3.5 text-blue-500 shrink-0" strokeWidth={2} />
                            <span className="capitalize shrink-0">{log.type || 'Voice'}</span>
                          </>
                        )}
                        <span className="truncate text-[var(--text-muted)]">
                          {[
                            log.duration ? log.duration : null,
                            formatTimestamp(log.timestamp) || null,
                            log.personaRole || null,
                          ]
                            .filter(Boolean)
                            .map((part) => `· ${part}`)
                            .join(' ')}
                        </span>
                      </div>

                      {log.reason && (
                        <p className="mt-1 text-xs text-[var(--text-muted)] italic truncate">“{log.reason}”</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onStartVoice(persona)}
                      className="w-9 h-9 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 flex items-center justify-center transition-colors ios-press"
                      title={`Voice Call ${log.personaName}`}
                      aria-label={`Voice Call ${log.personaName}`}
                    >
                      <Phone className="w-4 h-4" strokeWidth={2} />
                    </button>
                    {onStartVideo && (
                      <button
                        onClick={() => onStartVideo(persona)}
                        className="w-9 h-9 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 flex items-center justify-center transition-colors ios-press"
                        title={`Video Call ${log.personaName}`}
                        aria-label={`Video Call ${log.personaName}`}
                      >
                        <Video className="w-4 h-4" strokeWidth={2} />
                      </button>
                    )}
                    {onStartTogether && (
                      <button
                        onClick={() => onStartTogether(persona)}
                        className="w-9 h-9 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 flex items-center justify-center transition-colors ios-press"
                        title={`Together Mode with ${log.personaName}`}
                        aria-label={`Together Mode with ${log.personaName}`}
                      >
                        <Users className="w-4 h-4" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : null}

        {otherSpecialists.map((persona) => (
          <div
            key={`spec_${persona.id}`}
            onClick={() => onStartVoice(persona)}
            className="hover:bg-[var(--bg-surface-hover)] active:scale-[0.99] transition-all select-none cursor-pointer"
          >
            <div className="py-3.5 px-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <img
                  src={persona.avatar}
                  alt={persona.name}
                  className="w-11 h-11 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] truncate">{persona.name}</h4>
                  <p className="text-xs text-[var(--text-muted)] truncate">{persona.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onStartVoice(persona)}
                  className="w-9 h-9 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 flex items-center justify-center transition-colors ios-press"
                  title={`Voice Call ${persona.name}`}
                >
                  <Phone className="w-4 h-4" strokeWidth={2} />
                </button>
                {onStartVideo && (
                  <button
                    onClick={() => onStartVideo(persona)}
                    className="w-9 h-9 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 flex items-center justify-center transition-colors ios-press"
                    title={`Video Call ${persona.name}`}
                  >
                    <Video className="w-4 h-4" strokeWidth={2} />
                  </button>
                )}
                {onStartTogether && (
                  <button
                    onClick={() => onStartTogether(persona)}
                    className="w-9 h-9 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 flex items-center justify-center transition-colors ios-press"
                    title={`Together Mode with ${persona.name}`}
                  >
                    <Users className="w-4 h-4" strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredLogs.length === 0 && otherSpecialists.length === 0 && (
          <div className="py-14 px-6 text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-[var(--bg-surface-hover)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
              <Phone className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">No Recent Calls</p>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
              Start a voice, video or together session with any contact.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CallsTab;
