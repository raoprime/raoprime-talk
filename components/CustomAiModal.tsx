import React, { useMemo, useState } from 'react';
import { Persona } from '../types';
import { DEPARTMENTS } from '../constants';
import { Bot, ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

interface CustomAiModalProps {
  onClose: () => void;
  onCreatePersona: (persona: Persona) => void;
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop',
];

const ACCENT_PRESETS = [
  { id: 'blue', label: 'Sapphire', hex: '#3B82F6', ring: 'border-blue-400', badge: 'blue' as const },
  { id: 'gold', label: 'Vedic Gold', hex: '#F59E0B', ring: 'border-amber-400', badge: 'gold' as const },
  { id: 'emerald', label: 'Emerald', hex: '#10B981', ring: 'border-emerald-400', badge: 'blue' as const },
  { id: 'rose', label: 'Coral', hex: '#F43F5E', ring: 'border-rose-400', badge: 'blue' as const },
];

const VIBE_PRESETS = [
  { id: 'warm', label: '🤝 Warm & Human', rule: 'Talk warmly like a caring real-world friend and trusted mentor.' },
  { id: 'witty', label: '😄 Witty & Desi', rule: 'Keep conversations lively, relatable, playful, with everyday Indian humor.' },
  { id: 'sharp', label: '🎯 Sharp Coach', rule: 'Be crisp, structured, practical, and zero-fluff with clear action steps.' },
  { id: 'calm', label: '🧘 Calm & Wise', rule: 'Speak patiently with grounded wisdom, soothing clarity, and balanced perspective.' },
];

const LANGUAGE_PRESETS = [
  { id: 'hinglish', label: '🗣️ Hinglish', rule: 'Speak naturally in conversational Hinglish (mix of Hindi and simple English).' },
  { id: 'hindi', label: '🇮🇳 Pure Hindi', rule: 'Respond mainly in warm, easy-to-understand Hindi.' },
  { id: 'english', label: '🇬🇧 English', rule: 'Respond in crisp, natural everyday English.' },
  { id: 'auto', label: '✨ Auto Match', rule: 'Match the user language seamlessly (Hinglish, Hindi, or English).' },
];

const VOICE_PRESETS = [
  { id: 'Aoede', hint: 'Warm' },
  { id: 'Puck', hint: 'Friendly' },
  { id: 'Charon', hint: 'Deep' },
  { id: 'Kore', hint: 'Soft' },
  { id: 'Fenrir', hint: 'Bold' },
];

const QUICK_STARTERS = [
  {
    id: 'fitness',
    badge: '🏋️ Fitness Coach',
    name: 'Coach Veer',
    role: 'Strength & Desi Diet Coach',
    department: 'fitness',
    bio: 'Home/gym workouts, protein diet plans, and daily habit accountability.',
    vibe: 'sharp',
    language: 'hinglish',
    voice: 'Fenrir',
    accent: 'emerald',
    avatar: AVATAR_PRESETS[3],
  },
  {
    id: 'english',
    badge: '🗣️ English Tutor',
    name: "Ananya Ma'am",
    role: 'Spoken English & Interview Guru',
    department: 'education',
    bio: 'Gentle daily English conversation practice, vocabulary fixes, and interview confidence.',
    vibe: 'warm',
    language: 'auto',
    voice: 'Aoede',
    accent: 'blue',
    avatar: AVATAR_PRESETS[2],
  },
  {
    id: 'friend',
    badge: '💖 Caring Dost',
    name: 'Kabir',
    role: '2 AM Buddy & Empathetic Listener',
    department: 'bhaichara',
    bio: 'Zero judgment late-night confidant for heart-to-heart talks and life stress.',
    vibe: 'witty',
    language: 'hinglish',
    voice: 'Puck',
    accent: 'rose',
    avatar: AVATAR_PRESETS[1],
  },
  {
    id: 'finance',
    badge: '💼 CA & Wealth',
    name: 'CA Siddharth',
    role: 'Tax, GST & Wealth Strategist',
    department: 'finance',
    bio: 'Simple breakdown of SIPs, tax saving, side-business budgeting, and smart money moves.',
    vibe: 'sharp',
    language: 'hinglish',
    voice: 'Charon',
    accent: 'gold',
    avatar: AVATAR_PRESETS[5],
  },
  {
    id: 'creator',
    badge: '✍️ Content Pro',
    name: 'Zoya Khan',
    role: 'Reels Hooks & Personal Brand Studio',
    department: 'creative',
    bio: 'Viral hooks, storytelling scripts, captions, and creator growth strategies.',
    vibe: 'witty',
    language: 'auto',
    voice: 'Kore',
    accent: 'blue',
    avatar: AVATAR_PRESETS[0],
  },
];

const CustomAiModal: React.FC<CustomAiModalProps> = ({ onClose, onCreatePersona }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('lifestyle');
  const [description, setDescription] = useState('');
  const [vibeId, setVibeId] = useState('warm');
  const [languageId, setLanguageId] = useState('hinglish');
  const [selectedAccentId, setSelectedAccentId] = useState('blue');
  const [selectedVoice, setSelectedVoice] = useState('Puck');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_PRESETS[0]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customPromptOverride, setCustomPromptOverride] = useState('');

  const selectedVibe = VIBE_PRESETS.find((v) => v.id === vibeId) || VIBE_PRESETS[0];
  const selectedLang = LANGUAGE_PRESETS.find((l) => l.id === languageId) || LANGUAGE_PRESETS[0];
  const selectedAccent = ACCENT_PRESETS.find((a) => a.id === selectedAccentId) || ACCENT_PRESETS[0];

  const synthesizedPrompt = useMemo(() => {
    const n = name.trim() || 'Alex';
    const r = role.trim() || 'Personal Advisor';
    const bioPart = description.trim() ? ` Focus area: ${description.trim()}.` : '';
    return `You are ${n}, a real, living, trustworthy ${r}.${bioPart}\nStyle: ${selectedVibe.rule}\nLanguage: ${selectedLang.rule}\nKeep messages concise, human, and never say you are an AI or language model.`;
  }, [name, role, description, selectedVibe, selectedLang]);

  const applyStarter = (starterId: string) => {
    const s = QUICK_STARTERS.find((item) => item.id === starterId);
    if (!s) return;
    setName(s.name);
    setRole(s.role);
    setDepartment(s.department);
    setDescription(s.bio);
    setVibeId(s.vibe);
    setLanguageId(s.language);
    setSelectedVoice(s.voice);
    setSelectedAccentId(s.accent);
    setSelectedAvatar(s.avatar);
    setCustomPromptOverride('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;

    const deptObj = DEPARTMENTS.find((d) => d.id === department);
    const finalInstruction = customPromptOverride.trim() || synthesizedPrompt;

    const newPersona: Persona = {
      id: `custom_${Date.now()}`,
      name: name.trim(),
      role: role.trim(),
      description: description.trim() || `${role.trim()} — personalized AI specialist on Raoprime Talk.`,
      systemInstruction: finalInstruction,
      avatar: selectedAvatar,
      color: 'from-blue-600 to-slate-900',
      voiceName: selectedVoice,
      avatarColor: selectedAccent.hex,
      badgeTier: selectedAccent.badge,
      isVerified: true,
      department,
      departmentName: deptObj ? deptObj.name : 'Custom Studio',
      departmentIcon: deptObj ? deptObj.icon : 'Sparkles',
      isCustom: true,
      starterPrompts: [
        `Namaste ${name.trim().split(' ')[0]}! Let's get started.`,
        `Give me a quick 3-step plan for ${role.trim().toLowerCase()}.`,
      ],
    };

    onCreatePersona(newPersona);
    onClose();
  };

  const canCreate = name.trim().length > 0 && role.trim().length > 0;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-end sm:items-center justify-center sm:p-4 animate-ios-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/20 to-blue-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)] tracking-tight">
                AI Persona Studio
              </h3>
              <p className="text-[12px] text-[var(--text-secondary)]">
                1-tap templates & custom personality in seconds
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

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4 custom-scrollbar">
          {/* Live Contact Card Preview */}
          <div className="rounded-2xl bg-[#0D0F14] border border-[var(--border-strong)] p-3.5 flex items-center gap-3.5 shadow-inner">
            <img
              src={selectedAvatar}
              alt="Preview"
              className={`w-14 h-14 rounded-full object-cover border-2 ${selectedAccent.ring} shrink-0`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h4 className="font-display text-[15px] font-bold text-[var(--text-primary)] truncate">
                  {name.trim() || 'Your Custom AI'}
                </h4>
                <VerifiedBadge size="w-4 h-4" variant={selectedAccent.badge} />
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/10 text-[var(--text-secondary)]">
                  Preview
                </span>
              </div>
              <p className="text-[12.5px] font-medium text-blue-400 truncate mt-0.5">
                {role.trim() || 'Profession shown below name on Home'}
              </p>
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {selectedVibe.label}
                </span>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {selectedLang.label}
                </span>
              </div>
            </div>
          </div>

          {/* 1-Tap Quick Templates */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
              Quick Templates (1-Tap Fill)
            </span>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {QUICK_STARTERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => applyStarter(s.id)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap border transition-all shrink-0 ios-press ${
                    name === s.name
                      ? 'bg-amber-400 text-black border-amber-300'
                      : 'bg-[var(--bg-app)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-amber-400/50'
                  }`}
                >
                  {s.badge}
                </button>
              ))}
            </div>
          </div>

          {/* Avatar & Ring Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[var(--text-secondary)]">Look & Ring Color</span>
              <div className="flex items-center gap-1.5">
                {ACCENT_PRESETS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedAccentId(a.id)}
                    title={a.label}
                    className={`w-5 h-5 rounded-full border-2 transition-transform ${
                      selectedAccentId === a.id ? 'scale-115 border-white' : 'border-transparent opacity-65'
                    }`}
                    style={{ backgroundColor: a.hex }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2.5 overflow-x-auto py-1 scrollbar-hide">
              {AVATAR_PRESETS.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt="Avatar preset"
                  onClick={() => setSelectedAvatar(img)}
                  className={`w-12 h-12 rounded-full object-cover cursor-pointer border-2 transition-all shrink-0 ${
                    selectedAvatar === img ? `${selectedAccent.ring} scale-105` : 'border-transparent opacity-60'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Name & Profession */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Coach Veer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                Profession / Role *
              </label>
              <input
                type="text"
                placeholder="e.g. Fitness & Diet Coach"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
              />
            </div>
          </div>

          {/* Vibe Pills */}
          <div className="space-y-1.5">
            <span className="text-[11.5px] font-semibold text-[var(--text-secondary)] block">
              Personality Vibe
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {VIBE_PRESETS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVibeId(v.id)}
                  className={`px-3 py-2 rounded-xl text-[11.5px] font-semibold border text-left transition-all ${
                    vibeId === v.id
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-[var(--bg-app)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language Pills */}
          <div className="space-y-1.5">
            <span className="text-[11.5px] font-semibold text-[var(--text-secondary)] block">
              Preferred Language
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGE_PRESETS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLanguageId(l.id)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold border transition-all ${
                    languageId === l.id
                      ? 'bg-amber-400 text-black border-amber-300'
                      : 'bg-[var(--bg-app)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Pills */}
          <div className="space-y-1.5">
            <span className="text-[11.5px] font-semibold text-[var(--text-secondary)] block">
              Call Voice Tone
            </span>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
              {VOICE_PRESETS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVoice(v.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11.5px] font-semibold border whitespace-nowrap transition-all shrink-0 ${
                    selectedVoice === v.id
                      ? 'bg-blue-600 text-white border-blue-400'
                      : 'bg-[var(--bg-app)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {v.id} · {v.hint}
                </button>
              ))}
            </div>
          </div>

          {/* Short Bio */}
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
              Specialty / Focus (Optional)
            </label>
            <input
              type="text"
              placeholder="What should this AI specialize in?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          {/* Collapsible Advanced Custom Prompt */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)]/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11.5px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <span>Advanced Prompt Rules (Auto-generated for you)</span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showAdvanced && (
              <div className="px-3.5 pb-3 space-y-2">
                <textarea
                  rows={3}
                  value={customPromptOverride || synthesizedPrompt}
                  onChange={(e) => setCustomPromptOverride(e.target.value)}
                  className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] focus:border-blue-500 rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
                />
                {customPromptOverride && (
                  <button
                    type="button"
                    onClick={() => setCustomPromptOverride('')}
                    className="text-[11px] text-blue-400 hover:underline"
                  >
                    Reset to auto-generated prompt
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!canCreate}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-45 disabled:cursor-not-allowed text-black font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 ios-press"
          >
            <Sparkles className="w-4 h-4" />
            <span>{canCreate ? `Create ${name.trim()} & Chat Now` : 'Enter Name & Profession'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default CustomAiModal;
