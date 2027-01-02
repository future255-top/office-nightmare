import * as p from './path.mjs'
import {thirdRoom} from './kpi-fixtures.mjs'
import {kpiLines} from './kpi-lines.mjs'
import {memory} from './inbox-fixtures.mjs'

// Same three campaign histories as check-platform. Reconstruct the
// prefix once and submit the winning action and reward through Path.
export function tenthWin(i){
 const room=thirdRoom(i),{team,line}=kpiLines[i],db=memory(room)
 const prepared=p.commitKitchen(db,room,['team',team,{}])
 const start=p.confirmKpi(db,prepared)
 const prefix={...start,phase:'kpi',kpiLog:{v:1,events:line.slice(0,-1)}}
 const f=p.currentKpi(prefix)
 prefix.discoveries=[...new Set([...prefix.discoveries,...f.found])]
 const last=memory(prefix)
 const won=p.commitKpi(last,prefix,line.at(-1))
 return p.commitKpiReward(last,won,p.kpiRewards(won)[0])
}

import {archivistRules} from '../live/archivist-rules.mjs'
import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
export function simulateArchivist({battle,seed,difficulty,aid='none'},style='average'){
 const m={...archivistRules(difficulty,seed),special:()=>[]}
 const e=engine(11,'C',4,2,m,{play:[],fire:[]},true)
 let s=battle,redirects=0
 const seals=[],rests=[],line=[],history=[],resolved=[]
 while(s.outcome==='active'&&line.length<1024&&s.heroes.turn<=120){
  if(history.length<s.heroes.turn){
   if(s.seal)seals.push(s.seal.kind)
   if(s.rest)rests.push(s.heroes.turn)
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
 return {s,seals,rests,line,history,resolved,redirects,count:e.count}
}
