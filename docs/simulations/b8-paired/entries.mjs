// Pair by positions in the physical nine-card deck. An exchange changes
// the key, a substitution changes the owner. Neither changes the shuffle.
import {isDeepStrictEqual as same} from 'node:util'
import {prepareKeeper,rules} from '../b7-keeper-entry.mjs'

export function positions({first,deck}){
 const {hand,pile}=first.heroes
 const order=[...hand,...pile].map(k=>deck.findIndex(c=>c.key===k))
 if(hand.length!==5||deck.length!==9||order.length!==9||order.includes(-1)||new Set(order).size!==9)
  throw Error('Neúplné alebo duplicitné rozdanie')
 return order
}

// Replay the same won Hydra once. Never infer eligibility, HP or a new
// reward from a different victory, even when the seed happens to match.
export function keeperEntries(hydra){
 const {options,start}=prepareKeeper(hydra)
 let order
 const groups=options.map(({team,rewards})=>{
  const variants=[],exchanges=[]
  let hp
  for(const reward of rewards){
   const opening=start(team,reward),slots=positions(opening)
   const life=opening.first.heroes.team.map(h=>[h.hp,h.max])
   order??=slots
   hp??=life
   if(!same(order,slots)||!same(hp,life))throw Error('Rozdielne podmienky dvojice')
   variants.push({entry:structuredClone({rules,hydra,team,reward}),
    hand:[...opening.first.heroes.hand]})
  }
  for(const [swap,{entry:{reward}}] of variants.entries()){
   if(reward.kind!=='NEW')continue
   const upgrade=variants.findIndex(({entry:e})=>e.reward.kind==='II'&&e.reward.key===reward.replace)
   if(upgrade<0)throw Error('Chýba porovnateľné vylepšenie')
   exchanges.push({slot:reward.replace,upgrade,swap})
  }
  return {team,hp,variants,exchanges}
 })
 if(!groups.length||!order)throw Error('Chýba vstup do druhého boja')
 return {seed:hydra.seed,rescue:hydra.rescue,order,groups}
}
