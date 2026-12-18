import React, { useState } from 'react';
import { Persona } from '../types';
import { DEPARTMENTS } from '../constants';
import { Search, X, UserPlus, Users, BadgeCheck, MessageSquare } from 'lucide-react';
import DepartmentIcon from './DepartmentIcon';

interface NewChatModalProps {
  personas: Persona[];
  onClose: () => void;
  onStartText: (persona: Persona) => void;
  onOpenCustomAi: () => void;
  onOpenCreateGroup: () => void;
}

const NewChatModal: React.FC<NewChatModalProps> = ({
  personas,
  onClose,
  onStartText,
  onOpenCustomAi,
  onOpenCreateGroup,
}) => {
  const [query, setQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');

  const filtered = personas.filter((p) => {
    const matchesDept = selectedDept === 'all' || p.department === selectedDept;
    const q = query.toLowerCase().trim();
    const matchesQ = !q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q);
    return matchesDept && matchesQ;
  });

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex flex-col justify-end sm:items-center sm:justify-center sm:p-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col shadow-2xl animate-ios-slide-up overflow-hidden"
      >
        {/* Mobile grabber */}
        <div className="w-10 h-1 bg-[var(--border-strong)] rounded-full mx-auto mt-2.5 sm:hidden" />

        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)] tracking-tight">New Conversation</h3>
            <p className="text-xs text-[var(--text-secondary)]">Select a contact or create a custom specialist</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center ios-press transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Quick Create Actions */}
        <div className="p-4 grid grid-cols-2 gap-2.5 border-b border-[var(--border-subtle)]">
          <button
            onClick={() => {
              onClose();
              onOpenCustomAi();
            }}
            className="p-3.5 rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-blue-500/40 flex items-center gap-3 transition-all text-left ios-press"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600/15 text-blue-500 flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-[var(--text-primary)] truncate">Custom Expert</h4>
              <p className="text-[12px] text-[var(--text-secondary)] truncate">Create contact</p>
            </div>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenCreateGroup();
            }}
            className="p-3.5 rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-amber-500/40 flex items-center gap-3 transition-all text-left ios-press"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-[var(--text-primary)] truncate">Council Group</h4>
              <p className="text-[12px] text-[var(--text-secondary)] truncate">2–5 AI roundtable</p>
            </div>
          </button>
        </div>

        {/* Search Input */}
        <div className="px-4 pt-3 pb-2.5">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.85} />
            <input
              type="text"
              placeholder="Search contacts or specialties..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
            />
          </div>
        </div>

        {/* Department Filter Strip */}
        <div className="px-4 pb-3 flex gap-1.5 overflow-x-auto scrollbar-hide">
          {DEPARTMENTS.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDept(d.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-all ios-press ${
                selectedDept === d.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-[var(--bg-app)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              <DepartmentIcon department={d.id} className="w-3.5 h-3.5" />
              <span>{d.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Contact List */}
        <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-1.5 custom-scrollbar">
          {filtered.map((persona) => (
            <button
              key={persona.id}
              onClick={() => {
                onClose();
                onStartText(persona);
              }}
              className="w-full p-2.5 bg-[var(--bg-app)]/70 hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] rounded-2xl flex items-center justify-between text-left transition-colors ios-press"
            >
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <img
                  src={persona.avatar}
                  onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                  alt={persona.name}
                  className="w-10 h-10 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                    <span className="truncate">{persona.name}</span>
                    {persona.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" strokeWidth={2.2} />}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{persona.role}</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-blue-500 shrink-0">
                <MessageSquare className="w-3.5 h-3.5" strokeWidth={2} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewChatModal;
