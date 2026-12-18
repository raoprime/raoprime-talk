import React from 'react';
import { Persona } from '../types';
import {
  X,
  Phone,
  Video,
  Users as UsersIcon,
  MessageSquare,
  BadgeCheck,
  ShieldAlert,
  MapPin,
  FlaskConical,
  CalendarCheck,
  Clock,
} from 'lucide-react';
import DepartmentIcon from './DepartmentIcon';
import PersonaUsageCard from './PersonaUsageCard';
import LiveEngineSelectorCard from './LiveEngineSelectorCard';
import PersonaAvatar from './PersonaAvatar';
import VerifiedBadge from './VerifiedBadge';

interface ExpertProfileModalProps {
  persona: Persona | null;
  onClose: () => void;
  onStartText: (persona: Persona) => void;
  onStartVoice: (persona: Persona) => void;
  onStartVideo?: (persona: Persona) => void;
  onStartTogether?: (persona: Persona) => void;
}

const ExpertProfileModal: React.FC<ExpertProfileModalProps> = ({
  persona,
  onClose,
  onStartText,
  onStartVoice,
  onStartVideo,
  onStartTogether,
}) => {
  if (!persona) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="apple-glass-modal w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-ios-scale-in"
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 flex justify-between items-center border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-500">
            <DepartmentIcon department={persona.department} iconName={persona.departmentIcon} className="w-4 h-4" />
            <span>{persona.departmentName || 'Specialist Profile'}</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors ios-press"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 p-5 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y space-y-5 custom-scrollbar">
          {/* Avatar & Identity */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-3">
              <PersonaAvatar
                persona={persona}
                sizeClass="w-24 h-24"
                showOnlineDot
                dotClass="w-3.5 h-3.5 bottom-1 right-1"
              />
            </div>

            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] flex items-center gap-1.5 justify-center">
              <span>{persona.name}</span>
              {persona.isVerified && (
                <VerifiedBadge
                  size="w-4 h-4"
                  variant={persona.badgeTier === 'gold' ? 'gold' : 'blue'}
                />
              )}
            </h2>

            <p className={`text-sm font-medium mt-0.5 ${persona.badgeTier === 'gold' ? 'text-amber-400' : 'text-blue-500'}`}>
              {persona.role}
            </p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-2.5 max-w-sm">
              {persona.description}
            </p>

            {/* Circular Quick Call Actions */}
            <div className="flex items-center justify-center gap-6 w-full mt-5">
              <button
                onClick={() => { onClose(); onStartVoice(persona); }}
                className="flex flex-col items-center gap-1.5 group ios-press"
                aria-label="Voice Call"
              >
                <span className="w-14 h-14 rounded-full bg-emerald-500/15 group-hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-500 flex items-center justify-center transition-colors">
                  <Phone className="w-5 h-5" strokeWidth={2.1} />
                </span>
                <span className="text-[12px] font-semibold text-[var(--text-primary)]">Voice</span>
              </button>

              {onStartVideo && (
                <button
                  onClick={() => { onClose(); onStartVideo(persona); }}
                  className="flex flex-col items-center gap-1.5 group ios-press"
                  aria-label="Video Call"
                >
                  <span className="w-14 h-14 rounded-full bg-blue-500/15 group-hover:bg-blue-500/25 border border-blue-500/35 text-blue-500 flex items-center justify-center transition-colors">
                    <Video className="w-5 h-5" strokeWidth={2.1} />
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--text-primary)]">Video</span>
                </button>
              )}

              {onStartTogether && (
                <button
                  onClick={() => { onClose(); onStartTogether(persona); }}
                  className="flex flex-col items-center gap-1.5 group ios-press"
                  aria-label="Virtual Mode"
                >
                  <span className="w-14 h-14 rounded-full bg-sky-500/15 group-hover:bg-sky-500/25 border border-sky-500/35 text-sky-400 flex items-center justify-center transition-colors">
                    <UsersIcon className="w-5 h-5" strokeWidth={2.1} />
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--text-primary)]">Virtual</span>
                </button>
              )}
            </div>
          </div>

          {/* Voice Engine & Daily Usage Telemetry */}
          <LiveEngineSelectorCard surface="app" />
          <PersonaUsageCard persona={persona} surface="app" />

          {/* Areas of Expertise */}
          {persona.expertise && persona.expertise.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Expertise</h3>
              <p className="text-xs text-[var(--text-primary)]/90 leading-relaxed">
                {persona.expertise.join(' · ')}
              </p>
            </div>
          )}

          {/* Clinic Profile Section */}
          {persona.clinicProfile && (
            <div className="p-4 rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] space-y-3.5">
              <div className="flex justify-between items-center">
                <h4 className="text-[12px] font-bold text-blue-500 uppercase tracking-wider flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5" strokeWidth={2.2} />
                  <span>Clinic Profile</span>
                </h4>
                <span className="text-[12px] font-medium text-emerald-500">{persona.clinicProfile.appointmentAvailability}</span>
              </div>

              <div className="space-y-1 text-xs">
                <p className="font-semibold text-[var(--text-primary)] text-sm">{persona.clinicProfile.name}</p>
                <p className="text-[var(--text-secondary)] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" strokeWidth={1.85} />
                  <span>{persona.clinicProfile.exactAddress}</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--border-subtle)]">
                  <p className="text-[12px] text-[var(--text-muted)] uppercase font-semibold mb-0.5">Consultation</p>
                  <p className="font-mono-tabular font-bold text-sm text-emerald-500">{persona.clinicProfile.consultationFee}</p>
                </div>
                <div className="bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--border-subtle)]">
                  <p className="text-[12px] text-[var(--text-muted)] uppercase font-semibold mb-0.5">Treatment / Service</p>
                  <p className="font-mono-tabular font-bold text-sm text-emerald-500">{persona.clinicProfile.treatmentServiceFee}</p>
                </div>
              </div>

              {persona.clinicProfile.sampleCollectionPolicy && (
                <div className="bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
                      Sample Collection
                    </span>
                    <span className="text-[12px] text-[var(--text-muted)]">Policy</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--bg-app)] p-2 rounded-lg border border-[var(--border-subtle)]">
                      <p className="text-[12px] text-[var(--text-muted)] mb-0.5">By Patient (Self)</p>
                      <p className="font-mono-tabular font-bold text-emerald-500 text-xs">
                        {persona.clinicProfile.patientSelfCollectionFee || 'Free (₹0)'}
                      </p>
                    </div>
                    <div className="bg-[var(--bg-app)] p-2 rounded-lg border border-[var(--border-subtle)]">
                      <p className="text-[12px] text-[var(--text-muted)] mb-0.5">By Doctor</p>
                      <p className="font-mono-tabular font-bold text-amber-500 text-xs">
                        {persona.clinicProfile.doctorSampleCollectionFee || '₹13,500'}
                      </p>
                    </div>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                    {persona.clinicProfile.sampleCollectionPolicy}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between text-xs pt-1 text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  {persona.clinicProfile.timings}
                </span>
                <span>{persona.clinicProfile.availableDays}</span>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onStartText(persona);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors ios-press"
              >
                <CalendarCheck className="w-4 h-4" strokeWidth={2} />
                <span>Book Appointment in Chat</span>
              </button>
            </div>
          )}

          {/* Starter Prompts */}
          {persona.starterPrompts && persona.starterPrompts.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Quick Topics</h3>
              <div className="space-y-1.5">
                {persona.starterPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onClose();
                      onStartText(persona);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors"
                  >
                    “{prompt}”
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          {persona.disclaimer && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-amber-300 text-xs leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" strokeWidth={1.85} />
              <span>{persona.disclaimer}</span>
            </div>
          )}
        </div>

        {/* Bottom Primary CTA */}
        <div className="shrink-0 p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <button
            onClick={() => {
              onClose();
              onStartText(persona);
            }}
            className="w-full h-11 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors ios-press shadow-sm"
          >
            <MessageSquare className="w-4 h-4" strokeWidth={2.1} />
            <span>Start Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpertProfileModal;
