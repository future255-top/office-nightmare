import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {cards,byKey} from './k25-collection.mjs'
import {W,H} from './k25-hand.mjs'
import {makeView,paint,overview} from './k27-view.mjs'
import {open,victory,act,preview,initial,slotsFor,owner,pages,candidates,entryHP,deck,keeper,active} from './k27-rewards.mjs'
import {change} from './k27-cards.mjs'
import {at,swap} from './k27-panel.mjs'
import {script,seconds,frame,detail} from './k27-motion.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')

const result=victory()
assert.deepEqual(result.hp,[32,29,25])
assert.throws(()=>open({...result,won:false}))
assert.throws(()=>open(result,1))
assert.throws(()=>open(result,1,'other'))
assert.throws(()=>open(result,4,'elixir'))
assert.deepEqual(open({...result,hp:[0,31,28]}).healed,[24,32,28,34])
assert.deepEqual(open({...result,hp:[27,24,20]}).healed,[38,28,24,34])
let upgrades=0,trades=0,blocked=0,warnings=0
const all=new Set()
function check(s,start){
 const prev=preview(s),after=act(s,'confirm')
 assert(prev&&after.prize===prev.prize)
 assert.deepEqual(after.healed,[40,31,27,34])
 assert.equal(keeper(after).state.boss,136)
 const {a,state}=keeper(after)
 assert.deepEqual(state.life,entryHP(start))
 assert.deepEqual([state.hand.length,state.e,state.charge],[5,4,0])
 assert.equal(act(after,'confirm'),after)
 assert.equal(act(after,'page',1),after)
 assert.equal(act(after,'remove','l'),after)
 assert.equal(act(after,'back'),after)
 assert.equal(act(after,'filter',null),after)
 assert.equal(preview(after),null)
 const final=deck(after),original=deck(start)
 assert.equal(final.length,9)
 assert.equal(new Set(final.map(c=>c.key)).size,9)
 const delta=final.filter((c,i)=>c.key!==original[i].key||c.rank!==original[i].rank)
 assert.deepEqual(delta,[{key:s.selected,rank:prev.level}])
 for(const h of active(s)){
  const own=final.filter(c=>owner(c.key)===h)
  assert.equal(own.length,3)
  assert(own.some(c=>['attack','double','detonate','counter','ignite','burn','catalyst'].includes(byKey.get(c.key).effect)))
 }
 assert.equal(a.cost(s.out||s.selected),prev.cost)
 assert.equal(a.up(s.out||s.selected),prev.level===2)
 assert.equal(a.active(s.out||s.selected),s.selected)
 all.add(s.team+'/'+after.prize)
}
for(let team=0;team<4;team++){
 const start=open(result,team,team?'elixir':null)
 const original=structuredClone(start)
 assert.deepEqual(pages(start).map(p=>p.length),[4,4,4])
 assert.equal(new Set(pages(start).flat()).size,12)
 assert.equal(act(start,'confirm'),start)
 assert.deepEqual(act(act(start,'page',-1),'page',1),start)
 assert.throws(()=>act(start,'filter',[0,1,2,3].find(h=>!active(start).includes(h))))
 assert.throws(()=>act(start,'select',pages(start)[2][1]))
 assert.deepEqual(initial(start).slice().sort(),active(start).flatMap(slotsFor).sort())
 for(const h of active(start)){
  const base=act(start,'filter',h)
  assert.deepEqual(pages(base).flat().sort(),pages(start).flat().filter(k=>owner(k)===h).sort())
  assert.equal(act(base,'page',1),base)
  assert.deepEqual(act(base,'filter',null),start)
  for(const key of pages(base)[0]){
   const c=byKey.get(key),s=act(base,'select',key)
   assert.deepEqual(act(s,'back'),base)
   if(c.starter){
    const p=preview(s)
    assert.equal(p.from,c.value);assert.equal(p.to,c.upgraded)
    assert.equal(p.oldCost,p.cost)
    assert.throws(()=>act(s,'replace'))
    assert(change(c).label)
    check(s,start);upgrades++
   }else{
    const x=act(s,'replace')
    assert.equal(act(x,'confirm'),x)
    assert.equal(act(s,'confirm'),s)
    assert.throws(()=>act(x,'remove',initial(s).find(k=>owner(k)!==h)))
    for(const k of candidates(x)){
     if(k.locked){
      assert(['x','d'].includes(k.key))
      assert.throws(()=>act(x,'remove',k.key));blocked++;continue
     }
     const pick=act(x,'remove',k.key)
     assert.deepEqual(act(pick,'back'),s)
     assert.equal(preview(pick).removed,byKey.get(k.key).id)
     assert.equal(preview(pick).warning,team===1&&k.key==='l')
     warnings+=Number(preview(pick).warning)
     check(pick,start);trades++
    }
   }
  }
 }
 assert.deepEqual(start,original)
}
assert.deepEqual([all.size,upgrades,trades,blocked,warnings],[66,36,30,6,1])
const raw=readFileSync('../visuals/vitazstvo-R2.2.png')
assert.equal(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),'25bec5d1abde1fae57f61ef89ec416cbaa93c8b4')
const v=await makeView()
assert.equal(v.offers.size,cards.length)
assert.deepEqual(script(v.states.start).at(-1).state,v.states.new)
assert.equal(overview(v).height,2556)
const ref=createCanvas(W,H).getContext('2d')
for(const card of cards)detail(ref,v,card.key)
ref.drawImage(v.art,0,0)
const region=(ctx,y)=>Buffer.from(ctx.getImageData(0,0,W,y).data)
for(const [name,state] of Object.entries(v.states)){
 const g=paint(v,name).getContext('2d'),y=state.prize?628:704
 assert(region(ref,y).equals(region(g,y)),name)
}
for(const xs of [at,swap])for(let i=1;i<xs.length;i++)assert(xs[i]-xs[i-1]>=164)
for(const t of [0,1.1,3.54,5.1,6.7,8.2,9.5,10,12.5,13.3,seconds-.05]){
 const f=frame(v,t)
 assert.deepEqual([f.width,f.height],[W,H])
}
console.log('PASS K2.7 · 36 upgrades, 30 replacements, 6 locks, 1 shield warning, 66 Keeper openings, one reward and recovery, '+Object.keys(v.states).length+' R2.2 comparisons')
