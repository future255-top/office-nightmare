// Confirmed victories and the player's choices are the source of truth.
// The 40-card inventory and winning streaks need not be duplicated in saves.
import {byId,cards,cardsForHero} from '../../docs/simulations/b2-cards.mjs'
import {unlockedFor} from '../../docs/simulations/b1-routes.mjs'
import {required} from '../../docs/simulations/b8-campaign/d4.mjs'
import {reserve} from '../../docs/simulations/b8-campaign/d2.mjs'
import {initialBook,victory,options,upgrade,pathsFor,selected} from '../../docs/simulations/b8-campaign/mastery.mjs'
import {discoveredRecipes} from '../live/combinations.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'
export {initialBook,options,upgrade}
const byKey=new Map(cards.map(c=>[c.key,c]))
const attacks=new Set(['attack','detonate','echo','burn','bash','counter','coverFire','serum','curse','conditionalPierce','chain','pierce','double'])
const currentText={
 a:'**Časová rezonancia** – pri dvojici alebo po karte iného hrdinu získaj 1 energiu navyše, raz za ťah.',
 u:'**Zvyškové teplo** – po odpálení aspoň jednej dávky pridaj novú dávku za 4.',
 h:'**Reťazová reakcia** – pri dvojici alebo hneď po útoku iného hrdinu pridaj dávku za 5, raz za ťah. Platí limit štyroch dávok.'
}
export function description(book,key){
 const id=byKey.get(key)?.id
 if(!id||!book.owned[id])return null
 return book.owned[id].branch==='B'&&currentText[key]||selected(book,id)
}
export function rewardChoices(book){
 return options(book).map(({id,tier,branch})=>{
  const {key}=byId.get(id)
  return branch?{key,tier,branch,text:branch==='B'&&currentText[key]||pathsFor(id)[branch]}:{key,tier}
 })
}
export function confirmUpgrade(book,{key,tier,branch}){
 const card=byKey.get(key)
 if(!card)throw Error('Neznáma karta')
 return upgrade(book,{id:card.id,tier,branch})
}
export function recordVictory(book,stage,team,route,seed,changes=[]){
 if(!Number.isSafeInteger(stage)||stage<1||stage>15||!Number.isSafeInteger(seed)||seed<=0)throw Error('Neplatný postup')
 const roster=unlockedFor(route,Math.min(7,stage-1)).map(h=>h.id)
 if(!Array.isArray(team)||!team.every(id=>roster.includes(id))||required[stage]&&!team.includes(required[stage]))
  throw Error('Neplatná víťazná trojica')
 if(!Array.isArray(changes))throw Error('Neplatná zmena')
 const branches=changes.map(({key,branch})=>({id:byKey.get(key)?.id,branch}))
 const next=victory(book,stage,team,branches)
 const unlocked=team.filter(id=>next.wins[id]===2).map(id=>cardsForHero(id).find(c=>c.kind==='additional').key)
 // All ten heroes are available at these two kitchens. A tie is stable
 // for the same campaign and stage regardless of the number of retries.
 const present=Object.fromEntries(roster.map(id=>[id,true]))
 const free=[9,12].includes(stage)?reserve(next,team,present,book.wins,fightSeed(seed,stage)):null
 return {book:next,unlocked,free}
}
export function progress(events,route,seed){
 let book=initialBook()
 const rewards=[]
 for(const [i,event] of events.entries()){
  const {team,choice,changes}=event
  const won=recordVictory(book,i+1,team,route,seed,changes)
  book=won.book
  if(choice!=null)book=confirmUpgrade(book,choice)
  rewards.push({unlocked:won.unlocked,free:won.free})
 }
 return {book,rewards}
}
// A preference stores only the inactive card. Automatic unlock never
// displaces a previously equipped card. The rank travels with ownership.
export function inventory(book,hero,inactive={}){
 const owned=cardsForHero(hero).filter(c=>Object.hasOwn(book.owned,c.id))
 if(!owned.length)throw Error('Neznámy hrdina')
 const hidden=Object.hasOwn(inactive,hero)?inactive[hero]:owned.find(c=>c.kind==='additional')?.key
 const active=owned.filter(c=>c.key!==hidden)
 if(active.length!==3||!active.some(c=>attacks.has(c.effect))||hero==='hex'&&hidden==='Hex-0'||
    (Object.hasOwn(inactive,hero)&&(owned.length!==4||!owned.some(c=>c.key===hidden))))
  throw Error('Neplatná výbava')
 return owned.map(({id,key})=>({key,...book.owned[id],active:key!==hidden}))
}
export function teamCards(book,team,inactive={}){
 if(!Array.isArray(team)||team.length!==3||new Set(team).size!==3)throw Error('Neplatný tím')
 for(const hero of Object.keys(inactive))inventory(book,hero,inactive)
 return team.flatMap(hero=>inventory(book,hero,inactive).filter(c=>c.active))
}
export function prepareCards(book,team,inactive,changes,discoveries){
 if(book.pending||book.stage>=15)throw Error('Príprava nie je otvorená')
 if(!changes||typeof changes!=='object'||Array.isArray(changes)||!Object.keys(changes).every(hero=>team.includes(hero)))
  throw Error('Zmena mimo zostavy')
 const before=teamCards(book,team,inactive)
 const next={...inactive,...changes}
 const after=teamCards(book,team,next)
 const known=slots=>discoveredRecipes(discoveries,slots.map(s=>s.key)).map(r=>r.id)
 const old=known(before),current=known(after)
 return {inactive:next,active:after,gained:current.filter(id=>!old.includes(id)),lost:old.filter(id=>!current.includes(id))}
}
