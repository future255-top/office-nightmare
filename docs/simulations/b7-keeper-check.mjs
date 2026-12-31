// Campaign oracle for the transition only. No campaign state enters B7.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {teams,partyFor} from '../../v2/campaign/path.mjs'
import {context,retryRun} from '../../v2/live/combat.mjs'
import {byId} from './b2-cards.mjs'
import {afterHydra} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules} from './b7-hydra.mjs'
import {prepareKeeper} from './b7-keeper-entry.mjs'

const prize=r=>r.kind==='NEW'?'*'+r.replace:'+'+r.key
const roster=['aegis','chronos','ember','elixir']

export function checkEntry(entry,run,model){
 const {first,announcement,deck,team,pool}=entry
 const {heroes:h,opening}=first
 const {a}=context(run),{s}=run
 const label=[run.seed,run.rescue,run.team,run.prize].join(' · ')
 assert.deepEqual([entry.seed,entry.rescue,team,prize(entry.reward)],
  [run.seed,run.rescue.toLowerCase(),a.slots.map(i=>roster[i]),run.prize],label)
 assert.deepEqual(deck.map(c=>c.slot),a.deck,label)
 for(const {slot,key,id,tier} of deck){
  assert.deepEqual([key,byId.get(id).key,byId.get(id).heroId,tier],
   [a.active(slot),a.active(slot),team[a.owner(slot)],a.up(slot)?'II':'I'],label)
 }
 assert.deepEqual(h.team.map(hero=>[hero.id,hero.hp,hero.max,hero.shield]),
  team.map((id,i)=>[id,s.life[i],run.max[i],s.sh[i]]),label)
 assert.deepEqual([h.hand,h.pile,first.discard,first.rng],
  [s.hand.map(a.active),s.pile.map(a.active),s.discard,s.rng],label)
 assert.deepEqual([h.turn,h.boss,h.maxBoss,h.ward,h.fire,h.energy,h.charge,h.usedBy,first.loan,first.perBlock,first.outcome],
  [s.turn,s.boss,s.before,s.ward,s.fire,s.e,s.charge,null,s.loan,0,'active'],label)
 assert.deepEqual(opening,{turn:s.turn,boss:s.boss,before:s.before,life:s.life,sh:s.sh,e:s.e,ward:s.ward,weak:s.weak},label)
 const {target,force,forces,fortify}=a.intent(s)
 assert.deepEqual(announcement,{name:'Tlak termínu',phase:s.late?2:1,target,force,forces,fortify,signer:null,spread:false},label)
 assert.deepEqual(model.intent(opening),announcement,label)
 // Retry from a spent hand, both with the snapshot and via the older roster.
 const spent={...run,s:{...s,turn:5,hand:[],life:[0,0,0]}}
 for(const snapshot of [run.entry,null]){
  const retry=retryRun({...spent,entry:snapshot},Object.values(pool))
  assert.deepEqual([retry.s,retry.max,retry.prize],[s,run.max,run.prize],label)
 }
}

export function checkEntries(model,first,count,strategy,allRoutes=true){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 const stats={first,count,strategy,wins:0,routes:0,teams:0,upgrades:0,swaps:0}
 for(let seed=first;seed<first+count;seed++){
  const routes=allRoutes?rescuable:[rescuable[(seed-first)%rescuable.length]]
  for(const name of routes){
   const {hydra,reward}=afterHydra(seed,name,strategy)
   const record={rules,seed,rescue:name.toLowerCase(),moves:hydra.moves}
   if(!reward){
    assert.throws(()=>prepareKeeper(record),/víťazstvo/)
    break // first rescue cannot change the Hydra fight
   }
   if(name===routes[0])stats.wins++
   stats.routes++
   const {options,start}=prepareKeeper(record)
   const parties=teams(reward)
   assert.deepEqual(options.map(o=>o.team),parties.map(t=>partyFor(reward,t).map(id=>id.toLowerCase())))
   for(const [index,t] of parties.entries()){
    const {plan,runs}=rewardEntries(reward,t)
    const {team,rewards}=options[index]
    assert.deepEqual(rewards.map(prize),Object.keys(runs))
    stats.teams++
    for(const choice of rewards){
     const entry=start(team,choice)
     assert.deepEqual(Object.entries(entry.pool),plan.pool.map((h,i)=>[roster[i],h]))
     assert.deepEqual(entry.transfers,plan.pool.map((_,i)=>({id:roster[i],give:plan.give[i],receive:plan.receive[i]})))
     for(const key of ['emergency','rest'])assert.deepEqual(entry[key],plan[key].map(i=>roster[i]))
     checkEntry(entry,runs[prize(choice)],model)
     stats[choice.kind==='II'?'upgrades':'swaps']++
    }
   }
  }
 }
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [,model]=await loadModels()
 console.log(JSON.stringify([
  checkEntries(model,1,500,'greedy',false),
  checkEntries(model,1001,1000,'firstTwo')
 ],null,2))
}
