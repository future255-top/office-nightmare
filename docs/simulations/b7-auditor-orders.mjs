import {isDeepStrictEqual as same} from 'node:util'
import {modelMoves} from './b7-model-moves.mjs'
import {stepAuditorCycle} from './b7-auditor.mjs'

// Compare the same two or three decisions with targets fixed. This is a
// one-turn diagnostic. Never use a preview to confirm or queue a move.
const pairs=[[0,1],[1,0]]
const triples=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]

function trial(initial,order){
 let state=initial
 for(const move of order){
  if(state.outcome!=='active'||!modelMoves(state).some(m=>same(m,move)))return null
  state=stepAuditorCycle(state,move).state
 }
 const {state:after,result}=state.outcome==='active'?stepAuditorCycle(state,['end']):{state,result:null}
 const strike=result?.strike
 return {
  moves:order.map(m=>[...m]),energy:state.heroes.energy,boss:after.heroes.boss,
  outcome:after.outcome,force:strike?.force??null,findings:strike?.findings??null,
  needed:strike?.needed??null,stripped:result?.stripped??[0,0,0],
  hp:after.heroes.team.map(t=>t.hp),loss:result?.loss??[0,0,0]
 }
}

export function compareAuditorOrders(s,moves){
 if(s.outcome!=='active'||s.heroes.turn>3)throw Error('Mimo prvého cyklu')
 if(!Array.isArray(moves)||![2,3].includes(moves.length)||
  ![...moves].every(m=>Array.isArray(m)&&typeof m[0]==='string'&&
   (s.heroes.hand.includes(m[0])||/^![012]$/.test(m[0])))||
  new Set(moves.map(m=>m[0])).size!==moves.length)throw Error('Vyber dve alebo tri odlišné akcie z ruky alebo ulti')
 const orders=moves.length===2?pairs:triples
 const legal=orders.map(ids=>trial(s,ids.map(i=>moves[i]))).filter(Boolean)
 if(!legal.length)throw Error('Žiadne poradie sa nedá zahrať')
 return {legal,unavailable:orders.length-legal.length}
}
