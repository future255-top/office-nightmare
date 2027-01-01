import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual as same} from 'node:util'
import {stepAttempt} from '../b5/retry.mjs'
import {commitJournal} from '../b6/journal.mjs'
import {identifyBattle} from '../b6/bridge.mjs'
import {routeFor} from '../b1-routes.mjs'
import {dealModel} from '../b7-model-entry.mjs'
import {kitchenStop} from '../b7-model-kitchen.mjs'
import {prepareChoiceEntry} from '../b7-choice-entry.mjs'
import {models} from './models.mjs'
import {throughKeeper,lineup,choose} from './paths.mjs'
import {prepare,equipped} from './fragments.mjs'
import {rebuild,event} from './ledger.mjs'
import {cases} from './measure.mjs'

const entrances={}
for(const {boss,id} of Object.values(models)){
 const [fight,entry]=await Promise.all([import('../b4/'+id+'.mjs'),import('../b7-'+id+'-entry.mjs')])
 entrances[boss]={opening:entry[id+'Opening'],max:fight[id].maxHp}
}
function start(b,route,economy,log){
 const {max,opening}=entrances[b],kitchen=models[b].kitchen
 const stop=b===3?models[b].prepare(log):kitchen?kitchenStop({economy,route},b-1):
  prepareChoiceEntry({economy,route},b-1,max,opening)
 const team=lineup(stop,route,b),choice=choose(stop,team,kitchen,0)
 if(!kitchen)return {team,choice,paid:stop.start(team,choice)}
 const paid=stop.confirm(team,choice)
 const {state:attempt,result}=dealModel(paid.economy,b,max)
 return {team,choice,paid:{attempt,ticket:result.ticket,...opening(result)}}
}

const policies={
 average:['average'],defender:['defender'],retry:['average','defender','expert']
}
const preference=['keeper','hydra','dashboard']
// No reward can be taken from an unearned or future first win.
// A loss keeps the paid opening. Only a different policy is tried.
export function routeStudy(seed,rescue,policy,capacity,{trace=false}={}){
 const order=policies[policy]
 assert.ok(order&&[0,1,2,3].includes(capacity))
 const run='route-'+seed+'-'+rescue+'-'+policy+'-'+capacity
 const {fights,log}=throughKeeper(seed,rescue,order[0],{control:policy==='retry'})
 const rows=fights.map((r,i)=>({boss:i?2:1,attempt:i||1,outcome:r.outcome,turns:r.turns,life:r.life,
  ...(trace?{record:r.record}:{})}))
 const plan={seed,rescue,policy,capacity}
 const done=()=>({version:'B8/route/1',plan,rows,complete:rows.at(-1).boss===10&&rows.at(-1).outcome==='win'})
 if(!log)return done()
 const route=routeFor(rescue)
 let j=rebuild(2,log,{run}),economy
 for(let b=3;b<=10;b++){
  const {team,choice,paid}=start(b,route,economy,log)
  const {attempt,ticket}=paid
  let state=attempt,token=ticket,initial=models[b].battle(paid)
  const selected=preference.filter(id=>j.ledger.owned.includes(id)).slice(0,capacity)
  for(const [i,style] of order.entries()){
   const id=identifyBattle(run,token)
   const setup={...prepare(b,j,selected),...id,capacity:Math.max(capacity,1)}
   setup.loadout={...setup.loadout,capacity:setup.capacity}
   j=commitJournal(j,event(j,'begin',{setup}))
   const attempt=equipped(b,initial,setup,{style,trace:true})
   const {outcome,life,turns,steps,used,moves}=attempt
   const row={boss:b,attempt:i+1,team,choice,style,selected,outcome,life,turns,
    start:initial.heroes.team.map(h=>h.hp),activated:selected.filter(id=>used[id].used)}
   if(trace)Object.assign(row,{moves,ticket:token})
   rows.push(row)
   if(outcome==='incomplete')return done()
   const won=outcome==='win'
   const result=stepAttempt(state,{type:outcome,ticket:token},won?{life,rescued:route[b-1]}:undefined)
   assert.ok(result.result,result.reason)
   j=commitJournal(j,event(j,'finish',{battleId:id.battleId,confirmed:true,steps}))
   if(won){
    economy=result.state.economy
    assert.equal(economy.wins.length,b)
    assert.equal(j.ledger.owned.length,b)
    break
   }
   if(i+1===order.length)return done()
   const retry=outcome==='loss'?stepAttempt(result.state,{type:'retry',ticket:result.result.ticket}):result
   assert.ok(retry.result,retry.reason)
   state=retry.state;token=retry.result.ticket
   initial=models[b].battle(entrances[b].opening(retry.result))
  }
 }
 assert.equal(economy.wins.at(-1).kind,'finale')
 assert.ok(!economy.entry)
 return done()
}

// A new log format stores resolved decisions, never a caller-provided
// replacement board. Reconstruct the run and require identity throughout.
export function replayRoute(record){
 const {seed,rescue,policy,capacity}=record.plan
 const fresh=routeStudy(seed,rescue,policy,capacity,{trace:true})
 if(!same(JSON.parse(JSON.stringify(fresh)),record))throw Error('Nezhodné prehratie')
 return fresh
}
export function batch(i){
 const {seed,rescue}=cases[i]
 return Object.keys(policies).flatMap(policy=>[0,1,2,3].map(n=>routeStudy(seed,rescue,policy,n)))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [first='0',stride='1']=process.argv.slice(2)
 assert.ok(Number.isInteger(+first)&&Number.isInteger(+stride)&&+first>=0&&+first<+stride)
 for(let i=+first;i<cases.length;i+=+stride)console.log(JSON.stringify(batch(i)))
}
