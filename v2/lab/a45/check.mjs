import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {make} from '../a41/scene.mjs'
import {frame,sockets} from '../a42/motion.mjs'
import {paths} from '../a42/effects.mjs'
import {assets,entry} from '../a43/scene.mjs'
import {pose} from '../a43/keeper.mjs'
import {continuity,dist,near} from '../a43/continuity.mjs'
import {replay,contact} from '../a44/motion.mjs'
import {action} from '../../live/combat.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {snapshot} from '../../../docs/simulations/k25-hand.mjs'
import {example,takes,overtime,tracks,gesture,flight,launch} from './motion.mjs'
import {sample} from './chain.mjs'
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
const stats={frames:0,heroes:0,contacts:0,clasps:0,boards:0,extras:0,combinations:0,loose:0}
const screen=make(836,471).getContext('2d')
function render(paint,t,reduced=false){
 screen.reset();screen.scale(.5,.5)
 const {s}=paint(screen,t,reduced)
 stats.boards++
 const data=Buffer.from(screen.getImageData(0,0,836,470).data.buffer)
 for(let i=3;i<data.length;i+=4*281)assert.equal(data[i],255)
 return {s,data}
}
function verify(take){
 const {a,plan,clock,ctx,run}=take
 const save=structuredClone(run),cue=structuredClone(a)
 const routes=tracks(a,plan,clock),paint=stage(art,take)
 const at=t=>visibleState(run,a,t).state
 for(const route of routes){
  const r=route.r
  assert(a.before.life[r.slot]>0)
  assert.equal(r.lane,a.pos[r.slot])
  for(const d of [launch,0]){
   const t=a.impact+d,time=clock+t,k=pose(time,gesture(a,plan,t))
   const f=flight(k,route,d)
   if(d===launch)near(dist(k.watch,f.tip),0)
   else{
    const p=frame(a,plan,t,time)
    near(dist(f.tip,contact(p,a,r).end),0)
    near(dist(route.spell,sockets(p,a,r.slot).spell),0)
   }
   stats.contacts++
  }
 }
 if(!a.lethal){
  assert.deepEqual(at(a.impact-1e-6).life,a.before.life)
  assert.deepEqual(at(a.impact).life,a.before.life.map((n,j)=>n-a.loss[j]))
  for(const t of [a.impact,a.back,a.turn-.0001])
   assert.deepEqual(at(t).sh,a.before.sh.map((n,j)=>n-a.stop[j]))
 }
 for(const t of [-.17,.23,a.impact-.168,a.impact,a.impact+.065,a.back+.02,a.turn,a.release,a.duration]){
  assert.deepEqual(render(paint,t).s,at(t))
 }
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
  [1,[0],9,[22,27,19],116],[0,[0,1,2],5,[26,22,14],112],
  [0,[0,1,2],5,[19,27,23],105],[4,[2],12,[12,9,3],66],
  [0,[0,1],8,[4,5,0],45]
 ]
 assert.deepEqual([a.before.e,a.strike.target,a.strike.force,a.after.life,a.after.boss],expected[only])
 assert.equal(plan.late,only>=3)
 assert.equal(plan.spread,!a.before.e)
 assert.equal(a.impact,.72)
 if(only===1){
  const one=example(0)
  assert.deepEqual(action(one.ctx,one.a.before,'d').after,a.before)
  assert.equal(one.frames,take.frames);assert.equal(one.clock,take.clock)
 }
 if(only===2){
  assert(a.stop.every(n=>n===5));assert.equal(paths(a,plan).length,3)
  assert.equal(a.strike.reflected,7)
  const at=t=>visibleState(run,a,t).state
  assert.equal(at(a.back-.001).boss,112);assert.equal(at(a.back).boss,105)
  assert.deepEqual(at(a.back).sh,[3,3,3]);assert.equal(at(a.release).sh[0],1)
 }
 if(only===4){
  assert.deepEqual(plan.rays.map(r=>r.lane),[2,0])
  assert.equal(a.before.life[2],0);assert.equal(a.after.life[2],0)
  assert.deepEqual(visibleState(run,a,a.impact).state.life,[3,5,0])
  assert.deepEqual(a.gains,[1,0,0])
 }
 for(const s of [a.before,...a.events.map(v=>v[1])])snapshot(ctx.a,s)
 const routes=verify(take)
 continuity(art,take,gesture,stats,(t,k,label)=>{
  const d=t-a.impact
  if(d<launch||d>0)return
  for(const route of routes){
   const f=flight(k,route,d),{v,length}=sample(f)
   assert(Number.isFinite(length))
   near(dist(v[0].p,k.watch),0)
   const eye=[f.tip[0]-66*f.size*Math.cos(f.angle),f.tip[1]-66*f.size*Math.sin(f.angle)]
   assert(dist(v.at(-1).p,eye)<.08,label+' eyelet')
   assert(v.every(s=>s.p[1]>115&&s.p[1]<478&&dist(s.p,k.head)>43),label+' clearance')
   stats.clasps++
  }
 })
}else{
 // Four parties, every nonempty subset of heroes, five energy levels
 // and both phases. Isolated rule fixtures never enter the review film.
 for(let team=0;team<4;team++){
  const {ctx,run}=entry(team),second=action(ctx,run.s,'end').after
  assert.throws(()=>overtime(action(ctx,run.s,'end')))
  for(const late of [false,true])for(let mask=1;mask<8;mask++)for(let e=0;e<=4;e++){
   const s=structuredClone(second)
   const living=[0,1,2].filter(j=>(1<<j)&mask)
   s.e=e;s.late=late;s.base=late?12:9;s.target=[living.at(-1)]
   s.life=s.life.map((n,i)=>mask&(1<<i)?n:0)
   for(const zone of ['hand','pile','discard'])s[zone]=s[zone].filter(k=>s.life[ctx.a.owner(k)])
   const a=action(ctx,s,'end'),plan=overtime(a)
   assert.equal(plan.spread,e===0)
   assert.deepEqual(plan.rays.map(r=>r.slot),e?s.target:living)
   assert.equal(a.strike.force,(e?9:5)+(late?3:0))
   assert.equal(tracks(a,plan,1).length,e?1:living.length)
   stats.combinations++
  }
 }
 const cases=[
  [2,'h . g x',a=>{assert.equal(a.tick,.49);near(a.impact,1.21);assert.equal(a.strike.tick,5)}],
  [0,'r . g p',a=>assert.equal(a.strike.echo,12)],
  [0,'h w d . w p !0',a=>assert.deepEqual([a.strike.echo,a.strike.reflected],[12,3])],
  [0,'w d h . a u d . w !1 r h . p v1 a . g u',a=>assert.deepEqual(a.loss,[3,3,3])],
  [0,'v0 w h . a u . !0 h . . u . a h . d r u v1 . a u',a=>{
   assert.deepEqual(a.strike.target,[1]);assert.equal(a.strike.force,8)
   assert.deepEqual(a.after.life,[0,0,0])
  }]
 ]
 for(const [team,ops,check] of cases){
  const take={...replay(team,ops,overtime),clock:2}
  check(take.a);verify(take);stats.extras++
 }
 for(const mode of ['redirect','lethal','mixed']){
  const {ctx,run}=entry(0),s=action(ctx,run.s,'end').after
  if(mode==='redirect'){s.guard=true;s.sh[0]=6}
  if(mode==='lethal'){s.e=0;s.boss=1;s.fire=[4];s.burn=1}
  if(mode==='mixed'){s.e=0;s.sh=[5,3,0]}
  const a=action(ctx,s,'end'),plan=overtime(a)
  if(mode==='lethal'){
   assert(a.lethal);assert.equal(plan.rays.length,0);assert.equal(gesture(a,plan,.26),null)
  }
  if(mode==='redirect'){
   assert.deepEqual(a.strike.target,[0]);assert.equal(a.loss[0],3)
  }
  if(mode==='mixed'){
   assert.deepEqual(a.stop,[5,3,0]);assert.deepEqual(a.loss,[0,2,5])
  }
  verify({a,plan,ctx,run:{...run,s:a.after},clock:4});stats.extras++
 }
}
console.log(JSON.stringify(stats))
