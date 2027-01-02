import {ninthWin} from './third-fixtures.mjs'
import {memory} from './inbox-fixtures.mjs'
import {commitKitchen} from './path.mjs'
import {kpiRules,canReveal,reveal} from '../live/kpi-rules.mjs'
import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
export function thirdRoom(i){
 const s=ninthWin(i)
 return commitKitchen(memory(s),s,['enter'])
}
export function simulateKpi({battle,seed,aid},difficulty,style='average',use=true){
 const m=kpiRules(difficulty,seed)
 const e=engine(10,'C',5,2,m,{play:[],fire:[]},true)
 let s=battle,redirects=0
 const history=[],line=[],resolved=[],objectives=new Set()
 while(s.outcome==='active'&&line.length<1024&&s.heroes.turn<=120){
  if(s.heroes.turn>history.length){
   if(s.kpi.kind)objectives.add(s.kpi.kind)
   history.push(s.tactics.variant||s.tactics.base)
   redirects+=Number(s.tactics.redirected)
  }
  if(use&&canReveal(s)){
   line.push(['aurora'])
   s=reveal(s)
  }
  const move=decision(m,s,style,m.moves(s))
  line.push(move)
  const out=e.play(s,move)
  if(out.result?.strike)resolved.push(s.tactics.variant||s.tactics.base)
  if(out.result&&aid==='energy'&&s.heroes.turn===1&&out.state.outcome==='active')
   out.state.opening.e=++out.state.heroes.energy
  s=m.advance(s,out).state
 }
 return {s,line,objectives,redirects,history,resolved,count:e.count}
}
