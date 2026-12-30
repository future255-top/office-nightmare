import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {action,cards,dealt,finish,context,advance,prize,over,usable,rules} from './combat.mjs'
import {display,W,H} from './display.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
cards()
let states=0,steps=0,seq=0
const examples=new Map()
function simulate(r,n){
 const ctx=context(r)
 while(!over(r.s)&&r.s.turn<22){
  const s=r.s
  const avail=[...s.hand,'!1','!2','!0'].filter(k=>usable(ctx,s,k))
  for(const k of [...avail,'end']){
   const i=ctx.a.indices(s)[0]
   const saved=JSON.stringify(s)
   const f=action(ctx,s,k,i)
   assert.equal(saved,JSON.stringify(s))
   const key=f.id+(f.id==='!1'?f.power:f.rank)
   if(!examples.has(key))examples.set(key,{ctx,run:{...r,s:f.after},fx:f})
   if(f.raw){
    const last=f.hits.at(-1)
    assert.equal(last.hp,f.after.boss);assert.equal(last.ward,f.after.ward,JSON.stringify([f.id,f.hits,s.fire,f.after.plus,s.boss,s.ward]))
    if(f.id==='!1'){assert.equal(f.raw,14+4*f.power);assert(!f.contributors&&!f.links)}
   }
   assert(f.after.e>=0)
   steps++
  }
  const k=avail.length?avail[(n++*13+s.rng)%avail.length]:'end'
  r.s=action(ctx,s,k,ctx.a.indices(s)[0]).after
  states++
 }
 return finish(r)
}
let wins=0,keeper=0
for(let n=1;n<=Number(process.env.RUNS||100);n++){
 const r=simulate(dealt(n),n)
 if(!r.reward)continue
 wins++
 for(const k of ['+r','+u','+a','+d','*r','*u','*a','*v','*g','*h','*p','*w']){
  const b=advance({...r,reward:{...r.reward,prize:k}})
  assert.equal(b.s.boss,136)
  if(!simulate(b,n).s.boss)keeper++
 }
}
console.log({wins,keeper,steps,states,examples:[...examples.keys()]})
if(process.argv[2]){
 const dir=process.argv[2]+'/combat14/'
 const art={floor:await loadImage(dir+'floor-142.webp'),rig:await loadImage(dir+'rig-142.png'),packed:JSON.parse(readFileSync(dir+'rig-142.json','utf8'))}
 for(const file of ['cards','victory','ulti'])art[file]=await loadImage(process.argv[2]+'/combat14/'+(file==='cards'?'cards-145':file)+'.webp')
 const draw=display(createCanvas,Path2D,art),c=createCanvas(1088,612),g=c.getContext('2d')
 g.scale(c.width/W,c.height/H)
 function frame(ui,t=0,name){
  g.save();draw(g,{key:null,info:null,ult:null,seq:seq++,...ui},1.6+t,t);g.restore()
  if(name)writeFileSync('/tmp/qa14-'+name+'.jpg',c.toBuffer('image/jpeg',90))
 }
 let run=dealt(),ui={run,ctx:context(run)}
 frame(ui,0,'idle')
 for(const [k,e] of examples){
  for(const t of [.1,.45,.65,.95,1.3,1.9,2.38,2.59,2.85])if(t<e.fx.duration)frame(e,t,t===.95?k:null)
  if(k==='!12')frame({...e,run:{...e.run,s:e.fx.before},fx:null,ult:1},0,'ulti')
 }
 run.s.boss=0;finish(run)
 frame(ui,0,'prize')
 for(const type of ['select','replace','remove','confirm']){
  run.reward=prize.act(run.reward,type,type==='select'?'B':'r')
  frame(ui,0,type)
 }
 console.log('Rendered checks OK')
}
