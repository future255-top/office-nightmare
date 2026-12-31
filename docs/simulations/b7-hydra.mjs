// Standalone first fight. The replay input contains decisions, never a deck,
// a prediction or a client save. Only the shuffle comes from the v21 arena.
import {FIRST_RESCUES} from './b1-routes.mjs'
import {begin} from './b3-abilities.mjs'
import * as hydra from './b4/hydra.mjs'
import {party,initialDeal,stepTrio} from './b7-trio.mjs'

export const rules='B7.1a/hydra/v21/1'

export function startHydra(seed){
 if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff)throw Error('Neplatné číslo rozdania')
 const boss=hydra.hydra.maxHp
 const heroes=begin(party,{boss,maxBoss:boss})
 const opening={turn:1,boss,before:boss,life:heroes.team.map(h=>h.hp),weak:false,ward:0}
 return {...initialDeal(seed,heroes),opening,outcome:'active'}
}

export function hydraIntent(state,model=hydra){
 if(state.outcome!=='active')return null
 return model.intent({...state.opening,boss:state.heroes.boss})
}

export function stepHydra(state,move,model=hydra){
 const {state:next,result}=stepTrio(state,move,model)
 return {state:next,result}
}

// A prefix is a valid replay. Continue it with stepHydra or replay the
// extended sequence from the same seed. No client or strategy is consulted.
export function replayHydra(record,model=hydra){
 if(record?.rules!==rules||!FIRST_RESCUES.includes(record.rescue)||!Array.isArray(record.moves)||
    Object.keys(record).some(k=>!['rules','rescue','seed','moves'].includes(k)))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 const initial=startHydra(record.seed),steps=[]
 let state=initial
 for(const move of record.moves){
  try{
   const step=stepHydra(state,move,model)
   steps.push(step)
   state=step.state
  }catch(cause){
   throw new Error('Rozdanie '+record.seed+' · ťah '+state.heroes.turn+' · akcia '+(steps.length+1),{cause})
  }
 }
 return {initial,steps,final:state,rescue:record.rescue}
}
