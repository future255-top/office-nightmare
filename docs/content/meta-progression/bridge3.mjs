import {check,count} from './catalog.mjs'
import {dialogueId} from './contracts.mjs'
import {ks9} from './ks9.mjs'
import {v21Check,bossAt} from './campaign.mjs'
import {submit} from './autosave.mjs'
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
export function integrations({K,S,BD,P,pages,legacy}){
 function story(s,x,page=0){
   const line=S.current(x).scene?.line
   check(count(page)&&page<(line?pages(line.text).length:1),'page')
   const summary=S.profileStory(x)
   if(s.kitchen&&K.restore(s.kitchen).phase!=='outside')summary.notes=K.restore(s.kitchen).notes
   return {...summary,ks:S.saveStory(x),page}
 }
 function resume(raw){
   const d=BD.dialogueBridge(raw.config,null,raw)
   check(!d.status().fault,'bd-live-2')
   return d
 }
 const codecs={...ks9(K),battle:(b,s)=>v21Check(P)(b,s)&&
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
     return c.campaignId===s.run&&c.mode==='story'&&c.boss===dialogueId(bossAt(s.chapter))&&
       same(c.party,s.team)&&c.battleId===(s.battle?.id??s.run+':'+s.chapter+':'+c.attempt)
   }}
 function step(db,cmd,action){
   return submit(db,{...cmd,kind:'scene'},s=>{
     const x=S.restoreStory(s.story.ks)
     check(action.revision===x.log.length)
     const next=action.type==='page'?x:S.advanceStory(x,action)
     s.story=story(s,next,action.type==='page'?action.page:0)
     s.chapter=next.stage
     if(action.type==='select')s.team=[...next.team]
     return {state:s,events:S.endingEvents(next,cmd.slot)}
   },codecs)
 }
 return {codecs,story,resume,step}
}
