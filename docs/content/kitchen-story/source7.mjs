import {stage7} from './events7.mjs'
import {matches} from './source5.mjs'
import {wholeTeam} from './meeting6.mjs'
import {begin,admit} from './journal5.mjs'
import {lesson} from './inbox5.mjs'

const paths={8:'Firewall',9:'Auditor'}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// A missing checkpoint after the call means silence, never repeat a game command.
export function take7(api,db,before,perform){
 const {path:P,rewards}=api
 if(!matches(P,db,before))return null
 const p=perform()
 if(!p||same(p,before)||!matches(P,db,p))return null
 const phase=p.phase,from=before.phase,back=phase==='room2'&&stage7(from)!==null
 const stage=back?6:stage7(phase)
 if(!stage||before.campaignNo!==p.campaignNo)return null
 const name=paths[stage],frame=back?null:P['current'+name](p)
 const rescued=p.rescued.map(x=>x.toLowerCase()),present=rewards.poolIds(p)
 if(!back&&(!frame||!wholeTeam(rescued,present)))return null
 const turn=frame?.battle.outcome==='active'?frame.battle.heroes.turn:0
 const log=p[name?.toLowerCase()+'Log']?.events??[]
 const event={phase,from,stage,back,turn,campaign:p.campaignNo,present,rescued,
  attempt:frame?.attempt??0,team:frame?.choice.team??[],outcome:frame?.battle.outcome,
  draw:log.at(-1)?.[0]==='draw',retry:log.at(-1)?.[0]==='retry'}
 return {before,p,frame,event,db}
}
export const record=text=>({speaker:'record',text})
export const scene=(s,e,id,lines)=>admit(s,e,{kind:'story',id,film:id,lines})
export function teach(s,e,id,text,flags={}){
 if(!id||!text)return
 s.pages7??={}
 s.pages7[id]=text
 if(flags.emotion||flags.reward||flags.speaking||flags.notice||flags.paused||flags.spokenLesson||s.mode==='off'||e.draw)return
 admit(s,e,lesson(id,text))
}
export function specialization(frame){
 const active=frame.choice.active.filter(c=>c.tier==='III'&&c.branch)
 return frame.battle.deck.filter(c=>c.branch&&frame.choice.team.includes(c.owner)&&
  active.some(a=>a.key===c.key&&a.branch===c.branch))
}
export function enter8(s,e,f,flags){
 if(e.phase==='firewallOpening'&&e.from==='meetingDone')
  scene(s,e,'12.1a',[record('Pri bráne visí hasiaci prístroj. Za ňou horí. Medzi bariérami zostáva úzka štrbina.'),
   record('Trojica prekĺzne na druhú stranu. Cestu jej zastúpi Firewall Guardian.')])
 if(e.draw||e.from==='prize8')return
 const active=specialization(f)
 if(!active.length)return
 const used=active.find(c=>c.key===f.last?.move?.[0])
 if(used)teach(s,e,'firstIII','Zahraná karta má číselný základ II a vetvu '+used.branch+'. Účinok vetvy závisí od jej podmienky. Zmeniť ju môžeš iba v kuchynke.',{...flags,paused:flags.paused||e.outcome!=='active'})
}
