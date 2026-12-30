import test from 'node:test'
import assert from 'node:assert/strict'
import {context,action,cards,prize,byKey,heroes,finish,advance,chooseTeam} from '../live/combat.mjs'
import {blockTrial,rewardTrial,testKeeper} from '../live/replay.mjs'
import {trial} from '../live/practice.mjs'
import {explain,offerGuide} from '../live/guide.mjs'
import {ultiTap} from '../live/input.mjs'
import {prepareIdle} from '../live/idle-preparation.mjs'
import {floorPainter} from '../live/floor.mjs'
import {formation} from '../live/space.mjs'
cards()

test('Thermal insurance shows the actual full blocks before the attack and spends nothing on inspection',()=>{
 const run=blockTrial(),ctx=context(run)
 const read=()=>explain({run,ctx,key:'p'}).lines.at(-1)
 const play=k=>{run.s=action(ctx,run.s,k).after}
 assert.deepEqual(ctx.a.intent(run.s).forces,[8,8,8])
 const before=structuredClone(run)
 assert.equal(read(),'Úplné bloky 0 z 3')
 assert.deepEqual(run,before)
 play('w');play('g')
 assert.deepEqual(ctx.a.intent(run.s).forces,[5,5,5])
 assert.equal(read(),'Teraz +12 za 3 bloky.')
 play('p')
 assert.equal(run.s.boss,77)
 assert.equal(run.s.e,0)
 play('end')
 assert.equal(run.s.boss,65)
 assert.deepEqual(run.s.life,before.s.life)
})

test('All partial and complete blocks, fortification, and reassigned signature follow the resolver',()=>{
 for(const b of [0,1])for(const mask of [0,1,2,3,4,5,6,7]){
  const run=b?testKeeper(0):blockTrial(),ctx=context(run)
  const {s}=run
  s.hand=['p'];s.t=b?2:1;s.base=b?9:8;s.target=[0,1,2]
  s.signer=0;s.sh=[0,1,2].map(i=>mask&(1<<i)?s.base:s.base-1)
  const tip=explain({run,ctx,key:'p'})
  const result=action(ctx,s,'p').after
  const {echo}=ctx.a.resolve(result)
  if(echo)assert.ok(tip.lines.at(-1).includes('+'+echo+' '))
  else assert.match(tip.lines.at(-1),/0 z 3/)
  if(!b){
   s.t=2
   assert.equal(explain({run,ctx,key:'p'}).lines.at(-1),'Teraz bez útoku.')
  }
 }
})

test('Ulti guides identify each actual slot, include dynamic bonuses and block touches through the guide',()=>{
 for(const [id,h] of heroes.entries())for(let team=0;team<4;team++){
  if(!prize.active({team}).includes(id))continue
  const {run,ult}=trial(id,'ult',1,false,team)
  const ctx=context(run),ui={run,ult,ctx,fx:null},before=structuredClone(run)
  const tip=explain(ui)
  assert.equal(tip.cost,2)
  assert.equal(tip.name,h.title)
  assert.equal(tip.prompt,[0,3].includes(id)?'Ťukni na tím':'Ťukni na bossa')
  if(id===1)assert.ok(tip.lines.at(-1).includes(String(14+4*ctx.a.allies(run.s))))
  ultiTap(ui,1358,372,assert.fail)
  assert.deepEqual(run,before)
  ui.ult=-1
  assert.equal(explain(ui),null)
 }
})

test('Each offered tier and replacement has its own description. No early unlock leaks through filtering or confirmation',()=>{
 const run=rewardTrial(),ctx=context(run),r=run.reward,seen=new Set()
 assert.throws(()=>prize.act(r,'filter',3))
 assert.throws(()=>prize.act(r,'select','l'))
 assert.equal(prize.preview({...r,selected:'l'}),null)
 for(const [page,list] of prize.pages(r).entries())for(const k of list){
  const c=byKey.get(k)
  assert.notEqual(prize.owner(k),3)
  const selected=prize.act({...r,page},'select',k)
  const copy=structuredClone(selected)
  const tip=explain({run:{...run,reward:selected},ctx,key:'p'})
  assert.equal(tip.name,c.name+(c.starter?' II':''))
  assert.equal(tip.cost,c.cost)
  assert.ok(tip.lines.length<=5&&tip.lines.length>=3)
  assert.ok(tip.lines.join(' ').includes(String(c.starter?c.upgraded:c.value)))
  seen.add(k)
  assert.deepEqual(copy,selected)
  if(!c.starter){
   const swap=prize.act(selected,'replace')
   const out=prize.candidates(swap).find(c=>!c.locked).key
   const old=prize.act(swap,'remove',out)
   assert.equal(offerGuide(old,true).name,byKey.get(out).name)
   assert.deepEqual(offerGuide(old),tip)
   assert.equal(offerGuide(prize.act(old,'confirm')),null)
  }
 }
 assert.equal(seen.size,12)
})

test('Earlier saves drop only ineligible choices, keep a pending exchange, and honor a previously paid upgrade',()=>{
 const run=rewardTrial(),r=run.reward
 const old={...r,options:{base:0,ids:[0,1,2,3],teams:{0:0,1:0,2:0,3:1}}}
 for(const filter of [null,3]){
  const legacy={...old,team:1,filter,selected:'l',page:filter===null?3:0}
  const now=finish({...run,reward:legacy}).reward
  assert.equal(now.selected,null)
  assert.equal(now.filter,null)
  assert.equal(now.page,0)
  assert.deepEqual(prize.recipients(now),[0,1,2])
 }
 const chosen=prize.act(prize.act(prize.act(old,'select','B'),'replace'),'remove','r')
 const now=finish({...run,reward:chosen}).reward
 assert.equal(now.out,'r')
 assert.equal(now.replacing,true)
 const paid=prize.act({...old,team:1,selected:'l',page:3},'confirm')
 const committed=finish({...run,reward:paid})
 assert.equal(committed.reward,paid)
 assert.equal(advance(committed).prize,'+l')
 assert(chooseTeam(r,1).unlocked)
})

test('No per-frame retries during input, and delayed idle work is cancellable',()=>{
 let timer,job,ready=false,paints=0
 const host={requestIdleCallback(fn){job=fn;return 7},cancelIdleCallback(){job=null},
  setTimeout(fn,ms){timer=fn;assert.ok(ms>=100);return 9},clearTimeout(){timer=null}}
 const stop=prepareIdle(host,()=>ready,['h','r'],()=>paints++)
 const work=()=>{const fn=job;job=null;fn({timeRemaining:()=>10})}
 work()
 assert.equal(job,null);assert.equal(paints,0)
 ready=true;timer();work()
 assert.equal(paints,1)
 ready=false;work();stop();assert.equal(timer,null);assert.equal(job,null)
})

test('A cached floor redraws on a moved anchor, skin change and collapse, stays idle on unchanged frames',()=>{
 let paints=0
 const g={canvas:{width:1672,height:941},save(){},restore(){},setTransform(){},scale(){},
  beginPath(){},rect(){},clip(){},drawImage(){paints++}}
 const draw=floorPainter({...g.canvas,getContext:()=>g},{},()=>{})
 const group=formation([0,1,2],{party:[[433,572],[816,572],[1232,572]]})
 const frame=(t=0)=>draw(g,0,group,[t,0,0],.4)
 for(let i=0;i<60;i++)frame()
 assert.equal(paints,1)
 group.field.party[1][0]--;frame();frame()
 assert.equal(paints,2)
 group.rigs[0]=3;frame()
 assert.equal(paints,3)
 frame(.1);frame(.11);frame(Infinity);frame(Infinity)
 assert.equal(paints,6)
})
