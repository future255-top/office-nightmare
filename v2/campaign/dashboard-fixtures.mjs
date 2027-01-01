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
