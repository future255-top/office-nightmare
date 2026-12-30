import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {cards,context,action,dealt,finish,advance,chooseTeam,lineups,prize,byKey,goal} from './combat.mjs'
import {formation} from './cues.mjs'
import {visibleState} from './presentation.mjs'
import {handTap,ultiTap} from './input.mjs'
import {trial,practices} from './practice.mjs'
import {timeline} from './encounter.mjs'
import {sheet} from './fire-plates.mjs'
import {artwork} from './boot.mjs'
import {W,H,display} from './display.mjs'
const {createCanvas:make,loadImage,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
const dir=resolve(process.argv[2]||'dist-pwa','combat14'),save=process.argv[3]
// Bound native raster memory. A long deferred drawing surface can retain
// previous frames even after the JS state is gone. Elixir alone has three
// healing layouts plus the reward matrix. Isolate those native contexts.
const only=Number(process.argv[4]),subset=Number(process.argv[5])
if(!Number.isInteger(only)||only===3&&!Number.isInteger(subset)){
 const totals={frames:0,casts:0,presses:0,teams:0,unique:0}
 const jobs=only===3?[[3,3],[3,2],[3,1]]:[[0],[1],[2],[3]]
 for(const job of jobs){
  const result=JSON.parse(execFileSync(process.execPath,[process.argv[1],resolve(dir,'..'),save||'',...job.map(String)],{encoding:'utf8'}))
  // Team 3 exercises the full set. Reordered subsets repeat the same keys.
  if(only===3&&job[1]!==3)result.unique=0
  for(const k of Object.keys(totals))totals[k]+=result[k]
 }
 assert.equal(totals.unique,only===3?9:36)
 if(only===3)console.log(JSON.stringify(totals))
 else console.log('PASS',totals)
 process.exit(0)
}
if(save)mkdirSync(save,{recursive:true})
const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
for(const [k,path] of Object.entries({...artwork.canvas,fire:sheet}))art[k]=await loadImage(resolve(dir,path))
cards()
const render=display(make,Path2D,art)
const canvas=make(1120,630),g=canvas.getContext('2d')
g.scale(1120/W,630/H)
let frames=0,casts=0,presses=0,teams=0
function frame(ui,t,tag){
 g.save();render(g,ui,1.66+(ui.fx?.tempo.real(t)??t),t);g.restore();frames++
 // Force execution on deferred Skia surfaces, including runs without image output.
 assert.equal(g.getImageData(557,247,1,1).data[3],255,tag)
 if(tag&&save)writeFileSync(resolve(save,tag+'.jpg'),canvas.toBuffer('image/jpeg',93))
}
const seen=new Set()
function tryCast(a,k,rank,team,hot=false){
 const r=trial(a,k,rank,hot,team)
 const {run,slot}=r,ctx=context(run)
 const s=run.s,group=formation(ctx.a.slots)
 const ui={run,ctx,key:r.key,ult:r.ult,fx:null,reduced:false,seq:1}
 const prefix=team+'-'+a+'-'+k+rank+(hot?'fire':'')
 const target=goal(ctx.a,slot),i=target==='boss'?0:1
 const saved=JSON.stringify(run)
 const [x,y]=target==='boss'?[887,210]:[[433,462],[816,462],[1232,462]][group.pos[i]]
 let selected
 const cast=(key,aim=0)=>{selected={key,aim}}
 if(r.ult!==null){
  ui.ult=null;ultiTap(ui,109,631,cast)
  ultiTap(ui,[405,816,1232][group.pos[r.ult]],807,cast)
  assert.equal(ui.ult,r.ult)
  ultiTap(ui,x,y,cast)
 }else handTap(ui,undefined,x,y,cast)
 assert.equal(selected?.key,slot)
 if(target==='ally')assert.equal(selected.aim,i)
 presses++
 frame(ui,-.1,prefix+'-start')
 const f=timeline(action(ctx,s,slot,i))
 assert.equal(JSON.stringify(run),saved)
 assert.equal(f.hero,a)
 assert.equal(f.id,k==='ult'?'!'+a:k==='passive'?['v','a','h','l'][a]:k)
 if(k!=='ult'&&k!=='passive')assert.equal(f.rank,rank)
 if(k==='ult'){
  assert.equal(s.e-f.after.e,2)
  assert.equal(f.at,2.48)
  assert(f.after.fired)
  if(a===1)assert.equal(f.hits.length,1)
  if(a===3)assert.deepEqual(f.delta,[8,3,8])
 }
 if(k==='x')assert.equal(f.power,(hot?14:4)+rank*2)
 if(k==='t')assert.equal(f.delta[i],3)
 if(k==='l')assert.equal(f.guard[i],2+rank*2)
 if(k==='E')assert.equal(f.after.recover[i],4+rank)
 if(k==='B')assert.equal(f.hits[0].lost,11+rank*2)
 if(k==='C')assert.equal(f.after.sh[i],4)
 seen.add(f.id+f.rank)
 const resolved=JSON.stringify(f.after)
 Object.assign(ui,{fx:f,key:null,ult:null});run.s=f.after
 const times=k==='ult'?[.431,1.156,1.68,1.965,2.279,2.51,2.66,2.91,3.17]:[.176,f.at*.78,f.at+.088,f.at+.364]
 for(const t of times)frame(ui,t,prefix+'-'+Math.round(t*1000))
 ui.reduced=true;frame(ui,.06);ui.reduced=false
 assert.equal(JSON.stringify(f.after),resolved)
 assert.equal(visibleState(run,f,f.duration).hp,f.after.boss)
 const end=timeline(action(ctx,f.after,'end'))
 ui.fx=end;run.s=end.after
 if(r.passive){
  if(a===0)assert(end.remember)
  if(a===1)assert(f.passive)
  if(a===2)assert.equal(end.strike.tick,5)
  if(a===3)assert(end.gains.some(Boolean))
 }
 for(const time of [end.tick,.18,end.impact-.17,end.impact+.092,end.back+.085,end.release+.156])
  if(time>0&&time<end.duration)frame(ui,time,prefix+'-end'+Math.round(time*1000))
 assert.deepEqual(visibleState(run,end,end.duration).state,end.after)
 ui.fx=null;frame(ui,0)
 casts++
}
for(const [team,hero] of [[0,1],[0,0],[0,2],[3,3],[2,3],[1,3],[1,1],[1,2],[2,0],[2,2],[3,0],[3,1]]){
 if(hero!==only||Number.isInteger(subset)&&team!==subset)continue
 for(const k of [...practices[hero],'ult','passive']){
  if(team===1||team===2||team===3&&hero!==3){
   if(!['ult','v','C','a','r','A','x','t','B'].includes(k))continue
  }
  for(const n of k==='ult'||k==='passive'||team===1||team===2?[1]:[1,2]){
   try{tryCast(hero,k,n,team);if(k==='x')tryCast(hero,k,n,team,true)}
   catch(e){console.error({team,hero,k,n});throw e}
  }
 }
}
for(const [i,ids] of practices.entries()){
 if(i!==only||only===3&&subset!==3)continue
 for(const id of ids)for(const rank of [1,2])assert(seen.has(id+rank))
 assert(seen.has('!'+i+'1'))
}
if(only===3&&subset===3)for(let mask=1;mask<8;mask++){
 const r=dealt(1714,'Elixir')
 r.s.life=r.s.life.map((hp,i)=>mask&(1<<i)?hp:0)
 r.s.boss=0;finish(r)
 assert(!r.reward.choosing&&r.reward.options)
 for(const i of lineups(r.reward)){
  const chosen=chooseTeam(r.reward,i)
  for(const [page,list] of prize.pages(chosen).entries())for(const key of list){
   const picked=prize.act({...chosen,page},'select',key)
   const z=byKey.get(key).starter?[picked]:prize.candidates(prize.act(picked,'replace')).filter(v=>!v.locked)
    .map(v=>prize.act(prize.act(picked,'replace'),'remove',v.key))
   for(const v of z){
    const reward=prize.act(v,'confirm')
    const next=advance({...r,reward})
    const ctx=context(JSON.parse(JSON.stringify(next)))
    assert.equal(next.team,i)
    assert.deepEqual(ctx.a.slots,prize.active(reward))
    assert.equal(next.s.boss,136)
    assert.equal(next.s.hand.length,5)
    assert(next.s.life.every((n,j)=>n>0&&n<=ctx.a.life[j]))
    assert.deepEqual(next.s,next.entry)
    teams++
   }
  }
 }
}
console.log(JSON.stringify({frames,casts,presses,teams,unique:seen.size}))
