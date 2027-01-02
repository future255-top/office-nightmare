// Observe public, confirmed consequences. Never infer intent from a hand or a lost battle.
export function assess(memory,c,report={}){
 const run=c.run
 if(memory&&memory.run!==run)throw Error('run')
 const old=memory??{run,seq:0,battle:null,exposed:0,losses:0,said:[]}
 if(c.source!=='commit'||c.seq<=old.seq)return {memory:old,context:null,reason:'duplicate'}
 const m={...old,seq:c.seq,battle:c.battle}
 if(old.battle!==c.battle){m.exposed=0;m.exposedTurn=null}
 if(old.stage!==c.stage){m.losses=0;m.lost=null}
 m.stage=c.stage
 if(c.result==='loss'&&c.battle&&m.lost!==c.battle){m.losses++;m.lost=c.battle}
 const context={...c,facts:[...c.facts],revealed:[...c.revealed]}
 const result=(reason,quiet=true)=>({memory:m,context:{...context,quiet},reason})
 if(c.storyBusy||c.dialogueBusy||c.lossAdvice||c.spokenLesson)return result('occupied')
 if(c.result==='loss')return result(m.losses>=2?'repeatLoss':'loss')
 if(c.aid&&m.losses>=2)return result('helpApplied',false)
 if(report.savedOnPurpose===true)return result('saving')
 if(c.facts.includes('fullBlock'))m.exposed=0
 if(c.exposure&&m.exposedTurn!==c.exposure.turn){
  m.exposedTurn=c.exposure.turn
  m.exposed=c.exposure.unprotected?m.exposed+1:0
 }
 const issue=(id,fact)=>{
  if(m.said.includes(id))return result('alreadyExplained')
  if(fact)context.facts.push(fact)
  context.focus=id
  return result(id,false)
 }
 // Explicit, confirmed help requests or rejected actions. Never infer them from inactivity.
 if(report.confirmed===true&&report.battle===c.battle&&report.seq===c.seq&&c.battle){
  if(report.question==='fire'&&c.revealed.includes('fire'))return issue('fire')
  if(report.question==='pair'&&c.events.some(e=>e.type==='pairRules'))return issue('pair')
  if(report.rejected==='ultimateCost'&&c.ultShort)return issue('ultCost','ultUnavailable')
 }
 if(m.exposed>=2)return issue('defend','exposed')
 if(c.facts.some(x=>['cardPaid','usedUltimate','fullBlock','targetConfirmed'].includes(x)))return result('understood')
 return result('ordinary',false)
}
// A higher-priority scene may have won. Only count a tip actually displayed.
export function acknowledge(memory,c,hint){
 if(!hint||!c?.focus||hint.id!==c.focus||memory.seq!==c.seq||memory.run!==c.run)return memory
 return {...memory,said:[...new Set([...memory.said,hint.id])]}
}
