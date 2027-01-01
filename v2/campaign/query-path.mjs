import {atQuery,beforeQuery,queryAttempt,queryTeams,queryLoadout} from './query-opening.mjs'
import {dashboardVictory,kitchenReturn} from './dashboard-path.mjs'
import {previousReward} from './first-kitchen.mjs'
import {poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {inventory,recordVictory,confirmUpgrade,rewardChoices} from './progression.mjs'
import {attemptLog,readEvents,extendsLog} from './attempt-log.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {replayQuery} from '../live/query-rules.mjs'
import {limit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const paid=p=>p.phase==='queryDone'
const settled=p=>p.phase==='free5'||paid(p)
const replay=attemptLog(replayQuery)
function helpFor(base,gear){
 const ids=poolIds(base),team=gear.team.map(id=>base.pool[ids.indexOf(id)])
 return ['none',...(team.some(t=>t.hp<limit(t))?['hp']:[]),'energy',...gear.active.map(c=>['card',c.key])]
}
function history(base,selected,events){
 if(!selected||Object.keys(selected).length!==2||selected.changes===undefined)throw Error('Neplatná voľba')
 const initial=queryLoadout(base,selected.team,selected.changes)
 if(!initial)throw Error('Chýba tím')
 return replay(events,base.difficulty,initial,(gear,attempt,help)=>{
  if(!gear||!helpFor(base,gear).some(h=>same(h,help)))throw Error('Neplatná pomoc')
  return queryAttempt(base,gear,attempt,help)
 },(gear,team,changes)=>queryLoadout(base,team,changes,gear.inactive))
}
export function currentQuery(p){
 if(!atQuery(p))return null
 try{
  if(p.phase==='queryOpening'&&p.queryLog!==undefined)return null
  return history(beforeQuery(p),p.queryChoice,p.phase==='queryOpening'?[]:readEvents(p.queryLog))
 }catch{return null}
}
export function queryRetryOptions(p,team,changes={}){
 if(p?.phase!=='query')return null
 const frame=currentQuery(p)
 if(frame?.battle.outcome!=='loss')return null
 const base=beforeQuery(p)
 if(team===undefined)return queryTeams(base)
 try{
  const gear=queryLoadout(base,team,changes,frame.choice.inactive)
  return gear?{...gear,help:helpFor(base,gear)}:null
 }catch{return null}
}
function victory(base,frame){
 const {team,inactive}=frame.choice,hero=base.route[4],ids=poolIds(base)
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const recovery=recoverParty(5,base.pool,team.map(id=>ids.indexOf(id)),life,[rescueHealth(hero)],base.difficulty)
 const won=recordVictory(dashboardVictory(base).book,5,team,routeIds(base),base.run.seed)
 return {...won,team,inactive,hero,pool:recovery.pool,down:recovery.down.map(i=>ids[i])}
}
function restored(p,book){
 const key=previousReward(p,5)
 return key&&rewardChoices(book).find(c=>c.key===key)
}
function resolveVictory(p,base,frame){
 const win=victory(base,frame),auto=restored(p,win.book)
 if(!paid(p)){
  if(auto)throw Error('Chýba obnovená odmena')
  return win
 }
 const claim=p.claims[3]
 if(p.claims.length!==4||claim?.kind!=='II'||Object.keys(claim).length!==2||auto&&claim.key!==auto.key)
  throw Error('Neplatná piata odmena')
 const choice={key:claim.key,tier:claim.kind}
 return {...win,choice,book:confirmUpgrade(win.book,choice)}
}
export function queryVictory(p){
 if(!atQuery(p)||!settled(p))return null
 const frame=currentQuery(p)
 if(frame?.battle.outcome!=='win')return null
 try{return resolveVictory(p,beforeQuery(p),frame)}catch{return null}
}
export function queryInventory(p,hero){
 if(!atQuery(p)||!poolIds(p).includes(hero))return []
 const win=settled(p)?queryVictory(p):dashboardVictory(beforeQuery(p))
 const gear=settled(p)?win:currentQuery(p)?.choice
 return win&&gear?inventory(win.book,hero,gear.inactive):[]
}
export function queryRewards(p){
 if(p?.phase!=='free5')return []
 const win=queryVictory(p)
 return win?rewardChoices(win.book):[]
}
export function queryClaim(p){
 return atQuery(p)?{stage:5,previous:previousReward(p,5),confirmed:paid(p)?p.claims[3].key:null}:null
}
function apply(p,choice){
 return {...p,phase:'queryDone',claims:[...p.claims,{kind:choice.tier,key:choice.key}]}
}
export function proposeQueryReward(p,choice){
 if(!choice||Object.keys(choice).length!==2||choice.tier!=='II'||
    !queryRewards(p).some(o=>o.key===choice.key&&o.tier===choice.tier))return null
 return apply(p,choice)
}
export function proposeQueryMove(p,move){
 if(!atQuery(p)||settled(p)||!Array.isArray(move)||move[0]==='draw')return null
 const base=beforeQuery(p),events=[...(p.queryLog?.events??[]),structuredClone(move)]
 const frame=history(base,p.queryChoice,events)
 if(frame.battle.outcome==='draw')events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'query',queryLog:{v:1,events},discoveries}
 if(frame.battle.outcome!=='win')return next
 const {pool,book}=victory(base,frame),auto=restored(p,book)
 const won={...next,phase:'free5',pool,rescued:p.route.slice(0,5)}
 return auto?apply(won,auto):won
}
export function validQuery(p,base){
 if(!atQuery(p))return p.queryChoice===undefined&&p.queryLog===undefined
 const frame=currentQuery(p)
 if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
 if(!settled(p))return ['active','loss'].includes(frame.battle.outcome)
 if(frame.battle.outcome!=='win'||!same(p.rescued,p.route.slice(0,5)))return false
 return same(resolveVictory(p,base,frame).pool,p.pool)
}
export function extendsQuery(old,p){
 if(!atQuery(old))return !atQuery(p)||old.phase==='dashboardDone'&&p.phase==='queryOpening'
 if(!atQuery(p)||!same(old.queryChoice,p.queryChoice))return false
 if(paid(old)&&(!paid(p)||!same(old.claims,p.claims)))return false
 if(paid(p)&&!paid(old)&&old.phase!=='free5'&&previousReward(old,5)!==p.claims[3]?.key)return false
 return extendsLog(old.queryLog,p.queryLog,settled(old))
}
export function queryReturn(p){
 const base=beforeQuery(p),plan=kitchenReturn(base),frame=currentQuery(p)
 const {team,inactive}=frame.choice,win=queryVictory(p),lost=plan.preview.lost
 if(paid(p))plan.next.kitchen.events.at(-1).push(p.claims[3].key)
 plan.preview.from=p.phase
 Object.assign(lost,{team,inactive,turn:frame.battle.heroes.turn,attempt:frame.attempt,
  progress:lost.progress+(p.queryLog?.events.length??0),rescued:p.rescued.slice(3),
  victories:settled(p)?[4,5]:[4],upgrades:p.claims.slice(2).map(c=>c.key),
  unlocked:[...lost.unlocked,...(win?.unlocked??[])],
  health:frame.battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))})
 return plan
}
