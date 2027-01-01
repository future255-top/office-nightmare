// Synthetic histories over immutable B3/B4 reference paths. Selection trials
// are independent preparations. Each recorded victory used empty slots.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {bossIds,awardFragment,fragmentSlot} from './fragments.mjs'
import {challengeCatalog,createChallenges,restoreChallenges,settleChallenges,claimChallenge} from './challenges.mjs'
import {initialLoadout,equipLoadout,restoreLoadout} from './slots.mjs'
import {clears} from './challenge-cases.mjs'
import {prepare,json} from './challenge-fixtures.mjs'

const cache=new Map()
function reference(boss,back){
 const key=boss+':'+back
 if(!cache.has(key)){
  const s=prepare(boss,{campaignId:'A',owned:bossIds.slice(0,bossIds.indexOf(boss)+Number(back))})
  cache.set(key,json(clears[boss](s)))
 }
 return cache.get(key)
}
function random(seed){
 let x=seed
 return n=>{
  x^=x<<13
  x^=x>>>17
  x^=x<<5
  return (x>>>0)%n
 }
}
const goals=boss=>challengeCatalog[boss].map(x=>x.id)
function generate(seed,length=18){
 const pick=random(seed)
 const first=seed%20===0?0:pick(10)
 const actions=[]
 let n=first
 function win(){
  actions.push({kind:'win',boss:bossIds[n++]})
 }
 if(seed%20===0)while(n<10)win()
 for(let i=0;i<length;i++){
  const t=pick(10)
  const boss=bossIds[pick(n||1)]
  if(n===10 && (t===0 || i===length-1)){
   actions.push({kind:'reset'})
   n=0
  }else if(!n || (t<3&&n<10))win()
  else if(t===3||n===10&&t===2)actions.push({kind:'return',boss})
  else if(t===4)actions.push({kind:'save'})
  else if(t===5)actions.push({kind:'loss',boss:bossIds[n]??boss,outcome:['active','loss','draw'][pick(3)]})
  else if(t===6)actions.push({kind:'repeat'})
  else if(t===7)actions.push({kind:'claim',id:goals(boss)[pick(3)]})
  else {
   const pool=bossIds.slice(0,n)
   const capacity=1+pick(3), selected=[]
   const size=n<2?0:pick(1+Math.min(n,capacity))
   while(selected.length<size)selected.push(...pool.splice(pick(pool.length),1))
   actions.push({kind:'equip',selected,capacity})
  }
 }
 return {first,actions}
}
const freshCounts=()=>({wins:0,returns:0,saves:0,equips:0,repeats:0,resets:0,claims:0,grants:0,triples:0,losses:0})

function replay({first,actions}){
 const counts=freshCounts(), log=[]
 let n=first, game=1, last=null
 const completed=new Set(), paid=new Set()
 let ledger={campaignId:'run-1',owned:bossIds.slice(0,n)}
 let saved=createChallenges(ledger)
 for(const [i,action] of actions.entries()){
  const {kind,boss,id}=action
  const {campaignId}=ledger
  const battleId=campaignId+'-'+i
  if(kind==='reset'){
   assert.equal(n,10)
   ledger={campaignId:'run-'+(++game),owned:[]}
   saved=createChallenges(ledger)
   n=0
   completed.clear()
   paid.clear()
   counts.resets++
  }else if(kind==='win'||kind==='return'){
   const back=kind==='return'
   if(back){assert.ok(bossIds.indexOf(boss)<n);counts.returns++}
   else{assert.equal(boss,bossIds[n++]);counts.wins++}
   const setup={battleId,bossId:boss}
   if(back)setup.encounter={battleId,campaignId,bossId:boss,mode:'challenge'}
   const steps=reference(boss,back).map(b=>({...b,state:{...b.state,battleId,campaignId}}))
   const result=settleChallenges({...setup,ledger},saved,steps,true)
   assert.equal(result.fragment,back?null:boss)
   const extra=goals(boss).filter(g=>!completed.has(g))
   assert.deepEqual(result.completed,extra)
   if(extra.length===3)counts.triples++
   extra.forEach(g=>completed.add(g))
   last={setup,steps,campaignId}
   ledger=result.ledger
   saved=result.challenges
  }else if(kind==='repeat'){
   if(last?.campaignId===campaignId){
    const repeat=settleChallenges({...last.setup,ledger},saved,last.steps,true)
    assert.equal(repeat.fragment,null)
    assert.deepEqual(repeat.completed,[])
    assert.deepEqual(repeat.challenges,saved)
    assert.deepEqual(repeat.ledger,ledger)
   }else{
    const old=awardFragment(ledger,{campaignId:last?.campaignId??campaignId,bossId:bossIds[0],confirmed:true,outcome:'win'})
    assert.equal(old.granted,null)
    assert.deepEqual(old.after,ledger)
   }
   counts.repeats++
  }else if(kind==='claim'){
   const result=claimChallenge(ledger,saved,{campaignId,id,confirmed:true})
   const due=completed.has(id)&&!paid.has(id)
   assert.equal(result.granted,due?id:null)
   if(due){paid.add(id);counts.grants++}
   saved=result.after
   counts.claims++
   assert.equal(claimChallenge(ledger,saved,{campaignId,id,confirmed:true}).granted,null)
  }else if(kind==='loss'){
   const result=awardFragment(ledger,{campaignId,bossId:boss,outcome:action.outcome,confirmed:true})
   assert.equal(result.granted,null)
   ledger=result.after
   counts.losses++
  }else if(kind==='save'){
   ledger=json(ledger)
   fragmentSlot(ledger)
   saved=restoreChallenges(ledger,json(saved))
   counts.saves++
  }else{
   const plan={ledger,capacity:action.capacity,encounter:{campaignId,battleId,bossId:'hydra',mode:'challenge'}}
   const choice={campaignId,battleId,selected:action.selected}
   const loadout=equipLoadout(plan,initialLoadout(plan),choice,'before-battle').after
   const rebuilt=restoreLoadout(plan,json(loadout))
   assert.deepEqual(rebuilt.selected,bossIds.filter(b=>action.selected.includes(b)))
   log.push(rebuilt)
   counts.equips++
  }
  assert.deepEqual(ledger,{campaignId:'run-'+game,owned:bossIds.slice(0,n)})
  assert.deepEqual(saved,{campaignId:ledger.campaignId,completed:[...completed],claimed:[...paid]})
  log.push([n,game,completed.size,paid.size])
 }
 return {log,counts,ledger,saved}
}

export function runBatch(count=10000,start=1,length=18){
 if(!Number.isSafeInteger(length)||length<1)throw RangeError("sequence length")
 if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(start)||start<1||start+count>2**32)throw RangeError('seed range')
 const totals=freshCounts()
 const verify=trial=>{
  const first=replay(trial)
  assert.deepEqual(replay(json(trial)),first)
  return first.counts
 }
 for(let seed=start;seed<start+count;seed++){
  const trial=generate(seed,length)
  try{
   const stats=verify(trial)
   for(const k of Object.keys(totals))totals[k]+=stats[k]
  }catch(error){
   // Find the shortest failing prefix, preserving all causal prerequisites.
   for(let end=1;end<=trial.actions.length;end++){
    const prefix={first:trial.first,actions:trial.actions.slice(0,end)}
    try{verify(prefix)}catch{throw new Error(JSON.stringify({seed,prefix}),{cause:error})}
   }
   throw error
  }
 }
 return {start,count,...totals}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(runBatch(Number(process.argv[2]??10000),Number(process.argv[3]??1),Number(process.argv[4]??18))))
