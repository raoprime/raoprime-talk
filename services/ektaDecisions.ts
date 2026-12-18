import type {
  ClassroomBoardMode,
  DecisionEvent,
  DecisionMove,
  DecisionState,
} from './ektaClassroomTypes.ts';

const SKILL_BOARD_MAP: Record<string, ClassroomBoardMode> = {
  process: 'A',
  communication: 'A',
  barriers: 'A',
  voice: 'B',
  reportedSpeech: 'B',
  tense: 'B',
  correction: 'C',
  repair: 'C',
  reading: 'reading',
  affix: 'vocabulary',
  vocabulary: 'vocabulary',
  theory: 'theory',
  examAnswer: 'notes',
  tags: 'D',
};

/**
 * Pure adaptive teaching policy ported from references/decisions.mjs.
 * Host verifies callId/epoch/questionId/revision/submissionId before applying effects.
 */
export function nextMove(s: DecisionState, e: DecisionEvent): DecisionMove {
  const move = (
    action: string,
    board: ClassroomBoardMode | null = s.board,
    extra: Partial<DecisionMove> = {}
  ): DecisionMove => ({
    action,
    board,
    score: 'unchanged',
    ...extra,
  });

  if (!s.enabled || !s.ektaId || s.profileId !== s.ektaId) return move('host');
  if (s.ended || e.callId !== s.callId || e.epoch !== s.epoch) return move('ignore');
  if (e.type === 'end') return move('dispose', null, { cancel: true });
  if (e.type === 'pause') return move('freeze', s.board, { cancel: true });
  if (e.type === 'speechStart') return move('freeze', s.board, { cancel: true });
  if (e.type === 'resume') return move('resumeCheckpoint');
  if (e.type === 'partial') return move('captionOnly');
  if (e.type === 'newExample') {
    return move('replaceExample', e.layout || 'B', { cancel: true });
  }
  if (e.type === 'why') return move('focusAnchor', s.board, { anchor: e.anchor });
  if (e.type === 'notes') return move('recap', 'notes');
  if (e.type === 'fast') return move('shorten', s.board, { pace: 'fast' });
  if (e.type === 'teach') {
    const mapped = Object.prototype.hasOwnProperty.call(SKILL_BOARD_MAP, e.skill)
      ? SKILL_BOARD_MAP[e.skill]
      : 'simple';
    return move('model', mapped);
  }

  if (e.type !== 'idle' && e.type !== 'hint' && e.type !== 'confused' && e.type !== 'answer') {
    return move('ignore');
  }
  if (!s.questionId || e.questionId !== s.questionId || e.revision !== s.revision) {
    return move('ignore');
  }

  if (e.type === 'idle') {
    return move(s.idleHintShown || s.mock ? 'wait' : 'offerHelp');
  }

  if (e.type === 'hint' || e.type === 'confused') {
    if (s.mock) return move('offerExitMock');
    return e.type === 'confused'
      ? move('changeExplanation', s.board === 'A' ? 'B' : 'A', { assisted: true })
      : move('cueOneFeature', s.board, { assisted: true });
  }

  if (
    e.type !== 'answer' ||
    !e.submissionId ||
    s.locked ||
    s.seenIds.includes(e.submissionId)
  ) {
    return move('ignore');
  }

  if (e.unclear) return move('confirmWord');
  if (s.mock) {
    return move('recordHidden', s.board, { submissionId: e.submissionId });
  }
  if (e.result !== 'correct' && e.result !== 'incorrect') {
    return move('confirmWord');
  }

  const evidence: Partial<DecisionMove> = {
    score: e.result,
    assisted: Boolean(s.assisted),
    submissionId: e.submissionId,
  };

  if (e.result === 'incorrect') {
    if (s.priorSameErrorCount >= 1 || s.pace === 'fast') {
      return move('workedCorrectionThenNewItem', 'C', evidence);
    }
    return move('targetedHintThenRetry', s.board, { ...evidence, assistNext: true });
  }

  if (s.assisted) {
    return move('freshUnaidedItem', 'D', evidence);
  }

  if (s.priorDistinctIndependentSuccesses >= 1 && e.newApplication) {
    return move('advanceAndScheduleRecall', s.board, evidence);
  }

  return move('varyOneFeature', 'D', evidence);
}
