import {heroes,mandatory as requiredAt,check,count,teamOK,card,bosses,modes,difficulties,unique} from './catalog.mjs'
import {evaluate} from './achievements.mjs'
import {equipment,unlocked,toggle} from './rewards.mjs'
import {findDocument,reader} from './documents.mjs'
import {discover} from './secrets.mjs'
import {openFight} from './archive.mjs'
import {fullHP,equal,summarize} from './battle.mjs'
import {judge} from './challenges.mjs'
import {openDaily,scoreDaily} from './daily.mjs'
import {replayRush} from './rush.mjs'

const validID=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x)
const add=(a,x)=>{if(!a.includes(x))a.push(x)}
const blank=()=>({version:2,slots:[null,null,null],runs:[],defeated:[],credits:false,
 achievements:[],rewards:[],documents:[],secrets:[],scenes:[],equipped:[],
 challenges:[],daily:[],rush:[],metrics:{},collections:{},log:[]})
export function createProfile(){return blank()}
function runFor(p,e){
 check([1,2,3].includes(e.slot)&&validID(e.run)&&p.slots[e.slot-1]===e.run)
 const run=p.runs.find(x=>x.id===e.run)
 check(run)
 return run
}
function remember(p,k,v){
 const a=p.collections[k]??=[]
 add(a,v)
 p.metrics[k]=a.length
}
function record(p,s,r,lowest){
 const m=summarize(s,r),v=p.metrics
 const best=(k,n)=>v[k]=Math.max(v[k]||0,n)
 const inc=(k,n=1)=>v[k]=(v[k]||0)+n
 inc('fights')
 inc('turns',r.turns)
 inc('ults',r.ults.length)
 inc('wins',+m.win)
 inc('losses',+(r.outcome==='loss'))
 inc('draws',+(r.outcome==='draw'))
 best('peakCards',m.peakCards)
 best('peakActors',m.peakActors)
 best('bypasses',m.breaks)
 if(!m.alive)best('wiped',1)
 remember(p,'teams',[...s.team].sort().join('/'))
 for(const {id} of r.plays){
   const c=card(id),item=s.deck.find(x=>x.id===id)
   remember(p,'actors',c.heroId)
   if(c.kind==='additional')remember(p,'extras',id)
   if(item.tier==='III'){
     remember(p,'paths',id+':'+item.branch)
     if(p.collections.paths.includes(id+':'+(item.branch==='A'?'B':'A')))best('bothPaths',1)
   }
 }
 for(const id of r.ults)remember(p,'casters',id)
 const pairs=new Set()
 for(const {id} of r.combos){
   if(id>=46&&id<=55)remember(p,'triples',id)
   else{
     pairs.add(id)
     inc('pairUses')
     remember(p,'pairs',id)
     if(id>55)remember(p,'rewardPairs',id)
   }
 }
 best('battlePairs',pairs.size)
 if(!m.win)return
 if(m.alive===3)best('intact',1)
 if(!r.ults.length)best('noUlt',1)
 if(lowest===2)best('hardWin',1)
 if(r.finish==='passive')best('passive',1)
 if(s.boss==='meeting'&&r.turns<=5)best('shortMeeting',1)
 if(s.boss==='corporate'&&r.hp.reduce((x,y)=>x+y)===1)best('lastHP',1)
}
function resultEntry(p,e){
 const r=e.result
 check(validID(e.attempt))
 if(e.mode==='daily'){
   const d=openDaily(p,e.date,e.version)
   const {success,valid}=scoreDaily(p,e.date,e.version,r)
   check(valid)
   p.daily.push({id:d.id,date:e.date,attempt:e.attempt,success,turns:r.turns})
   if(success)remember(p,'days',e.date)
   record(p,d,r,0)
   return
 }
 const s=e.setup
 let lowest=difficulties.indexOf(s.difficulty)
 if(e.mode==='campaign'){
   const run=runFor(p,e),n=bosses.find(b=>b.id===s.boss)?.stage
   check(n&&n<=run.stage+1&&s.difficulty===run.difficulty)
   const mandatory=requiredAt[n]
   check(!mandatory||s.team.includes(mandatory))
   lowest=run.lowest
   if(r.outcome==='win'){
     run.stage=Math.max(run.stage,n)
     add(p.defeated,s.boss)
     p.metrics['boss.'+s.boss]=1
   }
 }else{
   check(['free','special'].includes(e.mode))
   openFight(p,{...s,mode:e.mode})
   if(e.mode==='special'){
     const res=judge(p,e.challenge,s,r)
     check(res.valid)
     p.challenges.push({id:e.challenge,attempt:e.attempt,turns:r.turns,success:res.success})
     if(res.success)remember(p,'challenges',e.challenge)
   }else check(equal(r.start,fullHP(s.team)))
 }
 record(p,s,r,lowest)
}
function mutate(p,e){
 const v=p.metrics
 switch(e.type){
 case 'attach':{
   check([1,2,3].includes(e.slot)&&validID(e.run)&&count(e.stage)&&e.stage<=15&&
     difficulties.includes(e.lowest)&&difficulties.indexOf(e.lowest)<=difficulties.indexOf(e.difficulty))
   const old=p.runs.find(x=>x.id===e.run)
   check(!old||p.slots[e.slot-1]===e.run)
   if(!old)p.runs.push({id:e.run,stage:e.stage,difficulty:e.difficulty,lowest:difficulties.indexOf(e.lowest)})
   else{
     old.stage=Math.max(old.stage,e.stage)
     old.difficulty=e.difficulty
     if(difficulties.indexOf(e.lowest)<old.lowest)old.lowest=difficulties.indexOf(e.lowest)
   }
   p.slots[e.slot-1]=e.run
   break
 }
 case 'retire':
   runFor(p,e)
   check(e.key==='retire/'+e.run)
   p.slots[e.slot-1]=null
   break
 case 'start':
   check([1,2,3].includes(e.slot)&&validID(e.run)&&!p.runs.some(x=>x.id===e.run)&&difficulties.includes(e.difficulty))
   p.slots[e.slot-1]=e.run
   p.runs.push({id:e.run,stage:0,difficulty:e.difficulty,lowest:difficulties.indexOf(e.difficulty)})
   break
 case 'difficulty':{
   const run=runFor(p,e)
   check([3,6,9,12].includes(e.at)&&e.at<=run.stage&&difficulties.includes(e.difficulty))
   run.difficulty=e.difficulty
   run.lowest=Math.min(run.lowest,difficulties.indexOf(e.difficulty))
   break
 }
 case 'kitchen':{
   const run=runFor(p,e)
   check([1,2,3,4].includes(e.visit)&&run.stage>=3*e.visit)
   remember(p,'visits',e.run+'/'+e.visit)
   break
 }
 // Confirmed stage boundary for hosts that cannot supply a battle transcript.
 // Sets only the same boss flag as resultEntry. No inference about cards or HP.
 case 'clear':{
   const run=runFor(p,e),boss=bosses[run.stage]
   check(boss&&e.stage===boss.stage&&e.boss===boss.id&&e.difficulty===run.difficulty)
   check(e.key===e.run+'/clear/'+e.stage&&teamOK(e.team))
   const rescuable=heroes.slice(3).map(x=>x.id)
   check(rescuable.includes(e.first))
   const available=heroes.slice(0,3).map(x=>x.id).concat([e.first,...rescuable.filter(x=>x!==e.first)].slice(0,e.stage-1))
   check(e.team.every(id=>available.includes(id)))
   const required=requiredAt[e.stage]
   check(!required||e.team.includes(required))
   run.stage=e.stage
   add(p.defeated,e.boss)
   v['boss.'+e.boss]=1
   break
 }
 case 'battle':resultEntry(p,e);break
 case 'rush':{
   const {summary,status}=replayRush(p,e.log)
   check(status!=='active')
   p.rush.push({id:e.log.run,...summary})
   for(const row of e.log.rounds)record(p,{...e.log.setup,boss:row.boss},row.result,difficulties.indexOf(e.log.setup.difficulty))
   if(status==='won')v['rush'+summary.size]=1
   break
 }
 case 'ending':{
   const run=runFor(p,e)
   check(run.stage===15&&count(e.repeats)&&e.repeats<=7)
   v.repeats=Math.max(v.repeats||0,e.repeats)
   run.credits=p.credits=true
   break
 }
 case 'document':{
   const archive=e.source==='archive'
   check(archive?e.mode==='menu':e.mode==='campaign')
   const run=archive?p:runFor(p,e)
   const id=findDocument(e,archive?15:run.stage,!!run.credits)
   check(id,'Zamknutý dokument')
   add(p.documents,id)
   v.docs=p.documents.length
   break
 }
 case 'secret':{
   const egg=discover(e.area,e.steps)
   if(e.area==='battle')check(modes.includes(e.mode))
   check(egg)
   add(p.secrets,egg.id)
   v['egg.'+egg.id]=1
   v.eggs=p.secrets.length
   break
 }
 case 'guide':check(e.inBattle===true&&modes.includes(e.mode));v.guide=1;break
 case 'cosmetic':p.equipped=toggle(p.achievements,p.equipped,e.id,e.on);break
 default:throw Error('Neznáma udalosť')
 }
}
const campaign=['retire','attach','clear','start','ending','difficulty','kitchen']
function identity(e){
 check(typeof e.key==='string'&&/^[A-Za-z0-9_/-]{1,160}$/.test(e.key)&&[...modes,'menu'].includes(e.mode))
 if(campaign.includes(e.type))check(e.mode==='campaign')
 if(e.type==='rush')check(e.mode==='rush')
 if(e.type==='battle')return 'attempt/'+e.attempt
 if(e.type==='rush')return 'rush/'+e.log.run
 return 'event/'+e.key
}
function apply(p,e,index){
 const key=identity(e)
 const previous=index?(index.get(key)??index.get('key/'+e.key)):p.log.find(x=>identity(x)===key||x.key===e.key)
 if(previous){
   check(JSON.stringify({...previous,key:e.key})===JSON.stringify(e),'Konflikt ID udalosti')
   return {awards:[],rewards:[],scenes:[],duplicate:true}
 }
 const before=[...p.scenes]
 mutate(p,e)
 const {owned,awards}=evaluate(p.metrics,p.achievements,e.mode)
 p.achievements=owned
 const ids=unlocked(owned),rewards=ids.filter(id=>!p.rewards.includes(id))
 p.rewards=ids
 for(const id of ['RWD-30','RWD-60'])if(ids.includes(id)&&(id!=='RWD-60'||p.credits))add(p.scenes,id)
 if(reader(p.documents,p.credits).scene)add(p.scenes,'ORIGIN')
 p.log.push(e)
 if(index){index.set(key,e);index.set('key/'+e.key,e)}
 return {awards,rewards,scenes:p.scenes.filter(id=>!before.includes(id)),duplicate:false}
}
export function commit(profile,event){
 const p=structuredClone(profile)
 const changes=apply(p,structuredClone(event))
 return {profile:p,...changes}
}

// Export only canonical events. A checksum catches accidental damage, not deliberate edits.
function checksum(text){
 let a=1,b=0
 for(let i=0;i<text.length;i++){
   a=(a+text.charCodeAt(i))%65521
   b=(b+a)%65521
 }
 return ((b*65536+a)>>>0).toString(16).padStart(8,'0')
}
function envelope(data){
 return JSON.stringify({data,checksum:checksum(JSON.stringify(data))})
}
export function exportProfile(p){
 check(p.version===2&&Array.isArray(p.log))
 return envelope({version:2,log:p.log})
}
export function migrateV1(v){
 // Previous prototype used a JSON array under "events" and zero-based slots.
 check(v.version===1&&Array.isArray(v.events)&&v.events.every(e=>!Object.hasOwn(e,'slot')||[0,1,2].includes(e.slot)))
 return {version:2,log:v.events.map(e=>Object.hasOwn(e,'slot')?{...e,slot:e.slot+1}:e)}
}
function safe(key,value){
 check(!['__proto__','constructor','prototype'].includes(key))
 if(typeof value==='number')check(Number.isSafeInteger(value))
 return value
}
export function importProfile(text){
 check(typeof text==='string')
 const raw=JSON.parse(text,safe)
 let data
 if(raw?.version===1)data=migrateV1(raw)
 else{
   check(raw?.data?.version===2&&raw.checksum===checksum(JSON.stringify(raw.data)),'Poškodená záloha')
   data=raw.data
 }
 check(Array.isArray(data.log))
 const p=blank()
 const index=new Map()
 for(const e of data.log)apply(p,e,index)
 p.equipped=equipment(p.achievements,p.equipped)
 return p
}
export function recover(primary,backup){
 try{return {profile:importProfile(primary),source:'primary'}}
 catch{return {profile:importProfile(backup),source:'backup'}}
}

// For same-device rollback keep the longer prefix. Never silently merge diverged saves.
export function reconcile(current,backupText){
 const restored=importProfile(backupText)
 const common=Math.min(current.log.length,restored.log.length)
 for(let i=0;i<common;i++)check(JSON.stringify(current.log[i])===JSON.stringify(restored.log[i]),
    'Rozdielne profily – vyžaduje sa samostatná voľba zálohy')
 return restored.log.length>current.log.length?restored:structuredClone(current)
}
