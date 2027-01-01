import test from 'node:test'
import assert from 'node:assert/strict'
import {context,dealt,action,retryRun} from '../live/combat.mjs'
import {forecast} from '../live/forecast.mjs'
import {newTurn} from '../live/combinations.mjs'
import * as p from './path.mjs'
const day='Pracovný deň'
const start=seed=>p.next(p.next(p.choose(p.next(p.startCampaign(undefined,day)),'Elixir',seed)))
const copy=x=>JSON.parse(JSON.stringify(x))
function memory(){
 const m=new Map()
 return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
}
function play(st,steps,db){
 for(const k of steps){
  const run=st.run,f=action(context(run),run.s,k)
  assert.ok(f,k)
  st=p.saveTurn(st,{...run,s:f.after})
  if(db){
   assert.ok(p.writeSave(db,st))
   assert.deepEqual(p.readSave(db),copy(st))
   st=p.readSave(db)
  }
 }
 return st
}
// Controlled Keeper opening. Use real party slots, costs, card variants and
// end-of-turn resolution. Prescribe only order, HP and the incoming attack.
function exercise(team,prize,order,changes={},aims={}){
 const run={...dealt(1,'Elixir',day,'D5',true),prize,team}
 delete run.max
 const c=context(run),{a}=c
 const s={...a.begin(1,1),loan:0,combos:newTurn(),target:[0],...changes}
 const keys=[...order].map(k=>a.deck.find(x=>a.active(x)===k))
 assert.ok(keys.every(Boolean))
 const pool=a.deck.filter(k=>!keys.includes(k))
 s.hand=keys.concat(pool.splice(0,5-keys.length))
 s.pile=pool
 let x=s
 const frames=[]
 for(const k of [...keys,'end']){
  const f=action(c,x,k,aims[a.active(k)]??0)
  assert.ok(f,k)
  frames.push(f)
  x=copy(f.after)
 }
 return {frames,x,now:frames.at(-2),end:frames.at(-1),s}
}
const effect=(frame,id)=>frame.combinations.find(e=>e.id===id)
test('1 · loan still costs next turn, refund cannot charge ulti',()=>{
 const st=play(start(6),['r','d'],memory())
 assert.equal(st.run.s.e,5)
 assert.equal(st.run.s.sh[0],3)
 assert.equal(st.run.s.charge,2)
 assert.equal(play(st,['end']).run.s.e,3)
 assert.deepEqual(st.discoveries,[1])
})
test('2 · last energy passive, real hits, no spill or refund in reverse',()=>{
 const st=play(start(7),['h'])
 const f=action(context(st.run),st.run.s,'u')
 assert.equal(f.after.e,1)
 assert.equal(f.after.charge,4)
 assert.equal(f.after.boss,80-10-9-1-2)
 assert.equal(f.hits.at(-1).hp,f.after.boss)
 assert.equal(effect(f,2).damage,2)
 assert.equal(play(start(7),['u','h']).run.s.e,0)
 const done=play(st,['u','end'])
 assert.equal(done.run.s.e,4)
 assert.deepEqual(done.run.s.combos,newTurn())
})
test('3 · chosen patient gets up to 3 HP only at zero, even across a filler',()=>{
 const changes={life:[17,25,24]}
 const yes=exercise(1,'+w','twa',changes,{t:0}),no=exercise(1,'+w','ta',changes,{t:0})
 assert.deepEqual(effect(yes.now,3).healing,[3,0,0])
 assert.deepEqual(effect(no.now,3).healing,[0,0,0])
 assert.equal(yes.now.after.e,1)
 assert.equal(no.now.after.e,2)
})
test('10 and 46 · unused shields after actual hit, full block once, one secret per battle',()=>{
 const store=memory(),st=start(3)
 const both=play(st,['g','p','a','v'],store)
 assert.deepEqual(both.discoveries,[10,46])
 assert.equal(both.run.s.e,0)
 const f=action(context(both.run),both.run.s,'end')
 assert.equal(effect(f,10).damage,2)
 assert.equal(effect(f,46).damage,6)
 assert.equal(f.after.combos.secret,46)
 assert.equal(f.after.combos.armed,false)
 assert.equal(f.after.boss,both.run.s.boss-4-2-6)
 const noBlock=play(st,['g','p','a'])
 const partial=action(context(noBlock.run),noBlock.run.s,'end')
 assert.equal(effect(partial,10).damage,0)
 assert.equal(effect(partial,46).damage,6)
 const repeat=exercise(0,'+v','gpa',{combos:newTurn(46)})
 assert.ok(!repeat.end.combinations.some(e=>e.id===46))
})
test('11 · same recipient, remaining shield, no resurrection',()=>{
 const changes={life:[25,30,30],sh:[10,0,0]}
 const ok=exercise(3,'+d','lv',changes)
 assert.deepEqual(effect(ok.end,11).healing,[3,0,0])
 const different=exercise(3,'+d','lv',{...changes,sh:[10,0,0]},{v:1})
 assert.deepEqual(effect(different.end,11).healing,[0,0,0])
 const lost=exercise(3,'+d','lv',{life:[1,30,30],base:25})
 assert.equal(lost.x.life[0],0)
})
test('18 · biggest deficit by HP, capped, no revival',()=>{
 const {now}=exercise(1,'+a','hx',{life:[30,21,26]})
 assert.deepEqual(effect(now,18).healing,[0,2,0])
 assert.equal(now.after.e,1)
})
test('60 · replaced slot, only actual healing and surviving guard on a single strike',()=>{
 const ok=exercise(3,'*v','lA',{life:[28,28,30]})
 assert.equal(effect(ok.end,60).healing[0],3)
 const no=exercise(3,'*v','lA')
 assert.equal(effect(no.end,60).healing[0],0)
})
test('62 and 63 · reward card counts by key and remembers chosen ally',()=>{
 const one=exercise(0,'*h','Cu',{ward:30})
 assert.equal(effect(one.now,62).damage,3)
 assert.equal(one.now.after.ward,20)
 assert.equal(one.now.hits.at(-1).hp,one.now.after.boss)
 assert.ok(!one.now.combinations.some(c=>c.id===2))
 const two=exercise(0,'*h','Cu',{fire:[2],burn:1})
 assert.equal(effect(two.now,62).damage,0)
 const ally=exercise(1,'*h','Cx',{},{C:1})
 assert.deepEqual(effect(ally.now,63).shields,[0,3,0])
})
test('save after every card vs uninterrupted, discovery survives restart but secret activation resets',()=>{
 const db=memory(),st=start(3)
 const ops=['g','p','a','v','end']
 assert.deepEqual(play(st,ops,db),copy(play(st,ops)))
 const recovered=play(st,['g','p','a'],db)
 db.setItem(p.checkpoint,'!')
 db.setItem(p.checkpoint+':backup','!')
 assert.deepEqual(p.readSave(db).discoveries,[10,46])
 const next=p.startCampaign(recovered,day)
 assert.deepEqual(next.discoveries,[10,46])
 const loss={...recovered.run,s:{...recovered.run.s,life:[0,0,0]}}
 assert.deepEqual(retryRun(loss).s.combos,newTurn())
})
test('forecast, invalid actions, tampered saves, and pre-combo campaigns',()=>{
 const st=play(start(7),['h']),before=copy(st)
 const c=context(st.run)
 forecast(c,st.run.s,'u')
 assert.deepEqual(copy(st),before)
 assert.equal(action(c,st.run.s,'v','1'),null)
 const bad=copy(st)
 bad.run.s.combos.pairs=[2]
 bad.discoveries=[2]
 assert.equal(p.ready(bad),false)
 assert.equal(p.ready({...st,discoveries:[99]}),false)
 assert.equal(p.ready({...st,discoveries:undefined}),false)
 assert.ok(!dealt(7,'Elixir',day,'D5').s.combos)
})
