import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {byKey,cards,box} from './k25-collection.mjs'
import {layout,alternatives,width,height,H,W} from './k25-hand.mjs'
import {makeView} from './k25-preview.mjs'
import {timeline} from './k25-motion.mjs'

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const view=await makeView()
assert.equal(byKey.size,16)
assert.equal(new Set(cards.map(c=>c.id)).size,16)
assert.equal(cards.filter(c=>c.starter).length,12)
assert.equal(cards.filter(c=>!c.starter).length,4)
for(const {id,sizes} of view.set.metrics){
 const c=cards.find(x=>x.id===id)
 assert.deepEqual(sizes.filter(({limit})=>limit===232).filter((_,j)=>!(j%2)).map(v=>v.str),c.name.split(' '))
 assert.deepEqual(sizes.filter(({limit})=>limit===276).map(v=>v.str),c.face.split('|'))
 for(const {str,size,width:w,limit} of sizes){
  assert(w<=limit*1.061,str)
  if(str!=='Σ')assert(size>=30,str)
 }
 const f=view.set.medium.get(c.key)
 assert.equal(f.width*height,f.height*width)
}
assert.deepEqual(view.turns.map(t=>[t.keys.join(''),t.energy,t.stock,t.discard,t.sh]),[
 ['pavhr',4,4,0,[0,0,0]],['pavhug',3,2,1,[0,0,0]],['pahug',2,2,2,[8,0,0]],['pahu',0,2,3,[13,5,5]]
])
assert.deepEqual(alternatives().map(t=>[t.keys.join(''),t.energy,t.stock,t.discard]),[
 ['par',1,4,2],['lhxuE',4,4,0],['tplahux',3,1,1]
])
const bounds=(slots,style={})=>{
 let end=267
 for(const s of slots){
  assert(byKey.has(s.key))
  assert(s.x-width/2>=end+10)
  end=s.x+width/2
  assert(end<=1380)
  const center=s.y-(s.key===style.focus?20*style.amount:0)
  assert(center-height/2>=670&&center+height/2<920)
  assert((s.alpha??1)>=0&&(s.alpha??1)<=1)
 }
}
const screens=[[640,360],[740,360],[844,390],[915,412],[1280,720],[1920,1080],[2340,1080]]
for(const [w,h] of screens){
 const scale=Math.min(w/W,h/H)
 for(let n=0;n<=7;n++){
  const slots=layout(cards.slice(0,n).map(c=>c.key))
  bounds(slots)
  if(n)assert.equal((slots[0].x+slots[n-1].x)/2,W/2)
  for(const s of slots){
   const x=(w-W*scale)/2+(s.x-width/2)*scale
   const y=(h-H*scale)/2+(s.y-height/2)*scale
   assert(x>=0&&x+width*scale<=w&&y>=0&&y+height*scale<=h)
   assert(Math.abs(width*scale/(height*scale)-box.width/box.height)<1e-10)
  }
 }
}
assert.throws(()=>layout(cards.slice(0,8).map(c=>c.key)))
assert.throws(()=>layout(['v','v']))
for(let i=0;i<360;i++){
 const {index,style,peek}=timeline(i/30,view.turns)
 const state=view.turns[index]
 bounds(style.slots??layout(state.keys),style)
 if(peek)assert(state.keys.includes(peek.key))
 assert.equal(state.stock+state.discard+state.keys.length,9)
}
// Confirm the field, its HUD and the end-turn button stay in their approved positions.
const ref=createCanvas(W,H).getContext('2d')
for(const [i,t] of [.15,5,7.9,11].entries()){
 view.fields(ref,t)
 const test=view.draw(t,i).getContext('2d')
 const regions=[[0,0,W,586],[0,586,544,115],[1398,704,274,229]]
 for(const [x,y,w,h] of regions){
  assert.equal(Buffer.compare(Buffer.from(test.getImageData(x,y,w,h).data),Buffer.from(ref.getImageData(x,y,w,h).data)),0,JSON.stringify({i,x,y}))
 }
}
console.log('PASS K2.5 · 16 cards, 4 states, 3 alternative deals, 7 viewports x 8 hand sizes, 360 layout frames, A2 alignment')
