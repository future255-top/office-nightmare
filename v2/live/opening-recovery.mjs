import {limit,victory} from '../../docs/simulations/k29-injury.mjs'
import {contract} from './contracts.mjs'

// Match D5 restore followed by B10 Home Office. A fallen participant
// keeps the revival target, even when a substitute is available.
export function recoverParty(boss,pool,ids,life,unlocks,difficulty){
 const result=victory(boss,pool,ids,life,unlocks)
 if(difficulty===undefined)return result
 const {regen}=contract(difficulty)
 result.pool.forEach((hero,i)=>{
  if(result.down.includes(i))return
  const gain=(boss===2?4:0)+(ids.includes(i)?regen:0)
  hero.hp=Math.min(limit(hero),hero.hp+gain)
 })
 return result
}

// Evaluate the usefulness of HP against the original paid lineup, not
// the previous loss or the last assisted entry. Never modify the pool.
// A player chooses one benefit for one retry. A missing choice is
// reserved for the historical automatic policy in earlier chapters.
export function chosenSupport(party,difficulty,choice,keys){
 const life=party.map(h=>h.hp)
 if(choice==='hp'){
  const {aid}=contract(difficulty)
  return {life:party.map(h=>Math.min(limit(h),h.hp+aid)),aid:'hp'}
 }
 if(choice==='none'||choice==='energy')return {life,aid:choice}
 if(Array.isArray(choice)&&choice.length===2&&choice[0]==='card'&&keys.includes(choice[1]))
  return {life,aid:'card',card:choice[1]}
 throw Error('Neplatná pomoc')
}
export function support(attempt,party,difficulty){
 const life=party.map(h=>h.hp)
 if(!attempt)return {life,aid:'none'}
 const useful=party.reduce((n,h)=>n+Math.min(4,limit(h)-h.hp),0)
 if(attempt%2&&useful>=8)return chosenSupport(party,difficulty,'hp',[])
 return {life,aid:attempt===2||attempt===5?'card':'energy'}
}
export function prepare(s,a,aid,card){
 if(aid==='energy')s.e++
 if(aid!=='card')return
 // B2 order among equipped slots. A reward replacing a shield is not a shield.
 const key=card!==undefined?a.deck.find(k=>a.active(k)===card):['v','g','a','r','u','d','w','h','p','l','t','x'].find(k=>a.deck.includes(k)&&
  (!['v','g'].includes(k)||a.active(k)===k))??a.deck[0]
 if(s.hand.includes(key))return
 const i=s.pile.indexOf(key)
 if(i<0)throw Error('Chýba karta pomoci')
 s.pile[i]=s.hand.pop()
 s.hand.push(key)
}
