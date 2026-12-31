import test from 'node:test'
import assert from 'node:assert/strict'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {prepareInbox,rules as entryRules} from './b7-inbox-entry.mjs'
import {inboxBattle,inboxIntent,replayInbox,rules,startInboxFight,stepInbox} from './b7-inbox.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const step=(s,...move)=>stepInbox(s,move).state
const end=s=>step(s,'end')
const hp=s=>s.heroes.team.map(h=>h.hp)
const shields=s=>s.heroes.team.map(h=>h.shield)
const entry=(who,team=['aegis','chronos',who.toLowerCase()],key='a')=>({
 rules:entryRules,keeper:keeperLog(47,who,0,'+g'),team,reward:{kind:'II',key}
})
const hexEntry=entry('Hex'),auroraEntry=entry('Aurora')
const hex=startInboxFight(hexEntry),aurora=startInboxFight(auroraEntry)

// Inbox has no natural ward. Supply one only to isolate piercing. Neither
// a checkpoint nor a player decision may introduce this fixture.
function ward(s,n){
 const copy=reload(s)
 copy.heroes.ward=copy.opening.ward=n
 return copy
}

test('B7.2c1 · a curse hits once through a ward, Putá bypasses the rest without removing it',()=>{
 const s=ward(hex,8),before=reload(s)
 const plain=step(s,'Hex-2'),cursed=step(s,'Hex-0'),pierced=step(cursed,'Hex-2')
 assert.deepEqual([plain.heroes.boss,plain.heroes.ward],[142,0])
 assert.deepEqual([cursed.heroes.boss,cursed.heroes.ward,cursed.heroes.curseUntil],[143,4,2])
 assert.deepEqual(cursed.heroes.round.triggered,['hex'])
 assert.deepEqual([pierced.heroes.boss,pierced.heroes.ward],[133,4])
 assert.deepEqual([pierced.heroes.energy,pierced.heroes.charge,pierced.heroes.lastAttack],[1,3,10])
 assert.deepEqual(pierced.discard,['Hex-0','Hex-2'])
 assert.deepEqual(s,before)
})

test('B7.2c1 · a curse survives the next turn, expires on turn three and can be renewed',()=>{
 const start=startInboxFight(entry('Hex',['hex','ember','aegis'],'w'))
 const wave=ward(end(step(start,'Hex-0')),5)
 assert.equal(step(wave,'Hex-2').heroes.ward,5)
 const third=ward(end(end(step(hex,'Hex-0'))),5)
 assert.deepEqual([third.heroes.turn,third.heroes.curseUntil],[3,2])
 assert.equal(step(third,'Hex-2').heroes.ward,0)
 const renewed=step(third,'Hex-0')
 assert.equal(renewed.heroes.curseUntil,4)
 assert.equal(step(renewed,'Hex-2').heroes.ward,1)
})

test('B7.2c1 · Hex and Ember keep the stronger reduction in either order, once per victim',()=>{
 const start=startInboxFight(entry('Hex',['hex','ember','aegis'],'w'))
 const second=end(start)
 for(const wave of [second,step(second,'discard',['p'])]){
  const base=inboxIntent(wave).force
  assert.equal(inboxIntent(step(wave,'Hex-1')).force,base-3)
  for(const [a,b] of [['w','Hex-1'],['Hex-1','w']]){
   const ready=step(step(wave,a),b)
   assert.equal(ready.heroes.energy,2)
   assert.equal(ready.heroes.charge,2)
   assert.deepEqual(inboxIntent(ready).target,[0,1,2])
   assert.equal(inboxIntent(ready).force,base-4)
   const {state:third,result}=stepInbox(ready,['end'])
   assert.deepEqual(result.strike,inboxIntent(ready))
   assert.deepEqual(result.loss,Array(3).fill(base-4))
   assert.equal(inboxIntent(third).force,20)
  }
 }
})

test('B7.2c1 · Echo copies the preceding direct hit only, Hex ultimate remembers it across a shield',()=>{
 const start=startInboxFight({...hexEntry,reward:{kind:'NEW',replace:'r',key:'B'}})
 const cursed=step(start,'Hex-0')
 assert.equal(step(cursed,'B').heroes.boss,144-5-8-4)
 // Pečať interrupts Echo. Chronos still spends the last energy for +1.
 const interrupted=step(step(cursed,'Hex-1'),'B')
 assert.deepEqual([interrupted.previousDirect,interrupted.heroes.energy,interrupted.heroes.boss],[8,0,144-5-8-1])
 const moves=[['Hex-0'],['Hex-1'],['Hex-2'],['end'],['g'],['!2'],['end']]
 const {steps,final}=replayInbox({rules,entry:hexEntry,moves})
 assert.equal(steps[3].result.strike.force,12)
 assert.equal(steps[4].state.previousDirect,0)
 assert.equal(steps[4].state.heroes.lastAttack,10)
 assert.equal(final.heroes.boss,144-5-10-10-5)
 assert.deepEqual(hp(final),[21,13,13])
 assert.equal(final.heroes.usedBy,'hex')
})

test('B7.2c1 · Slnečný kotúč checks current HP, never turns excess healing into a shield',()=>{
 const full=step(aurora,'Aurora-0',2)
 assert.deepEqual(hp(full),[25,17,34])
 assert.deepEqual(shields(full),[0,0,5])
 assert.deepEqual(hp(end(full)),[25,17,24])
 const healed=step(aurora,'Aurora-0',0)
 assert.deepEqual(hp(healed),[30,17,34])
 assert.deepEqual(shields(healed),[0,0,0])
 const near=reload(aurora)
 near.heroes.team[0].hp=47
 const topped=step(near,'Aurora-0',0)
 assert.deepEqual([hp(topped)[0],shields(topped)[0]],[48,0])
 // The opening target remains Aurora even when Aegis now has higher HP.
 assert.deepEqual(inboxIntent(topped).target,[2])
 assert.deepEqual(hp(end(topped)),[48,17,19])
})

test('B7.2c1 · Úsvit counts only the first ordinary card of the team, not discard or ultimate',()=>{
 assert.equal(step(aurora,'Aurora-1').heroes.boss,137)
 assert.equal(step(step(aurora,'v',1),'Aurora-1').heroes.boss,139)
 assert.equal(step(step(aurora,'Aurora-0',1),'Aurora-1').heroes.boss,139)
 const s=startInboxFight(entry('Aurora',['aurora','elixir','aegis'],'v'))
 // Four energy paid for three cards. Blocking does not charge the ultimate.
 const next=end(step(step(step(s,'g'),'v',0),'Aurora-0',1))
 assert.equal(next.heroes.charge,4)
 const keep=step(next,'discard',['x'])
 assert.equal(step(keep,'Aurora-1').heroes.boss,137)
 assert.throws(()=>step(step(next,'discard',['Aurora-1']),'Aurora-1'),/ruke/)
 const ready=reload(keep)
 ready.heroes.charge=6
 const after=step(ready,'!0')
 assert.equal(step(after,'Aurora-1').heroes.boss,137)
 assert.deepEqual(step(after,'Aurora-1').heroes.round.played,{aurora:1})
})

test('B7.2c1 · group healing triggers Elixir once before Aurora picks the most wounded survivor',()=>{
 const s=startInboxFight(entry('Aurora',['aurora','elixir','aegis'],'v'))
 const second=end(s),wings=step(second,'Aurora-2')
 assert.deepEqual(hp(wings),[21,34,27])
 assert.deepEqual(shields(wings),[4,4,4])
 assert.equal(wings.heroes.round.heal,'aurora')
 const {result,state}=stepInbox(wings,['end'])
 assert.deepEqual(result.after.life,[15,28,21])
 assert.deepEqual(hp(state),[16,28,23])
 assert.deepEqual(state.opening.openingLife,hp(state))
 assert.equal(state.heroes.round.heal,null)
 assert.deepEqual(state.heroes.round.triggered,['aurora'])
 assert.deepEqual(hp(second),[19,34,25])
})

test('B7.2c1 · a fallen ally cannot receive a shield, healing or a deferred revive',()=>{
 const down=reload(aurora)
 down.heroes.team[1].hp=0
 const before=reload(down)
 for(const target of [-1,1,3,1.5,null,undefined])
  assert.throws(()=>step(down,'Aurora-0',target))
 assert.throws(()=>step(down,'Aurora-0'))
 assert.throws(()=>step(down,'Aurora-1',0))
 assert.throws(()=>step(down,'Aurora-2',1))
 const wings=step(down,'Aurora-2')
 assert.deepEqual(hp(wings),[27,0,34])
 assert.deepEqual(shields(wings),[4,0,4])
 assert.deepEqual(down,before)
})

test('B7.2c1 · Aurora reaches five energy on turn three and resets on the following deal',()=>{
 const moves=[['Aurora-1'],['Aurora-0',2],['Aurora-2'],['end'],['g'],['!2'],['end']]
 const {final,steps}=replayInbox({rules,entry:auroraEntry,moves})
 assert.deepEqual(hp(steps[3].state),[27,19,28])
 assert.deepEqual(steps[6].result.after.life,[28,20,29])
 assert.deepEqual(hp(final),[30,20,29])
 assert.equal(final.heroes.energy,5)
 assert.equal(end(final).heroes.energy,4)
})

test('B7.2c1 · a reload after each decision keeps the target, payment, passive and next deal',()=>{
 for(const [record,moves] of [
  [hexEntry,[['Hex-0'],['Hex-1'],['Hex-2'],['end'],['discard',['r']],['g'],['!2'],['end'],['end']]],
  [auroraEntry,[['Aurora-1'],['Aurora-2'],['Aurora-0',2],['end'],['g'],['!2'],['end'],['end']]]
 ]){
  const log={rules,entry:record,moves},before=reload(log)
  const {initial,steps,final}=replayInbox(log)
  for(let n=0;n<=moves.length;n++){
   const prefix=replayInbox(reload({...log,moves:moves.slice(0,n)})).final
   assert.deepEqual(prefix,n?steps[n-1].state:initial)
   assert.deepEqual(moves.slice(n).reduce((s,m)=>stepInbox(s,m).state,prefix),final)
  }
  assert.deepEqual(log,before)
 }
})

test('B7.2c1 · original B7.2b replays still allow discards but never a new cast in the old format',()=>{
 for(const [who,start,record] of [['Hex',hex,hexEntry],['Aurora',aurora,auroraEntry]]){
  const key=who+'-0',legacy={rules:'B7.2b/inbox-cycle/model/1',entry:record,
   moves:[['end'],['discard',[key]],['end'],['end']]}
  assert.deepEqual(replayInbox(legacy),replayInbox({...legacy,rules}))
  assert.throws(()=>replayInbox({...legacy,moves:[[who+'-1']]}),e=>/B7.2b/.test(e.cause?.message))
  const rejected=step(end(start),'discard',[key])
  assert.throws(()=>step(rejected,key,...(who==='Aurora'?[0]:[])),/ruke/)
  const exhausted=reload(start)
  exhausted.heroes.energy=1
  assert.throws(()=>step(exhausted,who+'-2'),/nemožno/)
  assert.throws(()=>step(start,who+'-3'),/ruke/)
 }
})

// Independent arithmetic for the first cast at each announcement. The
// next baseline turn always starts from the same unplayed hand.
function verifyCast(s,key,target){
 const h=s.heroes
 const life=hp(s),sh=shields(s),attack=inboxIntent(s)
 let damage=0,weak=0,cost=1
 switch(key){
  case 'Hex-0':damage=5;break
  case 'Hex-1':weak=3;break
  case 'Hex-2':damage=10;cost=2;break
  case 'Aurora-0':
   if(life[target]===h.team[target].max)sh[target]+=5
   else life[target]=Math.min(h.team[target].max,life[target]+5)
   break
  case 'Aurora-1':damage=7;break
  case 'Aurora-2':
   cost=2
   for(const [i,hero] of h.team.entries())if(life[i]){
    life[i]=Math.min(hero.max,life[i]+2)
    sh[i]+=4
   }
   break
  default:assert.fail('Unexpected card '+key)
 }
 const after=stepInbox(s,target===undefined?[key]:[key,target]).state
 const preview=inboxIntent(after)
 assert.deepEqual([hp(after),shields(after)],[life,sh])
 assert.deepEqual([after.heroes.boss,after.heroes.energy,after.heroes.charge],[144-damage,4-cost,cost])
 assert.deepEqual([preview.target,preview.hand.mark,preview.force],[attack.target,attack.hand.mark,attack.force-weak])
 assert.deepEqual(after.heroes.hand,h.hand.filter(k=>k!==key))
 assert.deepEqual(after.discard,s.discard.concat(key))
 const {result}=stepInbox(after,['end'])
 assert.deepEqual(result.strike,preview)
 assert.deepEqual(result.after.life,life.map((n,i)=>Math.max(0,n-Math.max(0,preview.forces[i]-sh[i]))))
}

test('B7.2c1 · deal 47, all trios with each new hero, all six orders and both reward kinds',t=>{
 const counts={},slots=[0,1,2]
 let starts=0,casts=0,afterDiscard=0
 for(const [who,log] of [['Hex',hexEntry],['Aurora',auroraEntry]]){
  const stop=prepareInbox(log.keeper)
  const teams=stop.teams.filter(ids=>ids.includes(who.toLowerCase()))
  assert.equal(teams.length,6)
  for(const ids of teams)for(const a of ids)for(const b of ids){
   if(a===b)continue
   const team=[a,b,ids.find(id=>id!==a&&id!==b)]
   const offers=stop.rewards(team)
   for(const kind of ['II','NEW']){
    const entry=stop.start(team,offers.find(r=>r.kind===kind))
    let state=inboxBattle(entry)
    starts++
    for(let i=1;i<=3;i++){
     const {eligible,maxDiscard}=inboxIntent(state).hand
     const choices=maxDiscard?[[],...eligible.map(k=>[k])]:[[]]
     for(const removed of choices){
      const ready=removed.length?step(state,'discard',removed):state
      const before=structuredClone(ready)
      for(const key of ready.heroes.hand.filter(k=>k.startsWith(who+'-'))){
       const targets=key==='Aurora-0'?slots.filter(j=>ready.heroes.team[j].hp):[undefined]
       for(const aim of targets){
        verifyCast(ready,key,aim)
        counts[key]=(counts[key]??0)+1
        casts++
        if(removed.length)afterDiscard++
       }
      }
      assert.deepEqual(ready,before)
     }
     state=end(state)
    }
   }
  }
 }
 assert.deepEqual([starts,casts,afterDiscard],[144,2748,1788])
 assert.deepEqual(counts,{'Hex-0':348,'Hex-1':360,'Hex-2':324,'Aurora-0':1044,'Aurora-1':354,'Aurora-2':318})
 t.diagnostic(JSON.stringify({starts,casts,afterDiscard,counts}))
})
