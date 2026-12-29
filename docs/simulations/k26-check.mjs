import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {makeDraft,paint,shot,duration} from './k26-view.mjs'
import {gauge,preview,pick,heroes} from './k26-ulti.mjs'
import {sheet} from './k26-design.mjs'
import {setup as rescued} from './k24-cards.mjs'
import {layout,snapshot,W,H,width,height} from './k25-hand.mjs'

const v=await makeDraft()
const {a,start,five,six,low,options,used,memory,report}=v.data
assert.deepEqual([start,five,six,low,used,memory].map(s=>[s.e,s.charge,s.boss,gauge(a,s).mode]),[
 [4,4,60,'charging'],[3,5,57,'charging'],[2,6,51,'ready'],
 [1,6,51,'short'],[0,0,51,'spent'],[4,0,31,'spent']])
assert.deepEqual(start.life,[35,32,28])
assert.deepEqual(used.sh,[8,8,8])
assert.deepEqual(memory.sh,[1,0,0])
assert(memory.remembered&&report.reflected===8&&report.echo===12)
assert.deepEqual(memory.life,start.life)
assert.deepEqual(options.map(x=>[x.after,x.team,x.hit,x.tick,x.reflect,x.echo,x.stillBurning]),[
 [31,0,0,0,8,12,[]],[29,-24,22,0,0,0,[]],[34,-24,12,5,0,0,[4]]])
for(const s of [start,five,low,used,memory,{...six,boss:0}])assert.throws(()=>pick(a,s,0))
const held=structuredClone(low)
a.end(held)
assert.equal(held.e,4);assert.equal(gauge(a,held).mode,'ready')
const empty=structuredClone(low);a.cast(empty,'a')
assert.equal(gauge(a,empty).short,2)
assert.equal(empty.boss,42)
assert(empty.plus)
const post=structuredClone(memory)
a.cast(post,'h')
assert.equal(post.charge,0)
const copy=structuredClone(six)
assert.equal(pick(a,six,null),six)
for(const i of [1,2,0])assert.deepEqual(preview(a,six,i),options[i])
assert.deepEqual(copy,six)
assert.deepEqual(pick(a,six,0),used)
assert.equal(used.hand.join(''),six.hand.join(''))
const fallen={...six,life:[35,0,28]}
assert.deepEqual(gauge(a,fallen).choices,[0,2])
assert.throws(()=>preview(a,fallen,1))
assert.deepEqual(preview(a,fallen,0).shield,[8,0,8])
assert.equal(preview(a,{...six,boss:1},1).incoming.length,0)
assert.deepEqual(preview(a,{...six,fire:[3,3,3],burn:3},2).stillBurning,[3,3,4])
assert.equal(new Set(heroes.map(h=>h.title)).size,4)
// Isolated Keeper cases. Force exact threshold values to exercise the intent switch.
for(const team of [1,2,3]){
 const b=rescued({team}),i=b.slots.indexOf(3),x=b.begin(1,53)
 assert.equal(x.boss,136)
 b.end(x)
 x.charge=6;x.e=2
 assert.equal(b.intent(x).force,9)
 assert.equal(b.intent(x).target.length,1)
 const w=preview(b,x,i)
 assert.equal(w.id,3)
 assert.deepEqual(w.incoming,[[0,5],[1,5],[2,5]])
 assert.deepEqual(w.heal,[8,0,0]);assert.deepEqual(w.shield,[0,5,5])
 const next=pick(b,x,i)
 assert.equal(next.mended,0)
 b.end(next)
 assert.deepEqual(next.gains,[1,0,0])
 b.end(x)
 for(const j of [0,1,2]){
  const p=preview(b,x,j)
  assert.equal(p.signer,j);assert.equal(p.incoming.find(([k])=>k===j)[1],16)
  assert.equal(p.energy,2)
 }
}
// The visible hand never changes size, and the picker consumes no space above it.
for(let n=0;n<duration*30;n++){
 const o=shot(v,n/30),s=v.data[o.step]
 const state=snapshot(a,s)
 if(o.open)assert(gauge(a,s).mode==='ready'&&(o.selected===-1||a.available(s,o.selected)))
 let end=267
 for(const slot of o.style?.slots??layout(state.keys)){
  assert(slot.x-width/2>=end+10)
  end=slot.x+width/2
  assert(end<1380)
  assert(slot.y-height/2-(o.style?.focus===slot.key?20*o.style.amount:0)>660)
 }
}
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const original=createCanvas(W,H).getContext('2d')
for(const t of [0,3.8,5.8,7.2,9.5,12,14.4,17]){
 v.fields(original,t)
 const actual=paint(v,t,shot(v,t)).getContext('2d')
 for(const rect of [[350,80,1110,459],[1461,0,210,74],[736,628,158,40],[1155,628,170,40]]){
  const px=g=>Buffer.from(g.getImageData(...rect).data)
  assert(px(original).equals(px(actual)),[t,...rect].join(' / '))
 }
}
paint(v,5,{step:'low'})
assert.equal(sheet(v.atlas).width,1430)
console.log('PASS K2.6 · 4 ultis, 3 post-rescue teams, no mutation, energy & KO gates, Keeper intent, '+duration*30+' layout frames, 8 A2 pixel comparisons')
