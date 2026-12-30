import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {make} from '../a41/scene.mjs'
import {frame,sockets} from '../a42/motion.mjs'
import {assets,entry} from '../a43/scene.mjs'
import {pose} from '../a43/keeper.mjs'
import {continuity,dist,near} from '../a43/continuity.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {action} from '../../live/combat.mjs'
import {snapshot} from '../../../docs/simulations/k25-hand.mjs'
import {example,takes,replay,pressure,track,gesture,contact,emitter,fly,launch} from './motion.mjs'
import {stage} from './scene.mjs'

// The native canvas retains render buffers. Release them after each
// independent take rather than growing a single long-lived render process.
const only=Number(process.argv[3])
if(!Number.isInteger(only)){
 const sums={}
 for(const i of [4,3,2,1,0]){
  const value=execFileSync(process.execPath,[process.argv[1],process.argv[2],String(i)],{encoding:'utf8'})
  const result=JSON.parse(value)
  for(const [k,n] of Object.entries(result)){
   sums[k]=k==='loose'?Math.max(sums[k]||0,n):(sums[k]||0)+n
  }
  console.log('OK',takes[i]?.[0]??'additional cases',result)
 }
 console.log('PASS',sums)
 process.exit(0)
}
assert(only>=0&&only<=takes.length)
const art=await assets(process.argv[2])
const stats={frames:0,heroes:0,contacts:0,boards:0,extra:0,loose:0}
const size=make(836,471),screen=size.getContext('2d')
function render(paint,t,reduced=false){
 screen.reset();screen.scale(.5,.5)
 const {s}=paint(screen,t,reduced)
 stats.boards++
 const data=Buffer.from(screen.getImageData(0,0,836,470).data.buffer)
 for(let i=3;i<data.length;i+=4*281)assert.equal(data[i],255)
 return {s,data}
}
const expected=[
 [3,2,15,0,15,19,136],[0,0,15,8,7,24,136],
 [1,1,15,15,0,19,84],[2,1,18,0,18,0,56]
]
if(only<takes.length){
 const i=only
 const take=example(i),{a,ctx,run,plan,clock}=take
 const start=structuredClone(run),saved=structuredClone(a)
 const r=plan.rays[0],j=r.slot
 assert.deepEqual([a.slots[j],r.lane,a.strike.force,r.stop,r.loss,a.after.life[j],a.after.boss],expected[i])
 assert.deepEqual(a.strike.target,[j])
 assert.equal(plan.late,i===3)
 assert.equal(r.falls,i===3)
 assert.equal(r.full,i===2)
 assert.equal(r.broken,i===1)
 for(const s of [a.before,...a.events.map(v=>v[1])])snapshot(ctx.a,s)
 const route=track(a,plan,clock),paint=stage(art,take)
 const at=t=>visibleState(run,a,t).state
 assert.deepEqual(at(a.impact-1e-6),a.before)
 assert.equal(at(a.impact).life[j],a.before.life[j]-r.loss)
 for(const t of [a.impact,a.back,a.turn-.0001])assert.equal(at(t).sh[j],a.before.sh[j]-r.stop)
 if(r.full){
  assert.equal(at(a.back-.001).boss,91);assert.equal(at(a.back).boss,84)
  assert.equal(at(a.release).sh[a.slots.indexOf(0)],1)
 }
 assert.deepEqual(at(a.duration),a.after)
 for(const d of [launch,0]){
  const t=a.impact+d,time=clock+t,k=pose(time,gesture(a,plan,t))
  const f=fly(k,time,route,d,plan.late)
  if(d===launch)near(dist(emitter(k,time),f.c),0)
  else{
   const p=frame(a,plan,t,time)
   near(dist(f.tip,contact(p,a,r).end),0)
   near(dist(route.spell,sockets(p,a,j).spell),0)
  }
  stats.contacts++
 }
 continuity(art,take,gesture,stats)
 for(const time of [-.13,.14,.32,.6,.72,.81,a.back,a.turn,a.release,a.duration]){
  assert.deepEqual(render(paint,time).s,at(time))
 }
 const exact=render(paint,a.impact)
 render(paint,a.duration+.001)
 assert(exact.data.equals(render(paint,a.impact).data))
 assert(render(paint,0,true).data.equals(render(paint,.68,true).data))
 assert(render(paint,a.duration,true).data.equals(render(paint,a.duration+.375,true).data))
 assert.deepEqual(saved,a);assert.deepEqual(start,run)
 const result=structuredClone(a.before)
 ctx.advance(result,[]);assert.deepEqual(result,a.after)
}else{
// Cover the fourth formation, a real burn and a real echo. Exercise
// interception and lethal fire on isolated copies, outside the film.
for(const [team,ops] of [[2,'h t1 . g !2 . w h v0 . x . w p v2 d . g t0 . h d v2'],[2,'. p g l0 . g !1 . l0 d p v0']]){
 const take={...replay(team,ops),clock:2}
 const {a,plan}=take
 if(a.tick){
  assert.equal(a.tick,.49);assert.equal(a.strike.tick,5);near(a.impact,1.21)
  assert.equal(a.slots[plan.rays[0].slot],2);assert.equal(plan.rays[0].lane,1)
  assert(plan.rays[0].broken)
 }else assert.equal(a.strike.echo,4)
 const paint=stage(art,take)
 for(const t of [.18,.49,a.impact,a.back,a.duration])render(paint,t)
 stats.extra++
}
for(const mode of ['guard','fire','weak']){
 const {ctx,run}=entry(3),s=structuredClone(run.s)
 if(mode==='guard'){s.guard=true;s.sh[0]=11}
 if(mode==='fire'){s.boss=1;s.fire=[4];s.burn=1}
 if(mode==='weak')s.weak=true
 const a=action(ctx,s,'end'),plan=pressure(a)
 if(mode==='fire'){
  assert(a.lethal);assert(!plan.rays.length);assert.equal(track(a,plan,1),null)
  assert.equal(gesture(a,plan,.26),null);assert.deepEqual(a.after.life,s.life)
 }else if(mode==='guard'){
  assert.deepEqual(s.target,[2]);assert.equal(plan.rays[0].slot,0);assert.equal(plan.rays[0].loss,4)
 }else assert.equal(plan.rays[0].loss,12)
 const paint=stage(art,{ctx,run:{...run,s:a.after},a,plan,clock:1})
 for(const t of [.23,.49,a.impact,a.duration])render(paint,t)
 stats.extra++
}
assert.throws(()=>pressure(action(entry(0).ctx,entry(0).run.s,'v')))
}
console.log(JSON.stringify(stats))
