import {check,cards,count,heroes} from './catalog.mjs'
import {keys} from './campaign.mjs'
import {submit} from './autosave.mjs'
import {opening4,pathOf} from './opening4.mjs'
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const card=k=>cards.find(x=>x.key===k)
export function learning4(deps,rows,extra={}){
 const {BD,Tutor,Book,Guide,Live,P}=deps
 const resume=raw=>{
   const d=BD.dialogueBridge(raw.config,null,raw)
   check(!d.status().fault,'BD_RESTORE')
   return d
 }
 const api=opening4(deps,{...extra,study:s=>{
   const x=s.study
   keys(x,['version','seq','tutor','book','bd','view'])
   check(x.version===1&&count(x.seq)&&x.seq===s.path4.log.length)
   const t=Tutor.restoreTutor(JSON.stringify(x.tutor),s.run)
   check(t.seq===x.seq)
   const ids=pathOf(s).discoveries
   check(Object.keys(x.book).length===ids.length)
   for(const id of ids){
     const y=x.book[id]
     keys(y,['discovered','triggered','refunded','actual'])
     check(y.discovered===true&&typeof y.triggered==='boolean'&&typeof y.refunded==='boolean')
     check(y.triggered?typeof y.actual==='string'&&y.actual.length>0:y.actual===null)
   }
   if(x.bd){
     const d=resume(x.bd),v=x.view,c=x.bd.config
     check(c.campaignId===s.run&&c.liveEvents===true&&c.battleId===v.battleId&&d.status().seq===v.seq)
     check(eq(c.party,v.party)&&v.alive.every(h=>v.party.includes(h)))
   }else check(x.view===null)
   return true
 }})
 function create(run,opts){
   const s=api.create(run,opts)
   const book=Object.fromEntries(pathOf(s).discoveries.map(id=>[id,{discovered:true,triggered:false,refunded:false,actual:null}]))
   s.study={version:1,seq:0,tutor:Tutor.createTutor(run),book,bd:null,view:null}
   return s
 }
 function observe({state:s,p,next,frame:f,a}){
   const x=s.study,t=x.tutor
   const party=P.partyFor(p).map(n=>n.toLowerCase()),run=s.run
   const battle=f?run+':'+p.phase+':'+p.run.attempt:null
   const turn=f?p.run.s.turn:0
   const window=t.window+Number(!t.window||!battle||t.battle!==battle||t.turn!==turn)
   const events=[],facts=[],result=f?.combinations??[]
   if(f&&result.length){
     const plays=(a.op==='end'?f.before:f.after).combos.plays.map(({key})=>{
       const {id,heroId}=card(key)
       return {id,hero:heroId,battle,turn,confirmed:true}
     })
     const results=result.map(r=>{
       const effects=[r.damage,r.blocked,...r.healing??[],...r.shields??[]]
       const triggered=effects.some(n=>n>0)
       return {id:r.id,refunded:r.energy>0,triggered,actual:triggered?JSON.stringify(r):null}
     })
     x.book=Book.discover(rows,x.book,{source:'commit',battle,number:turn,plays,results})
     events.push({type:'pairDone'})
     if(results.some(r=>r.refunded))events.push({type:'pairEnergy'})
   }
   if(f&&turn===1&&battle!==t.battle)facts.push('opening','priceVisible')
   if(f&&f.owner>=0)facts.push('cardPaid')
   if(next.rescued.length>p.rescued.length)events.push({type:'rescued'})
   if(next.phase.startsWith('prize'))events.push({type:'rewardOffered'})
   if(P.openingHand(next))events.push({type:'openingOption',offered:true,decided:false,beforePlay:true})
   if(f?.after.late&&!f.before.late)events.push({type:'keeperPhase',phase:2})
   const c={run,battle,turn,window,seq:++x.seq,source:'commit',stage:s.chapter,wins:s.rescued.length,
     features:{pairs:true,keeperSwap:true},facts,events,discoveries:x.book,storyBusy:!f||Live.outcome(f.after)!=='active'}
   x.tutor=Tutor.tick(t,c)
   if(!f)return
   const config={campaignId:run,battleId:battle,attempt:p.run.attempt+1,mode:'story',boss:p.phase,party,
     liveEvents:true,seed:1973+p.run.attempt,timing:'adaptive'}
   const last=x.bd&&resume(x.bd)
   const d=x.bd?.config.battleId===battle?last:BD.dialogueBridge(config,last?.memory())
   const seq=d.status().seq+1
   const boundary=b=>({team:party.map((id,i)=>({id,hp:b.life[i],max:p.run.max?.[i]??heroes.find(h=>h.id===id).hp,shield:b.sh[i]})),
     boss:b.boss,maxBoss:p.run.entry.boss,ward:b.ward})
   const phase=f.after.late?2:1,after=boundary(f.after),outcome=Live.outcome(f.after)
   const packet={source:'commit',model:s.chapter,battleId:battle,turn,phase,seq,outcome,
     previousPhase:f.before.late?2:1,scene:Tutor.bridge(x.tutor,c).scene,
     steps:[{confirmed:true,actor:party[f.owner],before:boundary(f.before),after,
       action:a.op==='end'?'end':a.op.startsWith('!')?'ultimate':'card',recipes:result.map(r=>r.id)}]}
   d.accept(packet)
   check(!d.status().fault,'BD_FRAME')
   x.bd=d.save()
   x.view={battleId:battle,phase,turn,seq,party,alive:after.team.filter(h=>h.hp).map(h=>h.id),outcome,scene:packet.scene}
 }
 function step(db,cmd,action){
   return api.step(db,cmd,action,observe)
 }
 function consume(db,cmd,kind){
   check(['hint','line','guide'].includes(kind))
   return submit(db,{...cmd,kind:'dialogue',intent:kind},s=>{
     const x=s.study
     let output=null
     const events=[]
     if(kind==='hint'){
       output=x.tutor.active
       x.tutor=Tutor.dismiss(x.tutor)
     }else if(kind==='line'&&x.bd){
       const d=resume(x.bd)
       output=d.next(x.view)
       x.bd=d.save()
     }else if(kind==='guide'&&s.battle){
       output=Guide.manual({unlocked:x.tutor.unlocked,stage:s.chapter,wins:s.rescued.length,features:{pairs:true,keeperSwap:true}})
       events.push({type:'guide',mode:'campaign',key:s.run+'/manual/'+cmd.id,inBattle:true})
     }
     return {state:s,output,events}
   },api.codecs)
 }
 return {...api,create,step,consume,known:s=>Book.knownRecipes(rows,s.study.book,{inCombat:!!s.battle})}
}
