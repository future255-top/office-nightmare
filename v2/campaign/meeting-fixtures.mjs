import * as p from './path.mjs'
import {fifthWin} from './sas-fixtures.mjs'
import {sasLines} from './sas-lines.mjs'

export function secondRoom(i){
 const {db,done}=fifthWin(i),{team,line}=sasLines[i]
 let s=p.confirmSas(db,done,team)
 for(const move of line)s=p.commitSas(db,s,move)
 return {db,room:p.commitKitchen(db,s,['enter'])}
}

import {meetingRules} from '../live/meeting-rules.mjs'
import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
export function simulateMeeting({battle,seed,difficulty,aid='none'},style='average'){
 const m={...meetingRules(difficulty,seed),special:()=>[]}
 const e=engine(7,'C',5,2,m,null,true)
 let s=battle,redirects=0
 const line=[],history=[],resolved=[]
 while(s.outcome==='active'&&line.length<1024&&s.heroes.turn<=120){
  if(history.length<s.heroes.turn){
   history.push(m.intent(s).name)
   redirects+=Number(s.tactics.redirected)
  }
  const move=decision(m,s,style,m.moves(s))
  line.push(move)
  const step=e.play(s,move)
  if(step.result?.strike)resolved.push(step.result.strike.name)
  if(step.result&&aid==='energy'&&s.heroes.turn===1&&step.state.outcome==='active')
   step.state.opening.e=++step.state.heroes.energy
  s=m.advance(s,step).state
 }
 return {s,line,history,resolved,redirects,count:e.count}
}
