import assert from 'node:assert/strict'
import {p,memory,load,firewallLines,auditorLines} from './fixtures7.mjs'
import {connectDialogue7} from './bridge7.mjs'
// Demonstration host. Local IDs only, no ledger writes.
for(const stage of [8,9]){
 const {base}=load('base0')[stage],name=stage===8?'Firewall':'Auditor'
 const {team,line}=stage===8?firewallLines[0]:auditorLines[0]
 async function play(enabled){
  const cfg={enabled,slot:1,run:'demo',stage,seed:47}
  const voice=await connectDialogue7(cfg),db=memory(base),steps=[],speech=[]
  assert.equal(!!voice,enabled)
  let state=base
  for(const [revision,move] of [null,...line].entries()){
   const prior=state
   state=move?p['commit'+name](db,prior,move):p['confirm'+name](db,prior,team)
   assert.ok(state)
   const {battle}=p['current'+name](state)
   const meta={...cfg,revision,eventId:'demo'+revision,owner:'free',reward:battle.outcome!=='active',
    alive:battle.heroes.team.filter(t=>t.hp>0).map(t=>t.id)}
   const a=voice?.committed(p,db,{source:'commit',stage,prior,state,move},meta)
   if(enabled)assert.ok(a)
   for(let index=0;index<(a?.count??0);index++){
    const l=voice.next({...meta,index})
    speech.push([a.turn,l.speaker,l.text])
   }
   steps.push(db.getItem(p.checkpoint))
  }
  return {steps,speech}
 }
 const off=await play(false),on=await play(true)
 assert.deepEqual(on.steps,off.steps)
 assert.ok(on.speech.length&&!off.speech.length)
 console.log(name,on.steps.length,on.speech)
}
