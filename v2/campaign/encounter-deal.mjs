// Confirmed equipment -> the exact B8 board. Call only once the selection
// has been paid for. A guaranteed card swaps with one of the five, never six.
import {makeArena} from '../../docs/simulations/k14-arena.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {begin} from '../../docs/simulations/b3-abilities.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
import {chosenSupport} from '../live/opening-recovery.mjs'
import {encounterScale} from '../live/contracts.mjs'
import {poolIds} from './opening-rewards.mjs'

const shuffle=makeArena()
const byKey=new Map(cards.map(c=>[c.key,c]))
export function encounterDeal(p,{team,active},{stage,maximum,drawIndex=stage,ward=0,size=5,attempt=0,choice='none'}){
 const ids=poolIds(p),party=team.map(id=>p.pool[ids.indexOf(id)])
 const {life,aid,card}=chosenSupport(party,p.difficulty,choice,active.map(c=>c.key))
 const deck=active.map(({key,tier,branch})=>{
  const {id,heroId}=byKey.get(key)
  // Tier III uses the rank II numerical record plus a separate mastery effect.
  return {id,tier:branch?'II':tier,owner:heroId,slot:key,key,...(branch?{branch,d2:true,d3:true}: {})}
 })
 const seed=fightSeed(p.run.seed,stage,attempt)
 const draw={hand:[],pile:[],discard:deck.map(c=>c.key),rng:Math.imul(seed*37+drawIndex,2654435761)>>>0}
 shuffle.draw(draw,size)
 if(card&&!draw.hand.includes(card)){
  draw.pile[draw.pile.indexOf(card)]=draw.hand.pop()
  draw.hand.push(card)
 }
 const energy=(stage===3?4:5)+Number(aid==='energy')
 const boss=encounterScale(p.difficulty).health(maximum)
 const stats=values=>Object.fromEntries(team.map((id,i)=>[id,values[i]]))
 const heroes=begin(team,{hp:stats(life),maxHp:stats(party.map(limit)),boss,maxBoss:boss,
  energy,ward,hand:draw.hand,pile:draw.pile})
 const opening={turn:1,boss,before:boss,life,openingLife:life.slice(),sh:[0,0,0],e:energy,ward,weak:false}
 const state={heroes,opening,rng:draw.rng,discard:[],loan:0,perBlock:0,outcome:'active',deck,previousDirect:0}
 return {state,seed,aid}
}
