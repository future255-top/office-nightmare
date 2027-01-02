import {atArchivist,beforeArchivist,proposeArchivist} from './archivist-opening.mjs'
import {validArchivist,extendsArchivist,archivistInventory,archivistReturn,proposeArchivistMove,proposeArchivistReward} from './archivist-path.mjs'
export {currentArchivist,archivistInventory,archivistRetryOptions,archivistRewards,archivistVictory,archivistClaim} from './archivist-path.mjs'
export {archivistEntry} from './archivist-opening.mjs'
import {required as storyRequired} from '../../docs/simulations/b8-campaign/d4.mjs'
import {atKpi,beforeKpi,validKpi,extendsKpi,kpiInventory,kpiReturn,proposeKpiMove,proposeKpiReward} from './kpi-path.mjs'
export {kpiInventory,currentKpi,kpiRetryOptions,kpiVictory,kpiRewards,kpiClaim} from './kpi-path.mjs'
import {atAuditor,beforeAuditor,proposeAuditor} from './auditor-opening.mjs'
export {auditorEntry} from './auditor-opening.mjs'
import {validAuditor,extendsAuditor,auditorInventory,auditorReturn,proposeAuditorMove} from './auditor-path.mjs'
export {auditorInventory,currentAuditor,auditorRetryOptions,auditorVictory} from './auditor-path.mjs'
import {mandatory,auditorPlan as planAudit,previewAuditor as previewAudit} from './auditor-prep.mjs'
import {atFirewall,beforeFirewall,proposeFirewall} from './firewall-opening.mjs'
import {validFirewall,extendsFirewall,firewallInventory,firewallReturn,proposeFirewallMove,proposeFirewallReward} from './firewall-path.mjs'
export {currentFirewall,firewallInventory,firewallRetryOptions,firewallRewards,firewallVictory,firewallClaim} from './firewall-path.mjs'
export {firewallTeams,previewFirewall,firewallEntry} from './firewall-opening.mjs'
import {validMeeting,extendsMeeting,meetingReturn,meetingInventory,proposeMeetingMove,proposeMeetingReward} from './meeting-path.mjs'
export {currentMeeting,meetingVictory,meetingRewards,meetingInventory,meetingClaim,meetingRetryOptions} from './meeting-path.mjs'
import {atMeeting,beforeMeeting} from './meeting-opening.mjs'
export {meetingEntry} from './meeting-opening.mjs'
import {validSas,extendsSas,proposeSasMove,sasInventory,sasReturn} from './sas-path.mjs'
export {sasInventory,sasVictory,currentSas,sasRetryOptions} from './sas-path.mjs'
import {atSas,beforeSas,proposeSas} from './sas-opening.mjs'
export {sasTeams,previewSas,sasEntry} from './sas-opening.mjs'
import {atQuery,beforeQuery,proposeQuery} from './query-opening.mjs'
import {validQuery,extendsQuery,queryReturn,queryInventory,proposeQueryMove,proposeQueryReward} from './query-path.mjs'
export {queryInventory,currentQuery,queryVictory,queryClaim,queryRewards,queryRetryOptions} from './query-path.mjs'
export {queryTeams,previewQuery,queryEntry} from './query-opening.mjs'
import {kitchenReturn,atDashboard,beforeDashboard,validDashboardPath,extendsDashboard,proposeDashboard,proposeDashboardReward,dashboardInventory} from './dashboard-path.mjs'
export {dashboardClaim,currentDashboard,dashboardRetryOptions,dashboardVictory,dashboardRewards,dashboardInventory} from './dashboard-path.mjs'
export {dashboardEntry} from './dashboard-opening.mjs'
import {returnCount as firstReturns,validKitchen,extendsKitchen,visited} from './first-kitchen.mjs'
import {validSecond,extendsSecond,beforeSecond} from './second-kitchen.mjs'
import {beforeThird,validThird,extendsThird,proposeKitchen,roomInventory} from './third-kitchen.mjs'
export {kitchenTeams,kitchenState,previewKitchen,roomInventory} from './third-kitchen.mjs'
import {validInboxPath,afterInbox,beforeInbox,extendsInbox,proposeInbox} from './inbox-path.mjs'
export {currentInbox,retryOptions,inboxVictory} from './inbox-path.mjs'
import {previewInbox,inboxEntry} from './inbox-opening.mjs'
export {inboxTeams,previewInbox,inboxEntry} from './inbox-opening.mjs'
import {validOpening,openingEquipment,openingOffers,rescueHealth,poolIds} from './opening-rewards.mjs'
import {validTurn} from '../live/opening-combos.mjs'
import {validDiscoveries} from '../live/combinations.mjs'
import {context,dealt,finish,advance,prize,byKey,lineups,nextTeam,heroes,outcome,replayEntry,retryRun,validHelp} from '../live/combat.mjs'
import {parties,tradable} from '../../docs/simulations/k15-rules.mjs'
import {recoverParty} from '../live/opening-recovery.mjs'
import {roster} from '../../docs/simulations/k29-injury.mjs'
import {rescuable,info} from './catalog.mjs'
import {known,contract,encounterScale} from '../live/contracts.mjs'
import {restoreAnnouncement} from '../live/keeper-phase.mjs'
const returnCount=p=>firstReturns(p)+(p.thirdKitchen?.events.filter(e=>e[0]==='return').length??0)+(p.secondKitchen?.events.filter(e=>e[0]==='return').length??0)
export const steps=['01','02','03a','hydra','03b','free1','map','03c','prize1','04a','keeper','04b','free2','prize2','done','inboxOpening','inbox','free3','room','dashboardOpening','dashboard','free4','dashboardDone','queryOpening','query','free5','queryDone','sasOpening','sas','free6','room2','meetingOpening','meeting','free7','meetingDone','firewallOpening','firewall','prize8','firewallDone','auditorOpening','auditor','auditorDone','room3','kpiOpening','kpi','prize10','kpiDone','archivistOpening','archivist','prize11','archivistDone']
export const films=['01','02','03a','03b','free1','map','03c','04a','04b','free2']
export const index=id=>steps.indexOf(id)
export function fresh(previous,difficulty,edition){
 if(edition!==undefined&&(edition!=='D5'||!known(difficulty)))throw Error('Neplatná verzia kampane')
 if(difficulty!==undefined)contract(difficulty)
 // Older v21 saves have no campaign number. Increment only on New Game,
 // independently of the seed, which is chosen later in the prologue.
 const campaignNo=(previous?.campaignNo??0)+1
 return {...(edition?{edition}:{}),...(difficulty===undefined?{}:{difficulty,lowest:difficulty}),v:21,campaignNo,phase:'01',route:[],rescued:[],seen:[],claims:[],run:null,elapsed:0}
}
// Explicit development entry. Older saves and the released default keep their rules.
export function startCampaign(previous,difficulty){
 const discoveries=previous?.discoveries??[]
 if(!validDiscoveries(discoveries))throw Error('Neplatné objavy')
 return {...fresh(previous,difficulty,'D5'),mastery:true,discoveries:discoveries.slice()}
}
export const sequence=name=>rescuable.includes(name)?[name,...rescuable.filter(n=>n!==name)]:[]
export function choose(p,name,seed=1+Math.floor(Math.random()*1e8)){
 if(p.phase!=='02'||p.route.length||!rescuable.includes(name))return p
 const run=dealt(seed,name,p.difficulty,p.edition,!!p.discoveries)
 if(p.mastery)run.mastery=true
 return {...p,route:sequence(name),run,elapsed:0,branch:'outro'}
}
const battle=p=>p.phase==='hydra'||p.phase==='keeper'
const health=hp=>Array.isArray(hp)&&hp.length===3&&hp.every(n=>Number.isInteger(n)&&n>=0)
function validClaim(c){
 if(!byKey.has(c?.key))return false
 if(c.kind==='II')return !c.replace
 return c.kind==='NEW'&&!byKey.get(c.key).starter&&byKey.get(c.replace)?.starter&&
  tradable(c.replace)&&prize.owner(c.key)===prize.owner(c.replace)
}
const slotIndex=i=>Number.isInteger(i)&&i>=0&&i<5
const locked=run=>run?.exchange!==undefined
const sameEntry=run=>JSON.stringify(run.s)===JSON.stringify(run.entry)
function valid(p){
 try{
  const tenth=beforeArchivist(p),third=beforeKpi(tenth),ninth=beforeThird(third),eighth=beforeAuditor(ninth),seventh=beforeFirewall(eighth),room=beforeMeeting(seventh),sixth=beforeSecond(room),fifth=beforeSas(sixth),fourth=beforeQuery(fifth),base=beforeDashboard(fourth)
  return validThroughKitchen(base)&&validDashboardPath(fourth,base)&&validQuery(fifth,fourth)&&
   validSas(sixth,fifth)&&validSecond(room)&&validMeeting(seventh,room)&&validFirewall(eighth,seventh)&&validAuditor(ninth)&&validThird(third)&&validKpi(tenth,third)&&validArchivist(p,tenth)
 }catch{return false}
}
function validThroughKitchen(p){
 if(!p||p.v!==21||index(p.phase)<0||![p.route,p.rescued,p.claims,p.seen].every(Array.isArray))return false
 if(p.difficulty!==undefined&&(!known(p.difficulty)||!visited(p)&&p.lowest!==p.difficulty))return false
 if(p.difficulty===undefined&&p.lowest!==undefined)return false
 if(p.edition!==undefined&&(p.edition!=='D5'||!known(p.difficulty)))return false
 if(p.discoveries!==undefined&&(p.edition!=='D5'||!validDiscoveries(p.discoveries)))return false
 if(p.mastery!==undefined&&(p.mastery!==true||!p.discoveries))return false
 if(p.run&&p.run.mastery!==p.mastery)return false
 if(p.run&&!!p.run.v3!==!!p.discoveries)return false
 if(p.run&&(!visited(p)&&p.run.difficulty!==p.difficulty||p.run.edition!==p.edition))return false
 if(p.run&&p.edition&&(!Number.isSafeInteger(p.run.attempt)||p.run.attempt<0||!p.run.s?.tactics))return false
 if(p.campaignNo!=null&&(!Number.isSafeInteger(p.campaignNo)||p.campaignNo<1))return false
 const keeper=index(p.phase)>=index('04a')
 if(p.claims.length!==Number(keeper)+Number(index(p.phase)>=index('done'))||!p.claims.every(validClaim))return false
 if(p.claims.length===2&&p.claims[0].kind===p.claims[1].kind&&p.claims[0].key===p.claims[1].key)return false
 if(!p.route.length)return validKitchen(p)&&validInboxPath(p)&&index(p.phase)<2&&!p.rescued.length&&!p.run
 const s=p.run?.s
 if(!s||!p.run.seed||p.route[0]!==p.run.rescue||new Set(p.route).size!==7||p.route.length!==7||!p.route.every(n=>rescuable.includes(n)))return false
 if(p.edition){
  const {entry,aid,attempt}=p.run
  if(p.discoveries){
   if(!validTurn(s.combos)||!validTurn(entry?.combos,true))return false
   if(!s.combos.pairs.every(id=>p.discoveries.includes(id))||s.combos.secret&&!p.discoveries.includes(s.combos.secret))return false
  }else if(s.combos||entry?.combos)return false
  if(!entry||entry.turn!==1||entry.b!==s.b||!entry.tactics||!health(entry.life)||!entry.life.every(Boolean))return false
  if(!Array.isArray(entry.hand)||entry.hand.length!==5||!Array.isArray(entry.pile)||entry.pile.length!==4)return false
  if(attempt?!['hp','card','energy'].includes(aid)&&!(aid==='none'&&p.run.help==='none'):aid!=='none')return false
  if(!validHelp(p.run,battle(p)?p.pool??[]:null))return false
  if(keeper&&!Array.isArray(p.pool))return false
  if(locked(p.run)&&(!keeper||(p.run.exchange!==null&&!slotIndex(p.run.exchange))))return false
  const deck=[...entry.hand,...entry.pile]
  const ids=parties[p.run.team??0]
  if(!ids||new Set(deck).size!==9||!ids.flatMap(prize.slotsFor).every(k=>deck.includes(k)))return false
 }
 if(!!s.b!==keeper||!Number.isInteger(s.boss)||s.boss<0||!health(s.life)||![s.hand,s.pile,s.discard,s.sh,s.fire].every(Array.isArray))return false
 const won=outcome(s)==='win'
 const rescues=Number(index(p.phase)>=index('03b'))+Number(index(p.phase)>=index('04b'))+Number(afterInbox(p))
 if(p.rescued.length!==rescues||!p.rescued.every((n,i)=>n===p.route[i]))return false
 if(p.mastery&&(!p.route.every((n,i)=>n===sequence(p.route[0])[i])||!validOpening(beforeInbox(p))))return false
 if(!validInboxPath(p)||!validKitchen(p))return false
 if(keeper){
  const c=p.claims[0]
  if(p.run.prize!==(c.kind==='II'?'+'+c.key:'*'+c.replace)||!parties[p.run.team??0])return false
 }
 // A won fight and a claim move to their next phase in the same save.
 // Reject half-written transitions before offering a reward a second time.
 const afterVictory=rescues>=(keeper?2:1)
 if(won!==afterVictory)return false
 if(won&&!keeper){
  const reward=p.run.reward
  if(p.mastery&&!!reward?.unlocked!==(p.route[0]==='Elixir'))return false
  if(reward?.recovery!==(p.edition?p.difficulty:undefined))return false
  if(!health(reward?.before)||reward.prize||!reward.before.every((hp,i)=>hp===s.life[i]))return false
 }
 return true
}
const drawn=p=>battle(p)&&outcome(p.run.s)==='draw'
function keeperTurn(p){
 if(p.phase!=='keeper'&&p.phase!=='04a')return p
 const {run}=p,scale=encounterScale(run.difficulty),s=restoreAnnouncement(run.s,scale)
 if(!s)return null
 const entry=run.entry==null?run.entry:restoreAnnouncement(run.entry,scale)
 if(run.entry!=null&&!entry&&(p.edition||!Array.isArray(p.pool)))return null
 return s===run.s&&entry===run.entry?p:{...p,run:{...run,s,entry}}
}
export const ready=p=>valid(p)&&!drawn(p)&&keeperTurn(p)===p
// Repair old 0/0 saves in memory. Loading the menu must never overwrite
// any storage slot. A malformed entry can fall back to another copy.
function restore(p){
 if(!valid(p))return null
 return keeperTurn(drawn(p)?saveTurn(p,p.run):p)
}
export function go(p,to){
 if(!steps.includes(to))throw Error('Chybná kapitola')
 return {...p,phase:to,elapsed:0,branch:null,seen:[...new Set([...p.seen,...(films.includes(p.phase)?[p.phase]:[])])]}
}
export function next(p){
 if(!films.includes(p.phase)||p.phase==='02'&&!p.route.length)return p
 return go(p,steps[index(p.phase)+1])
}
export function saveTurn(p,run){
 const stage=run.s.b?2:1
 if(run.mastery!==p.mastery||run.edition!==p.edition||run.difficulty!==p.difficulty||p.phase!==(stage===1?'hydra':'keeper')||!p.route[stage-1]||p.route[0]!==run.rescue||p.run.seed!==run.seed)return p
 if(p.edition&&run.attempt!==p.run.attempt&&
    (outcome(p.run.s)!=='loss'||run.attempt!==p.run.attempt+1))return p
 if(p.edition&&run.attempt===p.run.attempt&&JSON.stringify(run.help)!==JSON.stringify(p.run.help))return p
 if(p.edition&&stage===2){
  // An old callback must not restore the hand from before the decision.
  if(p.run.exchange===null&&!locked(run)&&!sameEntry(run))run={...run,exchange:null}
  if(p.run.exchange!==run.exchange)return p
  if(!locked(run)&&(!sameEntry(run)||run.attempt))run={...run,exchange:null}
 }
 if(!!run.v3!==!!p.discoveries)return p
 if(run.v3){
  if(!validTurn(run.s.combos))return p
  const {pairs,secret}=run.s.combos
  const found=secret?[...pairs,secret]:pairs
  if(found.some(id=>!p.discoveries.includes(id)))p={...p,discoveries:[...new Set([...p.discoveries,...found])]}
 }
 const result=outcome(run.s)
 // The board keeps its final animation. Persist a playable start instead,
 // even if the player closes the app before the retry button appears.
 if(result==='draw')return {...p,run:replayEntry(run,p.pool),retry:'draw'}
 if(p.retry){p={...p};delete p.retry}
 if(result!=='win')return {...p,run}
 const resolved=stage===1?finish({...run}):run
 return go({...p,run:resolved,rescued:p.route.slice(0,stage)},stage===1?'03b':'04b')
}
export const viewed=(p,id)=>p.seen.includes(id)||p.phase===id&&p.elapsed>0
export const partyFor=(p,team)=>parties[team??p.run?.team??0].map(i=>heroes[i].name)
export const checkpoint='office-nightmares:21:campaign'
export const safeCheckpoint=checkpoint+':safe'
export function migrate(r){
 if(!r?.s?.hand||!r.seed||r.s.life?.length!==3||r.training||r.trialII)return null
 if(!rescuable.includes(r.rescue))return null
 const before=!!r.s.b
 let p=go(choose(go(fresh(),'02'),r.rescue,r.seed),'03a')
 p={...p,run:finish(r),rescued:before?[r.rescue]:[],phase:before?'keeper':'hydra',seen:before?films.slice(0,8):films.slice(0,3)}
 if(before){
  let k=r.prize?.slice(1),kind=r.prize?.startsWith('+')?'II':'NEW'
  if(!byKey.has(k))return null
  const swap=info(heroes[prize.owner(k)].name).deck.find(c=>!c.starter)
  p.claims=[kind==='II'?{kind,key:k}:{kind,key:swap.key,replace:k}]
 }
 if(outcome(r.s)==='win'){
  p=saveTurn(p,p.run)
  if(!before&&r.reward?.prize){
   const o=r.reward
   const award={kind:o.out?'NEW':'II',key:o.selected,replace:o.out}
   p={...p,phase:'04a',run:advance({...r}),claims:[award],seen:films.slice(0,7)}
  }
 }
 return restore(p)
}
const backup=checkpoint+':backup'
// Remember only the original bytes of the last verified, unchanged primary
// save for each store. Every caller still reads storage and gets a new object.
// Repaired, legacy and backup records always go through their normal decoder.
const verifiedPrimary=new WeakMap()
function readSlot(storage,key,decode=restore){
 try{
  const raw=storage.getItem(key)
  const primary=key===checkpoint&&decode===restore&&typeof raw==='string'
  if(primary&&verifiedPrimary.get(storage)===raw)return JSON.parse(raw)
  const parsed=JSON.parse(raw),value=decode(parsed)
  if(primary&&value&&value===parsed&&value.edition==='D5'&&JSON.stringify(value)===raw)
   verifiedPrimary.set(storage,raw)
  return value
 }catch{return null}
}
export const sameRun=(a,b)=>a.mastery===b.mastery&&!!a.discoveries===!!b.discoveries&&a.edition===b.edition&&(a.run?.difficulty??a.difficulty)===(b.run?.difficulty??b.difficulty)&&a.campaignNo===b.campaignNo&&a.run?.seed===b.run?.seed&&a.route.join()===b.route.join()
export function readSave(storage){
 const current=readSlot(storage,checkpoint)
 if(current)return current
 const copy=readSlot(storage,backup),safe=readSlot(storage,safeCheckpoint)
 // If the mirror write failed when a reward was confirmed, the safe
 // position can already include the claim. Never reopen the older offer.
 if(copy&&safe){
  if((safe.campaignNo??0)>(copy.campaignNo??0))return safe
  if(sameRun(copy,safe)&&returnCount(copy)!==returnCount(safe))
   return returnCount(safe)>returnCount(copy)?safe:copy
  if(sameRun(copy,safe)&&(index(safe.phase)>index(copy.phase)||
    (safe.phase===copy.phase&&((safe.archivistLog?.events.length??0)>(copy.archivistLog?.events.length??0)||
      (safe.kpiLog?.events.length??0)>(copy.kpiLog?.events.length??0)||
      (safe.thirdKitchen?.events.length??0)>(copy.thirdKitchen?.events.length??0)||
      (safe.secondKitchen?.events.length??0)>(copy.secondKitchen?.events.length??0)||
      (safe.auditorLog?.events.length??0)>(copy.auditorLog?.events.length??0)||
      (safe.firewallLog?.events.length??0)>(copy.firewallLog?.events.length??0)||
      (safe.meetingLog?.events.length??0)>(copy.meetingLog?.events.length??0)||
      (safe.sasLog?.events.length??0)>(copy.sasLog?.events.length??0)||
      (safe.queryLog?.events.length??0)>(copy.queryLog?.events.length??0)||
      (safe.dashboardLog?.events.length??0)>(copy.dashboardLog?.events.length??0)||
      (safe.kitchen?.events.length??0)>(copy.kitchen?.events.length??0)||
      (safe.inboxLog?.events.length??0)>(copy.inboxLog?.events.length??0)||safe.run?.attempt>copy.run?.attempt||
      (safe.run?.attempt===copy.run?.attempt&&locked(safe.run)&&!locked(copy.run))))))return safe
 }
 return copy||safe||readSlot(storage,'office-nightmares:14:campaign',migrate)
}
function writeSlot(storage,key,value){
 storage.setItem(key,value)
 if(storage.getItem(key)!==value)throw Error('Zápis sa nepodarilo overiť.')
}
function protect(storage,p,value){
 if(battle(p)){
  const old=readSlot(storage,safeCheckpoint)
  if(old&&old.phase===p.phase&&sameRun(old,p)&&old.run.team===p.run.team&&old.run.prize===p.run.prize&&old.run.attempt===p.run.attempt&&old.run.exchange===p.run.exchange&&old.discoveries?.length===p.discoveries?.length)return
  // Reconstruct from the locked entry even on a first load halfway through
  // a legacy fight. A card played on turn one is already a paid action.
  const start={...p,run:replayEntry(p.run,p.pool)}
  delete start.retry
  value=JSON.stringify(start)
 }else if(!['01','03b','prize1','04a','04b','prize2','done','inboxOpening','inbox','free3','room','dashboardOpening','dashboard','free4','dashboardDone','queryOpening','query','free5','queryDone','sasOpening','sas','free6','room2','meetingOpening','meeting','free7','meetingDone','firewallOpening','firewall','prize8','firewallDone','auditorOpening','auditor','auditorDone','room3','kpiOpening','kpi','prize10','kpiDone','archivistOpening','archivist','prize11','archivistDone'].includes(p.phase)||p.elapsed>0)return
 // The pending choice is safe until the primary contains the confirmed
 // result. Then 04a / done replace it, including healing and claims.
 if(storage.getItem(safeCheckpoint)!==value)writeSlot(storage,safeCheckpoint,value)
}
function extendsFourth(old,p){
 const a=beforeDashboard(old),b=beforeDashboard(p)
 return extendsInbox(a,b)&&extendsKitchen(a,b)&&extendsDashboard(old,p)
}
function extendsFifth(old,p){
 const a=beforeSas(old),b=beforeSas(p)
 return extendsQuery(a,b)&&extendsFourth(beforeQuery(a),beforeQuery(b))
}
function extendsSeventh(old,p){
 const a=beforeFirewall(old),b=beforeFirewall(p)
 return extendsMeeting(a,b)&&extendsSixth(beforeMeeting(a),beforeMeeting(b))
}
function extendsSixth(old,p){
 const a=beforeSecond(old),b=beforeSecond(p)
 return extendsSecond(old,p)&&extendsSas(a,b)&&extendsFifth(a,b)
}
function extendsNinth(old,p){
 if(!extendsThird(old,p))return false
 const a=beforeThird(old),b=beforeThird(p)
 if(!extendsAuditor(a,b))return false
 const c=beforeAuditor(a),d=beforeAuditor(b)
 return extendsFirewall(c,d)&&extendsSeventh(c,d)
}
function extendsTenth(old,p){
 if(!extendsArchivist(old,p))return false
 const a=beforeArchivist(old),b=beforeArchivist(p)
 return extendsKpi(a,b)&&extendsNinth(beforeKpi(a),beforeKpi(b))
}
export function writeSave(storage,p,onDegraded){
 if(!ready(p))return false
 if(p.mastery||p.edition&&['04a','keeper'].includes(p.phase)){
  const old=readSave(storage)
  if(old&&sameRun(old,p)&&(returnCount(old)!==returnCount(p)||index(old.phase)>index(p.phase)||
    old.run?.attempt>p.run?.attempt&&old.phase===p.phase||
    battle(old)&&p.phase===old.phase&&old.run.attempt===p.run.attempt&&JSON.stringify(old.run.help)!==JSON.stringify(p.run.help)||
    !extendsTenth(old,p)||
    p.mastery&&old.claims.some((c,i)=>c.key!==p.claims[i]?.key)||
    p.mastery&&old.claims.length&&old.run.team!==p.run.team||
    locked(old.run)&&old.run.exchange!==p.run?.exchange))return false
 }
 return persist(storage,p,onDegraded)
}
function persist(storage,p,onDegraded){
 let value
 // One atomic localStorage write commits the entire transition. A failed
 // primary must not advance any recovery copy or consume a pending reward.
 try{value=JSON.stringify(p);writeSlot(storage,checkpoint,value)}catch{return false}
 let degraded=false
 try{writeSlot(storage,backup,value)}catch{degraded=true}
 try{protect(storage,p,value)}catch{degraded=true}
 if(degraded)onDegraded?.()
 return true
}
// The choice surface exposes only the five equipped cards. Keeping the hand
// is explicit null. No replacement is returned until the primary write succeeds.
export function openingHand(p){
 if(p?.edition!=='D5'||p.phase!=='keeper'||p.run?.attempt!==0||locked(p.run)||
    p.run.s.turn!==1||!sameEntry(p.run)||!ready(p))return null
 const {a}=context(p.run)
 return p.run.s.hand.map((k,slot)=>({slot,key:a.active(k)}))
}
export function confirmOpening(storage,p,slot,onDegraded){
 if(slot!==null&&!slotIndex(slot))return null
 const current=readSave(storage)
 if(!openingHand(current)||!openingHand(p)||!sameRun(current,p)||
    current.run.team!==p.run.team||current.run.prize!==p.run.prize||
    JSON.stringify(current.run.entry)!==JSON.stringify(p.run.entry))return null
 const s=structuredClone(current.run.s)
 if(slot!==null){
  const old=s.hand[slot]
  s.hand[slot]=s.pile.shift()
  s.pile.push(old)
 }
 const run={...current.run,exchange:slot,s,entry:structuredClone(s)}
 const next={...current,run}
 return writeSave(storage,next,onDegraded)?next:null
}
export function equipment(p,i){
 if(atArchivist(p)||atKpi(p)||atMeeting(p)||atFirewall(p)||atAuditor(p)||p.phase==='room3'){
  const read=atArchivist(p)?archivistInventory:atKpi(p)?kpiInventory:p.phase==='room3'?roomInventory:atAuditor(p)?auditorInventory:atFirewall(p)?firewallInventory:meetingInventory
  return read(p,poolIds(p)[i]).filter(c=>c.active)
  .map(({key,tier,branch})=>tier==='III'?{key,rank:3,branch}:{key,rank:tier==='II'?2:1})
 }
 if(atDashboard(p)||atQuery(p)||atSas(p)||p.phase==='room2'){
  const read=p.phase==='room2'?roomInventory:atSas(p)?sasInventory:atQuery(p)?queryInventory:dashboardInventory
  return read(p,poolIds(p)[i]).filter(c=>c.active)
   .map(({key,tier})=>({key,rank:tier==='II'?2:1}))
 }
 if(p.mastery)return openingEquipment(p,i)
 let deck=prize.slotsFor(i).map(key=>({key,rank:1}))
 for(let c of p.claims){
  if(c.kind==='II')deck=deck.map(s=>s.key===c.key?{...s,rank:2}:s)
  else deck=deck.map(s=>s.key===c.replace?{key:c.key,rank:1}:s)
 }
 return deck
}
export const teams=p=>p.phase==='prize1'?lineups(p.run.reward):[p.run.team||0]
export function eligible(p,t){
 if(!teams(p).includes(t))return []
 const active=p.phase==='prize1'?[0,1,2]:parties[p.run.team||0]
 return p.mastery?active.slice():parties[t].filter(i=>active.includes(i))
}
export function offers(p,t,i){
 if(!eligible(p,t).includes(i))return []
 if(p.mastery)return openingOffers(p,i)
 const eq=equipment(p,i)
 const list=eq.filter(c=>c.rank===1).map(c=>({kind:'II',key:c.key}))
 let exchange=info(heroes[i].name).deck.find(c=>!c.starter)
 if(!eq.some(c=>c.key===exchange.key)&&eq.some(c=>tradable(c.key)))list.push({kind:'NEW',key:exchange.key})
 return list
}
export function changeable(p,key){return p.mastery?[]:equipment(p,prize.owner(key)).filter(s=>tradable(s.key))}
export function commitReward(p,t,decision){
 const first=p.phase==='prize1'
 if((!first&&p.phase!=='prize2')||p.claims.length!==(first?0:1)||!decision||!teams(p).includes(t))return p
 const {kind,key,replace}=decision
 if(!byKey.has(key)||p.mastery&&(replace!=null||decision.branch!=null||kind!=='II'))return p
 const i=prize.owner(key)
 if(!offers(p,t,i).some(d=>d.key===key&&d.kind===kind))return p
 if(kind==='NEW'&&!changeable(p,key).some(c=>c.key===replace)||kind==='II'&&replace)return p
 let run=p.run,claims=[...p.claims,{kind,key,replace}]
 if(first){
  if(p.mastery){
   // Winner and next lineup are independent. An upgrade on a reserve
   // remains owned but cannot improve another hero's active slot.
   const choice={...run.reward,team:t,selected:key,prize:'+'+key}
   const {pool}=nextTeam(choice)
   run=advance({...run,reward:choice})
   if(pool.length===3){
    const max=rescueHealth(p.route[0])
    pool.push({max,hp:max,wound:false})
   }
   return go({...p,claims,run,pool},'04a')
  }
  const r={...p.run.reward,selected:null,filter:i,team:t,page:0,options:undefined,out:null,replacing:false}
  let choice=prize.act(r,'select',key)
  if(kind==='NEW')choice=prize.act(prize.act(choice,'replace'),'remove',replace)
  choice=prize.act(choice,'confirm')
  if(!choice.prize)return p
  let locked=nextTeam(choice)
  run=advance({...run,reward:choice})
  return go({...p,claims,run,pool:locked.pool},'04a')
 }
 const pool=p.pool??[...roster(),...(p.route[0]==='Elixir'?[{max:34,hp:34,wound:false}]:[])]
 const recruits=p.mastery?[rescueHealth(p.route[1])]:p.route[1]==='Elixir'?[34]:[]
 const result=recoverParty(2,pool,parties[t],run.s.life,recruits,p.edition?p.difficulty:undefined)
 return go({...p,claims,pool:result.pool},'done')
}

// Commit the team and equipment before making the first hand available.
export function confirmInbox(storage,p,team,inactive={},onDegraded){
 const old=readSave(storage)
 if(!old||old.phase!=='done'||!sameRun(old,p)||JSON.stringify(old)!==JSON.stringify(p))return null
 const selection=previewInbox(old,team,inactive)
 if(!selection)return null
 const inbox={team:selection.team,inactive:selection.inactive}
 const next=go({...old,inbox},'inboxOpening')
 if(!inboxEntry(next))return null
 return writeSave(storage,next,onDegraded)?next:null
}


// Cards, ultimates, optional opening discards, end turn and retries all
// pass through the same persistence boundary. A draw is settled internally.
export function commitInbox(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeInbox,onDegraded)
}
export function commitKitchen(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeKitchen,onDegraded)
}
function commitDecision(storage,p,move,propose,onDegraded){
 const old=readSave(storage)
 if(!old||JSON.stringify(old)!==JSON.stringify(p))return null
 let next
 try{next=propose(old,move)}catch{return null}
 return next&&writeSave(storage,next,onDegraded)?next:null
}


// No future hand is dealt until the player makes one explicit decision.
// Older retryRun callers without this choice retain their original policy.
export function retryChoices(p){
 if(!p?.mastery||!battle(p)||outcome(p.run.s)!=='loss'||!ready(p))return null
 const {a}=context(p.run)
 return ['none','hp','energy',...a.deck.map(key=>['card',a.active(key)])]
}
export function confirmRetry(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,(old,help)=>{
  if(!retryChoices(old)?.some(c=>JSON.stringify(c)===JSON.stringify(help)))return null
  return saveTurn(old,retryRun(old.run,old.pool,help))
 },onDegraded)
}


// Lock the last kitchen configuration before exposing the new deal.
export function confirmDashboard(storage,p,onDegraded){
 return commitDecision(storage,p,null,old=>old.phase==='room'?go(old,'dashboardOpening'):null,onDegraded)
}

export function commitDashboard(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeDashboard,onDegraded)
}

export function commitDashboardReward(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,proposeDashboardReward,onDegraded)
}

// The approval is local to this slot and this exact saved revision. A
// plain writeSave must never bypass the normal monotone progress checks.
const returnPlan=p=>atArchivist(p)?archivistReturn(p):atKpi(p)?kpiReturn(p):atAuditor(p)?auditorReturn(p):atFirewall(p)?firewallReturn(p):atMeeting(p)?meetingReturn(p):atSas(p)?sasReturn(p):atQuery(p)?queryReturn(p):kitchenReturn(p)
const previews=new WeakMap()
export function previewKitchenReturn(storage){
 const old=readSave(storage)
 if(!old||!atDashboard(old)&&!atQuery(old)&&!atSas(old)&&!atMeeting(old)&&!atFirewall(old)&&!atAuditor(old)&&!atKpi(old)&&!atArchivist(old))return null
 const {preview}=returnPlan(old)
 previews.set(preview,{storage,snapshot:JSON.stringify(old)})
 return preview
}
export function confirmKitchenReturn(storage,preview,confirm,onDegraded){
 const plan=previews.get(preview)
 if(!plan||plan.storage!==storage)return null
 previews.delete(preview)
 if(confirm!==true)return null
 const old=readSave(storage)
 if(JSON.stringify(old)!==plan.snapshot)return null
 const proposed=returnPlan(old)
 if(!proposed||JSON.stringify(proposed.preview)!==JSON.stringify(preview)||!ready(proposed.next))return null
 return persist(storage,proposed.next,onDegraded)?proposed.next:null
}

export function confirmQuery(storage,p,team,changes={},onDegraded){
 return commitDecision(storage,p,{team,changes},proposeQuery,onDegraded)
}

export function commitQuery(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeQueryMove,onDegraded)
}
export function commitQueryReward(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,proposeQueryReward,onDegraded)
}

export function confirmSas(storage,p,team,changes={},onDegraded){
 return commitDecision(storage,p,{team,changes},proposeSas,onDegraded)
}

export function commitSas(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeSasMove,onDegraded)
}

// Use only the configuration already saved in kitchen 2.
export function confirmMeeting(storage,p,onDegraded){
 return commitDecision(storage,p,null,old=>old.phase==='room2'?go(old,'meetingOpening'):null,onDegraded)
}

export function commitMeeting(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeMeetingMove,onDegraded)
}
export function commitMeetingReward(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,proposeMeetingReward,onDegraded)
}

export function confirmFirewall(storage,p,team,changes={},onDegraded){
 return commitDecision(storage,p,{team,changes},proposeFirewall,onDegraded)
}

export function commitFirewall(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeFirewallMove,onDegraded)
}
export function commitFirewallReward(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,proposeFirewallReward,onDegraded)
}

// Inform before the player commits the eighth lineup. The story exception
// itself applies only to a preview made after settling the eighth reward.
export function auditorNotice(p){
 if((p?.phase==='meetingDone'||atFirewall(p))&&ready(p))return {stage:9,required:mandatory}
 return null
}
export function auditorPlan(p){
 return p?.phase==='firewallDone'&&ready(p)?planAudit(p):null
}
export function previewAuditor(p,team,changes={}){
 return p?.phase==='firewallDone'&&ready(p)?previewAudit(p,team,changes):null
}

export function confirmAuditor(storage,p,team,changes={},onDegraded){
 return commitDecision(storage,p,{team,changes},proposeAuditor,onDegraded)
}

export function commitAuditor(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeAuditorMove,onDegraded)
}

import {requiredKpi,kpiPlan as planKpi,kpiLoadout} from './kpi-opening.mjs'
export function kpiNotice(p){
 if((p?.phase==='firewallDone'||atAuditor(p)||p?.phase==='room3')&&ready(p))return {stage:10,required:requiredKpi}
 return null
}
export function kpiPlan(p){
 return p?.phase==='room3'&&ready(p)?planKpi(p):null
}
export function previewKpi(p,team,changes={}){
 if(p?.phase!=='room3'||!ready(p))return null
 try{return kpiLoadout(p,team,changes)}catch{return null}
}

// Only the already saved kitchen loadout can reveal the first hand.
export function confirmKpi(storage,p,onDegraded){
 return commitDecision(storage,p,null,old=>old.phase==='room3'?go(old,'kpiOpening'):null,onDegraded)
}
export function commitKpi(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeKpiMove,onDegraded)
}
export function commitKpiReward(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,proposeKpiReward,onDegraded)
}

import {archivistPlan as archivePlan,previewArchivist as archivePreview} from './archivist-prep.mjs'
export function archivistPlan(p){
 return p?.phase==='kpiDone'&&ready(p)?archivePlan(p):null
}
export function previewArchivist(p,team,changes={}){
 return p?.phase==='kpiDone'&&ready(p)?archivePreview(p,team,changes):null
}

export function confirmArchivist(storage,p,team,changes={},onDegraded){
 return commitDecision(storage,p,{team,changes},proposeArchivist,onDegraded)
}

export function commitArchivist(storage,p,move,onDegraded){
 return commitDecision(storage,p,move,proposeArchivistMove,onDegraded)
}
export function commitArchivistReward(storage,p,choice,onDegraded){
 return commitDecision(storage,p,choice,proposeArchivistReward,onDegraded)
}

// Advance notice only. Nox is optional against the Archivist.
export function replicatorNotice(p){
 if((p?.phase==='kpiDone'||atArchivist(p))&&ready(p))return {stage:12,required:storyRequired[12]}
 return null
}
