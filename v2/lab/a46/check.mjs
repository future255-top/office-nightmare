import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {make} from '../a41/scene.mjs'
import {frame,sockets} from '../a42/motion.mjs'
import {paths} from '../a42/effects.mjs'
import {assets,entry} from '../a43/scene.mjs'
import {pose,displacement} from '../a43/keeper.mjs'
import {continuity,dist,near} from '../a43/continuity.mjs'
import {replay,contact} from '../a44/motion.mjs'
import {action} from '../../live/combat.mjs'
import {feetAt,plus,minus} from '../../live/space.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {snapshot} from '../../../docs/simulations/k25-hand.mjs'
import {example,takes,signature,tracks,gesture,windup} from './motion.mjs'
import {flight,trace,begin,launch,done,paths as imprintPaths} from './stroke.mjs'
import {stage} from './scene.mjs'

const only=Number(process.argv[3])
if(!Number.isInteger(only)){
 const sums={}
 for(let i=takes.length;i>=0;i--){
  const data=execFileSync(process.execPath,[process.argv[1],process.argv[2],String(i)],{encoding:'utf8'})
  const result=JSON.parse(data)
  for(const [k,n] of Object.entries(result)){
   sums[k]=k==='loose'?Math.max(sums[k]||0,n):(sums[k]||0)+n
  }
  console.log('OK',takes[i]?.[0]??'additional cases',result)
 }
 console.log('PASS',sums)
 process.exit(0)
}
const art=await assets(process.argv[2])
const stats={frames:0,heroes:0,contacts:0,seals:0,boards:0,extras:0,combinations:0,transfers:0,loose:0}
const screen=make(836,471).getContext('2d')
function render(paint,t,reduced=false){
 screen.reset();screen.scale(.5,.5)
 const {s}=paint(screen,t,reduced)
 stats.boards++
 const data=Buffer.from(screen.getImageData(0,0,836,470).data.buffer)
 for(let i=3;i<data.length;i+=4*281)assert.equal(data[i],255)
 return {s,data}
}
const close=(p,q)=>near(dist(p,q),0)
function verify(take){
 const {a,plan,clock,ctx,run}=take
 const save=structuredClone(run),cue=structuredClone(a)
 const routes=tracks(a,plan,clock),paint=stage(art,take)
 const at=t=>visibleState(run,a,t).state
 assert.equal(routes.filter(v=>v.r.marked).length,a.lethal?0:1)
 assert.equal(routes.length,new Set(a.strike.target).size)
 const source=pose(clock+a.impact+begin,gesture(a,plan,a.impact+begin),a.field)
 const p=frame(a,plan,a.impact,clock+a.impact)
 for(const route of routes){
  const {r}=route
  assert(a.before.life[r.slot]>0)
  assert.equal(r.lane,a.pos[r.slot])
  assert.equal(r.marked,r.slot===a.before.signer)
  close(trace(route,begin).tip,a.field?.source??source.palm)
  close(trace(route,done).tip,flight(route,launch).tip)
  close(flight(route,0).tip,contact(p,a,r).end)
  close(route.spell,sockets(p,a,r.slot).spell)
  close(route.feet,feetAt(a,r.slot))
  stats.contacts+=3
 }
 if(!a.lethal){
  assert.deepEqual(at(a.impact-1e-6).life,a.before.life)
  assert.deepEqual(at(a.impact).life,a.before.life.map((n,j)=>n-a.loss[j]))
  for(const t of [a.impact,a.back,a.turn-.0001])
   assert.deepEqual(at(t).sh,a.before.sh.map((n,j)=>n-a.stop[j]))
 }
 for(const t of [0,.24,a.impact-.69,a.impact-.18,a.impact,a.impact+.065,a.back+.02,a.turn,a.release,a.duration]){
  assert.deepEqual(render(paint,t).s,at(t))
 }
 // Seeking directly back onto the slam must not trigger another hit.
 const exact=render(paint,a.impact)
 render(paint,a.duration+.38)
 assert(exact.data.equals(render(paint,a.impact).data))
 assert(render(paint,0,true).data.equals(render(paint,.37,true).data))
 assert(render(paint,a.duration,true).data.equals(render(paint,a.duration+.375,true).data))
 assert.deepEqual(a,cue);assert.deepEqual(run,save)
 const end=structuredClone(a.before)
 ctx.advance(end,[]);assert.deepEqual(end,a.after)
 assert.deepEqual(at(a.duration),a.after)
 return routes
}
if(only<takes.length){
 const take=example(only),{a,ctx,plan,run}=take
 const expected=[
  [0,[16,8,8],[0,14,10],87],[2,[8,8,16],[3,14,2],87],
  [1,[8,16,8],[17,5,20],131],[0,[16,8,8],[39,27,19],117],
  [1,[11,19,11],[6,4,10],57]
 ]
 assert.deepEqual([a.before.signer,a.strike.forces,a.after.life,a.after.boss],expected[only])
 assert.equal(plan.late,only===4)
 near(a.impact,(a.tick||0)-begin)
 if(only===1){
  const first=example(0)
  for(const key of ['life','sh','boss','e','hand','turn'])
   assert.deepEqual(a.before[key],first.a.before[key])
  assert.equal(first.frames,take.frames);assert.equal(first.clock,take.clock)
  assert.deepEqual(takes[0][2].split(' ').slice(-2),takes[1][2].split(' ').slice(-2).reverse())
 }
 if(only===2){
  assert.equal(a.strike.tick,5);near(a.tick,.49)
  assert.deepEqual(a.pos,[0,2,1])
  assert.deepEqual(visibleState(run,a,a.impact).state.life,[16,5,20])
  assert.deepEqual(a.gains,[1,0,0])
 }
 if(only===3){
  assert.deepEqual(a.stop,[16,8,8]);assert.equal(paths(a,plan).length,3)
  assert.equal(a.strike.reflected,8)
  const at=t=>visibleState(run,a,t).state
  assert.equal(at(a.back-.001).boss,125);assert.equal(at(a.back).boss,117)
  assert.deepEqual(at(a.back).sh,[1,0,0]);assert.equal(at(a.release).sh[0],1)
 }
 if(only===4){assert.equal(a.before.before,68);assert.deepEqual(a.loss,[5,14,6])}
 for(const s of [a.before,...a.events.map(v=>v[1])])snapshot(ctx.a,s)
 const routes=verify(take)
 continuity(art,take,gesture,stats,(t,k,label)=>{
  const d=t-a.impact
  if(d<launch||d>0)return
  for(const route of routes){
   const {tip,size}=flight(route,d)
   assert(dist(k.head,tip)>42+46*size,label+' face')
   assert(tip[1]-46*size>79&&tip[1]+46*size<586,label+' edge')
   stats.seals++
  }
 })
}else{
 // Rule matrix only. The film uses the unmodified action sequences above.
 for(let team=0;team<4;team++){
  const {ctx,run}=entry(team),second=action(ctx,run.s,'end').after
  const third=action(ctx,second,'end').after
  assert.throws(()=>signature(action(ctx,second,'end')))
  assert.equal(third.life[third.signer],Math.max(...third.life))
  for(let mask=1;mask<8;mask++){
   const living=[0,1,2].filter(j=>(1<<j)&mask)
   for(const signer of living)for(const late of [false,true])for(const weak of [false,true])
    for(const shield of [0,6,12,24]){
     const s=structuredClone(third)
     Object.assign(s,{late,weak,base:late?11:8,signer,target:living})
     s.life=s.life.map((n,i)=>mask&(1<<i)?n:0)
     s.sh=s.life.map(n=>n?shield:0)
     for(const zone of ['hand','pile','discard'])s[zone]=s[zone].filter(k=>s.life[ctx.a.owner(k)])
     const a=windup(action(ctx,s,'end')),plan=signature(a)
     const force=s.base-(weak?3:0)
     assert.equal(a.strike.force,force)
     assert.deepEqual(plan.rays.map(r=>r.slot),living)
     assert.deepEqual(plan.rays.filter(r=>r.marked).map(r=>r.slot),[signer])
     for(const slot of living){
      const n=force+(slot===signer?8:0)
      assert.equal(a.strike.forces[slot],n)
      assert.equal(a.stop[slot],Math.min(n,shield))
      assert.equal(a.loss[slot],Math.min(s.life[slot],Math.max(n-shield,0)))
     }
     assert.equal(tracks(a,plan,1).length,living.length)
     stats.combinations++
    }
  }
 }
 for(const [team,ops,check] of [
  [3,'. .',a=>assert.equal(a.before.signer,1)],
  [0,'. u . p r h !0',a=>assert.deepEqual([a.strike.tick,a.strike.echo,a.strike.reflected],[5,8,8])],
  [3,'v0 t0 l1 . g x . x !1 . g . d v2 x . v1 g a . l1 d x . g u . u a v0',
    a=>assert.deepEqual(a.strike.target,[0,1])],
  [1,'. u p a . h p r !1 . x a . u r . u r a',a=>assert.deepEqual(a.after.life,[0,0,0])]
 ]){
  const raw=replay(team,ops,signature),a=windup(raw.a)
  check(a);verify({...raw,a,clock:2});stats.extras++
 }
 const base=example(1),{ctx,run}=base,delta=[-82,19]
 const offset=minus(delta,displacement({boss:[0,0]}))
 const party=base.a.slots.map((_,i)=>plus(feetAt(base.a,i),delta))
 const ref=tracks(base.a,base.plan,base.clock)
 // Transfer the same pen and stamp back to the other side. The effect
 // only sees a start point, an end point and the requested emphasis.
 const actionAt=base.a.impact+begin,time=base.clock+actionAt
 const idle=frame(base.a,base.plan,actionAt,time)
 const end=pose(time).core
 for(const slot of base.a.order){
  const source=sockets(idle,base.a,slot).spell
  const [route]=imprintPaths(source,[{r:{marked:true,stop:0},hit:{end}}])
  close(trace(route,begin).tip,source)
  close(trace(route,launch).tip,flight(route,launch).tip)
  close(flight(route,0).tip,end)
  stats.transfers++
 }
 for(const mode of ['lethal','translate','free','swap']){
  const s=structuredClone(base.a.before)
  if(mode==='lethal'){s.boss=1;s.fire=[4];s.burn=1}
  if(mode==='translate')ctx.field={party,boss:offset}
  if(mode==='free')ctx.field={source:[1500,186],boss:[963,202]}
  if(mode==='swap')ctx.field={party:[[1128,496],[415,466],[783,517]],boss:[631,213]}
  const a=windup(action(ctx,s,'end')),plan=signature(a)
  if(mode==='lethal'){
   assert(a.lethal);assert.equal(plan.rays.length,0);assert.equal(gesture(a,plan,.26),null)
  }
  const r=verify({a,plan,ctx,run:{...run,s:a.after},clock:base.clock})
  if(mode==='translate')for(const [i,route] of r.entries()){
   for(const d of [launch,-.348,-.1,0])
    close(flight(route,d).tip,plus(flight(ref[i],d).tip,delta))
  }
  if(mode==='free')assert(r.every(v=>v.dir===-1))
  if(mode==='swap')assert.equal(r.find(v=>v.r.marked).r.lane,1)
  stats.extras++
 }
}
console.log(JSON.stringify(stats))
