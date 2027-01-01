// Isolated B6 replay harness. A single trusted writer supplies B7 steps.
// Persistence and the durable revision check belong to the campaign owner.
import {isDeepStrictEqual as same} from 'node:util'
import {bossIds,createFragments} from './fragments.mjs'
import {createChallenges,settleChallenges,claimChallenge} from './challenges.mjs'
import {restoreLoadout} from './slots.mjs'
import {checkedSetup,restoreLoadoutBattle} from './effects.mjs'

const valid = v => typeof v==='string' && v && v.trim()===v
const check = ok => {if(!ok)throw new RangeError('Rejected B6 checkpoint or event')}
const fields = (e,...keys) => check(same(Object.keys(e).sort(),['campaignId','revision','kind',...keys].sort()))

export function openJournal(campaignId){
 const ledger=createFragments(campaignId)
 return {version:1,ledger,challenges:createChallenges(ledger),active:null,events:[]}
}
export const nextBoss = j => bossIds[j.ledger.owned.length] ?? null

// Each event names the revision that it consumes. Committing returns a new
// snapshot. Rejected events never replace the caller's last good snapshot.
export function commitJournal(j,input){
 const e=structuredClone(input)
 check(e?.campaignId===j.ledger.campaignId && e.revision===j.events.length)
 const out={...j,events:[...j.events,e]}
 switch(e.kind){
  case 'begin': {
   fields(e,'setup')
   const s=e.setup
   check(!j.active && valid(s?.battleId) && same(s.ledger,j.ledger) && same(s.challenges,j.challenges))
   check(!j.events.some(x=>x.kind==='begin' && x.setup.battleId===s.battleId))
   check(s.encounter===undefined ? nextBoss(j)!==null && s.bossId===nextBoss(j) :
    s.encounter?.bossId===s.bossId && s.encounter?.battleId===s.battleId)
   checkedSetup(s)
   check(same(restoreLoadout(s,s.loadout),s.loadout))
   out.active=structuredClone(s)
   break
  }
  case 'cancel':
  case 'finish': {
   check(j.active && j.active.battleId===e.battleId)
   if(e.kind==='cancel')fields(e,'battleId')
   else {
    fields(e,'battleId','confirmed','steps')
    check(e.confirmed===true && Array.isArray(e.steps))
    for(const step of e.steps)restoreLoadoutBattle(j.active,step)
    const result=settleChallenges(j.active,j.challenges,e.steps,true)
    check(result.outcome!=='active')
    out.ledger=result.ledger
    out.challenges=result.challenges
   }
   out.active=null
   break
  }
  case 'claim': {
   fields(e,'id','confirmed')
   check(!j.active && e.confirmed===true)
   const result=claimChallenge(j.ledger,j.challenges,e)
   check(result.granted===e.id)
   out.challenges=result.after
   break
  }
  default: check(false)
 }
 return out
}

// Compare the entire trusted prefix, then derive ownership by replay.
// No payout callback during restore. Never fall back to an empty campaign.
export function restoreJournal(current,candidate){
 try{
  check(Array.isArray(candidate.events) && candidate.events.length>=current.events.length)
  check(same(candidate.events.slice(0,current.events.length),current.events))
  const rebuilt=candidate.events.reduce(commitJournal,openJournal(current.ledger.campaignId))
  check(same(rebuilt,candidate))
  return {accepted:true,after:rebuilt}
 }catch{
  return {accepted:false,after:current}
 }
}
