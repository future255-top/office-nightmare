import {firstOptions} from './first-half-hour.mjs'
import {topics,allowed} from './learning-map.mjs'
import {signals,suggestions} from './hydra-guide.mjs'
import {keeperSignals} from './keeper-guide.mjs'
import {checkpointTopics} from './inbox-guide.mjs'
import {advanced} from './advanced-guide.mjs'
import {lookup} from './handbook.mjs'

const occupied=c=>!!(c.storyBusy||c.story?.queue?.length||c.story?.decision||c.kitchen?.active||c.kitchen?.panel)
const modes=['first','repeat','off']
const lists=['unlocked','taught','mastered','skipped','repeated']
const specials=new Set('branch variant respec fragment slots required power temp aid arena pressure support protocol reserveUp'.split(' '))
const contextual=new Set('party deck passive passiveHelp bench trigger delay once discard wound heal kitchen revive pan leave object personal ambient difficulty lowest rollback'.split(' '))
const guarded=new Set('mulligan pair sequence refund condition chain rewardPair rescue swap upgrade equip reward fourth phase secret'.split(' '))
const unique=a=>[...new Set(a)]
const count=n=>Number.isSafeInteger(n)&&n>=0
export function createTutor(run,mode='first'){
 if(!modes.includes(mode)||typeof run!=='string'||!run.trim())throw Error('tutor settings')
 return {v:1,run,mode,seq:0,window:0,battle:null,turn:0,used:false,active:null,
   unlocked:[],taught:[],mastered:[],skipped:[],repeated:[]}
}
export function restoreTutor(json,run){
 const s=JSON.parse(json),sample=createTutor(run,s.mode)
 if(s.v!==1||s.run!==run||Object.keys(s).sort().join()!==Object.keys(sample).sort().join()||
  ![s.seq,s.window,s.turn].every(count)||s.seq<s.window||typeof s.used!=='boolean'||
  !(s.battle===null?s.turn===0:typeof s.battle==='string'&&s.battle&&s.turn>0))throw Error('tutor save')
 for(const k of lists){
  if(!Array.isArray(s[k])||unique(s[k]).length!==s[k].length||
     s[k].some(id=>!topics.has(id)||!s.unlocked.includes(id)))throw Error('tutor topics')
 }
 if(s.repeated.some(id=>topics.get(id).repeat==='manual'||!(s.mastered.includes(id)||s.taught.includes(id))))throw Error('repeat')
 if(s.active!==null){
  const a=s.active
  if(Object.keys(a).sort().join()!=='id,issue,reminder,text'||!s.used||s.mode==='off'||!s.unlocked.includes(a.id)||s.skipped.includes(a.id)||
     typeof a.reminder!=='boolean'||(a.reminder?!s.repeated.includes(a.id):!s.taught.includes(a.id))||
     a.text!==(a.issue===null?topics.get(a.id).short:signals([a.issue]).mistakes[a.id])||!a.text)throw Error('active')
 }
 return s
}
export function modeFor(s,mode){
 if(!modes.includes(mode))throw Error('mode')
 return {...s,mode,active:null}
}
export function dismiss(s,skip=false){
 if(!s.active)return s
 return {...s,active:null,skipped:skip?unique([...s.skipped,s.active.id]):s.skipped}
}
export function reread(s,c,id){
 return c.run===s.run&&!occupied(c)&&!c.dialogueBusy?lookup({...c,unlocked:s.unlocked},id):null
}
function observations(c){
 const signal=signals(c.facts??[])
 if(c.campaign&&c.mode==='campaign')for(const id of c.observedLive??[]){
  if(c.step==='prize1'&&id==='rescue')signal.mastered.push(id)
  if(['done','inboxOpening'].includes(c.step)&&['wound','heal','party','deck','passive'].includes(id)||
     c.step==='04a'&&id==='heal')signal.observed.push(id)
 }
 if(c.wins>0){
  signal.observed.push('goal')
  signal.mastered.push('goal')
 }
 for(const event of c.events??[]){
  const x=keeperSignals(c,event)
  signal.observed.push(...x.observed)
  signal.mastered.push(...x.mastered)
 }
 for(const id of c.revealed??[]){
  if(!topics.has(id))continue
  if(specials.has(id)){
   if(advanced(c,id))signal.observed.push(id)
  }else if(contextual.has(id)){
   if(c.story?.id===c.run&&c.story.stage===c.stage)
    signal.observed.push(...checkpointTopics(c.story,c.kitchen,id,c).observed)
  }else if(!guarded.has(id))signal.observed.push(id)
 }
 if(c.stage>2&&c.phaseChanged===true&&[2,...(c.stage===15?[3]:[])].includes(c.phase))signal.observed.push('phase')
 if(c.features?.pairs===true&&Object.entries(c.discoveries??{}).some(([id,item])=>/^(4[6-9]|5[0-5])$/.test(id)&&item.discovered===true))signal.observed.push('secret')
 signal.observed=unique(signal.observed.filter(id=>allowed(id,c)))
 signal.mastered=unique(signal.mastered.filter(id=>signal.observed.includes(id)))
 return signal
}
// seq is per run, window is a monotone decision index. Never increment it mid-turn.
export function tick(s,c){
 if(c.run!==s.run||!count(c.seq)||!count(c.window)||!c.window||c.seq<c.window||!allowed('hand',c))throw Error('context')
 if(c.seq<=s.seq||c.source!=='commit')return s
 const battle=c.battle??null,turn=c.turn??0
 if(c.window<s.window||!count(turn)||(battle===null?turn!==0:typeof battle!=='string'||!battle||!turn)||
    (c.window===s.window&&(s.battle!==battle||s.turn!==turn))||
    (battle!==null&&battle===s.battle&&(turn<s.turn||turn===s.turn&&c.window!==s.window)))throw Error('window')
 const sig=observations(c),same=c.window===s.window
 const next={...s,seq:c.seq,window:c.window,battle,turn,
  unlocked:unique([...s.unlocked,...sig.observed]),mastered:unique([...s.mastered,...sig.mastered]),
  active:same?s.active:null,used:same&&s.used}
 if(occupied(c)||c.dialogueBusy||c.lossAdvice||c.spokenLesson){
  next.active=null
  if(c.lossAdvice||c.spokenLesson)next.used=true
  return next
 }
 if(next.active&&(sig.mastered.includes(next.active.id)||!allowed(next.active.id,c)||
    next.active.id==='mulligan'&&!sig.observed.includes('mulligan')))next.active=null
 if(c.quiet){next.active=null;return next}
 if(next.used||s.mode==='off')return next
 const best=firstOptions(c,suggestions(c,next,sig)).find(a=>(!c.focus||a.id===c.focus)&&(s.mode==='first'||!!sig.mistakes[a.id]||a.id===c.focus))
 if(!best)return next
 const key=best.reminder?'repeated':'taught'
 next[key]=unique([...next[key],best.id])
 next.active={id:best.id,text:best.text,reminder:best.reminder,
   issue:(c.facts??[]).find(f=>signals([f]).mistakes[best.id])??null}
 next.used=true
 return next
}
// One sender owns speech. A neutral prompt never takes a voice slot.
export function bridge(s,c){
 const busy=occupied(c)||c.dialogueBusy||c.lossAdvice||c.spokenLesson
 const hint=!busy&&s.run===c.run&&s.seq===c.seq&&s.active&&allowed(s.active.id,c)?s.active:null
 return {hint,tutorial:s.mode!=='off',scene:!!(occupied(c)||hint||c.lossAdvice)}
}
