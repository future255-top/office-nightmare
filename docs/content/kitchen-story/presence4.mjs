import {cast} from './room.mjs'
import {roster} from './rescues.mjs'
import {checkTeam,eligible} from './continuity.mjs'
import {required} from './campaign.mjs'

const rooms=[3,6,9,12]
// Never synthesize health from a route. The host supplies the exact post-resolution flags.
export function presence({first,stage,team,health,point='fight'}){
 if(!Number.isInteger(stage)||stage<1||stage>15||!['fight','stop','room'].includes(point)||
    point==='room'&&!rooms.includes(stage))throw Error('point')
 checkTeam(first,stage,team)
 const earlier=roster(first,stage-1)
 const present=point==='fight'?earlier:roster(first,stage)
 const each=cast.map(id=>{
  const free=present.includes(id),member=team.includes(id)
  const h=health[id]
  if(free&&(!h||typeof h.down!=='boolean'||typeof h.wound!=='boolean'))throw Error('missing health '+id)
  if(point==='room'&&free&&(h.down||h.wound))throw Error('room before recovery')
  const available=free&&!h.down
  return {id,free,rescued:free&&!cast.slice(0,3).includes(id),captive:!free,
   wounded:free&&h.wound,available,fighting:point==='fight'&&member&&available,
   joined:point!=='fight'&&free&&!earlier.includes(id),inKitchen:point==='room'&&free}
 })
 return each
}
export function localReactions(story,health,{witnesses={},shared=[],shownPages=[]}={}){
 if(story.phase!=='stop'||story.queue?.length||story.decision)return []
 const actors=presence({...story,health,point:'stop'})
 return eligible(story).filter(({when:w})=>{
  const actor=actors.find(x=>x.id===w.hero)
  if(!actor.available)return false
  if(w.kind==='reserve'&&actor.joined)return false
  if(w.kind==='power')return required[w.value]===w.hero||
     !!witnesses[w.value]?.includes(w.hero)||shared.includes(w.value)
  if(w.kind==='doc')return shownPages.some(e=>e.hero===w.hero&&e.id===w.value)
  return true
 })
}
// Voice permission for optional speech only. Canonical prologue, cell voices,
// scheduled D4 communication and offstage final support stay with KS20.
export function canSpeak(rows,id,place){
 const a=rows.find(x=>x.id===id)
 return !!a?.available&&(place==='fight'?a.fighting:place==='room'?a.inKitchen:place==='stop'&&!a.inKitchen&&!rows.some(x=>x.fighting))
}
