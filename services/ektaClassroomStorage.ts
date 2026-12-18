import type {
  ActiveQuestionState,
  ClassroomBoardMode,
  EktaAccountMemory,
  EktaSkillRecord,
  RenderedScene,
} from './ektaClassroomTypes.ts';

export const EKTA_PROFILE_ID = 'english_teacher';
export const EKTA_CLASSROOM_FLAG_KEY = 'raoprime_ekta_classroom_enabled';
export const EKTA_CLASSROOM_THEME_KEY = 'raoprime_ekta_classroom_theme';
const MEMORY_STORAGE_PREFIX = 'raoprime_ekta_classroom_mem_v1_';

export type BoardTheme = 'navy' | 'paper';

export function isEktaClassroomEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return true;
    const raw = localStorage.getItem(EKTA_CLASSROOM_FLAG_KEY);
    if (raw === null) return true;
    return raw !== 'false' && raw !== '0';
  } catch {
    return true;
  }
}

export function setEktaClassroomEnabled(enabled: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(EKTA_CLASSROOM_FLAG_KEY, enabled ? 'true' : 'false');
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('raoprime_ekta_classroom_flag_updated'));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getEktaBoardTheme(): BoardTheme {
  try {
    if (typeof localStorage === 'undefined') return 'paper';
    return localStorage.getItem(EKTA_CLASSROOM_THEME_KEY) === 'navy' ? 'navy' : 'paper';
  } catch {
    return 'paper';
  }
}

export function setEktaBoardTheme(theme: BoardTheme): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(EKTA_CLASSROOM_THEME_KEY, theme);
    }
  } catch {
    // Ignore storage errors
  }
}

function sanitizeAccountScope(accountId?: string | null): string {
  const clean = (accountId || 'default').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '_');
  return clean || 'default';
}

function storageKeyForAccount(accountId?: string | null): string {
  return `${MEMORY_STORAGE_PREFIX}${sanitizeAccountScope(accountId)}_${EKTA_PROFILE_ID}`;
}

export function loadEktaAccountMemory(accountId?: string | null): EktaAccountMemory {
  const scoped = sanitizeAccountScope(accountId);
  const empty: EktaAccountMemory = {
    accountId: scoped,
    tutorId: EKTA_PROFILE_ID,
    skills: {},
    history: [],
  };
  try {
    if (typeof localStorage === 'undefined') return empty;
    const raw = localStorage.getItem(storageKeyForAccount(scoped));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<EktaAccountMemory>;
    return {
      accountId: scoped,
      tutorId: EKTA_PROFILE_ID,
      skills: parsed.skills && typeof parsed.skills === 'object' ? parsed.skills : {},
      lastCheckpoint: parsed.lastCheckpoint,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 20) : [],
    };
  } catch {
    return empty;
  }
}

export function saveEktaAccountMemory(memory: EktaAccountMemory): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const trimmed: EktaAccountMemory = {
      ...memory,
      history: memory.history.slice(0, 20),
    };
    localStorage.setItem(storageKeyForAccount(memory.accountId), JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearEktaAccountMemory(accountId?: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(storageKeyForAccount(accountId));
  } catch {
    // Ignore
  }
}

export function recordSkillAttempt(
  accountId: string | null | undefined,
  params: {
    skill: string;
    exampleId: string;
    result: 'correct' | 'incorrect';
    assisted: boolean;
    errorPattern?: string;
    resumeAnchor?: string;
    nowMs?: number;
  }
): EktaSkillRecord {
  const mem = loadEktaAccountMemory(accountId);
  const now = params.nowMs ?? Date.now();
  const prev: EktaSkillRecord = mem.skills[params.skill] || {
    skill: params.skill,
    exposures: 0,
    independentAttempts: 0,
    independentSuccesses: 0,
    assistedAttempts: 0,
    distinctExampleIds: [],
    levelReason: 'Started practice',
    lastSeenAt: now,
  };

  const distinct = prev.distinctExampleIds.includes(params.exampleId)
    ? prev.distinctExampleIds
    : [...prev.distinctExampleIds, params.exampleId];

  const isNewExample = !prev.distinctExampleIds.includes(params.exampleId);
  const independentAttempts = prev.independentAttempts + (params.assisted ? 0 : 1);
  const assistedAttempts = prev.assistedAttempts + (params.assisted ? 1 : 0);
  const independentSuccesses =
    prev.independentSuccesses +
    (!params.assisted && params.result === 'correct' && (isNewExample || prev.independentSuccesses === 0)
      ? 1
      : 0);

  let levelReason = prev.levelReason;
  let nextReviewAt = prev.nextReviewAt;
  if (params.result === 'incorrect') {
    levelReason = params.errorPattern
      ? `Needs practice on: ${params.errorPattern}`
      : 'Needs another worked contrast';
    nextReviewAt = now + 10 * 60 * 1000;
  } else if (params.assisted) {
    levelReason = 'Solved with hint; next step is an unaided example';
    nextReviewAt = now + 30 * 60 * 1000;
  } else if (independentSuccesses >= 2 && distinct.length >= 2) {
    levelReason = 'Two distinct unaided items solved; queued for delayed mixed recall';
    nextReviewAt = now + 24 * 60 * 60 * 1000;
  } else {
    levelReason = 'One unaided item solved; testing transfer with a varied example';
    nextReviewAt = now + 4 * 60 * 60 * 1000;
  }

  const updated: EktaSkillRecord = {
    skill: params.skill,
    exposures: prev.exposures + 1,
    independentAttempts,
    independentSuccesses,
    assistedAttempts,
    distinctExampleIds: distinct,
    currentErrorPattern: params.result === 'incorrect' ? params.errorPattern || prev.currentErrorPattern : undefined,
    levelReason,
    lastSeenAt: now,
    nextReviewAt,
    resumeAnchor: params.resumeAnchor || prev.resumeAnchor,
  };

  mem.skills[params.skill] = updated;
  saveEktaAccountMemory(mem);
  return updated;
}

export function saveCheckpointSnapshot(
  accountId: string | null | undefined,
  scene: RenderedScene,
  question: ActiveQuestionState | null,
  title?: string
): void {
  const mem = loadEktaAccountMemory(accountId);
  mem.lastCheckpoint = {
    scene,
    question,
    savedAt: Date.now(),
  };
  if (scene.sentences.length > 0 || scene.icons.length > 0) {
    const entryId = `${scene.layout}_${scene.sceneName}_${scene.revision}`;
    const nextEntry = {
      id: entryId,
      title: title || scene.title || scene.sceneName,
      layout: scene.layout,
      timestamp: Date.now(),
      scene,
    };
    const filtered = mem.history.filter((h) => h.id !== entryId);
    mem.history = [nextEntry, ...filtered].slice(0, 20);
  }
  saveEktaAccountMemory(mem);
}
