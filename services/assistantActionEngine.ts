import { AiGroup, CallLogItem, Persona } from '../types';
import { APPROVED_ROOMS, findRoomById, getGroupsForRoom, getPersonasForRoom, shortExpertName } from './roomCatalog';

export type AssistantActionType =
  | 'OPEN_HOME'
  | 'OPEN_CALLS'
  | 'OPEN_SETTINGS'
  | 'OPEN_ROOM'
  | 'OPEN_EXPERT'
  | 'OPEN_CONVERSATION'
  | 'OPEN_GROUP'
  | 'CREATE_GROUP'
  | 'START_VOICE_CALL'
  | 'START_VIDEO_CALL'
  | 'CHANGE_THEME';

export interface AssistantActionCard {
  id: string;
  type: AssistantActionType;
  title: string;
  buttonLabel: string;
  targetId?: string;
  iconKey: string;
  subtitle?: string;
  isPrimary: boolean;
  requiresConfirmation?: boolean;
  proposedMemberIds?: string[];
  proposedGroupTopic?: string;
}

export interface AssistantResolution {
  replyText: string;
  cards: AssistantActionCard[];
  immediateAction?: AssistantActionCard;
}

export const resolveAssistantLocalCommand = (
  rawQuery: string,
  allPersonas: Persona[],
  groups: AiGroup[],
  callLogs: CallLogItem[]
): AssistantResolution | null => {
  const q = rawQuery.trim();
  if (!q) return null;
  const lower = q.toLowerCase();

  if (/\b(dark mode|dark theme|night mode)\b/.test(lower) && /(chalu|on|enable|karo|set)/.test(lower)) {
    return {
      replyText: 'Dark mode chalu kar diya hai.',
      cards: [],
      immediateAction: { id: 'theme_dark', type: 'CHANGE_THEME', title: 'Dark Mode', buttonLabel: 'Applied', targetId: 'dark', iconKey: 'settings', isPrimary: true },
    };
  }
  if (/\b(light mode|light theme|day mode)\b/.test(lower) && /(chalu|on|enable|karo|set)/.test(lower)) {
    return {
      replyText: 'Light mode chalu kar diya hai.',
      cards: [],
      immediateAction: { id: 'theme_light', type: 'CHANGE_THEME', title: 'Light Mode', buttonLabel: 'Applied', targetId: 'light', iconKey: 'settings', isPrimary: true },
    };
  }
  if (/^(settings?)\s*(kholo|open|dikhao)?$/.test(lower)) {
    const card: AssistantActionCard = { id: 'open_settings', type: 'OPEN_SETTINGS', title: 'Settings', buttonLabel: 'Open settings →', iconKey: 'settings', isPrimary: true };
    return { replyText: 'Settings khol raha hoon.', cards: [card], immediateAction: card };
  }
  if (/^(calls?|call log|call history)\s*(kholo|open|dikhao)?$/.test(lower)) {
    const card: AssistantActionCard = { id: 'open_calls', type: 'OPEN_CALLS', title: 'Calls', buttonLabel: 'Open calls →', iconKey: 'calls', isPrimary: false };
    return { replyText: 'Calls screen khol raha hoon.', cards: [card], immediateAction: card };
  }
  if (/(call karo|call lagao|video call|voice call)/.test(lower)) {
    const matched = allPersonas.find((p) => lower.includes(p.name.toLowerCase()) || lower.includes(shortExpertName(p).toLowerCase()));
    if (matched) {
      const isVideo = lower.includes('video');
      return {
        replyText: `${matched.name} ko ${isVideo ? 'video' : 'voice'} call lagane ke liye neeche confirm karein.`,
        cards: [
          {
            id: `call_${matched.id}`,
            type: isVideo ? 'START_VIDEO_CALL' : 'START_VOICE_CALL',
            title: matched.name,
            subtitle: matched.role,
            buttonLabel: isVideo ? 'Start video call →' : 'Start voice call →',
            targetId: matched.id,
            iconKey: 'calls',
            isPrimary: true,
            requiresConfirmation: true,
          },
        ],
      };
    }
  }
  if (/(aaj|today).*(baat|talk|call|chat)/.test(lower)) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayCalls = callLogs.filter((c) => new Date(c.timestamp).getTime() >= startOfDay.getTime());
    if (!todayCalls.length) {
      return {
        replyText: 'Aaj abhi tak koi call record nahi mila.',
        cards: [{ id: 'open_calls_h', type: 'OPEN_CALLS', title: 'Calls', buttonLabel: 'Open calls →', iconKey: 'calls', isPrimary: false }],
      };
    }
    return {
      replyText: `Aaj ki calls: ${todayCalls.map((c) => `${c.personaName} (${c.duration})`).join(', ')}`,
      cards: [],
    };
  }
  if (/(group banao|create group|new group)/.test(lower)) {
    const isExam = /(exam|study|english|padh)/.test(lower);
    const room = isExam ? findRoomById('study') : /(code|tech|cyber)/.test(lower) ? findRoomById('tech') : undefined;
    const members = room ? getPersonasForRoom(room, allPersonas).slice(0, 3) : [];
    const name = isExam ? 'Exam Prep' : room ? room.title : 'New Group';
    return {
      replyText: members.length
        ? `${name} group ke liye ${members.map((m) => m.name).join(', ')} ready hain. Confirm karein?`
        : 'Group banane ke liye apne AI experts chunein.',
      cards: [
        {
          id: `grp_${name}`,
          type: 'CREATE_GROUP',
          title: name,
          subtitle: members.map(shortExpertName).join(', ') || undefined,
          buttonLabel: 'Create group →',
          iconKey: 'group',
          isPrimary: true,
          requiresConfirmation: true,
          proposedMemberIds: members.map((m) => m.id),
          proposedGroupTopic: room?.title || name,
        },
      ],
    };
  }
  const room = APPROVED_ROOMS.find((r) => lower.includes(r.id) || lower.includes(r.title.split(' ')[0].toLowerCase()));
  if (room && /(kholo|open|room|dikhao)/.test(lower)) {
    const card: AssistantActionCard = {
      id: `room_${room.id}`,
      type: 'OPEN_ROOM',
      title: room.title,
      buttonLabel: `Open ${room.title.split(' ')[0]} Room →`,
      targetId: room.id,
      iconKey: `room_${room.id}`,
      isPrimary: true,
    };
    return { replyText: `${room.title} room khol raha hoon.`, cards: [card], immediateAction: card };
  }
  if (/(english|exam|study|padh|grammar|taiyari)/.test(lower)) {
    const study = findRoomById('study')!;
    const studyGroups = getGroupsForRoom(study, groups, allPersonas);
    const cards: AssistantActionCard[] = [
      { id: 'rec_study', type: 'OPEN_ROOM', title: 'English tutors', buttonLabel: 'Open Study Room →', targetId: 'study', iconKey: 'room_study', isPrimary: true },
    ];
    if (studyGroups[0]) {
      cards.push({ id: `rec_g_${studyGroups[0].id}`, type: 'OPEN_GROUP', title: studyGroups[0].name, buttonLabel: 'Open group →', targetId: studyGroups[0].id, iconKey: 'exam_check', isPrimary: false });
    }
    return { replyText: 'Study & Exams room mein English tutors milenge. Kahan se shuru karein?', cards };
  }
  const expert = allPersonas.find((p) => lower.includes(p.name.toLowerCase()) || (shortExpertName(p).length >= 4 && lower.includes(shortExpertName(p).toLowerCase())));
  if (expert && /(kholo|open|chat|baat)/.test(lower)) {
    const card: AssistantActionCard = {
      id: `exp_${expert.id}`,
      type: 'OPEN_EXPERT',
      title: expert.name,
      subtitle: expert.role,
      buttonLabel: 'Open chat →',
      targetId: expert.id,
      iconKey: 'chat',
      isPrimary: true,
    };
    return { replyText: `${expert.name} ki conversation khol raha hoon.`, cards: [card], immediateAction: card };
  }
  return null;
};
