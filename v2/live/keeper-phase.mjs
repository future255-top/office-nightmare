import {keeperAnnouncement} from '../../docs/simulations/k15-rules.mjs'
import {profile} from '../../docs/simulations/k161-keeper.mjs'

const keeper=profile()
export const threshold=Math.floor(keeper.hp/2)

// Only the two cached fields are repairable here. Never announce again:
// that would heal the party, pick targets and deal another hand.
export function restoreAnnouncement(s,scale){
 const maximum=scale?scale.health(keeper.hp):keeper.hp
 if(!s?.b||!Number.isSafeInteger(s.turn)||s.turn<1||s.t!==(s.turn-1)%3)return null
 if(!Number.isInteger(s.boss)||s.boss<0||s.boss>maximum)return null
 let start=s.before
 if(start==null){
  // Above half health, phase I is certain. Below it, an older snapshot
  // needs enough evidence to distinguish a crossing from a later turn.
  if(s.turn===1||s.boss>threshold)start=maximum
  else{
   const matches=[maximum,threshold].filter(hp=>{
    const {late,base}=keeperAnnouncement(hp,s.t,keeper)
    return (s.late==null||s.late===late)&&(s.base==null||s.base===base)
   })
   if(matches.length!==1)return null
   start=matches[0]
  }
 }else if(!Number.isInteger(start)||start<1||start<s.boss||start>maximum||
  (s.turn===1&&start!==maximum))return null
 const {late,base}=keeperAnnouncement(start,s.t,keeper)
 return s.late===late&&s.base===base?s:{...s,late,base}
}
