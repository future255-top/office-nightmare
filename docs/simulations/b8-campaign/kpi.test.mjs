import test from 'node:test'
import assert from 'node:assert/strict'
import {devourer,settle,met} from './kpi.mjs'
import {initial} from './length.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
const setup=()=>initial({hp:initialHealth(),seed:47},'KPI',['aegis','ember','chronos'],slots)
function finish(hp,k,damage=0,loss=[0,0,0]){
 const n=setup()
 n.heroes.boss=n.opening.before=n.opening.boss=hp-damage
 return settle({opening:{before:hp},kpi:{left:1,failures:0,loss:0,hits:0,damage:0,...k}},n,
 {loss,after:{life:n.heroes.team.map((t,i)=>t.hp-loss[i])}},3)
}
test('thresholds and two-turn accumulation',()=>{
 const first=finish(100,{kind:'loss',left:2},0,[9,0,0])
 assert.equal(first.kpi.left,1)
 assert.equal(first.event,null)
 assert.equal(finish(100,first.kpi,0,[0,9,0]).heroes.ward,8)
 assert.equal(finish(100,first.kpi,0,[0,8,0]).heroes.boss,90)
 assert.ok(met({kind:'survive',damage:25}))
 assert.ok(!met({kind:'survive',damage:26}))
})
test('real HP loss to three heroes and marked hero below half',()=>{
 assert.equal(finish(110,{kind:'all',hits:3},0,[1,1,0]).event,'failed')
 assert.equal(finish(110,{kind:'all',hits:3},0,[0,0,1]).event,'success')
 const half=setup().heroes.team[0].max/2
 assert.equal(finish(110,{kind:'mark',mark:0},0,[Math.floor(half),0,0]).event,'failed')
 assert.equal(finish(110,{kind:'mark',mark:0},0,[Math.floor(half)+1,0,0]).event,'success')
})
test('second phase and non-stacking shield',()=>{
 for(const [hp,ward] of [[83,8],[82,12]])assert.equal(finish(hp,{kind:'survive'}).heroes.ward,ward)
 assert.equal(finish(82,{kind:'loss'}).heroes.boss,75)
 assert.equal(finish(7,{kind:'loss'}).outcome,'win')
})
test('every second phase-two miss defers one penalty',()=>{
 const a=finish(70,{kind:'loss',failures:1})
 assert.equal(a.event,'pending')
 assert.equal(a.heroes.boss,70)
 assert.equal(finish(70,a.kpi,11).heroes.boss,59)
 assert.equal(finish(70,a.kpi,12).heroes.boss,51)
 assert.equal(finish(70,{kind:'loss',failures:2}).event,'failed')
})
test('same rules, public intent, no three-action penalty, all nine cards retained',()=>{
 const m=devourer(123,true),b=devourer(123,false)
 const s=m.start(setup())
 assert.deepEqual(m.intent(s),b.intent(b.start(setup())))
 assert.equal(m.intent(s).force,15)
 const n=m.step(s,['end']).state
 assert.equal(n.kpi.left,1)
 assert.equal(new Set([...n.heroes.hand,...n.heroes.pile,...n.discard]).size,9)
})
test('no three-target KPI without a spread attack in the window',()=>{
 for(let seed=1;seed<=60;seed++){
  const s=setup()
  s.heroes.turn=s.opening.turn=3
  assert.notEqual(devourer(seed,false).start(s).kpi.kind,'all')
 }
})
