import {inboxRules} from './inbox-rules.mjs'
import {replayEncounter} from './encounter-combat.mjs'
import {modelMoves} from '../../docs/simulations/b7-model-moves.mjs'

function options(battle,plan){
 if(!plan)return {moves:[],discard:null}
 const {eligible,maxDiscard}=plan.hand
 const discard=battle.removed===null&&maxDiscard?{eligible:eligible.slice(),maxDiscard}:null
 // Only immediate legal moves. No combo hints, no access to the next deal.
 return {moves:[...modelMoves(battle),['end']],discard}
}
export function replayInbox(battle,difficulty,seed,moves,aid='none'){
 return replayEncounter(3,inboxRules(difficulty,seed),options,battle,moves,aid)
}
