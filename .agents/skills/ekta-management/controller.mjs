// Reference policy. Host serializes inputs and owns clocks, audio and lifecycle.
// All time values in seconds. Construct a fresh instance per scoped live call.
export function classroom(call, readClock, activeBudget=1200) {
  let last=readClock(), active=0, q=null, ended=false, generation=0
  const holds=new Set(), seen=new Set()
  function tick(){
    const now=readClock(), dt=Math.max(0,now-last)
    last=Math.max(last,now)
    if(!ended&&!holds.size){
      active+=dt
      if(q&&q.started&&!q.done)q.elapsed+=dt
    }
  }
  function snapshot(){
    tick()
    return {call,active,left:Math.max(0,activeBudget-active),generation,ended,
      holds:[...holds],question:q?{...q}:null}
  }
  function send(e){
    tick()
    if(ended||e.call!==call)return null
    const result=(kind,line='')=>({kind,line,generation,call,question:q?.id})
    if(e.type==='end'){ended=true;q=null;generation++;return result('dispose')}
    if(e.type==='hold'){
      holds.add(e.reason);generation++;return result('cancelPending')
    }
    if(e.type==='release'){holds.delete(e.reason);return null}
    if(e.type==='open'){
      if(!e.id||seen.has(e.id))return null
      seen.add(e.id);generation++
      q={id:e.id,elapsed:0,due:({quick:15,grammar:35,written:90})[e.kind]??35,
        started:false,done:false,offered:false,mock:!!e.mock,quiet:!!e.quiet}
      return result('replace')
    }
    if(!q||e.id!==q.id||q.done)return null
    switch(e.type){
      case 'ready': // only after question is visible AND prompt playback is complete
        q.started=true;return null
      case 'submit':
        q.done=true;generation++;return result('gradeOnce')
      case 'extend': {
        const extra=e.seconds??30
        if(!Number.isFinite(extra)||extra<=0)return null
        if(q.mock&&e.locked)return result('showFixedDeadline')
        q.due=Math.max(q.due,q.elapsed)+extra;q.offered=false;generation++
        return result('updateBudget','Aur '+extra+' seconds. Aaram se karo.')
      }
      case 'quiet':q.quiet=true;generation++;return result('cancelPending')
      case 'poll':
        if(!q.started||q.mock||q.quiet||q.offered||holds.size||active>=activeBudget||
          q.elapsed<q.due||!e.canSpeak||e.generation!==generation)return null
        q.offered=true;return result('offer','Hint doon ya thoda aur time chahiye?')
      default:return null
    }
  }
  return {send,snapshot}
}
// Replan remaining active study time without changing a hard deadline.
// First consume slack, then trim optional examples, then practice, then recap as last resort.
export function replan(remaining,requested,recap=120,practice=300){
  const total=Math.max(0,remaining), granted=Math.min(total,Math.max(0,requested))
  const rest=total-granted, review=Math.min(rest,Math.max(0,recap))
  const drill=Math.min(rest-review,Math.max(0,practice))
  return {granted,optional:rest-review-drill,practice:drill,recap:review,shortfall:requested-granted}
}
