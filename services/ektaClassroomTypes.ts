export type ClassroomBoardMode =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'reading'
  | 'vocabulary'
  | 'theory'
  | 'notes'
  | 'simple';

export type ClassroomLifecycleState =
  | 'listening'
  | 'planning'
  | 'presenting'
  | 'waiting'
  | 'evaluating'
  | 'hint'
  | 'repair'
  | 'transfer'
  | 'recap';

export type ClassroomPace = 'normal' | 'fast';

export type LocalIconKey =
  | 'teacher'
  | 'student'
  | 'message'
  | 'phone'
  | 'book'
  | 'ball'
  | 'calendar'
  | 'clock'
  | 'barrier'
  | 'pencil'
  | 'question'
  | 'feedback';

export type TokenPair = [tokenId: string, text: string];
export type OptionPair = [optionId: string, label: string];

export type MarkKind =
  | 'subject'
  | 'action'
  | 'emphasis'
  | 'strike'
  | 'circle'
  | 'underline'
  | 'focus';

export type BoardOperation =
  | ['sentence', string, TokenPair[]]
  | ['mark', string, MarkKind]
  | ['link', string, string, string]
  | ['fix', string, string]
  | ['icon', string, LocalIconKey]
  | ['arrow', string, string, string]
  | ['ask', string, OptionPair[]]
  | ['focus', string];

export interface WhiteboardPoint {
  x: number; // 0..1000 normalized canvas width
  y: number; // 0..1000 normalized canvas height
}

export type WhiteboardInkColor = 'ink' | 'indigo' | 'coral' | 'emerald' | 'amber';

export interface WhiteboardStroke {
  id: string;
  kind: 'write' | 'note' | 'circle' | 'underline' | 'strike' | 'arrow' | 'path' | 'diagram';
  color?: WhiteboardInkColor;
  x?: number;
  y?: number;
  x2?: number;
  y2?: number;
  rx?: number;
  ry?: number;
  text?: string;
  diagramKey?: string;
  size?: 'sm' | 'md' | 'lg';
  points?: WhiteboardPoint[];
  strokeWidth?: number;
}

export interface BoardStep {
  seq: number;
  scene: string;
  mode: 'replace' | 'patch';
  baseRevision: number;
  layout?: ClassroomBoardMode;
  audioCue?: string;
  say: string;
  caption?: string;
  ops: BoardOperation[];
  strokes?: WhiteboardStroke[];
  clearBoard?: boolean;
  hintText?: string;
  ruleTag?: string;
  title?: string;
}

export interface StepEnvelope {
  callId: string;
  epoch: number;
  turnId: string;
  step: BoardStep;
}

export interface ActiveQuestionState {
  questionId: string;
  revision: number;
  options: Array<{ id: string; label: string }>;
  correctOptionId?: string;
  accept?: string[];
  hintText?: string;
  locked: boolean;
  selectedOptionId?: string;
  lastResult?: 'correct' | 'incorrect' | 'unclear';
  feedbackCaption?: string;
}

export interface RenderedSentence {
  id: string;
  tokens: Array<{
    id: string;
    text: string;
    marks: MarkKind[];
    fixText?: string;
  }>;
}

export interface RenderedLink {
  fromId: string;
  toId: string;
  label: string;
}

export interface RenderedIcon {
  id: string;
  key: LocalIconKey;
}

export interface RenderedArrow {
  fromId: string;
  toId: string;
  label: string;
}

export interface RenderedScene {
  layout: ClassroomBoardMode;
  sceneName: string;
  title: string;
  ruleTag?: string;
  revision: number;
  sentences: RenderedSentence[];
  links: RenderedLink[];
  icons: RenderedIcon[];
  arrows: RenderedArrow[];
  strokes: WhiteboardStroke[];
  focusedId: string | null;
  caption: string;
  hintText?: string;
  isFrozen: boolean;
  isMock: boolean;
  pace: ClassroomPace;
  notesContent?: {
    definition: string;
    points: string[];
    example: string;
    skill: string;
  };
}

export interface DecisionState {
  enabled: boolean;
  ektaId: string;
  profileId: string;
  ended: boolean;
  callId: string;
  epoch: number;
  board: ClassroomBoardMode;
  questionId: string | null;
  revision: number;
  idleHintShown: boolean;
  mock: boolean;
  locked: boolean;
  seenIds: string[];
  assisted: boolean;
  priorSameErrorCount: number;
  priorDistinctIndependentSuccesses: number;
  pace: ClassroomPace;
}

export type DecisionEvent =
  | { callId: string; epoch: number; type: 'end' }
  | { callId: string; epoch: number; type: 'pause' | 'speechStart' }
  | { callId: string; epoch: number; type: 'resume' }
  | { callId: string; epoch: number; type: 'partial' }
  | { callId: string; epoch: number; type: 'newExample'; layout?: ClassroomBoardMode }
  | { callId: string; epoch: number; type: 'why'; anchor?: string }
  | { callId: string; epoch: number; type: 'notes' }
  | { callId: string; epoch: number; type: 'fast' }
  | { callId: string; epoch: number; type: 'teach'; skill: string }
  | { callId: string; epoch: number; type: 'idle'; questionId: string; revision: number }
  | { callId: string; epoch: number; type: 'hint' | 'confused'; questionId: string; revision: number }
  | {
      callId: string;
      epoch: number;
      type: 'answer';
      questionId: string;
      revision: number;
      submissionId: string;
      unclear?: boolean;
      result?: 'correct' | 'incorrect' | 'unclear';
      newApplication?: boolean;
    };

export interface DecisionMove {
  action: string;
  board: ClassroomBoardMode | null;
  score: 'unchanged' | 'correct' | 'incorrect' | 'unclear';
  cancel?: boolean;
  anchor?: string;
  pace?: ClassroomPace;
  assisted?: boolean;
  assistNext?: boolean;
  submissionId?: string;
}

export interface StudyTimeBudget {
  totalMinutes: number | null;
  elapsedActiveSeconds: number;
  paused: boolean;
  recallMinutes: number;
  workedMinutes: number;
  practiceMinutes: number;
  recapMinutes: number;
}

export interface EktaSkillRecord {
  skill: string;
  exposures: number;
  independentAttempts: number;
  independentSuccesses: number;
  assistedAttempts: number;
  distinctExampleIds: string[];
  currentErrorPattern?: string;
  levelReason: string;
  lastSeenAt: number;
  nextReviewAt?: number;
  resumeAnchor?: string;
}

export interface EktaAccountMemory {
  accountId: string;
  tutorId: string;
  skills: Record<string, EktaSkillRecord>;
  lastCheckpoint?: {
    scene: RenderedScene;
    question: ActiveQuestionState | null;
    savedAt: number;
  };
  history: Array<{
    id: string;
    title: string;
    layout: ClassroomBoardMode;
    timestamp: number;
    scene: RenderedScene;
  }>;
}
