import {check,count} from './catalog.mjs'
import {dialogueId} from './contracts.mjs'
import {enqueue} from './delivery.mjs'
import {ks9} from './ks9.mjs'
import {v21Check,bossAt,unlockCards} from './campaign.mjs'
import {submit} from './autosave.mjs'
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
export function integrations({K,S,BD,P,pages,legacy}){
 function story(s,x,page=0){
   const line=S.current(x).scene?.line
   check(count(page)&&page<(line?pages(line.text).length:1),'page')
   const summary=S.profileStory(x)
   if(s.kitchen&&x.phase==='kitchen')summary.notes=K.restore(s.kitchen).notes
   return {...summary,ks:S.saveStory(x),page}
 }
 function resume(raw){
   const d=BD.dialogueBridge(raw.config,null,raw)
   check(!d.status().fault,'bd-live-2')
   return d
 }
 const codecs={...ks9(K),
   enqueue(root,slot,events){
     // A checkpoint can replay a stage with another legal team. Its first clear
     // remains authoritative even if it originally came from a full battle.
     const row=root.slots[slot-1]
     const run=root.profile.runs.find(r=>r.id===row.current.run)
     const fresh=events.filter(e=>{
       if(e.type!=='clear')return true
       check(e.slot===slot&&e.run===run.id&&e.boss===bossAt(e.stage)&&e.first===row.current.route[0])
       return e.stage>run.stage
     })
     enqueue(root,slot,fresh)
   },
   battle:(b,s)=>v21Check(P)(b,s)&&
   (b.payload.difficulty===undefined||b.payload.difficulty===s.difficulty),
   story:(raw,s)=>{
     const x=S.restoreStory(raw.ks)
     return x.id===s.run&&x.stage===s.chapter&&x.first===s.route[0]&&same(x.rescued,s.rescued)&&
       (x.phase!=='fight'||same(s.team,x.team))&&same(story(s,x,raw.page),raw)
   },
   dialogue:(raw,s)=>{
     if(raw.version!=='bd-live-2')return legacy?.dialogue(raw,s)
     const c=raw.config
     resume(raw)
     const ks=s.story.ks&&S.restoreStory(s.story.ks)
     if(ks&&ks.attempt!==c.attempt)return false
     return c.campaignId===s.run&&c.mode==='story'&&c.boss===dialogueId(bossAt(s.chapter))&&
       same(c.party,s.team)&&c.battleId===(!ks&&s.battle?s.battle.id:s.run+':'+s.chapter+':'+c.attempt)
   }}
 function step(db,cmd,action,settle){
   return submit(db,{...cmd,kind:'scene'},s=>{
     const x=S.restoreStory(s.story.ks)
     check(action.revision===x.log.length)
     const next=action.type==='page'?x:S.advanceStory(x,action)
     if(action.type==='exit')check(action.snapshot===s.kitchen,'C2 snapshot mismatch')
     if(action.type==='win'){
       for(const hero of next.rescued)unlockCards(s.owned,s.equipped,hero)
       s.rescued=[...next.rescued]
     }
     if(action.type==='win'||action.type==='loss'){
       s.battle=null
       s.dialogue=null
     }
     s.story=story(s,next,action.type==='page'?action.page:0)
     s.chapter=next.stage
     if(action.type==='select')s.team=[...next.team]
     const events=settle?settle(s,next):[]
     check(Array.isArray(events))
     if(action.type==='win'&&!events.some(e=>e.type==='battle')){
       events.push({type:'clear',key:s.run+'/clear/'+s.chapter,run:s.run,slot:cmd.slot,
         mode:'campaign',first:s.route[0],stage:s.chapter,boss:bossAt(s.chapter),team:s.team,difficulty:s.difficulty})
     }
     return {state:s,events:[...events,...S.endingEvents(next,cmd.slot)]}
   },codecs)
 }
 return {codecs,story,resume,step}
}
