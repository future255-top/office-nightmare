import {contracts,encounterScale} from '../live/contracts.mjs'
import {dashboardRules} from '../live/dashboard-rules.mjs'
import {sample} from '../live/opening-tactics.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {initialHealth} from '../../docs/simulations/b5/recovery.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {starters} from './inbox-fixtures.mjs'

// Controlled single-turn positions. Campaign tests separately use real deals.
export function position({i=1,team=starters,seed,beam=false,turn=1,boss,filter=8,dax=8,
 hand=[],charge=0,tier={},life}={}){
 const difficulty=contracts[i],maximum=encounterScale(difficulty).health(150)
 if(seed===undefined){
  seed=1
  while(beam?sample(seed,turn)>.15:sample(seed,turn)<.4)seed++
 }
 const slots=team.flatMap(hero=>cards.filter(c=>c.heroId===hero)
  .sort((a,b)=>Number(hand.includes(b.key))-Number(hand.includes(a.key)))
  .slice(0,3).map(c=>({id:c.id,tier:tier[c.key]??'I'})))
 const hp=initialHealth(team.filter(id=>!starters.includes(id)))
 const base=initial({hp,seed},4,team,slots),h=base.heroes,o=base.opening
 if(hand.length){
  const order=[...hand,...base.deck.map(c=>c.key).filter(k=>!hand.includes(k))]
  h.hand=order.slice(0,5)
  h.pile=order.slice(5)
 }
 if(life){
  o.life=life.slice()
  o.openingLife=life.slice()
  h.team.forEach((t,j)=>t.hp=life[j])
 }
 h.maxBoss=maximum
 o.before=o.boss=h.boss=boss??maximum
 o.turn=h.turn=turn
 h.charge=charge
 o.crystals={filter,dax}
 h.ward=o.ward=2*(Number(filter>0)+Number(dax>0))
 const m=dashboardRules(difficulty,seed)
 return {s:m.announce(base),m,seed,difficulty,base}
}

import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {thirdWin} from './inbox-fixtures.mjs'
import * as p from './path.mjs'
export function arrive(i,first){
 const {db,won}=thirdWin(i,first)
 const room=p.commitKitchen(db,won,['enter'])
 const locked=p.confirmDashboard(db,room)
 return {db,room,locked,...p.dashboardEntry(locked),seed:fightSeed(47,4),difficulty:locked.difficulty}
}

// The public simulation policy orders moves only. No action exposes a
// future hand and the campaign must validate the entire resulting line.
export function simulateDashboard({battle,seed,difficulty,aid='none'},focus=true,style='average'){
 const m={...dashboardRules(difficulty,seed),special:()=>[]}
 const e=engine(4,'C',5,2,m,null,true)
 let s=battle
 const line=[],history=[],resolved=[]
 let redirects=0
 while(s.outcome==='active'&&line.length<1024&&s.heroes.turn<=120){
  const p=m.intent(s)
  if(history.length<s.heroes.turn){
   history.push(p.name)
   redirects+=Number(s.tactics.redirected)
  }
  const legal=m.moves(s)
  const move=decision(m,s,style,focus&&p.playerTargets.length>1?legal.filter(x=>x[1]!=='boss'):legal)
  line.push(move)
  const step=e.play(s,move)
  if(step.result?.strike)resolved.push(step.result.strike.name)
  if(step.result&&aid==='energy'&&s.heroes.turn===1&&step.state.outcome==='active')
   step.state.opening.e=++step.state.heroes.energy
  s=m.advance(s,step).state
 }
 return {s,line,history,resolved,redirects,count:e.count}
}
