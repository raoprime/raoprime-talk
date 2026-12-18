import React, { useState } from 'react';
import { Persona } from '../types';
import { DEPARTMENTS } from '../constants';
import { Search, X, MessageSquare, Phone, BadgeCheck, User, Layers } from 'lucide-react';
import DepartmentIcon from './DepartmentIcon';

interface SearchOverlayProps {
  personas: Persona[];
  onClose: () => void;
  onStartText: (persona: Persona) => void;
  onStartVoice: (persona: Persona) => void;
}

const SearchOverlay: React.FC<SearchOverlayProps> = ({ personas, onClose, onStartText, onStartVoice }) => {
  const [query, setQuery] = useState('');

  const quickChips = [
    'Dr. Mira',
    'Dr. Ruhi Rao',
    'Skincare Routine',
    'React & Code',
    'SIP Investment',
    'Haryanvi',
  ];

  const matchedPersonas = personas.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.expertise?.some((e) => e.toLowerCase().includes(q)) ||
      p.departmentName?.toLowerCase().includes(q)
    );
  });

  const matchedDepartments = DEPARTMENTS.filter((d) => {
    if (!query.trim() || d.id === 'all') return false;
    return d.name.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-start justify-center sm:pt-12 sm:px-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl h-full sm:h-auto sm:max-h-[82vh] bg-[var(--bg-surface)] sm:border border-[var(--border-strong)] sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Search Header */}
        <div className="px-4 py-3.5 pt-[calc(env(safe-area-inset-top)+0.875rem)] sm:pt-3.5 border-b border-[var(--border-subtle)] flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.85} />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search specialists, topics, or departments..."
              className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl py-2.5 pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-blue-500 hover:bg-blue-500/10 transition-colors"
          >
            Close
          </button>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
          {!query && (
            <div className="space-y-2.5">
              <h4 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Quick Searches</h4>
              <div className="flex flex-wrap gap-2">
                {quickChips.map((chip, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(chip)}
                    className="px-3 py-1.5 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-blue-500/40 transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedDepartments.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
                <span>Departments ({matchedDepartments.length})</span>
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {matchedDepartments.map((dept) => (
                  <button
                    key={dept.id}
                    onClick={() => setQuery(dept.name)}
                    className="p-3 rounded-xl bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-blue-500/40 flex items-center gap-2.5 text-left transition-colors"
                  >
                    <DepartmentIcon department={dept.id} className="w-4 h-4 text-blue-500 shrink-0" />
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{dept.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
              <span>Contacts ({matchedPersonas.length})</span>
            </h4>

            {matchedPersonas.length > 0 ? (
              <div className="space-y-2">
                {matchedPersonas.map((persona) => (
                  <div
                    key={persona.id}
                    className="p-3 bg-[var(--bg-app)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl flex items-center justify-between gap-3 transition-colors"
                  >
                    <div
                      onClick={() => {
                        onClose();
                        onStartText(persona);
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      <img
                        src={persona.avatar}
                        onError={(e) => { if (persona.fallbackAvatar) e.currentTarget.src = persona.fallbackAvatar; }}
                        alt={persona.name}
                        className="w-11 h-11 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                      <div className="min-w-0">
                        <h5 className="text-sm font-semibold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                          <span className="truncate">{persona.name}</span>
                          {persona.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" strokeWidth={2.2} />}
                        </h5>
                        <p className="text-xs text-blue-500 font-medium truncate">{persona.role}</p>
                        <p className="text-[12px] text-[var(--text-secondary)] truncate">{persona.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          onClose();
                          onStartText(persona);
                        }}
                        className="w-9 h-9 rounded-xl bg-blue-500/12 text-blue-500 hover:bg-blue-500/20 flex items-center justify-center transition-colors ios-press"
                        title="Chat"
                        aria-label="Chat"
                      >
                        <MessageSquare className="w-4 h-4" strokeWidth={2} />
                      </button>
                      <button
                        onClick={() => {
                          onClose();
                          onStartVoice(persona);
                        }}
                        className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-500 hover:bg-emerald-500/20 flex items-center justify-center transition-colors ios-press"
                        title="Voice Call"
                        aria-label="Voice Call"
                      >
                        <Phone className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-[var(--text-muted)] text-xs">
                No contacts found for “{query}”
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
