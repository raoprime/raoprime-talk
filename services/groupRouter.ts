import type { AiGroup, ChatMessage, Persona } from '../types';

export interface GroupCouncilPreset {
  id: string;
  badge: string;
  name: string;
  description: string;
  memberIds: string[];
}

export const GROUP_COUNCIL_PRESETS: GroupCouncilPreset[] = [
  {
    id: 'tech_startup',
    badge: '🚀 Startup & Tech',
    name: 'Tech & Startup Board',
    description: 'Architecture, DeepSeek security strategy, and venture execution advice.',
    memberIds: ['dark_master', 'prime', 'prof_aryan'],
  },
  {
    id: 'health_mind',
    badge: '🩺 Health & Mind',
    name: 'Holistic Wellness Panel',
    description: 'Physical wellness, mental clarity, sleep, and medical guidance together.',
    memberIds: ['dr_mira', 'dr_ruhi_rao', 'kavya_mind'],
  },
  {
    id: 'jyotish_life',
    badge: '🔮 Jyotish & Life',
    name: 'Vedic & Wisdom Sabha',
    description: 'Vedic Jyotish perspective blended with practical Haryanvi & life wisdom.',
    memberIds: ['astro_baba', 'tau', 'kavya_mind'],
  },
  {
    id: 'career_money',
    badge: '💼 Career & Money',
    name: 'Wealth & Career Council',
    description: 'Skill mastery, career roadmap, and disciplined financial growth.',
    memberIds: ['prof_aryan', 'ca_vikram', 'dark_master'],
  },
];

/**
 * Selects which AI members in a group should reply to a user turn:
 * 1) If user explicitly addresses member(s) by name or @name, only those respond (up to 3).
 * 2) Otherwise rotate cleanly across members so everyone participates (up to 3 speakers).
 */
const HONORIFICS = new Set(['dr', 'dr.', 'prof', 'prof.', 'ca', 'mr', 'mr.', 'ms', 'ms.', 'shri']);

export function selectGroupResponders(
  members: Persona[],
  userText: string,
  priorMessageCount: number,
  maxSpeakers = 3
): Persona[] {
  if (members.length === 0) return [];
  const cap = Math.min(members.length, maxSpeakers);
  const lower = userText.toLowerCase();

  const exactMatches = members.filter((m) => {
    const full = m.name.toLowerCase();
    return lower.includes(`@${full}`) || new RegExp(`\\b${escapeRegExp(full)}\\b`, 'i').test(userText);
  });
  if (exactMatches.length > 0) {
    return exactMatches.slice(0, cap);
  }

  const mentioned = members.filter((m) => {
    const tokens = m.name
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !HONORIFICS.has(t));
    const given = tokens[0];
    return Boolean(
      given &&
        (lower.includes(`@${given}`) || new RegExp(`\\b${escapeRegExp(given)}\\b`, 'i').test(userText))
    );
  });

  if (mentioned.length > 0) {
    return mentioned.slice(0, cap);
  }

  if (members.length <= cap) {
    return members;
  }

  const startOffset = Math.max(0, Math.floor(priorMessageCount / 2)) % members.length;
  const picked: Persona[] = [];
  for (let i = 0; i < cap; i++) {
    picked.push(members[(startOffset + i) % members.length]);
  }
  return picked;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createGroupWelcomeMessage(group: AiGroup, members: Persona[]): ChatMessage {
  const lead = members[0];
  const rosterNames = members.map((m) => m.name).join(', ');
  return {
    id: `seed_${group.id}`,
    role: 'model',
    senderId: lead?.id,
    senderName: lead?.name || group.name,
    text: `Namaste! **${group.name}** live hai — aaj hum **${members.length} experts** (${rosterNames}) saath hain.\n\nKisi ek se poochhna ho toh **@${lead?.name || 'Name'}** likh sakte ho, ya sabse ek saath salah lo!`,
    timestamp: new Date(),
    status: 'read',
  };
}
