import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {C,S,K,BD,tips} from './fixture3.mjs'
import {cards} from './catalog.mjs'
import {createProfile,commit} from './profile.mjs'
import {route} from './.inputs/mp3/docs/content/kitchen-story/rescues.mjs'
import {initialBook,victory,upgrade} from './.inputs/mp3/docs/simulations/b8-campaign/mastery.mjs'
import {modelBoss} from './.inputs/mp3/docs/content/combat-dialogues/adapter.mjs'
const map=JSON.parse(readFileSync('map3.json'))
const cardId=key=>cards.find(c=>c.key===key).id
const input=process.env.ON_MP4==='1'?'.inputs/series4/':'.inputs/'
const lines=file=>readFileSync(input+file+'.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))
export function* series(){
 for(const policy of ['steady','rotate'])for(const offset of [40000,60000]){
   const file=policy+'-'+offset,obs=lines('obs-'+file)
   const runs=lines('d5-'+file)
   assert.equal(runs.length,84)
   for(const run of runs){
     assert.equal(run.policy,policy)
     for(const r of run.rows)if(r.free||r.phase3){
       r.obs=obs.shift()
       assert.equal(r.obs.stage,r.stage)
       assert.deepEqual(r.obs.team,r.team)
     }
     yield run
   }
   assert.equal(obs.length,0)
 }
}
export function replay(run,{hook=()=>{},inspect=()=>{},preview=false}={}){
 const id='r'+run.seed+run.rescue+run.policy,order=route(run.rescue)
 const stats={wins:0,loss:0,limits:0,upgrades:0,branches:0,reserve:0,powers:0,support:0,interrupts:0,strikes:0,mixed:0,terminal:0,cues:0}
 let story=S.startStory(id,run.rescue),room=K.create(id,C.contracts[1]),book=initialBook(),profile=createProfile(),history
 const event=(type,fields={})=>{
   const e={type,slot:1,run:id,mode:'campaign',key:id+'/'+type+'/'+stats.wins,...fields}
   profile=commit(profile,e).profile
 }
 event('start',{difficulty:room.difficulty})
 const send=(type,args={})=>{
   story=S.advanceStory(story,{type,revision:story.log.length,...args})
   inspect({type,story,room,profile,book})
 }
 const skip=()=>{while(S.current(story).scene)send('skip',{id:S.current(story).scene.id})}
 const visit=(row,next)=>{
   const {stage,team}=row
   const updates=Object.fromEntries(Object.entries(book.owned).filter(([key])=>{
     const h=cards.find(c=>c.id===key).heroId
     return !order.includes(h)||order.indexOf(h)<stage
   }))
   const act=(type,props={})=>{
     room=K.step(room,{type,...props})
     for(const e of room.events){
       if(e.type==='recover')event('kitchen',{visit:room.visit})
       if(e.type==='document')event('document',{source:'kitchen',visit:room.visit,object:e.object,doc:e.doc,key:id+'/'+e.doc})
       if(e.type==='difficulty')event('difficulty',{at:stage,difficulty:e.difficulty,key:id+'/difficulty/'+room.history.length})
     }
     inspect({type,story,room,profile,book})
     return room
   }
   act('enter',{team,win:stage,rescued:order.slice(0,stage),updates,salt:row.obs?.salt??0,wins:book.wins})
   act('skip')
   if(row.free){
     const idx=cardId(row.free.key)
     assert.equal(room.bonuses.at(-1).id,idx)
     book.owned[idx]={tier:'II'}
     stats.reserve++
   }
   if(row.change){
     const [key,value]=row.change.split(':'),idx=cardId(key)
     assert.notEqual(book.owned[idx].branch,value)
     act('branch',{id:idx,value})
     book.owned[idx].branch=value
     stats.branches++
   }
   hook({stage,act,room,story,profile})
   act('team',{team:next.team})
   act('leave')
   assert.equal(room.visit,stage/3)
   send('exit',{snapshot:K.save(room)})
   skip()
 }
 for(const [i,row] of run.rows.entries()){
   const {stage,team,win,boss}=row
   assert.equal(stage,stats.wins+1)
   assert.equal(story.stage,stage)
   assert.equal(story.attempt,row.attempt+1)
   assert.equal(map.bosses[stage-1].model,boss)
   send('select',{team});skip()
   const cfg=S.combatLink(story)
   assert.equal(cfg.boss,modelBoss(boss))
   const d=BD.dialogueBridge({...cfg,campaignId:id,seed:run.seed+i})
   assert.equal(d.status().fault,null)
   history=tips({wins:stats.wins,heroes:story.rescued},history,()=>.5).history
   const fight=(type,data={})=>{send(type,{battle:cfg.battleId,...data});skip()}
   // No per-action D5 alive list. Use the confirmed power owner as the sole known survivor.
   if(row.power){fight('power',{hero:row.power,alive:[row.power]});stats.powers++}
   if(row.phase3){
     const {choice,result}=row.obs
     assert.deepEqual([result.turn,result.used],[row.phase3,row.used])
     assert.equal(result.outcome==='win',win)
     fight('doors',{unavailable:[]}) // fixture, bench status absent
     fight('support',{pair:choice.slice(0,2),passive:choice[2]})
     stats.support++
     stats.interrupts+=result.interrupts
     stats.strikes+=result.strikes
     const timeline=row.obs.timeline
     assert.equal(timeline.filter(x=>x.kind==='interrupted').length,result.interrupts)
     assert.equal(timeline.filter(x=>x.kind==='resolved').length,result.strikes)
     if(result.interrupts&&result.strikes)stats.mixed++
     stats.terminal+=timeline.filter(x=>x.continued===false).length
     const cue=timeline.find(x=>x.kind==='interrupted'||x.continued)
     if(cue){fight('protocol',{outcome:cue.kind});stats.cues++}
   }
   if(!win){
     if(row.limit)stats.limits++
     else stats.loss++
     fight('loss') // KS retry signal only. Never count a cap as profile loss.
     continue
   }
   stats.wins++
   fight('win',stage<=7?{freed:order[stage-1]}:{})
   assert.deepEqual(story.rescued,order.slice(0,stage))
   // Import progress boundaries only. No invented combat metrics.
   event('clear',{first:run.rescue,stage,boss:map.bosses[stage-1].id,team,difficulty:room.difficulty})
   book=victory(book,stage,team)
   if(row.earned){
     const [key,v]=row.earned.split(':')
     book=upgrade(book,{id:cardId(key),...v==='II'?{tier:v}:{tier:'III',branch:v}})
     stats.upgrades++
   }
   assert.equal(book.pending,null)
   if(stage===15)break
   send('continue');skip()
   if(stage%3===0)visit(row,run.rows[i+1])
 }
 assert.equal(stats.wins,15)
 assert.deepEqual(profile.defeated,map.bosses.map(x=>x.id))
 assert.equal(profile.achievements.filter(x=>+x.slice(4)<=15).length,15)
 assert.equal(profile.metrics.noUlt,undefined)
 assert.equal(profile.metrics.visits,4)
 assert.equal(profile.credits,false)
 for(const value of preview?['preview','back','allow','back','allow','confirm']:['allow','confirm']){
   send('answer',{value});skip()
 }
 const [ending]=S.endingEvents(story,1)
 profile=commit(profile,ending).profile
 assert.ok(profile.credits&&story.credits)
 assert.ok(commit(profile,ending).duplicate)
 assert.deepEqual(S.current(S.restoreStory(S.saveStory(story))),S.current(story))
 return {story,room,profile,book,stats,ending}
}
