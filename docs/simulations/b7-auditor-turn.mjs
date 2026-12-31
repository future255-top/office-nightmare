import {decisions} from './b7-model-turn.mjs'
import {compareAuditor} from './b7-auditor-options.mjs'
import {replayAuditorAttempts} from './b7-auditor-retry.mjs'
import {inspectHand} from './b7-auditor-history.mjs'
import {previewAuditorSequence,compareAuditorFightOrders} from './b7-auditor-orders.mjs'

const {turn,confirm}=decisions(replayAuditorAttempts,compareAuditor)
export {turn as auditorTurn,confirm as confirmAuditorMove}

// A plan is disposable. It reads the current paid attempt once, shares
// the normal confirmation cursor and never creates a command of its own.
export function auditorPlan(record,moves=[]){
 const plan=decisions(replayAuditorAttempts,state=>{
  if(!Array.isArray(moves))throw Error('Neplatný postup')
  const history=inspectHand(state),baseline=previewAuditorSequence(state)
  if(moves.length<2){
   const choices=moves.length?[previewAuditorSequence(state,moves)]:[]
   return {history,baseline,choices,unavailable:0}
  }
  const {legal,unavailable}=compareAuditorFightOrders(state,moves)
  return {history,baseline,choices:legal,unavailable}
 })
 return {history:null,unavailable:0,...plan.turn(record)}
}
