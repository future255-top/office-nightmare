import {dealt,finish,advance,prize,byKey,lineups,nextTeam,heroes,outcome,retryRun} from '../live/combat.mjs'
import {parties,tradable} from '../../docs/simulations/k15-rules.mjs'
import {victory,roster} from '../../docs/simulations/k29-injury.mjs'
import {rescuable,info} from './catalog.mjs'
export const steps=['01','02','03a','hydra','03b','free1','map','03c','prize1','04a','keeper','04b','free2','prize2','done']
export const films=['01','02','03a','03b','free1','map','03c','04a','04b','free2']
export const index=id=>steps.indexOf(id)
export function fresh(){return {v:21,phase:'01',route:[],rescued:[],seen:[],claims:[],run:null,elapsed:0}}
export const sequence=name=>rescuable.includes(name)?[name,...rescuable.filter(n=>n!==name)]:[]
export function choose(p,name,seed=1+Math.floor(Math.random()*1e8)){
 if(p.phase!=='02'||p.route.length||!rescuable.includes(name))return p
 return {...p,route:sequence(name),run:dealt(seed,name),elapsed:0,branch:'outro'}
}
const battle=p=>p.phase==='hydra'||p.phase==='keeper'
function valid(p){
 if(!p||p.v!==21||index(p.phase)<0||![p.route,p.rescued,p.claims,p.seen].every(Array.isArray))return false
 if(!p.route.length)return index(p.phase)<2&&!p.rescued.length&&!p.run
 const s=p.run?.s
 if(!Array.isArray(s?.hand)||!p.run.seed||!Array.isArray(s.life)||s.life.length!==3||p.route[0]!==p.run.rescue||new Set(p.route).size!==7||p.route.length!==7||!p.route.every(n=>rescuable.includes(n)))return false
 if(battle(p)&&(!!s.b!==(p.phase==='keeper')||!Number.isInteger(s.boss)||s.boss<0||!s.life.every(hp=>Number.isInteger(hp)&&hp>=0)))return false
 return p.rescued.every((n,i)=>n===p.route[i])&&p.rescued.length===Number(index(p.phase)>=index('03b'))+Number(index(p.phase)>=index('04b'))
}
const drawn=p=>battle(p)&&outcome(p.run.s)==='draw'
export const ready=p=>valid(p)&&!drawn(p)
// Repair old 0/0 saves in memory. Loading the menu must never overwrite
// either storage slot. A malformed entry can fall back to the other slot.
function restore(p){
 if(!valid(p))return null
 return drawn(p)?saveTurn(p,p.run):p
}
export function go(p,to){
 if(!steps.includes(to))throw Error('Chybná kapitola')
 return {...p,phase:to,elapsed:0,branch:null,seen:[...new Set([...p.seen,...(films.includes(p.phase)?[p.phase]:[])])]}
}
export function next(p){
 if(!films.includes(p.phase)||p.phase==='02'&&!p.route.length)return p
 return go(p,steps[index(p.phase)+1])
}
export function saveTurn(p,run){
 const stage=run.s.b?2:1
 if(p.phase!==(stage===1?'hydra':'keeper')||!p.route[stage-1]||p.route[0]!==run.rescue||p.run.seed!==run.seed)return p
 const result=outcome(run.s)
 // The board keeps its final animation. Persist a playable start instead,
 // even if the player closes the app before the retry button appears.
 if(result==='draw')return {...p,run:retryRun(run,p.pool),retry:'draw'}
 if(p.retry){p={...p};delete p.retry}
 if(result!=='win')return {...p,run}
 const resolved=stage===1?finish({...run}):run
 return go({...p,run:resolved,rescued:p.route.slice(0,stage)},stage===1?'03b':'04b')
}
export const viewed=(p,id)=>p.seen.includes(id)||p.phase===id&&p.elapsed>0
export const partyFor=(p,team)=>parties[team??p.run?.team??0].map(i=>heroes[i].name)
export const checkpoint='office-nightmares:21:campaign'
export function migrate(r){
 if(!r?.s?.hand||!r.seed||r.s.life?.length!==3||r.training||r.trialII)return null
 if(!rescuable.includes(r.rescue))return null
 const before=!!r.s.b
 let p=go(choose(go(fresh(),'02'),r.rescue,r.seed),'03a')
 p={...p,run:finish(r),rescued:before?[r.rescue]:[],phase:before?'keeper':'hydra',seen:before?films.slice(0,8):films.slice(0,3)}
 if(before){
  let k=r.prize?.slice(1),kind=r.prize?.startsWith('+')?'II':'NEW'
  if(!byKey.has(k))return null
  const swap=info(heroes[prize.owner(k)].name).deck.find(c=>!c.starter)
  p.claims=[kind==='II'?{kind,key:k}:{kind,key:swap.key,replace:k}]
 }
 if(outcome(r.s)==='win'){
  p=saveTurn(p,p.run)
  if(!before&&r.reward?.prize){
   const o=r.reward
   const award={kind:o.out?'NEW':'II',key:o.selected,replace:o.out}
   p={...p,phase:'04a',run:advance({...r}),claims:[award],seen:films.slice(0,7)}
  }
 }
 return restore(p)
}
export function readSave(storage){
 const get=k=>{try{return JSON.parse(storage.getItem(k))}catch{return null}}
 for(const k of [checkpoint,checkpoint+':backup']){
  try{
   const val=restore(get(k))
   if(val)return val
  }catch{ /* Try the backup if a legacy entry cannot be reconstructed. */ }
 }
 try{return migrate(get('office-nightmares:14:campaign'))}catch{return null}
}
export function writeSave(storage,p){
 if(!ready(p))return false
 try{let value=JSON.stringify(p);storage.setItem(checkpoint,value)
  try{storage.setItem(checkpoint+':backup',value)}catch{}
  return true
 }catch{return false}
}
export function equipment(p,i){
 let deck=prize.slotsFor(i).map(key=>({key,rank:1}))
 for(let c of p.claims){
  if(c.kind==='II')deck=deck.map(s=>s.key===c.key?{...s,rank:2}:s)
  else deck=deck.map(s=>s.key===c.replace?{key:c.key,rank:1}:s)
 }
 return deck
}
export const teams=p=>p.phase==='prize1'?lineups(p.run.reward):[p.run.team||0]
export function eligible(p,t){
 if(!teams(p).includes(t))return []
 const active=p.phase==='prize1'?[0,1,2]:parties[p.run.team||0]
 return parties[t].filter(i=>active.includes(i))
}
export function offers(p,t,i){
 if(!eligible(p,t).includes(i))return []
 const eq=equipment(p,i)
 const list=eq.filter(c=>c.rank===1).map(c=>({kind:'II',key:c.key}))
 let exchange=info(heroes[i].name).deck.find(c=>!c.starter)
 if(!eq.some(c=>c.key===exchange.key)&&eq.some(c=>tradable(c.key)))list.push({kind:'NEW',key:exchange.key})
 return list
}
export function changeable(p,key){return equipment(p,prize.owner(key)).filter(s=>tradable(s.key))}
export function commitReward(p,t,decision){
 const first=p.phase==='prize1'
 if((!first&&p.phase!=='prize2')||p.claims.length!==(first?0:1)||!decision||!teams(p).includes(t))return p
 const {kind,key,replace}=decision
 const i=prize.owner(key)
 if(!offers(p,t,i).some(d=>d.key===key&&d.kind===kind))return p
 if(kind==='NEW'&&!changeable(p,key).some(c=>c.key===replace)||kind==='II'&&replace)return p
 let run=p.run,claims=[...p.claims,{kind,key,replace}]
 if(first){
  const r={...p.run.reward,selected:null,filter:i,team:t,page:0,options:undefined,out:null,replacing:false}
  let choice=prize.act(r,'select',key)
  if(kind==='NEW')choice=prize.act(prize.act(choice,'replace'),'remove',replace)
  choice=prize.act(choice,'confirm')
  if(!choice.prize)return p
  let locked=nextTeam(choice)
  run=advance({...run,reward:choice})
  return go({...p,claims,run,pool:locked.pool},'04a')
 }
 const pool=p.pool??[...roster(),...(p.route[0]==='Elixir'?[{max:34,hp:34,wound:false}]:[])]
 const result=victory(2,pool,parties[t],run.s.life,p.route[1]==='Elixir'?[34]:[])
 return go({...p,claims,pool:result.pool},'done')
}
