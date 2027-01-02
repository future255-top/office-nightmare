import test from 'node:test'
import assert from 'node:assert/strict'
import {common,receipts} from './fixtures5.mjs'
import {heroes} from './roster.mjs'
import {config5,project5,readCommit} from './encounter5.mjs'
import {dependencies} from './route5.mjs'
import {dialogueBridge} from './safe.mjs'
import {pairLines} from './pairs.mjs'
const api=await dependencies(process.env.B11_ROOT),{p,memory}=api,x=common()[0]
function exercise(entry,party){
 const cfg=config5(entry,{run:'voices'})
 assert.deepEqual(cfg.party,party)
 const {packet}=project5(cfg,entry)
 // Isolate voice attribution. No assertion that this hand can cast each ultimate.
 for(const actor of party){
  const step={...packet.steps[0],actor,action:'ultimate'}
  const play=()=>{
   const v=dialogueBridge(cfg)
   v.accept(packet)
   v.skip()
   const turn={...packet,seq:2,turn:3,steps:[step]}
   v.accept(turn)
   return v
  }
  const view={battleId:cfg.battleId,phase:1,seq:2,turn:3,outcome:'active',party,alive:party}
  const g=play()
  assert.deepEqual([g.next(view),g.next(view)].filter(l=>l&&l.speaker!==cfg.boss).map(l=>l.speaker),[actor])
  assert.equal(play().next({...view,alive:party.filter(id=>id!==actor)}),null)
  assert.equal(play().next({...view,party:party.slice().reverse()}),null)
  step.actor=heroes.find(id=>!party.includes(id))
  assert.equal(play().status().pending,0)
 }
}
test('BD50 · engine-confirmed parties, controlled ultimate in each slot, including two absent identities separately',()=>{
 const end=x.battles[2].end,db=memory(end)
 const q=p.commitQueryReward(db,end,p.queryRewards(end)[0])
 const seen=new Set()
 for(const trio of [heroes.slice(0,3),heroes.slice(3,6),['hex','aurora','volt'],['nexus','nox','aegis']]){
  for(let j=0;j<3;j++){
   const party=trio.slice(j).concat(trio.slice(0,j))
   if(trio.includes('nox')){
    const r=structuredClone(receipts(x,x.battles[0])[0])
    r.after.battle.heroes.team.forEach((h,i)=>h.id=party[i])
    exercise(r,party)
    continue
   }
   const late=party.includes('volt'),stage=late?6:4,room=x.back,save=memory(late?q:room)
   const start=late?p.confirmSas(save,q,party):p.confirmDashboard(save,p.commitKitchen(save,room,['team',party,{}])??room)
   const r=readCommit(p,save,{source:'commit',stage,state:start})
   assert.ok(r)
   exercise(r,party)
   party.forEach((id,i)=>seen.add(id+i))
  }
 }
 assert.equal(seen.size,24)
})
test('BD50 · both partners revalidated during an exchange',()=>{
 const r=receipts(x,x.battles[0])[0],c=config5(r,{run:'banter'})
 const {packet,view}=project5(c,r)
 const p=pairLines.filter(l=>l.id.endsWith('.1')).find(l=>[l.first,l.last].every(id=>c.party.includes(id)))
 const id=pairLines.filter(l=>l.id.endsWith('.1')).indexOf(p)+1
 for(let seed=0;seed<80;seed++){
  const g=dialogueBridge({...c,seed})
  g.accept(packet)
  g.skip()
  const step={...packet.steps[0],action:'card',actor:p.last,recipes:[id]}
  g.accept({...packet,turn:3,seq:2,steps:[step]})
  if(g.status().pending!==2||!g.save().ids[0].startsWith('pair.'))continue
  const v={...view,turn:3,seq:2}
  const first=g.next(v)
  const resume=()=>dialogueBridge({...c,seed},null,g.save())
  const second=resume().next(v)
  assert.deepEqual(new Set([first.speaker,second.speaker]),new Set([p.first,p.last]))
  for(const id of [p.first,p.last])assert.equal(resume().next({...v,alive:c.party.filter(x=>x!==id)}),null)
  return
 }
 assert.fail('No pair exercised')
})
