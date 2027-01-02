import {rooms,meetingRules,start,frame,local} from './fixtures6.mjs'
import {config5,project5} from './encounter5.mjs'
export function position(turn,variant,seq=[],boss=76,team=['aegis','chronos','ember']){
 const room=rooms()[1],entry=start(room,team)
 const s=structuredClone(entry.battle)
 delete s.redirect
 s.heroes.turn=s.opening.turn=turn
 s.heroes.boss=s.opening.before=s.opening.boss=boss
 s.opening.swapped=false
 s.tactics={variant,chair:0}
 s.sequence=seq
 const cfg=config5(local(room,null,frame(room,entry),0),{run:'position'})
 const rules=meetingRules(room.difficulty,entry.seed)
 function settle(moves=[['end']],proof={}){
  const init={...entry,battle:s}
  const a=frame(room,init,moves.slice(0,-1)),b=frame(room,init,moves)
  const r={...local(room,a,b,moves.length),...proof}
  return {a,b,r,...project5(cfg,r)}
 }
 return {s,rules,settle}
}
