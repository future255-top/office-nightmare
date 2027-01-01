import * as p from './path.mjs'
import {thirdWin} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
export function fourthWin(i,first){
 const {db,won}=thirdWin(i,first)
 const room=p.commitKitchen(db,won,['enter'])
 let pending=p.confirmDashboard(db,room)
 for(const move of dashboardLines[i])pending=p.commitDashboard(db,pending,move)
 const done=p.commitDashboardReward(db,pending,{key:'h',tier:'II'})
 return {db,pending,done}
}

import {fightSeed} from '../live/opening-tactics.mjs'
import {queryRules} from '../live/query-rules.mjs'
import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
import {starters} from './inbox-fixtures.mjs'

export function enterQuery(i,first,team=starters){
 const {db,done}=fourthWin(i,first)
 const locked=p.confirmQuery(db,done,team)
 return {db,done,locked,...p.queryEntry(locked),seed:fightSeed(47,5),difficulty:done.difficulty}
}
export function simulateQuery({battle,seed,difficulty,aid='none'},style='average'){
 const m={...queryRules(difficulty,seed),special:()=>[]}
 const e=engine(5,'C',5,2,m,null,true)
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
