// B8.2c acceptance on both Hydra samples. Replay D2 moves in the unmodified
// v21 engine. Only availability probes see a reset team limit. Never cast twice.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {action,context,dealt,outcome,usable} from '../../v2/live/combat.mjs'
import {parts,planRange} from './b8-batches/batches.mjs'
import {openMeasurement} from './b8-batches/checkpoints.mjs'
import {analyzeTiming} from './b8-ulti-timing/timing.mjs'
import {compareTiming} from './b8-ulti-timing/compare-timing.mjs'

const party=['aegis','chronos','ember']
const strategies=['beginner','attacker','defender','average','experienced','expert']

function replay(row,seed,id){
 const {record}=row,label=id+' / '+seed
 assert.deepEqual([record.seed,record.rescue,row.strategy],[seed,'elixir',id],label)
 const run=dealt(seed,'Elixir'),ctx=context(run),cap=ctx.a.cap
 assert.equal(cap,6)
 const ready=s=>party.filter((hero,i)=>usable(ctx,s,'!'+i))
 const canPlay=s=>s.hand.some(k=>usable(ctx,s,k))
 const offered=new Set()
 let s=run.s,charged=null,first=null,used=null,opportunities=0
 let paid=0,full=null,again=null
 for(const [i,move] of record.moves.entries()){
  const [key,aim]=move
  const moment=state=>({index:i+1,turn:state.turn,energy:state.e,charge:state.charge,
   eligibleHeroes:ready(state),move})
  const probe=state=>moment({...state,charge:cap,fired:0})
  if(ready(s).length){
   offered.add(s.turn)
   opportunities++
   first??={...moment(s),cardAvailable:canPlay(s)}
  }
  if(full&&!again){
   const check=probe(s)
   if(check.eligibleHeroes.length)again={...check,cardAvailable:canPlay(s)}
   else assert.ok(s.e<2,label)
  }
  const next=action(ctx,s,key,aim)
  assert.ok(next,label+' / '+(i+1))
  if(key.startsWith('!')){
   assert.equal(used,null,label)
   used={...moment(s),owner:party[next.owner]}
  }else if(s.fired&&key!=='end'){
   paid+=ctx.a.cost(key)
   if(paid>=cap)full??=probe(next.after)
  }
  s=next.after
  if(s.charge===cap)charged??=moment(s)
 }
 assert.deepEqual([outcome(s),s.turn,s.life,s.boss],['win',row.turns,row.life,0],label)
 assert.ok(s.life.every(hp=>hp>0)&&first?.cardAvailable,label)
 assert.equal(!!used,id!=='beginner',label)
 const second=used?{charge:Math.min(cap,paid),charged:full,firstOpportunity:again}:null
 const expected={
  seed,outcome:'win',turns:s.turn,decisions:record.moves.length,charged,firstOpportunity:first,used,
  category:!used?'unused':first.index===used.index?'immediate':'delayed',
  opportunities,opportunityTurns:offered.size,
  wait:{decisions:first.index-charged.index-1,turns:first.turn-charged.turn},
  delay:used?{decisions:used.index-first.index,turns:used.turn-first.turn}:null,
  remainingTurns:used?s.turn-used.turn:null,second
 }
 assert.deepEqual(analyzeTiming(record),expected,label)
 return expected
}

function median(values){
 if(!values.length)return null
 values.sort((a,b)=>a-b)
 const mid=Math.floor(values.length/2)
 return values.length%2?values[mid]:(values[mid-1]+values[mid])/2
}
function histogram(values){
 const bins={}
 for(const v of values)bins[v]=(bins[v]??0)+1
 return bins
}
function checkStrategy(rows,report,id){
 const uses=rows.filter(t=>t.used)
 const charged=uses.filter(t=>t.second.charged)
 const possible=charged.filter(t=>t.second.firstOpportunity)
 const atEnd=charged.filter(t=>t.second.charged.index===t.decisions)
 const last=possible.filter(t=>t.second.firstOpportunity.index===t.decisions)
 const finalTurn=possible.filter(t=>t.second.firstOpportunity.turn===t.turns)
 assert.ok(last.every(t=>t.second.firstOpportunity.move[0]!=='end'),id)
 const tooLate=charged.filter(t=>!t.second.firstOpportunity&&t.second.charged.index<t.decisions)
 assert.equal(charged.length,possible.length+atEnd.length+tooLate.length)
 assert.deepEqual(report.second,{
  denominator:uses.length,charged:charged.length,possible:possible.length,chargedOnFinalAction:atEnd.length,
  chargeRate:uses.length?charged.length/uses.length:null,opportunityRate:uses.length?possible.length/uses.length:null,
  chargedByTurn:histogram(charged.map(t=>t.second.charged.turn)),
  firstOpportunityByTurn:histogram(possible.map(t=>t.second.firstOpportunity.turn))
 },id)
 const times={
  waitDecisions:rows.map(t=>t.wait.decisions),waitTurns:rows.map(t=>t.wait.turns),
  delayDecisions:uses.map(t=>t.delay.decisions),delayTurns:uses.map(t=>t.delay.turns),
  remainingTurns:uses.map(t=>t.remainingTurns)
 }
 for(const [key,values] of Object.entries(times)){
  assert.deepEqual(report.intervals[key],histogram(values),id)
  assert.equal(report.medians[key],median(values),id)
 }
 for(const [key,n] of Object.entries(report.categories))assert.equal(n,rows.filter(t=>t.category===key).length,id)
 assert.deepEqual(report.chargedByTurn,histogram(rows.map(t=>t.charged.turn)),id)
 assert.deepEqual(report.firstOpportunityByTurn,histogram(rows.map(t=>t.firstOpportunity.turn)),id)
 assert.equal(report.firstWithCard,rows.length,id)
 for(const hero of party){
  const turns=uses.filter(t=>t.used.owner===hero).map(t=>t.used.turn)
  assert.equal(report.usesByHero[hero],turns.length,id)
  assert.deepEqual(report.turnsByHero[hero],histogram(turns),id)
 }
 return {used:uses.length,charged:charged.length,atEnd:atEnd.length,tooLate:tooLate.length,
  possible:possible.length,finalTurn:finalTurn.length,lastDecision:last.length}
}

function sample(report,directory,name,first,last){
 const plan=planRange(first,last,7)
 assert.deepEqual(report.plan,plan)
 assert.deepEqual(Object.keys(report.strategies).sort(),[...strategies].sort())
 const store=openMeasurement({directory,id:'hydra-t3-'+name,plan})
 const runs=Object.fromEntries(strategies.map(id=>[id,[]]))
 let seed=first,decisions=0
 for(const part of parts(plan)){
  for(const row of store.load(part)){
   assert.equal(row.seed,seed)
   for(const id of strategies){
    const t=replay(row[id],seed,id)
    runs[id].push(t)
    decisions+=t.decisions
   }
   seed++
  }
 }
 assert.equal(seed,last+1)
 assert.equal(report.fights,(last-first+1)*strategies.length)
 assert.equal(report.decisions,decisions)
 const total={fights:report.fights,decisions}
 for(const id of strategies){
  const stats=checkStrategy(runs[id],report.strategies[id],id)
  for(const [key,n] of Object.entries(stats))total[key]=(total[key]??0)+n
 }
 return total
}

export function auditTiming(){
 const root=mkdtempSync(join(tmpdir(),'office-b8-timing-'))
 try{
  const a=mkdtempSync(join(root,'reference-')),b=mkdtempSync(join(root,'independent-'))
  const pair=compareTiming(a,b)
  const reference=sample(pair.reference,a,'reference',1,100)
  const independent=sample(pair.independent,b,'independent',10001,10200)
  // Anchors for the published samples. Final-decision offers are a subset
  // of final-turn offers. Charging on the final action provides neither.
  assert.deepEqual(reference,{fights:600,decisions:13301,used:500,charged:482,
   atEnd:26,tooLate:7,possible:449,finalTurn:123,lastDecision:56})
  assert.deepEqual(independent,{fights:1200,decisions:26855,used:1000,charged:959,
   atEnd:38,tooLate:15,possible:906,finalTurn:207,lastDecision:101})
  return {reference,independent}
 }finally{
  rmSync(root,{recursive:true,force:true})
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(auditTiming()))
