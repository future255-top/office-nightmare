import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
import {openJournal,commitJournal} from '../b6/journal.mjs'
import {initialLoadout} from '../b6/slots.mjs'
import {bossIds} from '../b6/fragments.mjs'
import {replayHydra} from '../b7-hydra.mjs'
import {replayAttempts} from '../b7-keeper-retry.mjs'
import {campaignKey,identifyBattle,projectAttempt} from '../b6/bridge.mjs'
import {models} from './models.mjs'

const wire=o=>JSON.parse(JSON.stringify(o))
export function series(boss,record){
 assert.ok(Number.isInteger(boss)&&boss>=1&&boss<=10)
 const logs=[]
 for(let b=boss;b>0;b--){
  logs.unshift(record)
  if(b>1)record=(record.entry.kitchen??record.entry)[bossIds[b-2]]
 }
 return logs
}

// First two fights already revalidate their entire B5 history. B7 replays
// later commands from the previous victory. Do not trust supplied HP or goals.
export function actions(boss,log,n){
 if(boss===1)return log.moves
 return log.events.filter(e=>e.type==='play'&&e.ticket.attempt===n).flatMap(e=>e.moves)
}
export function event(j,kind,body){
 return {kind,revision:j.events.length,campaignId:j.ledger.campaignId,...body}
}

// Rebuild even the failed attempts, including the last loss of a stopped
// route. A claim is an explicit choice after a victory, never a free heal.
export function rebuild(boss,record,{claim=false,visit,run}={}){
 const logs=series(boss,record)
 const campaignNo=logs[1]?.campaignNo??1
 run??='B8-'+logs[0].seed+'-'+logs[0].rescue
 const campaignId=campaignKey(run,campaignNo)
 let j=openJournal(campaignId)
 for(const [i,log] of logs.entries()){
  const b=i+1,bossId=bossIds[i]
  const view=b===1?{attempts:[replayHydra(log)]}:b===2?replayAttempts(log):models[b].read(log)
  const {attempts}=view
  for(const [a,attempt] of attempts.entries()){
   const ticket=b===1?{campaignNo,boss:b,attempt:1,seed:log.seed,check:0}:
    log.events.find(e=>e.type==='play'&&e.ticket.attempt===a+1)?.ticket??view.ticket
   const id=identifyBattle(run,ticket)
   assert.ok(id.campaignId===campaignId&&id.bossId===bossId&&ticket.attempt===a+1)
   const {battleId}=id
   const setup={...id,ledger:j.ledger,challenges:j.challenges,capacity:1}
   setup.loadout=initialLoadout(setup)
   const before=j
   j=commitJournal(j,event(j,'begin',{setup}))
   if(attempt.final.outcome==='active'){
    assert.equal(b,boss);assert.equal(a,attempts.length-1)
    continue
   }
   const moves=actions(b,log,a+1)
   const steps=projectAttempt(setup,attempt,moves)
   j=commitJournal(j,event(j,'finish',{battleId,confirmed:true,steps}))
   if(claim)for(const id of j.challenges.completed.slice(j.challenges.claimed.length))
    j=commitJournal(j,event(j,'claim',{id,confirmed:true}))
   visit?.({b,a,attempt,log,before,after:j,steps,moves})
  }
 }
 return j
}

// Single JSON replacement, optimistic revision, verified history prefix.
// The complete B7 log is the only source of truth for both ledgers.
export function snapshot(boss,record,claim=false,run){
 assert.equal(typeof claim,'boolean')
 const source=wire(record)
 const first=series(boss,source)[0]
 run??='B8-'+first.seed+'-'+first.rescue
 const j=rebuild(boss,source,{claim,run})
 return {version:'B8/snapshot/1',run,boss,record:source,claim,ledger:j.ledger,challenges:j.challenges,
  revision:j.events.length,active:j.active?.battleId??null}
}
export function resume(current,input){
 try{
  const c=JSON.parse(input)
  if(current){
   const old=series(current.boss,current.record),logs=series(c.boss,c.record)
   assert.ok(c.boss>=current.boss&&c.revision>=current.revision&&current.claim===c.claim)
   const b=current.boss
   assert.deepEqual(old.slice(0,-1),logs.slice(0,b-1))
   const moves=b===1?'moves':'events'
   const latest=logs[b-1]
   assert.deepEqual({...latest,[moves]:latest[moves].slice(0,old.at(-1)[moves].length)},old.at(-1))
   assert.equal(current.ledger.campaignId,c.ledger.campaignId)
  }
  const after=snapshot(c.boss,c.record,c.claim,c.run)
  assert.ok(same(c,after))
  return {accepted:true,after}
 }catch{return {accepted:false,after:current}}
}
