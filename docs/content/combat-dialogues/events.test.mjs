import test from 'node:test'
import assert from 'node:assert/strict'
import {confirmedLiveFrame,receipt} from './events.mjs'
import {confirmedFrame} from './adapter.mjs'
import {rewards} from './rewards.mjs'
import {heroes} from './roster.mjs'
import {startDialogue} from './dialogue.mjs'
import {dialogueBridge} from './safe.mjs'
function fixture({first,last,recipe},model=1){
 const party=[first,last,heroes.find(x=>x!==first&&x!==last)]
 const config={party,boss:model===1?'hydra':'architect',battleId:'b',campaignId:'c',seed:42,liveEvents:true}
 const before={team:party.map(id=>({id,hp:3,max:5})),boss:60,maxBoss:100}
 const step={actor:last,before,after:structuredClone(before),action:'card',confirmed:true,recipes:[recipe,recipe]}
 const packet={source:'commit',model,battleId:'b',phase:1,turn:1,seq:1,steps:[step]}
 return {config,packet,step}
}
test('BD26 · 30 ordered receipts, never borrow a base conversation',()=>{
 assert.deepEqual(rewards.map(x=>x.recipe),Array.from({length:30},(_,i)=>56+i))
 for(const r of rewards){
  const {config,packet,step}=fixture(r)
  assert.ok(heroes.includes(r.first)&&heroes.includes(r.last)&&r.first!==r.last)
  assert.equal(confirmedFrame(config,packet).events.length,1)
  const f=confirmedLiveFrame(config,packet)
  const [,event]=f.events
  assert.deepEqual(f.events,[{type:'open'},{type:'rewardCombo',actor:r.last,...r}])
  const say=e=>startDialogue(config).advance({...f,events:[e]})
  const lines=say(event)
  assert.ok(lines.length&&lines.every(l=>[config.boss,r.last].includes(l.speaker)&&!l.id.startsWith('pair.')))
  assert.deepEqual(say({...event,combo:'?'}),[])
  assert.equal(confirmedLiveFrame(config,{...packet,source:'ai'}),null)
  for(const patch of [{actor:r.first},{action:'ultimate'},{recipes:[86]}]){
   const wrong=confirmedLiveFrame(config,{...packet,steps:[{...step,...patch}]})
   assert.ok(!wrong.events.some(e=>e.type==='rewardCombo'))
  }
  step.after.team[0].hp=0
  assert.ok(!confirmedLiveFrame(config,packet).events.some(e=>e.type==='rewardCombo'))
 }
})
test('BD26 · confirmed mechanics distinguish absence, interruption and effect',()=>{
 const end=(m,strike,result={})=>receipt(m,{},{},{strike,...result},'end')
 assert.equal(end(1,{fortify:true},{interrupted:true}).effect,'denied')
 assert.equal(end(2,{name:'Nadčas'},{loss:[0,0,0]}),null)
 assert.equal(end(3,{},{after:{spam:1}}).mechanic,'spam')
 assert.equal(end(4,{refresh:true},{interrupted:false}).effect,'mechanic')
 assert.equal(end(5,{healCap:10,heal:0},{interrupted:false}),null)
 assert.equal(end(6,{name:'Obnovené záznamy'},{after:{minions:[6,0]}}).mechanic,'records')
 assert.equal(end(7,{name:'Tichý súhlas'},{interrupted:true}).effect,'denied')
 assert.equal(end(8,{protocol:'repair'},{interrupted:false,healed:2}).effect,'mechanic')
 assert.equal(end(9,{spread:true,needed:0},{interrupted:true}).effect,'denied')
 assert.equal(receipt(10,{seal:true},{},{strike:{}},'end').mechanic,'seal')
 assert.equal(receipt(11,{},{event:'pending'},{strike:{}},'end').effect,'denied')
 assert.equal(receipt(12,{copy:true},{},{strike:{}},'end',true),null)
 assert.equal(receipt(13,{locks:1},{locks:[]},{},'keys').effect,'denied')
 assert.equal(receipt(14,{},{opening:{check:{copies:2,missed:0}}},{},'mirror').effect,'denied')
})
test('BD26 · prediction, repeat, ally and survivor retain source restrictions',()=>{
 const {config,packet,step}=fixture(rewards[0],15)
 Object.assign(step,{action:'end',recipes:[],mechanic:'prediction',effect:'denied'})
 const names=()=>confirmedLiveFrame(config,packet).events.map(x=>x.type)
 assert.deepEqual(names(),['open','denied'])
 packet.phase=2;step.secondMiss=true
 assert.ok(names().includes('secondMiss'))
 packet.phase=3;step.ally=config.party[0]
 assert.ok(!names().includes('support')&&!names().includes('secondMiss')&&!names().includes('denied'))
 step.ally=heroes.find(x=>!config.party.includes(x))
 step.after.team[0].hp=step.after.team[1].hp=0
 assert.ok(names().includes('alone')&&names().includes('support'))
})
test('BD26 · opt-in replay through safe bridge',()=>{
 const {config,packet}=fixture(rewards[3])
 const run=dialogueBridge(config)
 run.accept(packet)
 const saved=JSON.parse(JSON.stringify(run.save()))
 assert.equal(saved.run.engine.log[0].events.at(-1).recipe,59)
 assert.deepEqual(dialogueBridge(config,null,saved).save(),saved)
})
