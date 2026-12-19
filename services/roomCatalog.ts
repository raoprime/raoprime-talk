import { AiGroup, Persona } from '../types';

export type RoomIconKey = 'study' | 'health' | 'tech' | 'career' | 'law' | 'life' | 'astrology';

export interface ApprovedRoom {
  id: string;
  title: string;
  iconKey: RoomIconKey;
  headingLines: string;
  emptyCtaLabel: string;
  selectedCtaPrefix: string;
  browseAllLabel: string;
  verifiedPersonaIds: string[];
  matchingDepartments: string[];
}

export const APPROVED_ROOMS: ApprovedRoom[] = [
  {
    id: 'study',
    title: 'Study & Exams',
    iconKey: 'study',
    headingLines: 'Who would you like\nto study with?',
    emptyCtaLabel: 'Choose a tutor',
    selectedCtaPrefix: 'Study with',
    browseAllLabel: 'Browse all tutors',
    verifiedPersonaIds: ['english_teacher', 'prof_aryan', 'dubbe'],
    matchingDepartments: ['education'],
  },
  {
    id: 'health',
    title: 'Health & Fitness',
    iconKey: 'health',
    headingLines: 'Who would you like\nto talk to?',
    emptyCtaLabel: 'Choose an assistant',
    selectedCtaPrefix: 'Talk to',
    browseAllLabel: 'Browse all assistants',
    verifiedPersonaIds: ['doctor', 'dr_mira', 'dr_ruhi_rao', 'dr_ananya', 'kabir_fitness'],
    matchingDepartments: ['medical', 'fitness'],
  },
  {
    id: 'tech',
    title: 'Tech & Cyber',
    iconKey: 'tech',
    headingLines: 'What would you like\nto explore?',
    emptyCtaLabel: 'Choose an expert',
    selectedCtaPrefix: 'Explore with',
    browseAllLabel: 'Browse all experts',
    verifiedPersonaIds: ['vikram_tech', 'cyber_master', 'dark_master'],
    matchingDepartments: ['tech'],
  },
  {
    id: 'career',
    title: 'Career & Money',
    iconKey: 'career',
    headingLines: 'Who would you like\nguidance from?',
    emptyCtaLabel: 'Choose an advisor',
    selectedCtaPrefix: 'Talk to',
    browseAllLabel: 'Browse all advisors',
    verifiedPersonaIds: ['rohan_career', 'priya_finance', 'samir_startup', 'maya_creative', 'prime'],
    matchingDepartments: ['career', 'finance', 'business', 'creative'],
  },
  {
    id: 'law',
    title: 'Law & Rights',
    iconKey: 'law',
    headingLines: 'What would you like\nhelp with?',
    emptyCtaLabel: 'Choose an assistant',
    selectedCtaPrefix: 'Talk to',
    browseAllLabel: 'Browse all assistants',
    verifiedPersonaIds: ['adv_vivek', 'inspector_vikram', 'modi'],
    matchingDepartments: ['legal', 'leaders'],
  },
  {
    id: 'life',
    title: 'Life & Friends',
    iconKey: 'life',
    headingLines: 'Who’s on your mind?',
    emptyCtaLabel: 'Choose a companion',
    selectedCtaPrefix: 'Talk to',
    browseAllLabel: 'Browse all companions',
    verifiedPersonaIds: ['kavya_mind', 'tau', 'kalia', 'kaal', 'riya_girlfriend', 'tara'],
    matchingDepartments: ['bhaichara', 'enjoy'],
  },
  {
    id: 'astrology',
    title: 'Astrology',
    iconKey: 'astrology',
    headingLines: 'Who would you like\nto talk to?',
    emptyCtaLabel: 'Choose an expert',
    selectedCtaPrefix: 'Talk to',
    browseAllLabel: 'Browse all experts',
    verifiedPersonaIds: ['astro_baba'],
    matchingDepartments: ['astrology'],
  },
];

export const findRoomById = (id: string): ApprovedRoom | undefined =>
  APPROVED_ROOMS.find((r) => r.id.toLowerCase() === id.toLowerCase());

export const getPersonasForRoom = (room: ApprovedRoom, allPersonas: Persona[]): Persona[] => {
  const byId = new Map(allPersonas.map((p) => [p.id, p]));
  const explicit = room.verifiedPersonaIds.map((id) => byId.get(id)).filter((p): p is Persona => Boolean(p));
  const explicitIds = new Set(explicit.map((p) => p.id));
  const customExtras = allPersonas.filter(
    (p) => Boolean(p.isCustom) && !explicitIds.has(p.id) && room.matchingDepartments.includes((p.department || '').toLowerCase())
  );
  return [...explicit, ...customExtras];
};

export const getGroupsForRoom = (room: ApprovedRoom, allGroups: AiGroup[], allPersonas: Persona[]): AiGroup[] => {
  const roomIds = new Set(getPersonasForRoom(room, allPersonas).map((p) => p.id));
  const prefix = room.title.split(' ')[0].toLowerCase();
  return allGroups.filter(
    (g) =>
      g.memberPersonaIds.some((id) => roomIds.has(id)) ||
      (g.description || '').toLowerCase().includes(prefix) ||
      (g.name || '').toLowerCase().includes(prefix)
  );
};

export const shortExpertName = (persona: Persona): string => {
  const n = persona.name.trim();
  if (n.toLowerCase() === 'ekta mam') return 'Ekta';
  if (/^(dr\.|prof\.|adv\.)\s/i.test(n)) return n;
  if (n.includes('(')) return n.split('(')[0].trim();
  return n.split(/\s+/)[0] || n;
};
