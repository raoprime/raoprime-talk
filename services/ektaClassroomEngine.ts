import type {
  ActiveQuestionState,
  BoardOperation,
  BoardStep,
  ClassroomBoardMode,
  ClassroomLifecycleState,
  ClassroomPace,
  DecisionMove,
  LocalIconKey,
  MarkKind,
  RenderedArrow,
  RenderedIcon,
  RenderedLink,
  RenderedScene,
  RenderedSentence,
  StepEnvelope,
  StudyTimeBudget,
  WhiteboardInkColor,
  WhiteboardStroke,
} from './ektaClassroomTypes.ts';
import { nextMove } from './ektaDecisions.ts';
import {
  EKTA_PROFILE_ID,
  isEktaClassroomEnabled,
  loadEktaAccountMemory,
  recordSkillAttempt,
  saveCheckpointSnapshot,
} from './ektaClassroomStorage.ts';
import { layoutSentenceTokens } from './ektaVectorStrokes.ts';

const ALLOWED_LAYOUTS = new Set<ClassroomBoardMode>([
  'A',
  'B',
  'C',
  'D',
  'reading',
  'vocabulary',
  'theory',
  'notes',
  'simple',
]);

const ALLOWED_ICONS = new Set<LocalIconKey>([
  'teacher',
  'student',
  'message',
  'phone',
  'book',
  'ball',
  'calendar',
  'clock',
  'barrier',
  'pencil',
  'question',
  'feedback',
]);

const ALLOWED_MARKS = new Set<MarkKind>([
  'subject',
  'action',
  'emphasis',
  'strike',
  'circle',
  'underline',
  'focus',
]);

const UNSAFE_PATTERN = /<\s*(script|iframe|object|embed|svg)|on\w+\s*=|javascript:/i;

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

export interface AnswerSubmissionInput {
  questionId: string;
  revision: number;
  submissionId: string;
  optionId?: string;
  rawText?: string;
  unclear?: boolean;
  newApplication?: boolean;
}

export interface ClassroomControllerState {
  enabled: boolean;
  profileId: string;
  accountId: string;
  callId: string;
  epoch: number;
  ended: boolean;
  turnId: string;
  lastSeq: number;
  lifecycle: ClassroomLifecycleState;
  pace: ClassroomPace;
  mockMode: boolean;
  currentSkill: string;
  currentExampleId: string;
  assistedInCurrentItem: boolean;
  priorSameErrorCount: number;
  priorDistinctIndependentSuccesses: number;
  idleHintShown: boolean;
  seenSubmissionIds: string[];
  question: ActiveQuestionState | null;
  scene: RenderedScene;
  timeBudget: StudyTimeBudget;
  lastMove: DecisionMove | null;
  telemetry: Array<{ event: string; epoch: number; seq: number; ts: number }>;
}

export function normalizeAnswerText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[?.!,;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeDocumentStudyContent(rawText: string): {
  safeText: string;
  hadInjectionAttempt: boolean;
} {
  const injectionRegex =
    /(ignore\s+previous|system\s+prompt|emit_board_step|execute\s+tool|call\s+function|override\s+instructions|<script|<\/script>)/gi;
  const hadInjectionAttempt = injectionRegex.test(rawText);
  const safeText = rawText
    .replace(injectionRegex, '[content]')
    .replace(/[<>]/g, '')
    .trim();
  return { safeText, hadInjectionAttempt };
}

export function validateBoardStep(
  step: BoardStep,
  existingScene: RenderedScene | null
): ValidationResult {
  if (!step || typeof step !== 'object') {
    return { valid: false, reason: 'Step must be an object' };
  }
  if (!Number.isInteger(step.seq) || step.seq < 1) {
    return { valid: false, reason: 'Invalid seq' };
  }
  if (step.mode !== 'replace' && step.mode !== 'patch') {
    return { valid: false, reason: 'Invalid step mode' };
  }
  if (step.layout && !ALLOWED_LAYOUTS.has(step.layout)) {
    return { valid: false, reason: `Unsupported layout: ${step.layout}` };
  }
  if (typeof step.say !== 'string' || UNSAFE_PATTERN.test(step.say)) {
    return { valid: false, reason: 'Unsafe or missing say string' };
  }
  if (step.caption && UNSAFE_PATTERN.test(step.caption)) {
    return { valid: false, reason: 'Unsafe caption string' };
  }
  if (!Array.isArray(step.ops) || step.ops.length > 24) {
    return { valid: false, reason: 'Operations must be an array of at most 24 items' };
  }
  if (step.mode === 'patch') {
    if (!existingScene || step.baseRevision !== existingScene.revision) {
      return {
        valid: false,
        reason: `Patch baseRevision mismatch (got ${step.baseRevision}, expected ${existingScene?.revision ?? 'none'})`,
      };
    }
  }

  const knownSentenceIds = new Set<string>(
    step.mode === 'patch' && existingScene ? existingScene.sentences.map((s) => s.id) : []
  );
  const knownTokenIds = new Set<string>(
    step.mode === 'patch' && existingScene
      ? existingScene.sentences.flatMap((s) => s.tokens.map((t) => t.id))
      : []
  );
  const knownIconIds = new Set<string>(
    step.mode === 'patch' && existingScene ? existingScene.icons.map((i) => i.id) : []
  );

  let totalTokens = 0;
  let askCount = 0;

  for (const op of step.ops) {
    if (!Array.isArray(op) || op.length < 2) {
      return { valid: false, reason: 'Malformed operation tuple' };
    }
    const kind = op[0];
    switch (kind) {
      case 'sentence': {
        const [, sentenceId, tokenPairs] = op;
        if (typeof sentenceId !== 'string' || !sentenceId || UNSAFE_PATTERN.test(sentenceId)) {
          return { valid: false, reason: 'Invalid sentence ID' };
        }
        if (knownSentenceIds.has(sentenceId)) {
          return { valid: false, reason: `Duplicate sentence ID: ${sentenceId}` };
        }
        knownSentenceIds.add(sentenceId);
        if (!Array.isArray(tokenPairs)) {
          return { valid: false, reason: 'sentence tokenPairs must be an array' };
        }
        for (const pair of tokenPairs) {
          if (!Array.isArray(pair) || pair.length !== 2) {
            return { valid: false, reason: 'Invalid token pair' };
          }
          const [tid, text] = pair;
          if (typeof tid !== 'string' || !tid || typeof text !== 'string' || UNSAFE_PATTERN.test(text)) {
            return { valid: false, reason: 'Invalid or unsafe token' };
          }
          if (knownTokenIds.has(tid)) {
            return { valid: false, reason: `Duplicate token ID: ${tid}` };
          }
          knownTokenIds.add(tid);
          totalTokens += 1;
          if (totalTokens > 60) {
            return { valid: false, reason: 'Token limit (60) exceeded' };
          }
        }
        break;
      }
      case 'mark': {
        const [, tokenId, markKind] = op;
        if (!knownTokenIds.has(tokenId)) {
          return { valid: false, reason: `Dangling mark tokenId: ${tokenId}` };
        }
        if (!ALLOWED_MARKS.has(markKind)) {
          return { valid: false, reason: `Unsupported mark kind: ${markKind}` };
        }
        break;
      }
      case 'fix': {
        const [, tokenId, newText] = op;
        if (!knownTokenIds.has(tokenId)) {
          return { valid: false, reason: `Dangling fix tokenId: ${tokenId}` };
        }
        if (typeof newText !== 'string' || !newText || UNSAFE_PATTERN.test(newText)) {
          return { valid: false, reason: 'Invalid fix text' };
        }
        break;
      }
      case 'link': {
        const [, fromId, toId, label] = op;
        if (!knownTokenIds.has(fromId) || !knownTokenIds.has(toId)) {
          return { valid: false, reason: `Dangling link anchor: ${fromId} -> ${toId}` };
        }
        if (typeof label !== 'string' || UNSAFE_PATTERN.test(label)) {
          return { valid: false, reason: 'Invalid link label' };
        }
        break;
      }
      case 'icon': {
        const [, iconId, iconKey] = op;
        if (typeof iconId !== 'string' || !iconId || knownIconIds.has(iconId)) {
          return { valid: false, reason: `Invalid or duplicate icon ID: ${iconId}` };
        }
        if (!ALLOWED_ICONS.has(iconKey)) {
          return { valid: false, reason: `Unknown local icon key: ${iconKey}` };
        }
        knownIconIds.add(iconId);
        break;
      }
      case 'arrow': {
        const [, fromId, toId, label] = op;
        const fromOk = knownIconIds.has(fromId) || knownTokenIds.has(fromId);
        const toOk = knownIconIds.has(toId) || knownTokenIds.has(toId);
        if (!fromOk || !toOk) {
          return { valid: false, reason: `Dangling arrow endpoint: ${fromId} -> ${toId}` };
        }
        if (typeof label !== 'string' || UNSAFE_PATTERN.test(label)) {
          return { valid: false, reason: 'Invalid arrow label' };
        }
        break;
      }
      case 'ask': {
        const [, qId, options] = op;
        askCount += 1;
        if (askCount > 1) {
          return { valid: false, reason: 'At most one question per step is allowed' };
        }
        if (typeof qId !== 'string' || !qId || !Array.isArray(options) || options.length === 0) {
          return { valid: false, reason: 'Invalid ask operation' };
        }
        for (const opt of options) {
          if (!Array.isArray(opt) || opt.length !== 2 || UNSAFE_PATTERN.test(opt[1])) {
            return { valid: false, reason: 'Invalid ask option pair' };
          }
        }
        break;
      }
      case 'focus': {
        const [, targetId] = op;
        if (!knownTokenIds.has(targetId) && !knownIconIds.has(targetId) && !knownSentenceIds.has(targetId)) {
          return { valid: false, reason: `Dangling focus ID: ${targetId}` };
        }
        break;
      }
      default:
        return { valid: false, reason: `Unknown op: ${String(kind)}` };
    }
  }

  if (step.strokes) {
    if (!Array.isArray(step.strokes) || step.strokes.length > 32) {
      return { valid: false, reason: 'Strokes must be an array of at most 32 items' };
    }
    for (const st of step.strokes) {
      if (!st || typeof st !== 'object' || typeof st.id !== 'string' || !st.id) {
        return { valid: false, reason: 'Invalid whiteboard stroke object' };
      }
      if (st.text && UNSAFE_PATTERN.test(st.text)) {
        return { valid: false, reason: 'Unsafe stroke text' };
      }
    }
  }

  return { valid: true };
}

export function normalizeBoardStrokes(rawStrokes: WhiteboardStroke[]): WhiteboardStroke[] {
  if (!Array.isArray(rawStrokes) || rawStrokes.length === 0) return [];
  let maxY = 0;
  for (const s of rawStrokes) {
    if (typeof s.y === 'number') maxY = Math.max(maxY, s.y);
    if (typeof s.y2 === 'number') maxY = Math.max(maxY, s.y2);
    if (Array.isArray(s.points)) {
      for (const p of s.points) {
        if (typeof p.y === 'number') maxY = Math.max(maxY, p.y);
      }
    }
  }
  // Gemini occasionally targets a 0..1000 vertical box; map cleanly into SVG viewBox (0..580)
  const yScale = maxY > 565 ? 520 / Math.max(maxY, 1) : 1;
  const clampX = (val: number) => Math.max(28, Math.min(960, val));
  const clampY = (val: number) => Math.max(44, Math.min(535, val * yScale));

  return rawStrokes.map((s) => {
    const next: WhiteboardStroke = { ...s };
    if (typeof next.x === 'number') next.x = clampX(next.x);
    if (typeof next.x2 === 'number') next.x2 = clampX(next.x2);
    if (typeof next.y === 'number') next.y = clampY(next.y);
    if (typeof next.y2 === 'number') next.y2 = clampY(next.y2);
    if (typeof next.ry === 'number' && yScale < 1) {
      next.ry = Math.max(18, next.ry * yScale);
    }
    if (Array.isArray(next.points)) {
      next.points = next.points.map((pt) => ({
        x: Math.max(20, Math.min(980, pt.x)),
        y: Math.max(28, Math.min(552, pt.y * yScale)),
      }));
    }
    return next;
  });
}

export function synthesizeWhiteboardStrokes(
  sentences: RenderedSentence[],
  links: RenderedLink[],
  ruleTag?: string,
  icons: RenderedIcon[] = [],
  arrows: RenderedArrow[] = []
): WhiteboardStroke[] {
  const strokes: WhiteboardStroke[] = [];

  if (ruleTag) {
    strokes.push({
      id: `auto_rule_hdr`,
      kind: 'note',
      color: 'indigo',
      x: 68,
      y: 66,
      text: ruleTag.slice(0, 42),
      size: 'md',
    });
  }

  // Layout A: Visual Diagrams & Connecting Arrows (previously missing!)
  const iconCenters = new Map<string, { x: number; y: number }>();
  if (icons.length > 0) {
    const iconY = sentences.length > 0 ? 175 : 235;
    const count = Math.min(icons.length, 4);
    const span = count === 1 ? 0 : 540;
    const startX = count === 1 ? 500 : 230;
    icons.slice(0, 4).forEach((ic, idx) => {
      const cx = count === 1 ? 500 : startX + (span * idx) / (count - 1);
      iconCenters.set(ic.id, { x: cx, y: iconY });
      strokes.push({
        id: `auto_diag_${ic.id}`,
        kind: 'diagram',
        diagramKey: ic.key,
        color: idx % 2 === 0 ? 'indigo' : 'emerald',
        x: cx,
        y: iconY,
        rx: 58,
      });
      strokes.push({
        id: `auto_diag_lbl_${ic.id}`,
        kind: 'note',
        color: 'ink',
        x: Math.max(40, cx - 55),
        y: iconY + 86,
        text: ic.id.replace(/[_-]+/g, ' '),
        size: 'md',
      });
    });

    arrows.slice(0, 4).forEach((arr, idx) => {
      const from = iconCenters.get(arr.fromId);
      const to = iconCenters.get(arr.toId);
      if (!from || !to) return;
      const goRight = to.x >= from.x;
      const yShift = idx % 2 === 0 ? -24 : 30;
      const x1 = goRight ? from.x + 74 : from.x - 74;
      const x2 = goRight ? to.x - 74 : to.x + 74;
      const y1 = iconY + yShift;
      const y2 = iconY + yShift;
      strokes.push({
        id: `auto_arr_${idx}`,
        kind: 'arrow',
        color: idx % 2 === 0 ? 'coral' : 'indigo',
        x: x1,
        y: y1,
        x2,
        y2,
      });
      if (arr.label) {
        const midX = (x1 + x2) / 2 - Math.min(70, arr.label.length * 9);
        const lblY = idx % 2 === 0 ? Math.max(54, y1 - 46) : Math.min(500, y1 + 42);
        strokes.push({
          id: `auto_arr_lbl_${idx}`,
          kind: 'note',
          color: idx % 2 === 0 ? 'coral' : 'indigo',
          x: Math.max(45, midX),
          y: lblY,
          text: arr.label.slice(0, 26),
          size: 'md',
        });
      }
    });
  }

  let rowY = icons.length > 0 ? 375 : ruleTag ? 150 : 145;
  const textScale = 52;

  sentences.slice(0, 3).forEach((s, sIdx) => {
    if (rowY > 495) return;
    const stepIdPrefix = `auto_${s.id}_${sIdx}`;
    const wordList = s.tokens.map((t) => t.text);
    const fullLine = wordList.join(' ');
    const { boxes, endY } = layoutSentenceTokens(wordList, 68, rowY, textScale, 910);

    strokes.push({
      id: `${stepIdPrefix}_write`,
      kind: 'write',
      color: 'ink',
      x: 68,
      y: rowY,
      text: fullLine,
      size: 'md',
    });

    s.tokens.forEach((tok, tIdx) => {
      const box = boxes[tIdx];
      if (!box) return;
      const centerX = box.x + box.width / 2;
      if (tok.marks.includes('strike')) {
        strokes.push({
          id: `${stepIdPrefix}_str_${tIdx}`,
          kind: 'strike',
          color: 'coral',
          x: box.x - 4,
          y: box.y - 6,
          x2: box.x + box.width + 4,
          y2: box.y - 24,
        });
      }
      if (tok.fixText) {
        strokes.push({
          id: `${stepIdPrefix}_fix_${tIdx}`,
          kind: 'note',
          color: 'emerald',
          x: box.x,
          y: Math.max(54, box.y - 54),
          text: tok.fixText,
          size: 'md',
        });
      }
      if (tok.marks.includes('circle') || tok.marks.includes('action')) {
        strokes.push({
          id: `${stepIdPrefix}_circ_${tIdx}`,
          kind: 'circle',
          color: 'coral',
          x: centerX,
          y: box.y - 16,
          rx: Math.max(28, box.width / 2 + 12),
          ry: 28,
        });
      }
      if (tok.marks.includes('underline') || tok.marks.includes('subject') || tok.marks.includes('focus')) {
        strokes.push({
          id: `${stepIdPrefix}_und_${tIdx}`,
          kind: 'underline',
          color: tok.marks.includes('focus') ? 'amber' : 'coral',
          x: box.x,
          y: box.y + 8,
          x2: box.x + box.width,
          y2: box.y + 8,
        });
      }
    });

    rowY = endY + 95;
  });

  links.slice(0, 2).forEach((lnk, idx) => {
    const ly = Math.min(520, rowY + idx * 48);
    strokes.push({
      id: `auto_lnk_${idx}`,
      kind: 'note',
      color: 'indigo',
      x: 68,
      y: ly,
      text: lnk.label.slice(0, 42),
      size: 'md',
    });
  });

  return normalizeBoardStrokes(strokes);
}

export function createEmptyScene(): RenderedScene {
  return {
    layout: 'simple',
    sceneName: 'idle',
    title: 'Ekta Ma’am • Live Classroom',
    revision: 0,
    sentences: [],
    links: [],
    icons: [],
    arrows: [],
    strokes: [],
    focusedId: null,
    caption: '',
    isFrozen: false,
    isMock: false,
    pace: 'normal',
  };
}

export function createInitialClassroomState(params?: {
  accountId?: string;
  profileId?: string;
  callId?: string;
  enabled?: boolean;
}): ClassroomControllerState {
  const profileId = params?.profileId ?? EKTA_PROFILE_ID;
  const enabled = params?.enabled ?? (profileId === EKTA_PROFILE_ID && isEktaClassroomEnabled());
  return {
    enabled,
    profileId,
    accountId: params?.accountId ?? 'default',
    callId: params?.callId ?? `call_${Date.now()}`,
    epoch: 1,
    ended: false,
    turnId: 'init',
    lastSeq: 0,
    lifecycle: 'listening',
    pace: 'normal',
    mockMode: false,
    currentSkill: 'grammar',
    currentExampleId: 'none',
    assistedInCurrentItem: false,
    priorSameErrorCount: 0,
    priorDistinctIndependentSuccesses: 0,
    idleHintShown: false,
    seenSubmissionIds: [],
    question: null,
    scene: createEmptyScene(),
    timeBudget: {
      totalMinutes: null,
      elapsedActiveSeconds: 0,
      paused: false,
      recallMinutes: 2,
      workedMinutes: 6,
      practiceMinutes: 8,
      recapMinutes: 4,
    },
    lastMove: null,
    telemetry: [],
  };
}

export class EktaClassroomController {
  private state: ClassroomControllerState;
  private listeners = new Set<(state: ClassroomControllerState) => void>();

  constructor(initial?: Partial<ClassroomControllerState>) {
    this.state = {
      ...createInitialClassroomState(),
      ...initial,
    };
  }

  getState(): ClassroomControllerState {
    return this.state;
  }

  subscribe(fn: (state: ClassroomControllerState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) {
      fn(this.state);
    }
  }

  private logTelemetry(event: string, seq = this.state.lastSeq): void {
    this.state.telemetry = [
      ...this.state.telemetry.slice(-49),
      { event, epoch: this.state.epoch, seq, ts: Date.now() },
    ];
  }

  startSession(params: { callId: string; profileId: string; accountId?: string }): void {
    const enabled = params.profileId === EKTA_PROFILE_ID && isEktaClassroomEnabled();
    const accountId = params.accountId || 'default';
    const nextEpoch = this.state.epoch + 1;
    this.state = {
      ...createInitialClassroomState({
        callId: params.callId,
        profileId: params.profileId,
        accountId,
        enabled,
      }),
      epoch: nextEpoch,
    };

    if (enabled) {
      const mem = loadEktaAccountMemory(accountId);
      const skillRec = mem.skills[this.state.currentSkill];
      if (skillRec) {
        this.state.priorDistinctIndependentSuccesses = skillRec.independentSuccesses;
      }
    }
    this.logTelemetry('session_start', 0);
    this.emit();
  }

  endSession(): void {
    const move = nextMove(this.toDecisionState(), {
      callId: this.state.callId,
      epoch: this.state.epoch,
      type: 'end',
    });
    this.state = {
      ...this.state,
      ended: true,
      epoch: this.state.epoch + 1,
      lifecycle: 'recap',
      lastMove: move,
      question: null,
      scene: createEmptyScene(),
    };
    this.logTelemetry('session_end', 0);
    this.emit();
  }

  interrupt(reason: 'pause' | 'speechStart' = 'speechStart'): DecisionMove {
    const move = nextMove(this.toDecisionState(), {
      callId: this.state.callId,
      epoch: this.state.epoch,
      type: reason,
    });
    if (move.action === 'freeze') {
      this.state = {
        ...this.state,
        epoch: this.state.epoch + 1, // Reject delayed packets from interrupted turn
        lifecycle: 'listening',
        timeBudget: { ...this.state.timeBudget, paused: true },
        scene: {
          ...this.state.scene,
          isFrozen: true,
        },
        lastMove: move,
      };
      this.logTelemetry(`interrupt_${reason}`);
      this.emit();
    }
    return move;
  }

  resumeFromInterrupt(): DecisionMove {
    const move = nextMove(this.toDecisionState(), {
      callId: this.state.callId,
      epoch: this.state.epoch,
      type: 'resume',
    });
    this.state = {
      ...this.state,
      lifecycle: this.state.question ? 'waiting' : 'presenting',
      timeBudget: { ...this.state.timeBudget, paused: false },
      scene: {
        ...this.state.scene,
        isFrozen: false,
      },
      lastMove: move,
    };
    this.logTelemetry('resume');
    this.emit();
    return move;
  }

  setPaceBudget(minutes: number | null): void {
    const fast = minutes !== null && minutes <= 10;
    const total = minutes ?? 20;
    const scale = total / 20;
    this.state = {
      ...this.state,
      pace: fast ? 'fast' : 'normal',
      scene: {
        ...this.state.scene,
        pace: fast ? 'fast' : 'normal',
      },
      timeBudget: {
        totalMinutes: minutes,
        elapsedActiveSeconds: this.state.timeBudget.elapsedActiveSeconds,
        paused: this.state.timeBudget.paused,
        recallMinutes: Math.max(0.5, Math.round(2 * scale * 10) / 10),
        workedMinutes: Math.max(1, Math.round(6 * scale * 10) / 10),
        practiceMinutes: Math.max(1, Math.round(8 * scale * 10) / 10),
        recapMinutes: Math.max(0.5, Math.round(4 * scale * 10) / 10),
      },
    };
    this.logTelemetry('pace_budget');
    this.emit();
  }

  tickActiveSecond(): void {
    if (this.state.ended || this.state.timeBudget.paused) return;
    this.state = {
      ...this.state,
      timeBudget: {
        ...this.state.timeBudget,
        elapsedActiveSeconds: this.state.timeBudget.elapsedActiveSeconds + 1,
      },
    };
  }

  setMockMode(enabled: boolean): void {
    this.state = {
      ...this.state,
      mockMode: enabled,
      scene: {
        ...this.state.scene,
        isMock: enabled,
      },
    };
    this.emit();
  }

  focusAnchorByWord(wordOrTokenId: string): boolean {
    const needle = normalizeAnswerText(wordOrTokenId);
    let matchedTokenId: string | null = null;
    for (const s of this.state.scene.sentences) {
      for (const t of s.tokens) {
        if (t.id === wordOrTokenId || normalizeAnswerText(t.text) === needle) {
          matchedTokenId = t.id;
          break;
        }
      }
      if (matchedTokenId) break;
    }
    if (!matchedTokenId) return false;

    const move = nextMove(this.toDecisionState(), {
      callId: this.state.callId,
      epoch: this.state.epoch,
      type: 'why',
      anchor: matchedTokenId,
    });

    const updatedSentences = this.state.scene.sentences.map((s) => ({
      ...s,
      tokens: s.tokens.map((t) => ({
        ...t,
        marks:
          t.id === matchedTokenId
            ? Array.from(new Set<MarkKind>([...t.marks, 'focus']))
            : t.marks.filter((m) => m !== 'focus'),
      })),
    }));

    this.state = {
      ...this.state,
      lastMove: move,
      scene: {
        ...this.state.scene,
        isFrozen: true,
        focusedId: matchedTokenId,
        sentences: updatedSentences,
      },
    };
    this.logTelemetry('focus_anchor');
    this.emit();
    return true;
  }

  applyStepEnvelope(
    envelope: StepEnvelope,
    graderMeta?: { correctOptionId?: string; accept?: string[]; skill?: string; exampleId?: string }
  ): { accepted: boolean; stepId?: string; reason?: string } {
    if (!this.state.enabled || this.state.ended) {
      return { accepted: false, reason: 'Classroom disabled or ended' };
    }
    if (envelope.callId !== this.state.callId || envelope.epoch !== this.state.epoch) {
      this.logTelemetry('stale_packet_rejected', envelope.step?.seq ?? 0);
      return { accepted: false, reason: 'Stale callId or epoch' };
    }

    const step = envelope.step;
    const validation = validateBoardStep(
      step,
      step.mode === 'patch' ? this.state.scene : null
    );
    if (!validation.valid) {
      this.logTelemetry('invalid_step_rejected', step?.seq ?? 0);
      return { accepted: false, reason: validation.reason };
    }

    const isReplace = step.mode === 'replace' || Boolean(step.clearBoard);
    let sentences: RenderedSentence[] = isReplace ? [] : [...this.state.scene.sentences];
    let links: RenderedLink[] = isReplace ? [] : [...this.state.scene.links];
    let icons: RenderedIcon[] = isReplace ? [] : [...this.state.scene.icons];
    let arrows: RenderedArrow[] = isReplace ? [] : [...this.state.scene.arrows];
    const existingStrokes: WhiteboardStroke[] = isReplace ? [] : [...this.state.scene.strokes];
    let focusedId: string | null = isReplace ? null : this.state.scene.focusedId;
    let nextQuestion: ActiveQuestionState | null = isReplace ? null : this.state.question;

    for (const op of step.ops) {
      switch (op[0]) {
        case 'sentence': {
          const [, sentenceId, pairs] = op;
          sentences.push({
            id: sentenceId,
            tokens: pairs.map(([id, text]) => ({ id, text, marks: [] })),
          });
          break;
        }
        case 'mark': {
          const [, tokenId, markKind] = op;
          sentences = sentences.map((s) => ({
            ...s,
            tokens: s.tokens.map((t) =>
              t.id === tokenId
                ? { ...t, marks: Array.from(new Set<MarkKind>([...t.marks, markKind])) }
                : t
            ),
          }));
          break;
        }
        case 'fix': {
          const [, tokenId, newText] = op;
          sentences = sentences.map((s) => ({
            ...s,
            tokens: s.tokens.map((t) => (t.id === tokenId ? { ...t, fixText: newText } : t)),
          }));
          break;
        }
        case 'link': {
          const [, fromId, toId, label] = op;
          links.push({ fromId, toId, label });
          break;
        }
        case 'icon': {
          const [, id, key] = op;
          icons.push({ id, key });
          break;
        }
        case 'arrow': {
          const [, fromId, toId, label] = op;
          arrows.push({ fromId, toId, label });
          break;
        }
        case 'focus': {
          const [, targetId] = op;
          focusedId = targetId;
          break;
        }
        case 'ask': {
          const [, qId, opts] = op;
          const prevRev =
            this.state.question && this.state.question.questionId === qId
              ? this.state.question.revision
              : 0;
          nextQuestion = {
            questionId: qId,
            revision: prevRev + 1,
            options: opts.map(([id, label]) => ({ id, label })),
            correctOptionId: graderMeta?.correctOptionId,
            accept: graderMeta?.accept,
            hintText: step.hintText,
            locked: false,
          };
          break;
        }
      }
    }

    const effectiveRuleTag = step.ruleTag ?? (isReplace ? undefined : this.state.scene.ruleTag);
    const incomingStrokes: WhiteboardStroke[] =
      step.strokes && step.strokes.length > 0
        ? normalizeBoardStrokes(step.strokes)
        : (sentences.length > 0 || icons.length > 0)
          ? synthesizeWhiteboardStrokes(sentences, links, effectiveRuleTag, icons, arrows)
          : [];
    const mergedStrokes: WhiteboardStroke[] =
      step.strokes && step.strokes.length > 0
        ? [...existingStrokes, ...incomingStrokes].slice(-32)
        : incomingStrokes.length > 0
          ? incomingStrokes
          : existingStrokes;

    const nextLayout: ClassroomBoardMode = step.layout || (isReplace ? 'simple' : this.state.scene.layout);
    const nextScene: RenderedScene = {
      layout: nextLayout,
      sceneName: step.scene,
      title: step.title || this.deriveTitle(nextLayout, step.scene),
      ruleTag: step.ruleTag ?? (isReplace ? undefined : this.state.scene.ruleTag),
      revision: isReplace ? 1 : this.state.scene.revision + 1,
      sentences,
      links,
      icons,
      arrows,
      strokes: mergedStrokes,
      focusedId,
      caption: step.caption || step.say,
      hintText: step.hintText ?? (isReplace ? undefined : this.state.scene.hintText),
      isFrozen: false,
      isMock: this.state.mockMode,
      pace: this.state.pace,
      notesContent:
        nextLayout === 'notes'
          ? {
              definition: step.say,
              points: sentences.map((s) => s.tokens.map((t) => t.text).join(' ')),
              example: step.caption || '',
              skill: graderMeta?.skill || this.state.currentSkill,
            }
          : isReplace
            ? undefined
            : this.state.scene.notesContent,
    };

    this.state = {
      ...this.state,
      turnId: envelope.turnId,
      lastSeq: step.seq,
      lifecycle: nextQuestion ? 'waiting' : 'presenting',
      currentSkill: graderMeta?.skill || this.state.currentSkill,
      currentExampleId: graderMeta?.exampleId || (isReplace ? `${envelope.turnId}_${step.seq}` : this.state.currentExampleId),
      assistedInCurrentItem: isReplace ? false : this.state.assistedInCurrentItem,
      idleHintShown: isReplace ? false : this.state.idleHintShown,
      question: nextQuestion,
      scene: nextScene,
    };

    saveCheckpointSnapshot(this.state.accountId, nextScene, nextQuestion, nextScene.title);
    this.logTelemetry(`step_applied_${step.mode}`, step.seq);
    this.emit();
    return { accepted: true, stepId: `${envelope.turnId}:${step.seq}` };
  }

  submitAnswer(input: AnswerSubmissionInput): DecisionMove {
    const q = this.state.question;
    if (!q || input.questionId !== q.questionId || input.revision !== q.revision) {
      return nextMove(this.toDecisionState(), {
        callId: this.state.callId,
        epoch: this.state.epoch,
        type: 'answer',
        questionId: input.questionId,
        revision: input.revision,
        submissionId: input.submissionId,
        result: 'incorrect',
      });
    }

    if (q.locked || this.state.seenSubmissionIds.includes(input.submissionId)) {
      return { action: 'ignore', board: this.state.scene.layout, score: 'unchanged' };
    }

    if (input.unclear) {
      const move = nextMove(this.toDecisionState(), {
        callId: this.state.callId,
        epoch: this.state.epoch,
        type: 'answer',
        questionId: q.questionId,
        revision: q.revision,
        submissionId: input.submissionId,
        unclear: true,
      });
      this.state = {
        ...this.state,
        lastMove: move,
        question: {
          ...q,
          lastResult: 'unclear',
          feedbackCaption: 'Thoda unclear tha — kya aap option tap karke confirm karoge?',
        },
      };
      this.emit();
      return move;
    }

    // Lock while grading
    const result = this.gradeQuestion(q, input.optionId, input.rawText);
    const move = nextMove(
      { ...this.toDecisionState(), locked: false },
      {
        callId: this.state.callId,
        epoch: this.state.epoch,
        type: 'answer',
        questionId: q.questionId,
        revision: q.revision,
        submissionId: input.submissionId,
        result,
        newApplication: input.newApplication ?? true,
      }
    );

    const seenSubmissionIds = [...this.state.seenSubmissionIds, input.submissionId];
    let nextSameError = this.state.priorSameErrorCount;
    let nextIndepSuccess = this.state.priorDistinctIndependentSuccesses;

    if (result === 'incorrect') {
      nextSameError += 1;
    } else if (result === 'correct' && !this.state.assistedInCurrentItem) {
      nextIndepSuccess += 1;
      nextSameError = 0;
    }

    if (!this.state.mockMode) {
      recordSkillAttempt(this.state.accountId, {
        skill: this.state.currentSkill,
        exampleId: this.state.currentExampleId,
        result,
        assisted: this.state.assistedInCurrentItem,
        errorPattern: result === 'incorrect' ? this.state.scene.ruleTag || this.state.scene.title : undefined,
        resumeAnchor: this.state.scene.title,
      });
    }

    const nextRevision = result === 'incorrect' ? q.revision + 1 : q.revision;
    const locked = result === 'correct' || this.state.mockMode;

    this.state = {
      ...this.state,
      lifecycle:
        this.state.mockMode
          ? 'waiting'
          : result === 'correct'
            ? move.action === 'advanceAndScheduleRecall'
              ? 'transfer'
              : 'evaluating'
            : move.action === 'workedCorrectionThenNewItem'
              ? 'repair'
              : 'hint',
      assistedInCurrentItem: move.assistNext ? true : this.state.assistedInCurrentItem,
      priorSameErrorCount: nextSameError,
      priorDistinctIndependentSuccesses: nextIndepSuccess,
      seenSubmissionIds,
      lastMove: move,
      question: {
        ...q,
        revision: nextRevision,
        locked,
        selectedOptionId: input.optionId,
        lastResult: this.state.mockMode ? undefined : result,
        feedbackCaption: this.state.mockMode
          ? 'Answer recorded.'
          : result === 'correct'
            ? 'Bilkul sahi! Ab agla step dekho.'
            : move.action === 'workedCorrectionThenNewItem'
              ? 'Chalo isko saath mein theek karte hain, phir ek naya try karenge.'
              : 'Ek chhota clue dekho aur phir se try karo.',
      },
    };

    this.logTelemetry(`answer_${result}`);
    this.emit();
    return move;
  }

  requestHintOrConfused(type: 'hint' | 'confused'): DecisionMove {
    const q = this.state.question;
    const move = nextMove(this.toDecisionState(), {
      callId: this.state.callId,
      epoch: this.state.epoch,
      type,
      questionId: q?.questionId || 'none',
      revision: q?.revision || 0,
    });
    if (move.action === 'cueOneFeature' || move.action === 'changeExplanation') {
      this.state = {
        ...this.state,
        assistedInCurrentItem: true,
        idleHintShown: true,
        lifecycle: 'hint',
        lastMove: move,
      };
      this.emit();
    }
    return move;
  }

  showNotesRecap(topic?: string, points?: string[], example?: string): void {
    const move = nextMove(this.toDecisionState(), {
      callId: this.state.callId,
      epoch: this.state.epoch,
      type: 'notes',
    });
    const mem = loadEktaAccountMemory(this.state.accountId);
    const studied = Object.values(mem.skills);
    const recapPoints =
      points && points.length > 0
        ? points
        : studied.length > 0
          ? studied.map(
              (s) =>
                `${s.skill}: ${s.independentSuccesses} independent, ${s.assistedAttempts} assisted (${s.levelReason})`
            )
          : ['Subject + Verb + Object rule: Keep tense consistent and match singular/plural auxiliary.'];

    this.applyStepEnvelope({
      callId: this.state.callId,
      epoch: this.state.epoch,
      turnId: `notes_${Date.now()}`,
      step: {
        seq: this.state.lastSeq + 1,
        scene: 'notes',
        mode: 'replace',
        baseRevision: 0,
        layout: 'notes',
        title: topic || 'Exam Notes & Session Recap',
        say: topic
          ? `${topic} ke concise exam notes board par hain.`
          : 'Yeh rahe tumhare concise exam notes aur session recap.',
        caption: example || 'Copyable summary ready.',
        ops: recapPoints.slice(0, 6).map((pt, idx) => ['sentence', `note_${idx + 1}`, [[`n${idx + 1}`, pt]]]),
      },
    });
    this.state = {
      ...this.state,
      lifecycle: 'recap',
      lastMove: move,
    };
    this.emit();
  }

  restoreCheckpoint(): boolean {
    const mem = loadEktaAccountMemory(this.state.accountId);
    if (!mem.lastCheckpoint) return false;
    this.state = {
      ...this.state,
      scene: { ...mem.lastCheckpoint.scene, isFrozen: false },
      question: mem.lastCheckpoint.question,
      lifecycle: mem.lastCheckpoint.question ? 'waiting' : 'presenting',
    };
    this.emit();
    return true;
  }

  private gradeQuestion(
    q: ActiveQuestionState,
    optionId?: string,
    rawText?: string
  ): 'correct' | 'incorrect' {
    if (optionId && q.correctOptionId) {
      return optionId === q.correctOptionId ? 'correct' : 'incorrect';
    }
    if (rawText) {
      const norm = normalizeAnswerText(rawText);
      if (q.accept && q.accept.some((a) => normalizeAnswerText(a) === norm)) {
        return 'correct';
      }
      if (q.correctOptionId) {
        const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
        if (correctOpt && normalizeAnswerText(correctOpt.label) === norm) {
          return 'correct';
        }
      }
    }
    return 'incorrect';
  }

  private deriveTitle(layout: ClassroomBoardMode, scene: string): string {
    switch (layout) {
      case 'A':
        return 'See the Idea';
      case 'B':
        return 'Follow the Change';
      case 'C':
        return 'Repair the Error';
      case 'D':
        return 'Practise';
      case 'reading':
        return 'Reading Evidence';
      case 'vocabulary':
        return 'Word Builder';
      case 'theory':
        return 'Communication Theory';
      case 'notes':
        return 'Exam Notes';
      default:
        return scene === 'idle' ? 'Ekta Ma’am • Live Classroom' : scene;
    }
  }

  private toDecisionState() {
    return {
      enabled: this.state.enabled,
      ektaId: EKTA_PROFILE_ID,
      profileId: this.state.profileId,
      ended: this.state.ended,
      callId: this.state.callId,
      epoch: this.state.epoch,
      board: this.state.scene.layout,
      questionId: this.state.question?.questionId ?? null,
      revision: this.state.question?.revision ?? 0,
      idleHintShown: this.state.idleHintShown,
      mock: this.state.mockMode,
      locked: this.state.question?.locked ?? false,
      seenIds: this.state.seenSubmissionIds,
      assisted: this.state.assistedInCurrentItem,
      priorSameErrorCount: this.state.priorSameErrorCount,
      priorDistinctIndependentSuccesses: this.state.priorDistinctIndependentSuccesses,
      pace: this.state.pace,
    };
  }
}

/**
 * Dynamically builds a BoardStep from a real user or Ekta utterance when the LLM
 * has not yet emitted an explicit `emit_board_step` tool call, ensuring the board
 * NEVER falls back to an unrelated canned Monika example.
 */
export function buildDynamicStepFromUtterance(
  text: string,
  seq: number
): { step: BoardStep; graderMeta?: { correctOptionId?: string; accept?: string[]; skill?: string; exampleId?: string } } | null {
  const clean = text.trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();

  // Extract quoted sentence if present
  const quoteMatch = clean.match(/[“"']([^”"']{4,120})[”"']/);
  const quoted = quoteMatch ? quoteMatch[1].trim() : null;

  // Case: Question tags ("You are ready, ___?" or "tag question")
  if (lower.includes('question tag') || /,\s*(_+|blank|\?)/i.test(clean)) {
    const base = quoted || clean.replace(/\?+$/, '').trim();
    const isAre = /\bare\b/i.test(base);
    const isIs = /\bis\b/i.test(base);
    const correctLabel = isAre ? "aren't you" : isIs ? "isn't it" : "don't you";
    const opts: Array<[string, string]> = isAre
      ? [
          ['opt_1', 'are you'],
          ['opt_2', "aren't you"],
          ['opt_3', "isn't it"],
        ]
      : [
          ['opt_1', correctLabel],
          ['opt_2', isIs ? 'is it' : 'do you'],
          ['opt_3', "won't you"],
        ];
    const words = base.split(/\s+/).slice(0, 12);
    return {
      step: {
        seq,
        scene: 'tags',
        mode: 'replace',
        baseRevision: 0,
        layout: 'D',
        title: 'Question Tags',
        ruleTag: 'Positive → Negative',
        say: clean,
        caption: clean,
        ops: [
          ['sentence', 'tag_line', words.map((w, i) => [`t${i + 1}`, w])],
          ['ask', `q_tag_${seq}`, opts],
        ],
      },
      graderMeta: {
        correctOptionId: isAre ? 'opt_2' : 'opt_1',
        accept: [correctLabel],
        skill: 'tags',
        exampleId: `tag_${normalizeAnswerText(base)}`,
      },
    };
  }

  // Case: Error repair ("didn't went", "doesn't goes", "fix my sentence")
  if (/\bdidn['’]?t\s+went\b/i.test(clean) || /\bdoesn['’]?t\s+goes\b/i.test(clean)) {
    const words = (quoted || clean).split(/\s+/).slice(0, 14);
    const badIdx = words.findIndex((w) => /^(went|goes)$/i.test(w.replace(/[.,!?]/g, '')));
    const auxIdx = words.findIndex((w) => /^(didn['’]?t|doesn['’]?t)$/i.test(w));
    const fixWord = badIdx >= 0 && /went/i.test(words[badIdx]) ? 'go' : 'go';
    const ops: BoardOperation[] = [
      ['sentence', 'repair_line', words.map((w, i) => [`r${i + 1}`, w])],
    ];
    if (badIdx >= 0) {
      ops.push(['mark', `r${badIdx + 1}`, 'strike']);
      ops.push(['fix', `r${badIdx + 1}`, fixWord]);
      if (auxIdx >= 0) {
        ops.push(['link', `r${auxIdx + 1}`, `r${badIdx + 1}`, `${words[auxIdx]} + V1`]);
      }
    }
    return {
      step: {
        seq,
        scene: 'repair',
        mode: 'replace',
        baseRevision: 0,
        layout: 'C',
        title: 'Fix My Sentence',
        ruleTag: 'Auxiliary + V1',
        say: clean,
        caption: clean,
        ops,
      },
      graderMeta: {
        skill: 'correction',
        exampleId: `repair_${normalizeAnswerText(words.join(' '))}`,
      },
    };
  }

  // Case: Communication cycle / feedback / sender / receiver
  if (lower.includes('communication') || lower.includes('sender') || lower.includes('feedback')) {
    return {
      step: {
        seq,
        scene: 'cycle',
        mode: 'replace',
        baseRevision: 0,
        layout: 'A',
        title: 'Communication Cycle',
        ruleTag: 'Sender → Message → Receiver → Feedback',
        say: clean,
        caption: clean,
        ops: [
          ['icon', 'sender', 'teacher'],
          ['icon', 'receiver', 'student'],
          ['arrow', 'sender', 'receiver', 'Message'],
          ['arrow', 'receiver', 'sender', 'Feedback'],
          [
            'ask',
            `q_comm_${seq}`,
            [
              ['forward', 'Teacher to student'],
              ['back', 'Student to teacher'],
            ],
          ],
        ],
      },
      graderMeta: {
        correctOptionId: 'back',
        accept: ['student to teacher', 'feedback'],
        skill: 'communication',
        exampleId: `comm_${seq}`,
      },
    };
  }

  // Case: Visual Diagram Request / Educational Illustration (draw real diagram, not spoken prose!)
  const diagramRules: Array<{ regex: RegExp; key: string; title: string; label: string; extra?: WhiteboardStroke[] }> = [
    {
      regex: /\b(water\s*cycle|evaporation|condensation|precipitation)\b/i,
      key: 'water_cycle',
      title: 'Water Cycle',
      label: 'Evap -> Cloud -> Rain',
      extra: [
        { id: `wc_h_${seq}`, kind: 'note', color: 'indigo', x: 560, y: 150, text: '1. Evaporation', size: 'md' },
        { id: `wc_c_${seq}`, kind: 'note', color: 'coral', x: 560, y: 230, text: '2. Condensation', size: 'md' },
        { id: `wc_r_${seq}`, kind: 'note', color: 'emerald', x: 560, y: 310, text: '3. Rain', size: 'md' },
      ],
    },
    {
      regex: /\b(tense\s*timeline|past.*present.*future|tenses?\s*chart)\b/i,
      key: 'timeline',
      title: 'Tense Timeline',
      label: 'Past   Now   Future',
      extra: [
        { id: `tm_p_${seq}`, kind: 'note', color: 'coral', x: 150, y: 365, text: 'Past (V2)', size: 'md' },
        { id: `tm_n_${seq}`, kind: 'note', color: 'emerald', x: 410, y: 365, text: 'Now (V1)', size: 'md' },
        { id: `tm_f_${seq}`, kind: 'note', color: 'indigo', x: 680, y: 365, text: 'Future (will)', size: 'md' },
      ],
    },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(house|home|ghar)\b|\b(house|ghar)\s*(draw|banao)\b/i, key: 'house', title: 'House Diagram', label: 'House Sketch' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(tree|plant|ped)\b|\b(tree|ped)\s*(draw|banao)\b/i, key: 'tree', title: 'Tree Diagram', label: 'Roots -> Trunk -> Leaves' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(sun|suraj)\b/i, key: 'sun', title: 'Sun Diagram', label: 'Solar Light' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(earth|globe|world)\b/i, key: 'earth', title: 'Earth Diagram', label: 'Planet Earth' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(clock|time|ghadi)\b/i, key: 'clock', title: 'Clock', label: 'Time Practice' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(heart|dil)\b/i, key: 'heart', title: 'Heart Diagram', label: 'Heart' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(atom|molecule|science)\b/i, key: 'atom', title: 'Atom Structure', label: 'Nucleus + Orbits' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(triangle|pythagoras|geometry)\b/i, key: 'triangle', title: 'Right Triangle', label: 'a^2 + b^2 = c^2' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(chart|bar\s*graph|graph)\b/i, key: 'bar_chart', title: 'Bar Graph', label: 'Visual Comparison' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(brain|mind)\b/i, key: 'brain', title: 'Brain Diagram', label: 'Focus & Memory' },
    { regex: /\b(draw|banao|sketch|diagram)\b.*\b(flower|rose)\b/i, key: 'flower', title: 'Flower Diagram', label: 'Petals + Stem' },
  ];

  for (const rule of diagramRules) {
    if (rule.regex.test(clean)) {
      const hasRightColumnNotes = Boolean(rule.extra && rule.extra.length > 0);
      const strokes: WhiteboardStroke[] = [
        { id: `d_title_${seq}`, kind: 'note', color: 'indigo', x: 70, y: 72, text: rule.title, size: 'md' },
        {
          id: `d_fig_${seq}`,
          kind: 'diagram',
          diagramKey: rule.key,
          color: 'indigo',
          x: hasRightColumnNotes ? 290 : 490,
          y: hasRightColumnNotes ? 250 : 240,
          rx: 105,
        },
        ...(rule.extra ?? [
          { id: `d_lbl_${seq}`, kind: 'note', color: 'ink', x: 320, y: 440, text: rule.label, size: 'md' },
        ]),
      ];
      return {
        step: {
          seq,
          scene: `diagram_${rule.key}`,
          mode: 'replace',
          baseRevision: 0,
          layout: 'A',
          title: rule.title,
          say: rule.label,
          caption: rule.label,
          clearBoard: true,
          ops: [],
          strokes,
        },
        graderMeta: {
          skill: 'diagram',
          exampleId: `diag_${rule.key}_${seq}`,
        },
      };
    }
  }

  // Case: Equation / Math step (e.g. "2x + 3 = 11")
  const eqMatch = clean.match(/([0-9a-zA-Z]+\s*[+\-*/]\s*[0-9a-zA-Z]+\s*=\s*[0-9a-zA-Z]+|[0-9a-zA-Z]+\s*=\s*[0-9a-zA-Z]+)/);
  if (eqMatch) {
    const eq = eqMatch[1].replace(/\s+/g, ' ').trim();
    return {
      step: {
        seq,
        scene: 'whiteboard_eq',
        mode: 'replace',
        baseRevision: 0,
        layout: 'B',
        title: 'Live Whiteboard',
        say: eq,
        caption: eq,
        clearBoard: true,
        ops: [],
        strokes: [
          { id: `eq_w_${seq}`, kind: 'write', color: 'ink', x: 76, y: 180, text: eq, size: 'lg' },
          { id: `eq_c_${seq}`, kind: 'circle', color: 'coral', x: 190, y: 162, rx: 52, ry: 32 },
          { id: `eq_n_${seq}`, kind: 'note', color: 'indigo', x: 76, y: 290, text: eq.includes('+') ? 'Move constant to right' : 'Solve step by step', size: 'md' },
        ],
      },
      graderMeta: {
        skill: 'problem_solving',
        exampleId: `eq_${normalizeAnswerText(eq)}`,
      },
    };
  }

  // Case: Explicit Direct/Indirect, Active/Passive, OR Quoted Example ONLY
  // NEVER dump raw conversational Hinglish/English speech onto the board!
  const isConversationalFiller =
    /^(achha|accha|haan|han|okay|ok|dekho|beta|suno|listen|chalo|samjho|batao|toh|matlab|well|so\s|now\s|let'?s\s|aap|ham|hum|tum|main|mai|ji\s)/i.test(
      clean
    );

  if (quoted || (!isConversationalFiller && clean.split(/\s+/).length <= 8 && /\b(said|repaired|kicked|wrote|writes|will|would|was|were)\b/i.test(clean))) {
    const isDirectQuoteWithSpeaker = /\bsaid\b/i.test(clean) && Boolean(quoted) && clean.split(/\s+/).length <= 12;
    const targetSentence = isDirectQuoteWithSpeaker ? clean : (quoted || clean);
    const words = targetSentence.split(/\s+/).slice(0, 12);
    const ops: BoardOperation[] = [
      ['sentence', 'dyn_line', words.map((w, i) => [`w${i + 1}`, w])],
    ];
    if (words.length > 0) ops.push(['mark', 'w1', 'subject']);
    const verbIdx = words.findIndex((w, i) => i > 0 && /^(will|would|was|were|is|are|repaired|kicked|writes|wrote|am)$/i.test(w.replace(/[.,!?“”"']/g, '')));
    if (verbIdx >= 0) {
      ops.push(['mark', `w${verbIdx + 1}`, 'action']);
    }
    return {
      step: {
        seq,
        scene: 'follow_change',
        mode: 'replace',
        baseRevision: 0,
        layout: 'B',
        title: lower.includes('said') ? 'Direct → Indirect Speech' : 'Follow the Change',
        ruleTag: lower.includes('will') ? 'will → would' : undefined,
        say: targetSentence,
        caption: targetSentence,
        ops,
      },
      graderMeta: {
        skill: lower.includes('said') ? 'reportedSpeech' : 'voice',
        exampleId: `dyn_${normalizeAnswerText(targetSentence)}`,
      },
    };
  }

  return null;
}

export const ektaClassroomController = new EktaClassroomController();
