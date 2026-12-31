import {isDeepStrictEqual as same} from 'node:util'
import {modelMoves} from './b7-model-moves.mjs'
import {stepAuditorFight} from './b7-auditor.mjs'
import {forecastAuditor} from './b7-auditor-options.mjs'

// Compare the same two or three decisions with targets fixed. This is a
// one-turn diagnostic. Never use a preview to confirm or queue a move.
const pairs=[[0,1],[1,0]]
const triples=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]

function validate(s,moves){
 if(s.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!Array.isArray(moves)||moves.length>3||
  ![...moves].every(m=>Array.isArray(m)&&typeof m[0]==='string'&&
   (s.heroes.hand.includes(m[0])||/^![012]$/.test(m[0])))||
  new Set(moves.map(m=>m[0])).size!==moves.length)throw Error('Neplatný výber akcií')
}

// Play just the prefix. The common forecast performs the final chosen
// action and the response once, including lethal fire and reflection.
function trial(initial,order){
 let state=initial
 for(const [i,move] of order.entries()){
  if(state.outcome!=='active'||!modelMoves(state).some(m=>same(m,move)))return null
  if(i<order.length-1)state=stepAuditorFight(state,move).state
 }
 const f=forecastAuditor(state,order.at(-1))
 const {strike}=f
 return {
  moves:order.map(m=>[...m]),energy:f.energyAfterAction,boss:f.boss,
  outcome:f.outcome,force:strike?.force??null,findings:strike?.findings??null,
  needed:strike?.needed??null,stripped:f.stripped,
  hp:f.team.map(t=>t.hp),loss:f.team.map(t=>t.lost),
  finish:f.finish,blocked:f.team.map(t=>t.blocked),counter:f.counter,tick:f.tick,
  nextFindings:f.nextFindings,nextRecent:f.nextRecent,nextEnergy:f.next?.energy??null
 }
}

export function previewAuditorSequence(s,moves=[]){
 validate(s,moves)
 const result=trial(s,moves)
 if(!result)throw Error('Postup sa nedá dokončiť')
 return result
}
export function compareAuditorFightOrders(s,moves){
 validate(s,moves)
 if(moves.length<2)throw Error('Vyber dve alebo tri odlišné akcie')
 const orders=moves.length===2?pairs:triples
 const legal=orders.map(ids=>trial(s,ids.map(i=>moves[i]))).filter(Boolean)
 if(!legal.length)throw Error('Žiadne poradie sa nedá zahrať')
 return {legal,unavailable:orders.length-legal.length}
}

export function compareAuditorOrders(s,moves){
 if(s.outcome!=='active'||s.heroes.turn>3)throw Error('Mimo prvého cyklu')
 const {legal,unavailable}=compareAuditorFightOrders(s,moves)
 return {legal:legal.map(({moves,energy,boss,outcome,force,findings,needed,stripped,hp,loss})=>
  ({moves,energy,boss,outcome,force,findings,needed,stripped,hp,loss})),unavailable}
}
