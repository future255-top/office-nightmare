import test from 'node:test'
import assert from 'node:assert/strict'
import {achievements,evaluate} from './achievements.mjs'
import {heroes,bosses,cards,recipes,card,code,unique} from './catalog.mjs'
test('MP1 · catalog and conditions',()=>{
 for(const [items,n] of [[heroes,10],[cards,40],[recipes,85],[bosses,15],[achievements,60]]){
   assert.equal(items.length,n)
   assert.ok(unique(items.map(x=>x.id)))
 }
 assert.ok(recipes.every(r=>r.cards.every(card)))
 assert.ok(unique(achievements.map(a=>a.name)))
 for(const [field,counts] of [['category',[15,10,8,7,5,5,10]],['rarity',[25,20,10,5]]])
   assert.deepEqual(Object.values(Object.groupBy(achievements,a=>a[field])).map(a=>a.length),counts)
 achievements.forEach((a,i)=>{
   assert.equal(a.id,code('ACH',i+1))
   const {metric,target}=a.condition
   const run=(n,owned)=>evaluate({[metric]:n},owned,a.modes[0]).awards.includes(a.id)
   assert.ok(run(target)&&!run(target-1)&&!run(target,[a.id]))
 })
 assert.equal(Object.keys(evaluate({},[],'menu').progress).length,50)
 assert.ok(!evaluate({'boss.hydra':1},[],'free').awards.length)
})
import {unlocked,rewards,toggle,equipment} from './rewards.mjs'
test('MP2 · exact thresholds and restore',()=>{
 const ids=achievements.map(a=>a.id)
 assert.deepEqual(rewards.map(r=>r.threshold),[5,10,15,20,25,30,40,50,60])
 for(let i=0;i<=60;i++){
   const got=ids.slice(0,i)
   assert.deepEqual(unlocked([...got,...got,'fake']),rewards.filter(r=>r.threshold<=i).map(r=>r.id))
 }
 assert.throws(()=>toggle([],[],'RWD-05',true))
 assert.deepEqual(toggle(ids,['RWD-05'],'RWD-05',false),[])
 assert.equal(equipment(ids,unlocked(ids)).length,6)
})
import {documents,findDocument,reader} from './documents.mjs'
test('MP3 · documents and credits',()=>{
 const ids=documents.map(d=>d.id)
 assert.ok(unique(ids)&&ids.length===15&&unique(documents.map(d=>d.name)))
 for(const [i,d] of documents.entries()){
   const n=d.body.split(/\s+/).length
   assert.ok(n>=80&&n<=220)
   const e={source:'result',doc:d.id,mode:'campaign',chapter:i+1}
   assert.equal(findDocument(e,i,false),null)
   assert.equal(findDocument(e,i+1,false),i===14?null:d.id)
   assert.equal(findDocument({...e,source:'archive'},15,true),d.id)
   if(d.kitchen)assert.equal(findDocument({...e,...d.kitchen,source:'kitchen'},d.kitchen.visit*3,false),d.id)
 }
 assert.equal(reader(ids.slice(1),true).pages.length,0)
 assert.equal(reader(ids,false).scene,null)
 assert.equal(reader(ids,true).scene.id,'ORIGIN')
})
import {secrets,enterView} from './secrets.mjs'
test('MP4 · thirty sequences, one effect per visit',()=>{
 assert.ok(unique(secrets.map(e=>e.name))&&secrets.length===30)
 assert.deepEqual(Object.values(Object.groupBy(secrets,e=>e.area)).map(a=>a.length),[5,5,5,5,5,5])
 for(const e of secrets){
   const play=enterView(e.area)
   assert.equal(e.steps.map(play).at(-1)?.id,e.id)
   assert.equal(e.steps.map(play).at(-1),null)
   assert.equal(e.steps.map(enterView('kitchen')).at(-1),null)
 }
})
import {openFight,defaultDeck,legalDeck,possible,archive} from './archive.mjs'
const all={credits:true,defeated:bosses.map(x=>x.id)},team=['chronos','aegis','ember']
const setup={team,boss:'auditor',difficulty:'Home Office',deck:defaultDeck(team)}
test('MP5 · archive, 120 teams, foreign cards and branches',()=>{
 assert.equal(archive({...all,credits:false}),null)
 assert.throws(()=>openFight({...all,defeated:['hydra']},setup))
 let n=0
 for(const a of heroes)for(const b of heroes)for(const c of heroes)if(a.id<b.id&&b.id<c.id){
   const team=[a.id,b.id,c.id]
   for(const difficulty of archive(all).difficulties)
     for(const boss of all.defeated)openFight(all,{team,boss,difficulty,deck:defaultDeck(team,'III','B')})
   n++
 }
 assert.equal(n,120)
 assert.ok(!legalDeck(['aegis','aegis','ember'],setup.deck))
 for(const item of [{id:'bad',tier:'I'},{id:'aegis-sklad',tier:'I'},{id:'chrono-rez',tier:'III'},setup.deck[1],null])
   assert.throws(()=>openFight(all,{...setup,deck:[item,...setup.deck.slice(1)]}))
})
import {prepare,judge,challenges} from './challenges.mjs'
import {fullHP} from './battle.mjs'
const witness=['chrono-rez','chrono-prepocet','chrono-uzavierka','ember-pretazenie','ember-odchylka','ember-makro','hex-zapis-do-knihy','hex-puta','hex-dodatok']
function result(s){
 const hp=fullHP(s.team)
 return {outcome:'win',turns:5,start:hp,hp,energy:[5,5,5,5,5],plays:[],ults:[],combos:[],healing:0,penalties:0,finish:'other',breaks:[]}
}
test('MP6 + MP22 · challenge predicates, reset, interrupted save and retry',async()=>{
 assert.ok(unique(challenges.map(c=>c.id))&&unique(challenges.map(c=>c.name)))
 assert.deepEqual(Object.values(Object.groupBy(challenges,c=>c.group)).map(a=>a.length),[15,10,10,5])
 for(const c of challenges){
   let team=[...new Set([c.hero||'chronos','chronos','aegis','ember'])].slice(0,3)
   const extra=c.modifier!=='base'&&!c.hero
   if(extra)team=['chronos','ember','hex']
   const deck=extra?witness.map(id=>({id,tier:'III',branch:'A'})):defaultDeck(team)
   const s=prepare(all,c.id,{team,deck,boss:c.boss||'hydra',difficulty:'Nadčasy'})
   const r=result(s)
   r.start=s.start
   if(s.energyOverride)r.energy.fill(3)
   r.breaks=s.boss==='Admin'?['access']:s.boss==='Firewall'?['repair']:[]
   if(c.rule.metric==='casters')r.ults=team
   if(c.rule.metric==='combos'){
     const ids=[2,5,20,62,64].slice(0,c.rule.target)
     ids.forEach((id,i)=>{
       r.plays.push(...recipes[id-1].cards.map(id=>({id,turn:i+1})))
       r.combos.push({id,turn:i+1})
     })
   }else r.plays=deck.map(({id},i)=>({id,turn:[1,1,2,1,2,3,1,3,3][i]})).sort((a,b)=>a.turn-b.turn)
   assert.ok(judge(all,c.id,s,r).success,c.name)
   await exercise({mode:'special',setup:s,challenge:c.id},r)
   assert.ok(!judge(all,c.id,s,{...r,outcome:'loss'}).success)
   if(c.boss)assert.throws(()=>prepare(all,c.id,{...s,boss:c.boss==='hydra'?'keeper':'hydra'}))
   if(c.hero)assert.throws(()=>prepare(all,c.id,{...s,team:heroes.filter(x=>x.id!==c.hero).slice(0,3).map(x=>x.id),deck:defaultDeck(heroes.filter(x=>x.id!==c.hero).slice(0,3).map(x=>x.id))}))
 }
 assert.throws(()=>prepare(all,'CH-28',setup))
 assert.ok(!judge(all,'CH-09',setup,{...result(setup),penalties:1}).success)
 assert.ok(!judge(all,'CH-27',setup,result(setup)).success)
 assert.ok(!judge(all,'CH-30',setup,result(setup)).success)
})
import {series,startRush,settleRush,replayRush,resumeRush} from './rush.mjs'
function rushLog(size,fail=false){
 let log=startRush(all,'runA',size,setup)
 for(let i=0;i<size;i++){
   const {next:s}=replayRush(all,log)
   const r={...result(s),start:s.start,hp:[...s.start]}
   if(!i)r.hp=[0,25,20]
   if(fail)r.outcome='draw'
   const row={key:s.key,boss:s.boss,result:r}
   log=settleRush(all,log,row)
   assert.throws(()=>settleRush(all,log,row))
   if(fail)break
   const restored=resumeRush(all,JSON.parse(JSON.stringify(log)))
   if(!i)assert.deepEqual(restored.next.start,[0,35,24])
   if(i===2&&size>3)assert.equal(restored.next.start[0],8)
 }
 return log
}
test('MP7 · 3/5/15, defeat and interrupted battle',()=>{
 for(const size of [3,5,15]){
   const log=rushLog(size)
   assert.equal(replayRush(all,log).status,'won')
   assert.equal(replayRush(all,rushLog(size,true)).status,'lost')
   log.rounds[1].result.start[0]=1
   assert.throws(()=>replayRush(all,log))
 }
 const log=startRush(all,'runA',3,setup)
 const snap={key:'runA-1',revision:2,state:{seed:16}}
 assert.deepEqual(resumeRush(all,log,snap,x=>x).battle,snap)
 assert.throws(()=>resumeRush(all,log,{...snap,key:'runA-2'},x=>x))
 assert.throws(()=>startRush(all,'runA',4,setup))
})
import {daily,openDaily,scoreDaily} from './daily.mjs'
test('MP8 · 1,096 UTC dates including 2028-02-29',()=>{
 const seen=new Set(),counts={},history=[]
 for(let i=0;i<1096;i++){
   const date=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10)
   const d=daily(date,'v2.0')
   assert.deepEqual(d,daily(date,'v2.0'))
   assert.equal(openDaily(all,date,'v2.0').mode,'daily')
   assert.ok(legalDeck(d.team,d.deck)&&possible(d.deck).length>=3)
   const key=[d.boss,...d.team,d.challenge].join('/')
   assert.ok(!seen.has(key))
   seen.add(key)
   assert.ok(!history.slice(-14).some(x=>d.boss===x.boss))
   assert.ok(!history.slice(-15).some(x=>x.team.join()===d.team.join()))
   assert.ok(!history.slice(-6).some(x=>x.challenge===d.challenge))
   history.push(d)
   counts[d.boss]=(counts[d.boss]??0)+1
 }
 assert.equal(history.at(-1).date,'2029-12-31')
 assert.ok(history.some(d=>d.date==='2028-02-29'))
 assert.equal(Object.keys(counts).length,15)
 assert.equal(Math.max(...Object.values(counts))-Math.min(...Object.values(counts)),1)
 assert.throws(()=>daily('2027-02-29','v2'))
 assert.throws(()=>daily('2028-02-29',''))
 assert.throws(()=>openDaily({...all,credits:false},'2028-02-29','v2'))
})
import {shareData} from './share.mjs'
test('MP9 · share allowlist',()=>{
 const r={...setup,mode:'free',title:'Bez titulu',turns:10,losses:1,outcome:'win',achievements:['ACH-01','ACH-15'],player:'private'}
 const x=shareData(r)
 assert.ok(x.rare.includes('zlatá')&&!JSON.stringify(x).includes('private'))
 assert.throws(()=>shareData({...r,title:'private'}))
 assert.throws(()=>shareData({...r,achievements:['ACH-01','ACH-01']}))
})
import {createProfile,commit,exportProfile,importProfile,recover} from './profile.mjs'
let seq=0
const event=(type,props={})=>({key:'e'+ ++seq,type,mode:'campaign',...props})
const slot={slot:1,run:'run1'}
const startCampaign=(slot=1,difficulty='Home Office')=>event('start',{slot,run:'run'+slot,difficulty})
const send=(p,e)=>commit(p,e).profile
function campaignBattle(p,i){
 const boss=bosses[i-1].id
 const team=['chronos','aegis',({9:'hex',10:'aurora',12:'nox',13:'nexus'})[i]||'ember']
 const setup={team,boss,deck:defaultDeck(team),difficulty:p.runs[0].difficulty}
 return event('battle',{...slot,attempt:'a'+ ++seq,setup,result:result(setup)})
}
function finished(){
 let p=send(createProfile(),startCampaign())
 for(let i=1;i<=15;i++)p=send(p,campaignBattle(p,i))
 return send(p,event('ending',{...slot,repeats:6}))
}
test('MP10 · three slots, rewind, duplicate and conflict',()=>{
 let p=createProfile()
 for(let i=1;i<=3;i++)p=send(p,startCampaign(i))
 assert.throws(()=>send(p,startCampaign(4)))
 const e=campaignBattle(p,1)
 p=send(p,e)
 assert.ok(commit(p,{...e,key:'other'}).duplicate)
 assert.throws(()=>send(p,{...e,result:{...e.result,outcome:'loss'}}))
 assert.throws(()=>send(p,campaignBattle(p,3)))
 for(let i=2;i<=5;i++)p=send(p,campaignBattle(p,i))
 p=send(p,event('kitchen',{...slot,visit:1}))
 p=send(p,event('kitchen',{...slot,visit:1}))
 assert.equal(p.metrics.visits,1)
 p=send(p,event('difficulty',{...slot,at:3,difficulty:'Nadčasy'}))
 p=send(p,campaignBattle(p,4))
 assert.equal(p.metrics.hardWin,undefined)
 assert.equal(p.metrics.wins,6)
 assert.equal(p.runs[0].stage,5)
 p=send(p,event('cosmetic',{mode:'menu',id:'RWD-05',on:true}))
 assert.ok(p.rewards.includes('RWD-05'))
 const str=exportProfile(p)
 assert.deepEqual(importProfile(str),p)
 assert.deepEqual(recover(str.replace('hydra','bogus'),str),{profile:p,source:'backup'})
 assert.throws(()=>recover('bad','bad'))
 assert.throws(()=>importProfile('{"version":1,"events":[{"__proto__":{}}]}'))
 const old={version:1,events:[{...startCampaign(),slot:0}]}
 assert.equal(importProfile(JSON.stringify(old)).slots[0],'run1')
})
test('MP10 · archive, documents after credits, scenes and results',()=>{
 let p=finished()
 assert.ok(p.credits&&archive(p)&&!p.documents.length)
 for(const d of [...documents].reverse()){
   const e=event('document',{mode:'menu',source:'archive',doc:d.id})
   const z=commit(p,e)
   assert.equal(z.scenes.includes('ORIGIN'),d.id==='DOC-01')
   p=z.profile
   assert.deepEqual(commit(p,e).scenes,[])
 }
 const s={...setup,boss:'hydra'}
 p=send(p,event('battle',{mode:'special',attempt:'special1',setup:s,challenge:'CH-31',result:result(s)}))
 assert.equal(p.challenges[0].success,true)
 p=send(p,event('rush',{mode:'rush',log:rushLog(3)}))
 assert.equal(p.rush[0].wins,3)
 const date='2028-02-29',version='v2.0',d=openDaily(p,date,version)
 for(let i=0;i<2;i++)p=send(p,event('battle',{mode:'daily',date,version,attempt:'daily'+i,result:result(d)}))
 assert.equal(p.metrics.days,1)
 assert.deepEqual(importProfile(exportProfile(p)),p)
})
import {kitchenEvents} from './kitchen-adapter.mjs'
test('MP11 · C2 confirmed events and deduplication',()=>{
 let p=finished()
 for(let visit=1;visit<=4;visit++){
   const events=[{type:'recover',key:'run1/'+visit+'/recover/'+visit*3},{type:'inspect'}]
   for(const d of documents.filter(x=>x.kitchen?.visit===visit)){
     events.push({...d.kitchen,doc:d.id,type:'document',mode:'campaign',source:'kitchen',
       key:'run1/'+visit+'/document/'+d.id})
   }
   const batch=kitchenEvents(1,visit,{campaign:'run1',events})
   assert.equal(batch.length,4)
   for(const e of batch){
     p=send(p,e)
     assert.ok(commit(p,e).duplicate)
   }
   assert.throws(()=>send(p,{...batch[1],object:'unknown',key:'bad'}))
 }
 assert.equal(p.metrics.visits,4)
 assert.equal(p.documents.length,12)
 assert.deepEqual(importProfile(exportProfile(p)),p)
})
test('MP11 · all 7,680 loadouts and 85 recipe witnesses',()=>{
 const options=heroes.flatMap(h=>{
   const d=cards.filter(c=>c.heroId===h.id)
   return d.map(omit=>d.filter(c=>c!==omit).map(c=>({id:c.id,tier:'I'})))
 })
 let n=0,max=0
 const found=new Set()
 for(const a of options)for(const b of options)for(const c of options){
   const team=[a,b,c].map(x=>card(x[0].id).heroId)
   if(team[0]>=team[1]||team[1]>=team[2])continue
   const deck=[...a,...b,...c]
   assert.ok(legalDeck(team,deck))
   const ids=possible(deck)
   ids.forEach(x=>found.add(x))
   max=Math.max(max,ids.length)
   n++
 }
 assert.deepEqual([n,max,found.size],[7680,7,85])
 for(const r of recipes){
   assert.ok(r.cards.reduce((s,id)=>s+card(id).cost,0)<=5)
   assert.ok(unique(r.cards.map(id=>card(id).heroId)))
 }
})
function completeFixture(){
 let p=finished()
 const push=e=>{const next=commit(p,e);p=next.profile;return next}
 for(let i=1;i<=4;i++)push(event('kitchen',{...slot,visit:i}))
 for(let n=2;n<=3;n++){
   push(startCampaign(n))
   const run={slot:n,run:'run'+n}
   for(let i=1;i<=9;i++){
     push({...campaignBattle(p,i),...run})
     if(i%3===0)push(event('kitchen',{...run,visit:i/3}))
   }
 }
 push(event('guide',{inBattle:true}))
 for(const d of documents)push(event('document',{mode:'menu',source:'archive',doc:d.id}))
 for(const e of secrets.slice(0,-1))push(event('secret',{mode:e.area==='battle'?'free':'menu',area:e.area,steps:e.steps}))
 const battle=(s,r,props={})=>push(event('battle',{mode:'free',attempt:'t'+ ++seq,setup:s,result:r,...props}))
 const special={...setup,boss:'hydra'}
 for(const challenge of ['CH-26','CH-27','CH-29','CH-31','CH-32']){
   const s=prepare(p,challenge,special)
   const r=result(s)
   if(s.energyOverride)r.energy.fill(3)
   battle(s,r,{mode:'special',challenge})
 }
 push(event('rush',{mode:'rush',log:rushLog(3)}))
 for(let i=1;i<=7;i++){
   const date='2027-01-0'+i,version='v2.0',d=openDaily(p,date,version)
   const r=result(d)
   r.plays=d.deck.map((c,i)=>({id:c.id,turn:1+Math.floor(i/3)}))
   if(d.challenge==='CH-35')r.ults=d.team
   battle(d,r,{mode:'daily',date,version})
 }
 const hard={...special,difficulty:'Nadčasy',boss:'Admin'}
 battle(hard,{...result(hard),breaks:['access','wall','power'],finish:'passive'})
 battle({...hard,boss:'corporate'},{...result(hard),hp:[0,1,0]})
 battle(special,{...result(special),outcome:'loss',hp:[0,0,0]})
 for(const recipe of recipes){
   const team=[...new Set([...recipe.cards.map(id=>card(id).heroId),'chronos','aegis','ember'])].slice(0,3)
   const deck=team.flatMap(h=>cards.filter(c=>c.heroId===h)
     .sort((a,b)=>Number(recipe.cards.includes(b.id))-Number(recipe.cards.includes(a.id)))
     .slice(0,3).map(c=>({id:c.id,tier:'III',branch:'A'})))
   const s={...hard,boss:'dashboard',team,deck}
   battle(s,{...result(s),plays:recipe.cards.map(id=>({id,turn:1})),ults:[team[0]],combos:[{turn:1,id:recipe.id}]})
 }
 const t=['chronos','ember','hex'],s={...special,team:t,deck:witness.map(id=>({id,tier:'III',branch:'B'}))}
 const plays=['hex-zapis-do-knihy','ember-pretazenie','chrono-prepocet','chrono-rez'].map(id=>({id,turn:1}))
 battle(s,{...result(s),plays,combos:[{id:2,turn:1},{id:5,turn:1}]})
 assert.equal(p.achievements.length,59,achievements.filter(a=>!p.achievements.includes(a.id)).map(a=>a.name).join(','))
 const e=event('secret',{mode:'menu',area:'office',steps:secrets.at(-1).steps})
 const last=push(e)
 assert.deepEqual(last.rewards,['RWD-60'])
 assert.deepEqual(last.scenes,['RWD-60'])
 assert.deepEqual(push(e).scenes,[])
 assert.equal(p.achievements.length,60)
 assert.equal(p.rewards.length,9)
 assert.deepEqual(importProfile(exportProfile(p)),p)
 return p
}
test('MP11 · end-to-end synthetic profile reaches 60 once without a repeat finale',completeFixture)
test('MP11 · invalid summaries and forbidden imports',()=>{
 const p=finished(),e=campaignBattle(p,1)
 for(const patch of [{turns:-1},{hp:[0,0,0]},{ults:['nox']},{combos:[{id:1,turn:1}]},
   {hp:[999,0,0]},{energy:[4]},{outcome:'maybe'},{breaks:['wall']},{start:[0,0,0]}]){
   assert.throws(()=>send(p,{...e,result:{...e.result,...patch}}))
 }
 for(const v of ['{}','null','{"data":{"version":3}}','{"version":1,"events":[{"slot":-1}]}'])
   assert.throws(()=>importProfile(v))
 assert.throws(()=>send(p,event('cosmetic',{id:'RWD-60',on:true})))
 assert.throws(()=>send(p,event('battle',{mode:'rush',attempt:'test',setup,result:result(setup)})))
})
import {reconcile} from './profile.mjs'
test('MP11 · older profile cannot silently remove progress',()=>{
 const first=send(createProfile(),startCampaign())
 const next=send(first,campaignBattle(first,1))
 assert.deepEqual(reconcile(next,exportProfile(first)),next)
 assert.deepEqual(reconcile(first,exportProfile(next)),next)
 assert.throws(()=>reconcile(next,exportProfile(finished())))
})
test('MP11 · fixed daily vector and cross-mode isolation',()=>{
 const d=daily('2028-02-29','v2.0')
 assert.equal(d.seed,2038459106)
 assert.equal(d.boss,'KPI')
 assert.deepEqual(d.team,['ember','nexus','volt'])
 assert.equal(d.challenge,'CH-31')
 const f=finished()
 assert.throws(()=>send(f,event('battle',{mode:'free',attempt:'x',setup,result:{...result(setup),energy:new Array(5)}})))
 assert.throws(()=>send(f,event('document',{...slot,source:'kitchen',mode:'free',doc:'DOC-01',object:'board',visit:1})))
 assert.throws(()=>send(f,event('battle',{mode:'free',attempt:'x',setup,result:{...result(setup),hp:new Array(3)}})))
})
test('MP21 + MP45 · 60 × 6, synthetic profile events, recovery and independent import',async t=>{
 const fixture=completeFixture(),first=new Map(),benefits=[],scenes=[]
 let profile=createProfile()
 for(const e of fixture.log){
   const out=commit(profile,e)
   if(out.awards.length){
     const restored=importProfile(exportProfile(out.profile))
     const retried=commit(restored,e)
     assert.ok(retried.duplicate)
     assert.deepEqual(retried.profile,restored)
     for(const id of out.awards){
       assert.ok(!first.has(id))
       first.set(id,{before:profile,e,out,restored,retried})
     }
   }
   for(const id of out.rewards){
     const n=rewards.find(r=>r.id===id).threshold
     assert.ok(profile.achievements.length<n&&out.profile.achievements.length>=n)
   }
   benefits.push(...out.rewards)
   scenes.push(...out.scenes)
   profile=out.profile
 }
 assert.equal(first.size,60)
 assert.deepEqual(benefits,rewards.map(x=>x.id))
 assert.deepEqual(scenes.sort(),['ORIGIN','RWD-30','RWD-60'])
 assert.equal(profile.documents.length,15)
 for(const a of achievements)await t.test(a.id+' '+a.name,()=>{
   const {before,e,out,restored,retried}=first.get(a.id)
   const recovered=structuredClone(out.profile)
   assert.deepEqual(recovered,restored,'restore')
   const external=unpack(empty(),pack({...empty(),profile:recovered},'profile'))
   assert.deepEqual(external.profile,recovered,'fresh device import')
   const repeated=commit(external.profile,e)
   assert.ok(repeated.duplicate&&!repeated.rewards.length&&!repeated.scenes.length&&!repeated.awards.length)
   assert.equal(external.profile.achievements.filter(id=>id===a.id).length,1)
   const {metric,target}=a.condition
   assert.ok(out.awards.includes(a.id)&&a.modes.includes(e.mode),'positive')
   assert.ok(!before.achievements.includes(a.id)&&!evaluate({},[],e.mode).awards.includes(a.id),'negative')
   for(const n of [target-1,target,target+1])assert.equal(evaluate({[metric]:n},[],e.mode).awards.includes(a.id),n>=target,'boundary')
   assert.ok(retried.duplicate&&!retried.awards.length&&!retried.rewards.length&&!retried.scenes.length,'duplicate')
   assert.ok(restored.achievements.includes(a.id)&&restored.metrics[metric]>=target,'restore')
 })
})
import {empty} from './campaign.mjs'
import {pack,unpack} from './transfer.mjs'
import {memory} from './storage.mjs'
import {begin,resume,reset,saveArchive,settle,archiveCodec} from './archive-save.mjs'
const verify=(snap,plan)=>snap.boss===plan.boss&&snap.rng===17
async function exercise(source,r){
 const db=memory({...empty(),profile:finished()})
 await begin(db,0,{...source,attempt:'abandoned'})
 await reset(db,1,'abandoned')
 const root=await begin(db,2,{...source,attempt:'try1'})
 const x=resume(root.profile,root.archive)
 const snap={key:x.key,boss:x.plan.boss,rng:17,revision:1}
 await assert.rejects(saveArchive(db,3,{...snap,rng:5},verify))
 const active=await saveArchive(db,3,snap,verify)
 const restored=unpack(empty(),pack(active),archiveCodec(verify))
 assert.deepEqual(resume(restored.profile,restored.archive,verify),{...x,snapshot:snap})
 const copy=memory(restored)
 const lost=await settle(copy,restored.revision,x.key,{...r,outcome:'loss'},verify)
 assert.equal(lost.archive,null)
 assert.equal(lost.profile.metrics.losses,1)
 await assert.rejects(begin(copy,lost.revision,{...source,attempt:'try1'}))
 const retry=await begin(copy,lost.revision,{...source,attempt:'try2'})
 assert.deepEqual(resume(retry.profile,retry.archive).plan,x.plan)
 const win=await settle(copy,retry.revision,'try2',r)
 assert.equal(win.archive,null)
 assert.equal(win.profile[source.mode==='daily'?'daily':'challenges'].at(-1).success,true)
 await assert.rejects(settle(copy,retry.revision,'try2',r))
}
test('MP22 · daily and each rush across every round trip',async()=>{
 const date='2028-02-29',version='v2.0'
 await exercise({mode:'daily',date,version},result(daily(date,version)))
 for(const size of [3,5,15]){
   const source={size,mode:'rush',setup}
   let db=memory({...empty(),profile:finished()})
   await begin(db,0,{...source,attempt:'reset'})
   await reset(db,1,'reset')
   await begin(db,2,{...source,attempt:'lost'})
   const failed=await settle(db,3,'lost-1',{...result(setup),outcome:'loss'})
   assert.equal(failed.profile.rush[0].losses,1)
   let root=await begin(db,4,{...source,attempt:'winner'})
   for(let i=1;i<=size;i++){
     const x=resume(root.profile,root.archive)
     const saved=await saveArchive(db,root.revision,{key:x.key,boss:x.plan.boss,revision:i,rng:17},verify)
     const loaded=unpack(empty(),pack(saved),archiveCodec(verify))
     db=memory(loaded)
     const y=resume(loaded.profile,loaded.archive,verify)
     assert.deepEqual(x.plan,y.plan)
     root=await settle(db,loaded.revision,y.key,{...result(y.plan),start:y.plan.start},verify)
   }
   assert.equal(root.archive,null)
   assert.equal(root.profile.rush.at(-1).wins,size)
 }
})
// MP35 uses only the explicitly pinned third sandbox. MP1–24 still run standalone.
if(process.env.ON_MP3==='1')test('MP35 · KS20 bonus gates with a real profile reducer and synthetic evidence',async()=>{
 const {available,replay:play}=await import('./.inputs/mp3/docs/content/kitchen-story/bonuses.mjs')
 const {S}=await import('./fixture3.mjs')
 const {series:campaigns,replay:drive}=await import('./routes3.mjs')
 const run=campaigns().next().value
 const a=drive(run),b=drive(run,{preview:true})
 assert.deepEqual(a.profile,b.profile)
 assert.equal(a.story.credits,true)
 assert.equal(b.story.decision,null)
 assert.deepEqual(a.profile.documents,[])
 assert.equal(a.profile.log.filter(x=>x.type==='ending').length,1)
 const raw=S.saveStory(b.story),before=exportProfile(b.profile)
 const gallery=S.gallery(raw)
 assert.equal(gallery.filter(x=>x.id==='END-6').length,1)
 assert.deepEqual(S.gallery(raw),gallery)
 assert.equal(exportProfile(b.profile),before)
 assert.deepEqual(S.endingEvents(S.restoreStory(raw),1),[])
 assert.equal(commit(b.profile,b.ending).duplicate,true)
 const p=finished()
 assert.ok(p.credits)
 assert.throws(()=>play(p,'ORIGIN'))
 let late=p
 for(const d of documents){
   assert.throws(()=>play(late,'ORIGIN'))
   late=send(late,event('document',{mode:'menu',source:'archive',doc:d.id}))
 }
 assert.equal(play(late,'ORIGIN').id,'ORIGIN')
 assert.throws(()=>play(late,'RWD-60'))
 const evidence=completeFixture().log
 let profile=createProfile()
 for(const e of evidence.slice(0,-1))profile=send(profile,e)
 assert.ok(profile.credits&&profile.achievements.length===59)
 assert.throws(()=>play(profile,'RWD-60'))
 const last=commit(profile,evidence.at(-1))
 assert.deepEqual(last.scenes,['RWD-60'])
 const full=last.profile
 assert.equal(full.achievements.length,60)
 const saved=exportProfile(full)
 assert.deepEqual(available(full).map(x=>x.id).sort(),['ORIGIN','RWD-15','RWD-30','RWD-60'])
 for(const clip of available(full))assert.deepEqual(play(full,clip.id),play(full,clip.id))
 assert.equal(exportProfile(full),saved)
 const next=send(full,event('start',{slot:1,run:'additional',difficulty:'Home Office'}))
 assert.deepEqual(next.rewards,full.rewards)
 assert.deepEqual(next.documents,full.documents)
 assert.equal(next.runs.at(-1).stage,0)
 assert.equal(S.current(S.startStory('additional','volt')).stage,1)
 assert.deepEqual(importProfile(exportProfile(next)),next)
})
if(process.env.ON_MP4==='1')test('MP45 · KS33 sixtieth achievement after credits and import',async()=>{
 const {replay}=await import('./.inputs/mp4/docs/content/kitchen-story/bonuses.mjs')
 const all=completeFixture(),final=all.log.at(-1)
 let p=createProfile()
 for(const e of all.log.slice(0,-1))p=commit(p,e).profile
 assert.ok(p.credits&&p.achievements.length===59)
 assert.throws(()=>replay(p,'RWD-60'))
 const a=commit(importProfile(exportProfile(p)),final)
 assert.deepEqual(a.scenes,['RWD-60'])
 assert.deepEqual(a.rewards,['RWD-60'])
 const copy=unpack(empty(),pack({...empty(),profile:a.profile})).profile
 assert.equal(copy.achievements.length,60)
 assert.equal(replay(copy,'RWD-60').title,'Posledný odchádza')
 const retry=commit(copy,final)
 assert.ok(retry.duplicate&&!retry.scenes.length&&!retry.awards.length&&!retry.rewards.length)
 assert.deepEqual(retry.profile,copy)
})
