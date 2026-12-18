import React, { useState } from 'react';
import { Persona, ChatMessage, AiGroup } from '../types';
import {
  X,
  Star,
  Image,
  FileText,
  BadgeCheck,
  Phone,
  Video,
  Shield,
  MapPin,
  Users,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FlaskConical,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import DepartmentIcon from './DepartmentIcon';
import PersonaUsageCard from './PersonaUsageCard';
import LiveEngineSelectorCard from './LiveEngineSelectorCard';
import PersonaAvatar from './PersonaAvatar';
import VerifiedBadge from './VerifiedBadge';

interface ChatProfileDrawerProps {
  persona: Persona;
  group?: AiGroup;
  groupMembers?: Persona[];
  messages: ChatMessage[];
  onClose: () => void;
  onStartVoiceCall?: () => void;
  onStartVideoCall?: () => void;
  onStartTogetherMode?: () => void;
  onJumpToMessage?: (msgId: string) => void;
  onBookAppointment?: () => void;
  onSelectMember?: (member: Persona) => void;
  onDeleteGroup?: () => void;
}

type TabType = 'media' | 'docs' | 'starred';

const ChatProfileDrawer: React.FC<ChatProfileDrawerProps> = ({
  persona,
  group,
  groupMembers = [],
  messages,
  onClose,
  onStartVoiceCall,
  onStartVideoCall,
  onStartTogetherMode,
  onJumpToMessage,
  onBookAppointment,
  onSelectMember,
  onDeleteGroup,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('media');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const mediaItems = messages.filter((m) => m.mediaType === 'photo' || m.mediaType === 'video');
  const docItems = messages.filter((m) => m.mediaType === 'document');
  const starredItems = messages.filter((m) => m.isStarred);

  const handleBookClick = () => {
    if (onBookAppointment) {
      onClose();
      onBookAppointment();
      return;
    }
    setBookingConfirmed(true);
    setTimeout(() => setBookingConfirmed(false), 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex justify-end animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="apple-glass-modal w-full max-w-md bg-[var(--bg-surface)] h-full border-l border-[var(--border-subtle)] flex flex-col overflow-hidden"
      >
        {/* Fixed Top Header (Zero sticky scroll wobble) */}
        <div className="shrink-0 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-5 py-3.5 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)] tracking-tight">
            {group ? 'Council Group Info' : 'Contact Info'}
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors ios-press"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Dedicated Smooth Scroll Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y custom-scrollbar">

        {/* Hero Section */}
        <div className="flex flex-col items-center px-5 py-6 border-b border-[var(--border-subtle)] text-center">
          <div className="mb-3.5">
            {group && groupMembers.length > 0 ? (
              <div className="flex items-center justify-center -space-x-3">
                {groupMembers.slice(0, 4).map((m) => (
                  <img
                    key={m.id}
                    src={m.avatar}
                    onError={(e) => {
                      if (m.fallbackAvatar) e.currentTarget.src = m.fallbackAvatar;
                    }}
                    alt={m.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-[var(--bg-surface)] shadow-md"
                  />
                ))}
              </div>
            ) : (
              <PersonaAvatar persona={persona} sizeClass="w-24 h-24" />
            )}
          </div>

          <h3 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5">
            <span>{group ? group.name : persona.name}</span>
            {!group && persona.isVerified && (
              <VerifiedBadge
                size="w-4 h-4"
                variant={persona.badgeTier === 'gold' ? 'gold' : 'blue'}
              />
            )}
          </h3>
          <p className={`text-xs font-semibold mt-0.5 ${!group && persona.badgeTier === 'gold' ? 'text-amber-400' : 'text-blue-500'}`}>
            {group ? `AI Council · ${groupMembers.length} Experts` : persona.role}
          </p>

          {!group && persona.departmentName && (
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <DepartmentIcon department={persona.department} iconName={persona.departmentIcon} className="w-3.5 h-3.5 text-blue-500" />
              <span>{persona.departmentName}</span>
            </div>
          )}

          <p className="text-xs text-[var(--text-secondary)] mt-3 max-w-xs leading-relaxed">
            {group ? group.description : persona.description}
          </p>

          {!group && (
            <div className="flex items-center justify-center gap-6 w-full mt-6">
              {onStartVoiceCall && (
                <button
                  onClick={() => { onClose(); onStartVoiceCall(); }}
                  className="flex flex-col items-center gap-2 group ios-press"
                  aria-label="Voice Call"
                >
                  <span className="w-14 h-14 rounded-full bg-emerald-500/15 group-hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-500 flex items-center justify-center shadow-sm transition-colors">
                    <Phone className="w-5 h-5" strokeWidth={2.1} />
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--text-primary)]">Voice</span>
                </button>
              )}
              {onStartVideoCall && (
                <button
                  onClick={() => { onClose(); onStartVideoCall(); }}
                  className="flex flex-col items-center gap-2 group ios-press"
                  aria-label="Video Call"
                >
                  <span className="w-14 h-14 rounded-full bg-blue-500/15 group-hover:bg-blue-500/25 border border-blue-500/35 text-blue-500 flex items-center justify-center shadow-sm transition-colors">
                    <Video className="w-5 h-5" strokeWidth={2.1} />
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--text-primary)]">Video</span>
                </button>
              )}
              {onStartTogetherMode && (
                <button
                  onClick={() => { onClose(); onStartTogetherMode(); }}
                  className="flex flex-col items-center gap-2 group ios-press"
                  aria-label="Virtual Mode"
                >
                  <span className="w-14 h-14 rounded-full bg-sky-500/15 group-hover:bg-sky-500/25 border border-sky-500/35 text-sky-400 flex items-center justify-center shadow-sm transition-colors">
                    <Users className="w-5 h-5" strokeWidth={2.1} />
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--text-primary)]">Virtual</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Council Members OR Daily Usage Telemetry */}
        {group ? (
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Council Members ({groupMembers.length})
              </h4>
              <span className="text-[11px] text-blue-400 font-medium">Tap to chat 1-on-1</span>
            </div>
            <div className="space-y-2">
              {groupMembers.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    if (onSelectMember) {
                      onClose();
                      onSelectMember(member);
                    }
                  }}
                  className="w-full p-2.5 rounded-xl bg-[var(--bg-app)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-between gap-2.5 text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PersonaAvatar persona={member} sizeClass="w-9 h-9" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-[var(--text-primary)] truncate">{member.name}</span>
                        {member.isVerified && (
                          <VerifiedBadge size="w-3.5 h-3.5" variant={member.badgeTier === 'gold' ? 'gold' : 'blue'} />
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">{member.role}</p>
                    </div>
                  </div>
                  <MessageSquare className="w-4 h-4 text-blue-400 shrink-0" />
                </button>
              ))}
            </div>

            {onDeleteGroup && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDeleteGroup();
                }}
                className="w-full mt-2 py-2.5 rounded-xl bg-red-500/12 hover:bg-red-500/20 border border-red-500/25 text-red-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Group</span>
              </button>
            )}
          </div>
        ) : (
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-3.5">
            <LiveEngineSelectorCard surface="app" />
            <PersonaUsageCard persona={persona} surface="app" />
          </div>
        )}

        {/* Specializations */}
        {persona.expertise && persona.expertise.length > 0 && (
          <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
            <h4 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Specializations</h4>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {persona.expertise.join(' · ')}
            </p>
          </div>
        )}

        {/* Medical Disclaimer */}
        {persona.disclaimer && (
          <div className="mx-5 my-3.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 flex items-start gap-2.5 leading-relaxed">
            <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" strokeWidth={1.85} />
            <span>{persona.disclaimer}</span>
          </div>
        )}

        {/* Clinic Profile Section */}
        {persona.clinicProfile && (
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[12px] font-bold text-blue-500 uppercase tracking-wider flex items-center gap-1.5">
                <BadgeCheck className="w-3.5 h-3.5" strokeWidth={2.2} />
                <span>Clinic Profile</span>
              </h4>
              <span className="text-[12px] font-medium text-emerald-500">{persona.clinicProfile.appointmentAvailability}</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-[var(--bg-app)] rounded-xl border border-[var(--border-subtle)] space-y-1">
                <p className="font-semibold text-[var(--text-primary)] text-sm">{persona.clinicProfile.name}</p>
                <p className="text-[var(--text-secondary)] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" strokeWidth={1.85} />
                  <span>{persona.clinicProfile.location}</span>
                </p>
                <p className="text-[var(--text-muted)] text-[12px] pl-5">{persona.clinicProfile.exactAddress}</p>
              </div>

              {/* Fee Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[var(--bg-app)] p-3 rounded-xl border border-[var(--border-subtle)]">
                  <p className="text-[12px] text-[var(--text-muted)] uppercase font-semibold mb-1">Consultation</p>
                  <p className="font-mono-tabular font-bold text-sm text-emerald-500">{persona.clinicProfile.consultationFee}</p>
                </div>
                <div className="bg-[var(--bg-app)] p-3 rounded-xl border border-[var(--border-subtle)]">
                  <p className="text-[12px] text-[var(--text-muted)] uppercase font-semibold mb-1">Treatment / Service</p>
                  <p className="font-mono-tabular font-bold text-sm text-emerald-500">{persona.clinicProfile.treatmentServiceFee}</p>
                </div>
              </div>

              {/* Sample Collection Pricing */}
              {persona.clinicProfile.sampleCollectionPolicy && (
                <div className="bg-[var(--bg-app)] p-3.5 rounded-xl border border-[var(--border-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
                      Sample Collection
                    </span>
                    <span className="text-[12px] font-medium text-[var(--text-muted)]">Clinic / Self</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                      <p className="text-[12px] text-[var(--text-muted)] mb-0.5">By Patient (Self)</p>
                      <p className="font-mono-tabular font-bold text-emerald-500 text-xs">
                        {persona.clinicProfile.patientSelfCollectionFee || 'Free (₹0)'}
                      </p>
                    </div>
                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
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

              {/* Timings */}
              <div className="bg-[var(--bg-app)] p-3.5 rounded-xl border border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.85} /> Timings
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{persona.clinicProfile.timings}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Days</span>
                  <span className="font-medium text-[var(--text-primary)]">{persona.clinicProfile.availableDays}</span>
                </div>
              </div>

              <button
                onClick={handleBookClick}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all ios-press ${
                  bookingConfirmed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
                }`}
              >
                {bookingConfirmed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                    <span>Booking Request Sent in Chat</span>
                  </>
                ) : (
                  <>
                    <CalendarCheck className="w-4 h-4" strokeWidth={2} />
                    <span>Book Clinic Appointment</span>
                  </>
                )}
              </button>

              <div className="space-y-1.5 pt-1 text-[12px] text-[var(--text-secondary)] leading-relaxed">
                <p><strong className="text-[var(--text-primary)]">Bring:</strong> {persona.clinicProfile.documentsToBring}</p>
                <p><strong className="text-[var(--text-primary)]">Prep:</strong> {persona.clinicProfile.preparation}</p>
                <p><strong className="text-[var(--text-primary)]">Emergency:</strong> {persona.clinicProfile.emergencyGuidance}</p>
              </div>
            </div>
          </div>
        )}

        {/* Shared Files Tabs */}
        <div className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {([
            { id: 'media', label: `Media (${mediaItems.length})`, icon: Image },
            { id: 'docs', label: `Docs (${docItems.length})`, icon: FileText },
            { id: 'starred', label: `Starred (${starredItems.length})`, icon: Star },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === id
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-4 flex-1">
          {activeTab === 'media' && (
            mediaItems.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-8">No photos or videos shared yet.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {mediaItems.map((item) => (
                  <div key={item.id} className="aspect-square rounded-xl overflow-hidden bg-[var(--bg-app)] border border-[var(--border-subtle)]">
                    <img src={item.mediaUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'docs' && (
            docItems.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-8">No documents shared yet.</p>
            ) : (
              <div className="space-y-2">
                {docItems.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] flex items-center gap-3">
                    <FileText className="w-4 h-4 text-blue-500 shrink-0" strokeWidth={1.85} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{item.mediaName || 'Document.pdf'}</p>
                      <p className="text-[12px] text-[var(--text-muted)]">{item.mediaSize || '1.2 MB'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'starred' && (
            starredItems.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-8">No starred messages yet.</p>
            ) : (
              <div className="space-y-2.5">
                {starredItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (onJumpToMessage) {
                        onJumpToMessage(item.id);
                        onClose();
                      }
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-blue-500/40 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[12px] font-semibold text-blue-500">
                        {item.role === 'user' ? 'You' : persona.name}
                      </span>
                      <span className="text-[12px] font-mono-tabular text-[var(--text-muted)]">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-primary)] line-clamp-2 leading-relaxed">{item.text}</p>
                  </button>
                ))}
              </div>
            )
          )}
        </div>
        </div>
      </div>
    </div>
  );
};

export default ChatProfileDrawer;
