import {corporate} from './b4/corporate.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {corporateIntent,stepCorporateCard} from './b7-corporate.mjs'

// A signature describes the current announcement. It is not a prediction
// of the next turn: fire, reflection or a phase change can cancel it.
function describe(s,move){
 const intent=corporateIntent(s),{team,energy}=s.heroes
 const actor=s.lastActor===null?null:team[s.lastActor].id
 const base={move:move?[...move]:null,energy,actor}
 if(!intent)return {...base,record:null,target:null,redirected:false,force:null,shield:null}
 const [slot]=intent.target
 return {...base,record:team[intent.record].id,target:team[slot].id,
  redirected:slot!==intent.record,force:intent.force,shield:team[slot].shield}
}
export function signatureChoices(state){
 if(corporateIntent(state)?.name!==corporate.cycle[0].name)return null
 const current=describe(state,null)
 const choices=modelMoves(state).map(move=>describe(stepCorporateCard(state,move).state,move))
 return {current,choices}
}
