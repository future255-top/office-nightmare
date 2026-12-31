import {auditorIntent,stepAuditorCard} from './b7-auditor.mjs'
import {modelMoves} from './b7-model-moves.mjs'

// A repeat and a new finding differ at the cap. A repeated action from
// last turn can still be a distinct ability for this turn's evidence.
export function inspectAbility(state,move){
 const {state:after}=stepAuditorCard(state,move)
 const before=auditorIntent(state),next=auditorIntent(after)
 const {owner,key}=after.actions.at(-1)
 const i=before.recent.lastIndexOf(key)
 const distance=i===-1?null:before.recent.length-i
 return {
  move:[...move],owner,distance,
  source:distance===null?null:distance>state.actions.length?'earlier-turn':'current-turn',
  distinctHere:!state.actions.some(a=>a.key===key),
  added:next?next.findings-before.findings:0,
  findings:next?.findings??null,
  forceChange:next?next.force-before.force:null,
  needed:next?.needed??null,
  stripped:next?.stripped.slice()??null,
  endsFight:!next
 }
}

export function inspectHand(state){
 const intent=auditorIntent(state)
 if(!intent)return null
 return {recent:intent.recent.slice(),findings:intent.findings,needed:intent.needed,
  options:modelMoves(state).map(m=>inspectAbility(state,m))}
}
