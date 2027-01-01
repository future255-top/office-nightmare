import {test} from 'node:test'
import assert from 'node:assert/strict'
import {storyAction,storyPlan,required,bossAt,line,storyEntry} from './d4.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {initialBook} from './mastery.mjs'
import {campaign} from './campaign15.mjs'
test('four anchors, never three, keep KPI with Aurora',()=>{
 assert.deepEqual(Object.keys(required),['9','10','12','13'])
 assert.equal(required[10],'aurora')
 assert.equal(bossAt(10),11)
 assert.equal(bossAt(11),10)
 for(let n=1;n<14;n++)assert.ok(!(required[n]&&required[n+1]&&required[n+2]))
})
test('rescue, upgrade and inclusion survive retries without duplicate awards',()=>{
 const book=initialBook(),hp=initialHealth(['hex'])
 hp.hex.down=true
 const owned=Object.fromEntries(Object.entries(book.owned).map(([id,v])=>[id,{id,...v}]))
 const p={book,hp,owned,slots:Object.values(owned),d4:{}}
 const info=storyEntry(p,9)
 assert.ok(info.catchup&&info.recovered&&hp.hex.hp&&!hp.hex.down)
 assert.equal(info.notice,'aurora')
 assert.ok(!storyEntry(p,9).catchup)
 for(let i=0;i<6;i++)assert.ok(line(p,9,['aegis','chronos','ember'],i).includes('hex'))
})
for(const [id,when] of [['hex','end'],['aurora','after'],['nox','end'],['nexus','begin']]){
 test(id+' costs no energy and requires a living hero, once',()=>{
  const s={heroes:{turn:2,team:[{id,hp:0}],ward:12,hand:['a','g','v','w'],pile:['p'],energy:2},opening:{ward:12},
   event:'success',scan:{left:1,broken:0,copies:{ember:['attack',5]}},locks:['access','heal']}
  const stats={},use=()=>storyAction(s,stats,id,when,{bonus:4},null)
  use();assert.ok(!stats.power)
  s.heroes.team[0].hp=1
  use();assert.equal(stats.power,id)
  if(id==='hex')assert.deepEqual(storyPlan(s,{forces:[20,0,0],force:20}).forces,[16,0,0])
  if(id==='aurora')assert.equal(s.heroes.ward,0)
  if(id==='nox')assert.ok(s.replaceCopy)
  if(id==='nexus'){assert.deepEqual(s.locks,['heal']);assert.equal(s.heroes.hand.at(-1),'p')}
  s.heroes.turn++
  use();assert.equal(stats.powerTurn,2);assert.equal(s.heroes.energy,2)
 })
}
test('all final options share the same starting HP, one claim per kitchen',()=>{
 const r=campaign(1,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
  d2:true,d3:true,master:'mixed',relief:1,d4:{policy:'steady',powers:true,sweep:true}})
 const starts=r.rows.filter(y=>y.stage===15&&!y.attempt)
 assert.deepEqual(starts.map(y=>y.boost),[0,2,3])
 assert.equal(new Set(starts.map(y=>y.startHP)).size,1)
 assert.deepEqual(r.rows.filter(y=>y.free).map(y=>y.stage),[9,12])
})
