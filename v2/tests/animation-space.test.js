import {test} from 'node:test'
import assert from 'node:assert/strict'
import {action,cards,context} from '../live/combat.mjs'
import {trial,practices} from '../live/practice.mjs'
import {formation,feetAt,shiftAt,anchors,joints,launchPoint,worldBoss,bossShift,plus,minus,victims} from '../live/space.mjs'
import {targets,canPlay,tracks,imagePaths} from '../live/presentation.mjs'
import {recipe} from '../live/motifs.mjs'
import {handTap,memberAt,ultiTap} from '../live/input.mjs'
import {sample} from '../lab/a2/tracks.js'
import {pose as resting,target} from '../../docs/simulations/a39-actions.mjs'
import {geometry} from '../../docs/simulations/a36-action.mjs'
import {destination,plan,pose} from '../lab/a41/motion.mjs'

cards()
const near=(a,b)=>assert(Math.hypot(...minus(a,b))<1e-8,JSON.stringify({a,b}))
const moved={party:[[1170,526],[410,464],[785,502]],boss:[628,216]}
function setup(hero,key,team){
 const z=trial(hero,key,1,false,team),ctx=context(z.run)
 return {...z,ctx,s:z.run.s}
}

test('120 synthetic teams of ten IDs share one motif and independent world anchors',()=>{
 // Ten test IDs, using the existing art. These do not unlock any characters.
 const ids=Array.from({length:10},(_,i)=>'test-'+i)
 const skins=Object.fromEntries(ids.map((id,i)=>[id,i%4]))
 const p=resting({duration:0},0,1.6)
 const recipes=new Set()
 let count=0
 for(let x=0;x<8;x++)for(let y=x+1;y<9;y++)for(let z=y+1;z<10;z++){
  const slots=[ids[z],ids[x],ids[y]],field={...moved,skins}
  const group=formation(slots,field)
  assert.deepEqual(group.order.map(i=>group.pos[i]),[0,1,2])
  for(const owner of [0,1,2]){
   const id='new-card-'+count+'-'+owner,aim=(owner+1)%3
   const fx={...group,id,owner,aim,before:{life:[1,1,1]},...recipe({id},{motif:'barrier'})}
   recipes.add(fx.motif)
   assert.deepEqual(targets(fx),[aim])
   const points=anchors(p,fx)
   const native=formation(slots,{skins})
   near(points.source,plus(joints(p,native,owner).light,minus(field.party[owner],feetAt(native,owner))))
   near(points.feet[fx.pos[aim]],field.party[aim])
   const shield=geometry({...p,points},{aim:fx.pos[aim]})
   near([shield.ground,shield.y],field.party[aim])
   near(shield.source,points.source)
   const [path]=imagePaths(fx)
   near(path.to,plus(field.party[aim],[0,-144]))
   assert(!canPlay({clips:{}},fx))
   assert.deepEqual(fx.slots,slots)
  }
  count++
 }
 assert.equal(count,120)
 assert.equal(recipes.size,1)
})

test('All approved motifs survive new card IDs, moved heroes, boss relocation and missing sheets',()=>{
 let n=0
 for(const [h,keys] of practices.entries())for(const key of [...keys,'ult']){
  const {ctx,s,slot,run}=setup(h,key)
  const before=structuredClone(run)
  const a=action(ctx,s,slot,1)
  ctx.field=structuredClone(moved)
  const f=action(ctx,s,slot,1)
  const alias={...f,id:'another-'+n,hero:971}
  assert.deepEqual(f.after,a.after)
  assert.deepEqual(targets(alias),targets(a))
  assert.deepEqual(tracks(alias),[])
  assert.deepEqual(tracks({...a,id:alias.id,hero:alias.hero}),tracks(a))
  assert.deepEqual(recipe({id:'clone'},{motif:f.motif}),recipe({id:f.id}))
  assert(!canPlay({clips:{}},a))
  assert(!canPlay({clips:{}},alias))
  assert.deepEqual(run,before)
  const from=feetAt(f,f.owner).slice()
  ctx.field.party[f.owner][0]+=100
  near(feetAt(f,f.owner),from)
  const p=resting({duration:0},0,1.6)
  const world=worldBoss(p,bossShift(f))
  near(anchors(world,f).boss,plus(moved.boss,minus(p.hydra.crest,[901,278])))
  for(const i of f.order){
   near(minus(joints(p,f,i).head,joints(p,a,i).head),minus(moved.party[i],feetAt(a,i)))
   // The heal icon stays on the inward-facing side when a hero crosses.
   near(target(f,p,i),plus(joints(p,f,i).head,[[24,3,-23][f.pos[i]],-85]))
  }
  n++
 }
 assert.equal(n,20)
})

test('Independent emitter, self, team, cover, redirected and dead targets',()=>{
 const {ctx,s,slot}=setup(2,'w')
 const original=action(ctx,s,slot)
 ctx.animations={w:{motif:'intercept'}}
 const shield=action(ctx,s,slot,0)
 assert.deepEqual(targets(shield),[shield.owner])
 assert.equal(shield.owner,2)
 assert.deepEqual(shield.after,original.after)
 assert.deepEqual(targets({...shield,reach:'team',before:{life:[1,0,1]}}),[0,2])
 assert.deepEqual(targets({...shield,reach:'ally',aim:1,before:{life:[1,0,1]}}),[])
 ctx.field={source:[0,158],target:[1598,448]}
 ctx.animations.w={motif:'projectile'}
 const free=action(ctx,s,slot)
 assert.deepEqual(imagePaths(free),[{i:-1,from:[0,158],to:[1598,448]}])
 assert.deepEqual(tracks(free),[])
 assert.deepEqual(free.after,original.after)
 const hit={...free,reach:'strike',strike:{target:[2,1],forces:[0,11,4]},
  intent:{target:[0]},before:{life:[1,0,4]},after:{life:[1,0,0]},stop:[0,0,1],loss:[0,0,3]}
 assert.deepEqual(targets(hit),[2])
 assert.deepEqual(victims(hit),[{slot:2,lane:2,stop:1,loss:3,broken:true,full:false,falls:true}])
 assert.deepEqual(victims({...hit,lethal:true}),[])
 assert.deepEqual(targets({...hit,lethal:true}),[])
 assert.deepEqual(victims({...hit,strike:{fortify:true}}),[])
})

test('A released shot stays at its initial world origin while a tether continues to follow the hand',()=>{
 const a={...formation([2,0,1],moved),owner:0}
 const at=(u,clock)=>sample(clock)
 const launch=.42,clock=1.8
 const origin=launchPoint(a,launch,clock+launch,launch,at)
 for(const t of [.45,.9,1.7])near(launchPoint(a,t,clock+t,launch,at),origin)
 const tether=launchPoint(a,1.7,clock+1.7,launch,at,true)
 assert(Math.hypot(...minus(tether,origin))>.1)
 near(launchPoint({...a,field:{source:[0,0]}},1,2,launch,at),[0,0])
})

test('Hydra shoulder, shield and recoil use the recipient rig, not the lane number',()=>{
 const {ctx,s}=setup(0,'v')
 const f=action(ctx,s,'end')
 const a={...f,...formation([1,2,0],moved),before:{...f.before,t:0,b:0},
  strike:{...f.strike,target:[0],forces:[10,0,0]},stop:[3,0,0],loss:[7,0,0]}
 const q=plan(a),r=q.rays[0]
 assert.equal(r.lane,2)
 // Put a different body in visual lane 1, with no Chronos rig present.
 Object.assign(a,formation([2,3,0],{...moved,party:[moved.party[2],moved.party[1],moved.party[0]]}))
 const rays=plan(a),v=rays.rays[0]
 assert.equal(v.lane,1)
 const p=pose(a,rays,a.impact+.14,2),idle=sample(2)
 assert.notDeepEqual(p.ember.head,idle.ember.head)
 assert.deepEqual(p.chronos.head,idle.chronos.head)
 near(destination(p,v).shield,plus(plus(p.ember.head,shiftAt(a,0)),[15,-71]))
 near(destination(p,{...v,stop:0}).end,plus(plus(p.ember.head,shiftAt(a,0)),[9,19]))
})

test('Moving actors updates touch targets for cards and ultimates, including a new layout in the same context',()=>{
 const {ctx,run,key}=setup(0,'v')
 const ui={ctx,run,key,ult:null}
 const casts=[]
 assert.equal(memberAt(ctx,1170,426),2)
 ctx.field=moved
 handTap(ui,undefined,1170,426,(...args)=>casts.push(args))
 assert.deepEqual(casts,[[key,0]])
 assert.equal(memberAt(ctx,410,364),1)
 ui.ult=1
 ctx.field={...moved,boss:[350,204]}
 ultiTap(ui,239,188,(...args)=>casts.push(args))
 assert.deepEqual(casts.at(-1),['!1'])
})
