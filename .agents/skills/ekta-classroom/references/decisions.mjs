// Pure reference policy. Port to the current app language. No SDK or network required.
// The host verifies events, computes streaks from distinct examples and applies effects.
export function nextMove(s, e) {
  const move = (action, board = s.board, extra = {}) =>
    ({ action, board, score: 'unchanged', ...extra })
  if (!s.enabled || !s.ektaId || s.profileId !== s.ektaId) return move('host')
  if (s.ended || e.callId !== s.callId || e.epoch !== s.epoch) return move('ignore')
  if (e.type === 'end') return move('dispose', null, {cancel:true})
  if (['pause','speechStart'].includes(e.type)) return move('freeze', s.board, {cancel:true})
  if (e.type === 'resume') return move('resumeCheckpoint')
  if (e.type === 'partial') return move('captionOnly')
  if (e.type === 'newExample') return move('replaceExample', e.layout || 'B', {cancel:true})
  if (e.type === 'why') return move('focusAnchor', s.board, {anchor:e.anchor})
  if (e.type === 'notes') return move('recap','notes')
  if (e.type === 'fast') return move('shorten', s.board, {pace:'fast'})
  if (e.type === 'teach') {
    const map = {process:'A', voice:'B', reportedSpeech:'B', reading:'passage',
      tense:'B', affix:'pieces', examAnswer:'notes', tags:'D'}
    return move('model', Object.hasOwn(map,e.skill) ? map[e.skill] : 'simple')
  }
  if (!s.questionId || e.questionId !== s.questionId || e.revision !== s.revision)
    return move('ignore')
  if (e.type === 'idle') return move(s.idleHintShown || s.mock ? 'wait':'offerHelp')
  if (e.type === 'hint' || e.type === 'confused') {
    if (s.mock) return move('offerExitMock')
    return e.type === 'confused' ? move('changeExplanation', s.board==='A'?'B':'A',
      {assisted:true}) : move('cueOneFeature',s.board,{assisted:true})
  }
  if (e.type !== 'answer' || !e.submissionId || s.locked ||
      s.seenIds?.includes(e.submissionId)) return move('ignore')
  if (e.unclear) return move('confirmWord')
  if (s.mock) return move('recordHidden',s.board,{submissionId:e.submissionId})
  if (!['correct','incorrect'].includes(e.result)) return move('confirmWord')
  const evidence = {score:e.result, assisted:!!s.assisted, submissionId:e.submissionId}
  if (e.result === 'incorrect') {
    if (s.priorSameErrorCount >= 1 || s.pace === 'fast')
      return move('workedCorrectionThenNewItem','C',evidence)
    return move('targetedHintThenRetry',s.board,{...evidence,assistNext:true})
  }
  if (s.assisted) return move('freshUnaidedItem','D',evidence)
  if (s.priorDistinctIndependentSuccesses >= 1 && e.newApplication)
    return move('advanceAndScheduleRecall',s.board,evidence)
  return move('varyOneFeature','D',evidence)
}

