import {rewardGuide} from './reward6.mjs'
import {meetingStory,meetingAdvice,retry7} from './meeting6.mjs'
import {begin,admit,nextText,respond} from './journal5.mjs'
import {storyAt} from './story5.mjs'
import {enterRoom} from './room5.mjs'
import {inboxAdvice,lesson} from './inbox5.mjs'
import {dashboardAdvice} from './dashboard5.mjs'
import {queryAdvice} from './query5.mjs'
import {sasAdvice} from './sas5.mjs'
import {liveContext} from './live-tutor.mjs'
import {session,deliver,closeLesson} from './priority4.mjs'

const guides=[null,null,null,inboxAdvice,dashboardAdvice,queryAdvice,sasAdvice,meetingAdvice]
function firstTwo(api,s,x,busy){
 const {db,p,before,receipt,seq}=x
 const c=liveContext(api,db,p,s.context,{run:s.run,before,receipt:p.retry==='draw'?null:receipt,seq})
 if(!c)return
 s.context=c
 const old=s.tutor??session(s.run,s.mode??'first')
 const joint=deliver(old,c,{emotion:busy})
 s.tutor=closeLesson(joint)
 const a=joint.state.active
 if(a&&joint.owner==='tutor')admit(s,x.event,lesson(a.id,a.text))
}
// x must come from confirmed(). Persist only the returned journal with the game's revision.
export function project(api,last,x,channels={}){
 if(!x||!x.db||x.db.getItem(api.path.checkpoint)!==JSON.stringify(x.p))return last
 const e=x.event,s=begin(last,x.seq,e)
 if(s===last)return last
 s.present=e.present;s.rescued=e.rescued
 if(last.phase==='room'&&e.phase==='dashboardOpening'||last.phase==='room2'&&e.phase==='meetingOpening'){
  const {done,known,room,heard,mute,changed,losses}=last
  s.anchor=structuredClone({done,known,room,heard,mute,changed,losses,pending:[]})
 }
 if(e.visit===2)delete s.anchor
 if(e.back)s.lastTeam=e.team
 if(e.team.length&&e.turn&&!e.drawn){
  if(s.lastTeam&&e.team.some(id=>!s.lastTeam.includes(id))){
   s.changed=[...new Set([...(s.changed??[]),Math.ceil(e.stage/3)])]
  }
  s.lastTeam=e.team
 }
 storyAt(s,x)
 if(e.stage===7)meetingStory(s,x,api.path)
 enterRoom(s,x,api.path)
 const busy=!!(channels.emotion||channels.notice||channels.reward||channels.speaking||channels.spokenLesson)
 const guide=e.turn&&x.frame?guides[e.stage]?.(x.frame):null
 if(e.stage===7&&guide)s.observed7=[...new Set([...(s.observed7??[]),guide.tip.id])]
 s.forecast=guide?.status??null
 if(e.stage>=3)s.pending=s.pending.filter(t=>t.kind!=='lesson'||t.id===guide?.tip?.id)
 if(e.drawn||e.outcome==='loss'||channels.spokenLesson||busy)s.pending=s.pending.filter(t=>t.kind!=='lesson')
 if(channels.spokenLesson)s.used=s.window
 if(e.stage===7||e.back){
  const r=retry7(api.path,x)
  s.retry7=r?.kind??null
  if(r?.tip&&!busy&&s.mode!=='off'){
   s.window+='/loss'
   admit(s,e,r.tip)
  }
 }
 if(e.stage!==7&&e.outcome==='loss'&&!busy&&s.mode!=='off'){
  const choices=e.stage<=2?api.path.retryChoices(x.p):api.path[['','','','retryOptions','dashboardRetryOptions','queryRetryOptions','sasRetryOptions','meetingRetryOptions'][e.stage]](x.p)
  if(choices?.length)admit(s,e,lesson('retry','Pri ďalšom pokuse si môžeš zvoliť pomoc alebo pokračovať bez nej. Obťažnosť zostáva rovnaká.'))
 }
 if(!e.drawn&&e.outcome!=='loss'){
  if(e.stage<=2||e.phase==='done')firstTwo(api,s,x,busy)
  else if(!busy&&s.mode!=='off'&&guide?.tip)admit(s,e,guide.tip)
 }
 if(!busy&&e.phase==='free7')rewardGuide(s,x,api.path)
 if(e.phase==='free4')admit(s,e,{id:'Clue-4',kind:'note',lines:[{speaker:'chronos',text:'Na zázname chýba dátum prepustenia. Nechám si jeho kópiu.'}]})
 return s
}
// Read the owner again after every acknowledgement. No film or BD callback advances path.
export function dispatch(s,{emotion,notice,reward,speaking,optional,films=[],dialogue=false}={}){
 const x=nextText(s,{optional})
 if(emotion)return {owner:'story'}
 if(x?.kind==='story')return {owner:'story',id:x.id,film:films.includes(x.film)?x.film:null,line:x.lines[x.at]}
 if(notice||reward)return {owner:notice?'notice':'reward'}
 if(speaking)return {owner:'dialogue'}
 if(x)return {owner:x.kind,id:x.id,line:x.lines[x.at]}
 return {owner:dialogue?'dialogue':'quiet'}
}
export function withBD(s,bridge,receipt,channels={}){
 const prior=dispatch(s,channels)
 const block=prior.owner!=='quiet'||s.used===s.window
 if(block)bridge.skip()
 const result=bridge.accept({...receipt,scene:block})
 if(block||!result?.count)return {choice:prior,result}
 return {choice:{owner:'dialogue'},result}
}
// A missing film uses exactly the same acknowledgement path as its text equivalent.
export function skipMissing(s){
 const x=nextText(s)
 if(x?.kind!=='story')return s
 return respond(x.status==='available'?respond(s,'offer'):s,'skip')
}
