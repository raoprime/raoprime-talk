import React, { useMemo, useState } from 'react';
import { Persona, AiGroup } from '../types';
import { GROUP_COUNCIL_PRESETS } from '../services/groupRouter';
import { Users, X, Check, Sparkles, Search, AlertCircle } from 'lucide-react';
import PersonaAvatar from './PersonaAvatar';
import VerifiedBadge from './VerifiedBadge';

interface CreateGroupModalProps {
  personas: Persona[];
  onClose: () => void;
  onCreateGroup: (group: AiGroup) => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ personas, onClose, onCreateGroup }) => {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const selectedMembers = useMemo(
    () =>
      selectedIds
        .map((id) => personas.find((p) => p.id === id))
        .filter((p): p is Persona => Boolean(p)),
    [selectedIds, personas]
  );

  const filteredPersonas = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return personas;
    return personas.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        (p.departmentName && p.departmentName.toLowerCase().includes(q))
    );
  }, [personas, searchQuery]);

  const toggleSelect = (id: string) => {
    setErrorMsg('');
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      if (selectedIds.length >= 5) {
        setErrorMsg('Maximum 5 experts per council group for crisp replies.');
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = GROUP_COUNCIL_PRESETS.find((g) => g.id === presetId);
    if (!preset) return;
    setErrorMsg('');
    setGroupName(preset.name);
    setDescription(preset.description);
    const validIds = preset.memberIds.filter((id) => personas.some((p) => p.id === id));
    setSelectedIds(validIds.length >= 2 ? validIds : personas.slice(0, 3).map((p) => p.id));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setErrorMsg('Please enter a group name first.');
      return;
    }
    if (selectedIds.length < 2) {
      setErrorMsg('Pick at least 2 AI experts to form a group.');
      return;
    }

    const lead = selectedMembers[0];
    const newGroup: AiGroup = {
      id: `grp_${Date.now()}`,
      name: groupName.trim(),
      description:
        description.trim() ||
        `Live discussion with ${selectedMembers.map((m) => m.name).join(', ')}`,
      avatar: lead?.avatar || personas[0]?.avatar || '/icon-192.png',
      memberPersonaIds: selectedIds,
      createdAt: new Date(),
      lastMessageText: `${selectedMembers.length} experts ready — say hello!`,
      lastMessageTime: new Date(),
    };

    onCreateGroup(newGroup);
    onClose();
  };

  const canCreate = groupName.trim().length > 0 && selectedIds.length >= 2;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-end sm:items-center justify-center sm:p-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="apple-glass-modal w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500/20 to-amber-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)] tracking-tight">
                Create AI Council
              </h3>
              <p className="text-[12px] text-[var(--text-secondary)]">
                Bring 2–5 experts together in one live room
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleCreate} className="flex-1 overflow-y-auto px-5 py-4 space-y-4 custom-scrollbar">
          {/* 1-Tap Quick Templates */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
              Quick Templates (1-Tap)
            </span>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {GROUP_COUNCIL_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap border transition-all shrink-0 ios-press ${
                    groupName === preset.name
                      ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                      : 'bg-[var(--bg-app)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-blue-500/45'
                  }`}
                >
                  {preset.badge}
                </button>
              ))}
            </div>
          </div>

          {/* Group Name + Purpose */}
          <div className="grid grid-cols-1 gap-2.5">
            <div>
              <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                Group Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Tech & Career Board"
                value={groupName}
                onChange={(e) => {
                  setGroupName(e.target.value);
                  setErrorMsg('');
                }}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                Goal / Topic (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Weekly career strategy & balanced advice"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors"
              />
            </div>
          </div>

          {/* Selected Members Live Bar */}
          <div className="rounded-2xl bg-[var(--bg-app)] border border-[var(--border-subtle)] p-3 space-y-2">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-semibold text-[var(--text-primary)]">
                Selected Experts ({selectedIds.length}/5)
              </span>
              <span className={selectedIds.length >= 2 ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                {selectedIds.length >= 2 ? '✓ Ready to launch' : `Pick ${2 - selectedIds.length} more`}
              </span>
            </div>

            {selectedMembers.length === 0 ? (
              <p className="text-[11.5px] text-[var(--text-muted)]">
                Tap any template above or pick 2–5 AI specialists below.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {selectedMembers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleSelect(m.id)}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-blue-600/15 border border-blue-500/35 text-[11.5px] font-medium text-[var(--text-primary)] hover:bg-red-500/15 hover:border-red-500/40 transition-colors"
                  >
                    <img
                      src={m.avatar}
                      onError={(e) => {
                        if (m.fallbackAvatar) e.currentTarget.src = m.fallbackAvatar;
                      }}
                      alt={m.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span>{m.name}</span>
                    <X className="w-3 h-3 opacity-70" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search AI Roster */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search specialists by name or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl pl-9 pr-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-0.5 custom-scrollbar">
              {filteredPersonas.map((p) => {
                const isSelected = selectedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleSelect(p.id)}
                    className={`w-full p-2.5 rounded-2xl border flex items-center justify-between text-left transition-all ${
                      isSelected
                        ? 'bg-blue-600/14 border-blue-500/50'
                        : 'bg-[var(--bg-app)]/70 border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <PersonaAvatar persona={p} sizeClass="w-9 h-9" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-[var(--text-primary)] truncate">
                            {p.name}
                          </span>
                          {p.isVerified && (
                            <VerifiedBadge
                              size="w-3.5 h-3.5"
                              variant={p.badgeTier === 'gold' ? 'gold' : 'blue'}
                            />
                          )}
                        </div>
                        <p className="text-[11.5px] text-[var(--text-secondary)] truncate">{p.role}</p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'border-[var(--border-strong)] bg-transparent'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer Submit */}
          <button
            type="submit"
            disabled={!canCreate}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 ios-press"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {!groupName.trim()
                ? 'Enter Group Name'
                : selectedIds.length < 2
                ? `Select ${2 - selectedIds.length} More Expert${2 - selectedIds.length > 1 ? 's' : ''}`
                : `Launch Group (${selectedIds.length} Experts)`}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateGroupModal;
