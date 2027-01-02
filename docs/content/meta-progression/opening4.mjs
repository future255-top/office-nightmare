// Pure adapter. Inject pinned game modules. No production storage or RNG.
import {bossAt,samePath,fresh,keys,clone,object,v21Check} from './campaign.mjs'
import {cards,check,count} from './catalog.mjs'
import {delivery} from './delivery.mjs'
import {submit} from './autosave.mjs'
import {digest} from './transfer.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
export {samePath} from './campaign.mjs'
const lower=a=>a.map(x=>x.toLowerCase())
const active=p=>['hydra','keeper'].includes(p.phase)
const idFor=key=>cards.find(c=>c.key===key).id
export const pathOf=s=>s.battle?.payload??s.path4.idle
// Partial exports lack the profile. Reconstruct the original slot-bound event
// from the first confirmed victory, including the original property order.
export function checkFirstClear(row,slot,s,team,difficulty){
 if(!row||!team)return
 const key=s.run+'/clear/1'
 const event={type:'clear',key,slot,run:s.run,mode:'campaign',first:s.route[0],
   stage:1,boss:bossAt(1),team,difficulty}
 const delivered=row.delivered.find(x=>x.id==='event/'+key)
 const pending=row.pending.find(x=>x.event.key===key)
 check(delivered?delivered.hash===digest(JSON.stringify(event)):samePath(pending?.event,event),'OWNER')
}
export function opening4({P,Live,Opening,Progress,Inbox},extra={}){
 function begin({difficulty,first,seed,previous}){
   check(Number.isSafeInteger(seed)&&seed>0)
   const start=P.startCampaign(previous,difficulty)
   const p=P.next(P.next(P.choose(P.next(start),first,seed)))
   check(p.phase==='hydra'&&P.ready(p))
   return json(p)
 }
 function transition(p,a){
   check(object(a))
   let next,frame
   if(a.type==='play'){
     keys(a,['type','op','aim'])
     check(active(p)&&typeof a.op==='string'&&[0,1,2].includes(a.aim))
     frame=Live.action(Live.context(p.run),p.run.s,a.op,a.aim)
     check(frame,'ILLEGAL_MOVE')
     next=P.saveTurn(p,{...p.run,s:frame.after})
   }else if(a.type==='advance'){
     keys(a,['type'])
     next=P.next(p)
   }else if(a.type==='retry'){
     keys(a,['type'])
     check(active(p)&&Live.outcome(p.run.s)==='loss','NO_RETRY')
     next=P.saveTurn(p,Live.retryRun(p.run,p.pool))
   }else if(a.type==='reward'){
     keys(a,['type','stage','team','key'])
     check(a.stage===p.claims.length+1&&p.phase==='prize'+a.stage,'STALE_REWARD')
     next=P.commitReward(p,a.team,{kind:'II',key:a.key})
   }else if(a.type==='exchange'||a.type==='inbox'){
     // The synchronous interface writes only to a private, disposable buffer.
     const data=new Map(),tmp={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
     check(P.writeSave(tmp,p))
     if(a.type==='exchange'){
       keys(a,['type','slot'])
       next=P.confirmOpening(tmp,p,a.slot)
     }else{
       keys(a,['type','team','inactive'])
       check(object(a.inactive))
       next=P.confirmInbox(tmp,p,a.team,a.inactive)
     }
   }
   check(next&&next!==p&&P.ready(next),'REJECTED')
   return {next:json(next),frame}
 }
 function project(p){
   const route=lower(p.route),rescued=lower(p.rescued),chapter=p.phase==='inboxOpening'?3:p.run.s.b+1
   const team=p.inbox?.team??lower(P.partyFor(p))
   const {health}=fresh('probe',p.difficulty,route)
   const owned={},equipped={},ids=Opening.poolIds(p)
   const {book}=Opening.openingProgress(p)
   const restored=p.claims.length===2?Inbox.inboxHealth(p):null
   for(const [i,h] of ids.entries()){
     const cards=Progress.inventory(book,h,p.inbox?.inactive)
     equipped[h]=cards.filter(c=>c.active).map(c=>idFor(c.key))
     for(const {key,active,...value} of cards)owned[idFor(key)]=value
     const pool=p.pool?.[i]
     const index=team.indexOf(h)
     const hp=restored?.[h].hp??(index>=0?p.run.s.life[index]:pool?.hp??health[h].hp)
     health[h]={hp,down:restored?.[h].down??(hp===0),injured:pool?.wound??false}
   }
   const battle=active(p)?{engine:'B116a',boss:p.phase,id:p.phase+'-'+p.run.attempt,rng:p.run.s.rng,payload:p}:null
   return {chapter,team,route,rescued,health,owned,equipped,battle,difficulty:p.difficulty,lowest:p.lowest}
 }
 function bind(s,p,start,log){
   Object.assign(s,project(p))
   s.path4={version:1,start,log,idle:s.battle?null:p,check:digest(JSON.stringify(p))}
   return s
 }
 function create(run,{difficulty,first,seed,previous=null}){
   const start={difficulty,first,seed,previous:previous?{campaignNo:previous.campaignNo,discoveries:previous.discoveries??[]}:null}
   const p=begin(start)
   return bind(fresh(run,difficulty,lower(p.route)),p,clone(start),[])
 }
 const codecs={...delivery,...extra,
   battle:(b,s)=>s.path4?b.engine==='B116a'&&count(b.rng):(extra.battle??v21Check(P))(b,s),
   path4:s=>{
     const x=s.path4,p=pathOf(s)
     keys(x,['version','start','log','idle','check'])
     check(x.version===1&&Array.isArray(x.log)&&x.log.length<=4096&&p.mastery&&P.ready(p))
     check(x.check===digest(JSON.stringify(p))&&(!s.battle||x.idle===null))
     const fields=project(p)
     return Object.entries(fields).every(([k,v])=>equal(v,s[k]))
   },
   safe4:(row,old,s,r)=>{
     const p=pathOf(old),next=pathOf(s)
     const changed=old.battle?.id!==s.battle?.id
     const accepted=r.kind==='reward'||r.kind==='equipment'||r.kind==='confirm'
     if(changed||accepted||r.kind==='dialogue'||next.retry==='draw'||
       next.discoveries.length!==p.discoveries.length)row.previous=clone(s)
     if(!s.battle)return
     if(changed||r.kind==='equipment'||next.retry==='draw')row.opening=clone(s)
     // Playing immediately is the host's implicit keep. Never expose a second swap.
     if(P.openingHand(p)&&next.run.exchange===null&&r.kind!=='equipment'){
       if(!old.study){
         const keep={type:'exchange',slot:null}
         const locked=transition(p,keep).next
         row.opening=bind(clone(old),locked,old.path4.start,old.path4.log.concat(keep))
         if(next.discoveries.length===p.discoveries.length)row.previous=clone(row.opening)
       }else{
         row.opening=null
         row.previous=clone(s)
       }
     }
   },
   replay4:(s,receipts,slot,row)=>{
     const {start,log}=s.path4
     keys(start,['difficulty','first','seed','previous'])
     if(start.previous!==null)keys(start.previous,['campaignNo','discoveries'])
     const awards=log.filter(a=>a.type==='reward')
     const evidence=receipts.filter(r=>r.kind==='reward')
     check(awards.length===s.claims.length&&awards.every((a,i)=>
       evidence[i]?.claim==='stage'+a.stage&&evidence[i].intent===JSON.stringify(a)),'REWARD_CONFLICT')
     let p=begin(start),team
     for(const a of log){
       p=transition(p,a).next
       if(row&&!team&&p.rescued.length)team=project(p).team
     }
     checkFirstClear(row,slot,s,team,start.difficulty)
     return samePath(p,pathOf(s))&&p.claims.every((_,i)=>s.claims.includes('stage'+(i+1)))
   }}
 function step(db,cmd,a,observe){
   const kind=a.type==='play'?(a.op==='end'?'turn':a.op.startsWith('!')?'ulti':'card'):
     ({advance:'scene',reward:'reward',retry:'retry',exchange:'equipment',inbox:'confirm'})[a.type]
   return submit(db,{...cmd,kind,intent:JSON.stringify(a),...kind==='reward'?{claim:'stage'+a.stage}:{}},s=>{
     const p=pathOf(s),{next,frame}=transition(p,a)
     bind(s,next,s.path4.start,s.path4.log.concat([clone(a)]))
     const events=[]
     if(next.rescued.length>p.rescued.length){
       const stage=next.rescued.length
       events.push({type:'clear',key:s.run+'/clear/'+stage,slot:cmd.slot,run:s.run,mode:'campaign',
         first:s.route[0],stage,boss:p.phase,team:s.team,difficulty:p.difficulty})
     }
     if(observe)observe({state:s,p,next,frame,a,events})
     return {state:s,events}
   },codecs)
 }
 return {codecs,create,step,begin,transition,project}
}
