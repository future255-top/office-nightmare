import {corporate} from './b4/corporate.mjs'
import {modelMoves} from './b7-model-moves.mjs'
import {corporateIntent,stepCorporateCycle} from './b7-corporate.mjs'

const end=['end']
function finish(s,moves){
 const {state:after,result:r}=s.outcome==='active'?stepCorporateCycle(s,end):{state:s}
 const strike=r?.strike,opening=after.opening
 return {moves:moves.map(m=>[...m]),energy:s.heroes.energy,charge:s.heroes.charge,
  outcome:after.outcome,boss:after.heroes.boss,ward:after.heroes.ward,
  hp:after.heroes.team.map(t=>t.hp),loss:r?.loss??[0,0,0],target:strike?.target??[],
  spread:strike?.spread??false,force:strike?.force??null,
  tick:r?.tick??0,missing:strike?.missing??null,interrupted:r?.interrupted??null,
  nextKpi:opening?.kpi??null,nextEnergy:opening?after.heroes.energy:null}
}

// A comparison of the last available action against stopping now.
// Spend the real cost, including a discount or an ultimate, before comparing.
export function compareRisk(s){
 if(s.heroes.turn!==2||corporateIntent(s)?.name!==corporate.cycle[1].name)return null
 const baseline=finish(s,[])
 return {baseline,choices:modelMoves(s).map(move=>{
  const result=finish(stepCorporateCycle(s,move).state,[move])
  return {...result,changesToArea:!baseline.spread&&result.spread,
   hpDelta:result.hp.map((n,i)=>n-baseline.hp[i])}
 })}
}

// Find interruptions using at most two currently visible decisions. A
// drawn card cannot be named or used as a redraw target by the search.
// A terminal outcome takes precedence over an interrupted protocol.
export function protocolOptions(s){
 if(s.heroes.turn!==3||!corporateIntent(s)?.fortify)return null
 const baseline=finish(s,[]),interruptions=[],wins=[]
 const visible=new Set(s.heroes.hand)
 let checked=0
 function visit(state,moves){
  for(const action of modelMoves(state)){
   const [key,target]=action
   if(!key.startsWith('!')&&!visible.has(key))continue
   if(typeof target==='string'&&!visible.has(target))continue
   const after=stepCorporateCycle(state,action).state
   const path=[...moves,action],result=finish(after,path)
   checked++
   if(result.outcome==='win')wins.push(result)
   else if(result.interrupted)interruptions.push(result)
   else if(path.length<2&&after.outcome==='active')visit(after,path)
  }
 }
 if(!baseline.interrupted&&baseline.outcome==='active')visit(s,[])
 return {baseline,checked,interruptions,wins}
}
