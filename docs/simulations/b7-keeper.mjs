// Replay from Hydra decisions and a confirmed upgrade or swap. No live
// client, stored combat state, strategy, or second recovery during a retry.
import {isDeepStrictEqual as same} from 'node:util'
import {startKeeper} from './b7-keeper-entry.mjs'
import {party,stepTrio,trioCard} from './b7-trio.mjs'
import * as keeper from './b4/keeper.mjs'

export const rules='B7.1e/keeper/v21/1'
const original='B7.1c/keeper/v21/1',swaps='B7.1d/keeper/v21/1'

export function startKeeperFight(record){
 return keeperBattle(startKeeper(record))
}

export function keeperBattle({reward,first}){
 if(reward.kind==='NEW')return {...first,upgrade:null,swap:reward,lastActor:null}
 return {...first,upgrade:reward.key,lastActor:null}
}

const effects=state=>({
 lastActor:state.lastActor,
 redirect:state.redirect??null,
 weakPower:trioCard('w',state.upgrade).value
})

export function keeperIntent(state,model=keeper){
 if(state.outcome!=='active')return null
 const {opening,heroes}=state
 // Phase and the initial pressure target stay locked for this turn.
 // Remaining energy and the last caster can still change the announcement.
 return model.intent({...opening,boss:heroes.boss,e:heroes.energy},effects(state))
}

export function stepKeeper(state,move,model=keeper){
 const {state:next,result,actor=null}=stepTrio(state,move,model,state.upgrade,effects(state))
 // A fresh deal clears turn effects, but the reward belongs to the battle.
 const battle={...next,upgrade:state.upgrade,lastActor:actor}
 if(state.swap)battle.swap={...state.swap}
 return {state:battle,result}
}

export function replayKeeper(record,model=keeper){
 if(![rules,original,swaps].includes(record?.rules)||!Array.isArray(record.moves)||
    (record.rules!==rules&&!same(record.entry?.team,party))||
    (record.rules===original&&record.entry?.reward?.kind!=='II')||
    !same(Object.keys(record).sort(),['entry','moves','rules']))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 const initial=startKeeperFight(record.entry),steps=[]
 let state=initial
 for(const move of record.moves){
  try{
   const step=stepKeeper(state,move,model)
   steps.push(step)
   state=step.state
  }catch(cause){
   throw new Error('Keeper '+record.entry.hydra.seed+' · ťah '+state.heroes.turn+' · akcia '+(steps.length+1),{cause})
  }
 }
 return {initial,steps,final:state}
}
