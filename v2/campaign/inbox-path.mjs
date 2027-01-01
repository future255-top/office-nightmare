import {validInbox,inboxAttempt,inboxTeams,previewInbox} from './inbox-opening.mjs'
import {openingProgress,validOpening,poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {recordVictory} from './progression.mjs'
import {replayInbox} from '../live/inbox-combat.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'

// The saved Keeper result stays untouched. After rescue, retain its pool
// only to reconstruct the actual entry, including previously fallen heroes.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const inFight=p=>['inboxOpening','inbox'].includes(p.phase)
export const afterInbox=p=>['free3','room','dashboardOpening'].includes(p.phase)
export function beforeInbox(p){
 if(!afterInbox(p))return p
 return {...p,phase:'inboxOpening',pool:p.keeperPool,rescued:p.rescued.slice(0,2),difficulty:p.run.difficulty}
}

// A small read-through cache avoids replaying every old loss for each save.
// Keys include the full derived deal and rules. Nothing returned is shared
// with storage or callers. Eviction never changes the result of a replay.
const cache=new Map()
function replay(start,difficulty,moves){
 const key=JSON.stringify([start,difficulty,moves])
 if(cache.has(key))return structuredClone(cache.get(key))
 const out=replayInbox(start.battle,difficulty,start.seed,moves,start.aid)
 if(cache.size>=8)cache.delete(cache.keys().next().value)
 cache.set(key,structuredClone(out))
 return out
}
function history(p,events){
 const base=beforeInbox(p)
 let choice=base.inbox,help='none',attempt=0,from=0
 const found=new Set()
 for(let at=0;at<=events.length;at++){
  const move=events[at]
  if(at<events.length&&move?.[0]!=='retry'&&move?.[0]!=='draw')continue
  const start=inboxAttempt({...base,phase:'inboxOpening',inbox:choice},attempt,help)
  if(!start)throw Error('Chybná zostava')
  const out=replay(start,base.difficulty,events.slice(from,at))
  for(const id of out.found)found.add(id)
  if(at===events.length)return {...out,choice,attempt,help,aid:start.aid,found:[...found]}
  if(!Array.isArray(move))throw Error('Neplatné opakovanie')
  if(move[0]==='draw'&&move.length===1&&out.battle.outcome==='draw'){
   // No extra assistance, reroll or equipment change after a draw.
  }else if(move[0]==='retry'&&move.length===4&&move[3]!==undefined&&out.battle.outcome==='loss'){
   choice={team:move[1],inactive:move[2]}
   help=move[3]
   attempt++
  }else throw Error('Neplatný výsledok pokusu')
  from=at+1
 }
}

export function currentInbox(p){
 if(!p||!inFight(p)&&!afterInbox(p))return null
 try{
  if(p.phase==='inboxOpening')return p.inboxLog===undefined?history(p,[]):null
  const log=p.inboxLog
  if(log?.v!==1||Object.keys(log).length!==2||!Array.isArray(log.events)||!log.events.length)return null
  return history(p,log.events)
 }catch{return null}
}

function victory(p,frame){
 const base=beforeInbox(p),team=frame.choice.team
 const life=frame.battle.heroes.team.map(t=>t.hp)
 const ids=team.map(id=>poolIds(base).indexOf(id))
 const hero=base.route[2]
 const {pool}=recoverParty(3,base.pool,ids,life,[rescueHealth(hero)],base.difficulty)
 const {book}=openingProgress(base)
 return {hero,pool,...recordVictory(book,3,team,routeIds(base),base.run.seed)}
}

export function inboxVictory(p){
 if(!afterInbox(p))return null
 const frame=currentInbox(p)
 if(frame?.battle.outcome!=='win')return null
 return {...victory(p,frame),team:frame.choice.team,inactive:frame.choice.inactive}
}

export function validInboxPath(p){
 if(!afterInbox(p)&&p.keeperPool!==undefined)return false
 if(!afterInbox(p)&&p.phase!=='inbox')return !('inboxLog' in p)&&validInbox(p)
 try{
  const base=beforeInbox(p)
  if(!base.mastery||!validOpening(base))return false
  const frame=currentInbox(p)
  if(!frame||!frame.found.every(id=>p.discoveries.includes(id)))return false
  if(!afterInbox(p))return ['active','loss'].includes(frame.battle.outcome)
  if(frame.battle.outcome!=='win')return false
  const {pool}=victory(p,frame)
  return same(p.phase==='free3'?pool:pool.map(h=>recruit(h.max)),p.pool)
 }catch{return false}
}

// Only the new decision can extend an existing journal. No callbacks
// from a stale screen, no edits to an earlier attempt or its paid lineup.
export function extendsInbox(old,p){
 if(!old.inbox)return true
 if(!same(old.inbox,p.inbox)||!same(old.claims,p.claims)||
    !same(beforeInbox(old).pool,beforeInbox(p).pool)||
    !old.discoveries.every(id=>p.discoveries.includes(id)))return false
 const a=old.inboxLog?.events??[],b=p.inboxLog?.events??[]
 if(!same(a,b.slice(0,a.length)))return false
 if(a.length===b.length)return true
 return !afterInbox(old)&&(b.length===a.length+1||b.length===a.length+2&&b.at(-1)[0]==='draw')
}

export function retryOptions(p,team,inactive={}){
 if(p.phase!=='inbox'||currentInbox(p)?.battle.outcome!=='loss')return null
 const base={...p,phase:'done'}
 return team?previewInbox(base,team,inactive):inboxTeams(base)
}

// Pure proposal. path.mjs publishes it only after a primary write succeeds.
export function proposeInbox(p,move){
 if(!inFight(p)||!Array.isArray(move)||move[0]==='draw')return null
 const events=[...(p.inboxLog?.events??[]),structuredClone(move)]
 const frame=history(p,events)
 const drawn=frame.battle.outcome==='draw'
 if(drawn)events.push(['draw'])
 const discoveries=[...new Set([...p.discoveries,...frame.found])]
 const next={...p,phase:'inbox',inboxLog:{v:1,events},discoveries}
 if(frame.battle.outcome==='win'){
  const {pool}=victory(p,frame)
  return {...next,phase:'free3',keeperPool:p.pool,pool,rescued:p.route.slice(0,3)}
 }
 return next
}
