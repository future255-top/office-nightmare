import {inboxRules} from './inbox-rules.mjs'
import rows from './combo-data.mjs'
import {comboEffects} from '../../docs/simulations/b8-campaign/combo-effects.mjs'
import {modelMoves} from '../../docs/simulations/b7-model-moves.mjs'

const endings=new Map()
for(const [id,,...keys] of rows){
 const last=keys.at(-1)
 if(!endings.has(last))endings.set(last,[])
 endings.get(last).push({id,keys})
}

function options(battle,plan){
 if(!plan)return {moves:[],discard:null}
 const {eligible,maxDiscard}=plan.hand
 const discard=battle.removed===null&&maxDiscard?{eligible:eligible.slice(),maxDiscard}:null
 // Only immediate legal moves. No combo hints, no access to the next deal.
 return {moves:[...modelMoves(battle),['end']],discard}
}
function check(move,{moves,discard}){
 if(Array.isArray(move)&&move[0]==='discard'&&discard&&move.length===2&&Array.isArray(move[1])&&
   move[1].length<=discard.maxDiscard&&new Set(move[1]).size===move[1].length&&
   move[1].every(key=>discard.eligible.includes(key)))return
 if(!Array.isArray(move)||!moves.some(m=>m.length===move.length&&m.every((x,i)=>x===move[i])))
  throw Error('Neplatný krok Inboxu')
}

// The fight starts from a confirmed loadout. Replay decisions, never trust
// externally supplied HP, hand, refunds, queued effects or a victory flag.
export function replayInbox(battle,difficulty,seed,moves,aid='none'){
 if(!Array.isArray(moves))throw Error('Chýbajú akcie')
 const m=inboxRules(difficulty,seed)
 const effects=comboEffects(3,m,endings,{energy:4,revised:true})
 let announcement=m.intent(battle),legal=options(battle,announcement)
 let last=null
 for(const move of moves){
  check(move,legal)
  const {count}=effects,at=count.used.length,paid=count.refunds
  const step=effects.play(battle,move)
  if(step.result&&aid==='energy'&&battle.heroes.turn===1&&step.state.outcome==='active')
   step.state.opening.e=++step.state.heroes.energy
  last={move,announcement,result:step.result,earned:count.used.slice(at),refund:count.refunds-paid}
  battle=m.advance(battle,step).state
  announcement=m.intent(battle)
  legal=options(battle,announcement)
 }
 return {battle,announcement,legal,last,visible:effects.visible(),found:[...new Set(effects.count.used)]}
}
