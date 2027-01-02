import * as p from './path.mjs'
import {secondRoom} from './meeting-fixtures.mjs'
import {meetingLines} from './meeting-lines.mjs'

export function seventhWin(i,branch='B'){
 const {db,room}=secondRoom(i),{team,line}=meetingLines[i]
 const chosen=p.commitKitchen(db,room,['team',team,{}])
 let win=p.confirmMeeting(db,chosen)
 for(const move of line)win=p.commitMeeting(db,win,move)
 const offers=p.meetingRewards(win)
 const offer=offers.find(c=>c.branch===branch&&(i!==1||c.key==='h'))
 const done=p.commitMeetingReward(db,win,offer)
 if(!done)throw Error('Chýba siedma odmena')
 return {db,win,done,offer}
}

import {firewallRules} from '../live/firewall-rules.mjs'
import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
export function simulateFirewall({battle,seed,difficulty,aid='none'},style='average'){
 const m={...firewallRules(difficulty,seed),special:()=>[]}
 const e=engine(8,'C',5,2,m,{play:[],fire:[]},true)
 let s=battle,redirects=0
 const line=[],history=[],resolved=[]
 while(s.outcome==='active'&&line.length<1024&&s.heroes.turn<=120){
  if(history.length<s.heroes.turn){
   history.push(s.tactics.variant||s.tactics.base)
   redirects+=Number(s.tactics.redirected)
  }
  const move=decision(m,s,style,m.moves(s))
  line.push(move)
  const step=e.play(s,move)
  if(step.result?.strike)resolved.push(s.tactics.variant||s.tactics.base)
  if(step.result&&aid==='energy'&&s.heroes.turn===1&&step.state.outcome==='active')
   step.state.opening.e=++step.state.heroes.energy
  s=m.advance(s,step).state
 }
 return {s,line,history,resolved,redirects,count:e.count}
}
