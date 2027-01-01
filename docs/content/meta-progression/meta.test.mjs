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
test('MP6 · all challenge predicates with synthetic observations',()=>{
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
   r.breaks=s.boss==='Admin'?['access']:s.boss==='Firewall'?['attack']:[]
   if(c.rule.metric==='casters')r.ults=team
   if(c.rule.metric==='combos'){
     const ids=[2,5,20,62,64].slice(0,c.rule.target)
     ids.forEach((id,i)=>{
       r.plays.push(...recipes[id-1].cards.map(id=>({id,turn:i+1})))
       r.combos.push({id,turn:i+1})
     })
   }else r.plays=deck.map(({id},i)=>({id,turn:[1,1,2,1,2,3,1,3,3][i]})).sort((a,b)=>a.turn-b.turn)
   assert.ok(judge(all,c.id,s,r).success,c.name)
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
