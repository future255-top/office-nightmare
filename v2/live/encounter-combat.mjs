import rows from './combo-data.mjs'
import {comboEffects} from '../../docs/simulations/b8-campaign/combo-effects.mjs'

const endings=new Map()
for(const [id,,...keys] of rows){
 const last=keys.at(-1)
 if(!endings.has(last))endings.set(last,[])
 endings.get(last).push({id,keys})
}

function check(move,{moves,discard}){
 if(Array.isArray(move)&&move[0]==='discard'&&discard&&move.length===2&&Array.isArray(move[1])&&
   move[1].length<=discard.maxDiscard&&new Set(move[1]).size===move[1].length&&
   move[1].every(key=>discard.eligible.includes(key)))return
 if(!Array.isArray(move)||!moves.some(m=>m.length===move.length&&m.every((x,i)=>x===move[i])))
  throw Error('Neplatný krok súboja')
}

// The fight starts from a confirmed loadout. Replay decisions, never trust
// externally supplied HP, hand, refunds, queued effects or a victory flag.
export function replayEncounter(stage,m,options,battle,moves,aid){
 if(!Array.isArray(moves))throw Error('Chýbajú akcie')
 // Mastery records trigger the once-per-turn branches and deferred effects.
 // Rebuild these only for this replay, never persist or reuse them across attempts.
 const trace=battle.deck.some(c=>c.branch)?{play:[],fire:[]}:null
 const effects=comboEffects(stage,m,endings,{energy:stage===3||stage===11?4:5,revised:true,trace})
 let announcement=m.intent(battle),legal=options(battle,announcement)
 let last=null
 for(const move of moves){
  check(move,legal)
  const {count}=effects,at=count.used.length,paid=count.refunds
  if(m.prepareEnd&&move[0]==='end')battle=m.prepareEnd(battle,move,announcement)
  // The story reaction consumes neither a card nor a combo position.
  const step=move[0]==='aurora'&&m.freeAction?{state:m.freeAction(battle)}:effects.play(battle,move)
  if(step.result&&aid==='energy'&&battle.heroes.turn===1&&step.state.outcome==='active')
   step.state.opening.e=++step.state.heroes.energy
  last={move,announcement,result:step.result,earned:count.used.slice(at),refund:count.refunds-paid}
  if(step.hits)last.hits=step.hits
  if(step.blockedCombo)last.blockedCombo=step.blockedCombo
  battle=m.advance(battle,step).state
  announcement=m.intent(battle)
  legal=options(battle,announcement)
 }
 // A deferred kill can happen after the next deal, before the next
 // player choice. Count only turns in which an action was confirmed.
 return {battle,announcement,legal,last,turns:effects.count.turns,visible:effects.visible(),found:[...new Set(effects.count.used)]}
}
