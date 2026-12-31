import test from 'node:test'
import assert from 'node:assert/strict'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {prepareInbox,rules as entryRules} from './b7-inbox-entry.mjs'
import {inboxBattle,inboxIntent,replayInbox,rules,startInboxFight,stepInbox} from './b7-inbox.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const step=(s,...move)=>stepInbox(s,move).state
const play=(s,...moves)=>moves.reduce((s,m)=>step(s,...m),s)
const end=s=>step(s,'end')
const hp=s=>s.heroes.team.map(h=>h.hp)
const shields=s=>s.heroes.team.map(h=>h.shield)
const entry=(who,team=['aegis','chronos',who.toLowerCase()],key='a')=>({
 rules:entryRules,keeper:keeperLog(47,who,0,'+g'),team,reward:{kind:'II',key}
})
const heroNames=['Volt','Nexus','Nox']
const entries=heroNames.map(who=>entry(who))
const [volt,nexus,nox]=entries.map(startInboxFight)
const redirect=i=>startInboxFight({...entries[i],reward:{kind:'NEW',replace:'v',key:'A'}})
const wave=entry('Volt',['volt','ember','aegis'],'p')
const counters=[['g'],['h'],['end'],['discard',['w']],['p'],['Volt-2',0],['!2']]

// Inbox normally has no ward. Isolate multi-hit rules without changing a replay.
function ward(state,value){
 const s=reload(state)
 s.heroes.ward=s.opening.ward=value
 return s
}

test('B7.2c2 · three lightning hits cost one card, only the second Volt card triggers Iskrenie',()=>{
 const first=step(volt,'Volt-1')
 assert.deepEqual([first.heroes.boss,first.heroes.lastAttack,first.heroes.energy,first.heroes.charge],
  [132,4,2,2])
 assert.deepEqual(first.heroes.round.played,{volt:1})
 assert.deepEqual(first.heroes.round.triggered,[])
 const guarded=step(first,'Volt-2',2)
 assert.deepEqual([guarded.heroes.boss,guarded.previousDirect,guarded.heroes.lastAttack],[129,0,4])
 assert.deepEqual(guarded.heroes.round.triggered,['volt'])
 const third=step(guarded,'Volt-0')
 assert.deepEqual([third.heroes.boss,third.heroes.round.played.volt,third.heroes.charge],[122,3,4])
 const chain=play(ward(volt,10),['Volt-0'],['v',0],['Volt-1'])
 assert.deepEqual([chain.heroes.boss,chain.heroes.ward,chain.heroes.lastAttack],[132,0,4])
 assert.equal(end(third).heroes.round.played.volt,undefined)
})

test('B7.2c2 · Echo remembers one direct hit of the chain, ignoring ward and passive damage',()=>{
 const start=startInboxFight({...entries[0],reward:{kind:'NEW',replace:'r',key:'B'}})
 const echo=play(ward(start,12),['Volt-1'],['B'])
 // Chronos spends the final energy for an extra point.
 assert.deepEqual([echo.heroes.boss,echo.heroes.lastAttack,echo.heroes.energy],[144-12-1,12,0])
})

test('B7.2c2 · Hromozvod requires the named ally to block a real hit in full, even after redirection',()=>{
 const partial=play(volt,['v',2],['Volt-2',2])
 const short=stepInbox(partial,['end']).result
 assert.deepEqual([short.blocked,short.loss,short.guardCounter],[[0,0,14],[0,0,1],0])
 const full=startInboxFight({...entries[0],reward:{kind:'II',key:'v'}})
 const blocked=stepInbox(play(full,['Volt-2',2],['v',2]),['end'])
 assert.deepEqual([blocked.result.blocked,blocked.result.guardCounter,blocked.state.heroes.boss],
  [[0,0,15],3,141])
 assert.equal(blocked.state.guard,undefined)
 const start=redirect(0)
 for(const target of [0,2]){
  const ready=play(start,['Volt-2',target],['A'])
  assert.deepEqual(inboxIntent(ready).target,[0])
  assert.equal(stepInbox(ready,['end']).result.guardCounter,target===0?3:0)
 }
})

test('B7.2c2 · deal 47, three full blocks produce one guard counter, one reflection and one fire tick',()=>{
 const log={rules,entry:wave,moves:[...counters,['end']]}
 const {steps,final}=replayInbox(log)
 const {result}=steps.at(-1)
 assert.equal(steps[2].result.tick,5)
 assert.deepEqual(result.blocked,[7,7,7])
 assert.deepEqual([result.tick,result.fullBlocks,result.echo,result.reflected,result.guardCounter],
  [5,3,12,8,3])
 assert.equal(final.heroes.boss,144-5-5-5-12-8-3)
 assert.deepEqual(final.heroes.fire,[])
 assert.deepEqual(shields(final),[0,0,1])
 assert.equal(final.guard,undefined)
 assert.equal(final.heroes.round.reflect,false)
 assert.equal(end(final).heroes.boss,106)
 const before=steps.at(-2).state
 // No discard: all three shields absorb damage, only the marked one holds.
 const keep=play(startInboxFight(wave),...counters.filter(m=>m[0]!=='discard'))
 const hit=stepInbox(keep,['end']).result
 assert.deepEqual([hit.fullBlocks,hit.guardCounter,hit.echo,hit.reflected],[1,3,4,8])
 // The guard is independent of who else blocks the wave.
 const wrong=reload(before)
 wrong.heroes.team[0].shield=6
 const miss=stepInbox(wrong,['end']).result
 assert.deepEqual([miss.fullBlocks,miss.guardCounter,miss.echo,miss.reflected],[2,0,8,8])
})

test('B7.2c2 · ward absorbs the combined return, a lethal fire tick prevents all three counters',()=>{
 const ready=play(startInboxFight(wave),...counters)
 // 5 fire bypasses the ward, then 12 + 8 + 3 returns meet the ward once.
 for(const [boss,shield,outcome,left,wardLeft] of [[12,16,'win',0,0],[12,17,'active',1,0],[12,25,'active',7,2]]){
  const state=ward(ready,shield)
  state.heroes.boss=boss
  const {result,state:next}=stepInbox(state,['end'])
  assert.deepEqual([result.outcome,next.outcome,next.heroes.boss,next.heroes.ward],
   [outcome,outcome,left,wardLeft])
  if(outcome==='win'){
   assert.deepEqual([next.opening,next.heroes.hand,next.rng],[null,[],state.rng])
   assert.throws(()=>end(next),/skončil/)
  }
 }
 const burn=reload(ready)
 burn.heroes.boss=5
 const {result}=stepInbox(burn,['end'])
 assert.deepEqual([result.strike,result.fullBlocks,result.echo,result.reflected,result.guardCounter],
  [null,0,0,0,0])
 for(const guard of [{slot:3,damage:3},{slot:0,damage:-1},{slot:0,damage:0.5},null])
  assert.throws(()=>end({...ready,guard}),/guarded/)
})

test('B7.2c2 · Spojenie separates the chosen shield from healing and both passive effects',()=>{
 const s=startInboxFight(entry('Nexus',['aegis','elixir','nexus'],'v'))
 const ally=step(s,'Nexus-0',1)
 assert.deepEqual([shields(ally),hp(ally)],[[0,6,2],[27,34,32]])
 assert.deepEqual(ally.heroes.round.triggered,['nexus','elixir'])
 assert.equal(ally.heroes.round.heal,'aegis')
 assert.deepEqual(hp(end(ally)),[28,25,32])
 const self=step(s,'Nexus-0',2)
 assert.deepEqual(shields(self),[0,0,6])
 assert.deepEqual(self.heroes.round.triggered,['elixir'])
 assert.deepEqual(shields(step(self,'Nexus-1')),[5,5,13])
 // Equal missing HP favours the earlier slot, excluding a fallen character.
 const tie=reload(s)
 tie.heroes.team[0].hp=0
 tie.heroes.team[1].hp=32
 tie.heroes.team[2].hp=30
 assert.deepEqual(hp(step(tie,'Nexus-0',2)),[0,34,30])
})

test('B7.2c2 · Sieť checks current party HP, triggers Väzba once and cannot shield a casualty',()=>{
 const full=reload(nexus)
 for(const h of full.heroes.team)h.hp=h.max
 assert.deepEqual(shields(step(full,'Nexus-1')),[6,6,8])
 full.heroes.team[0].hp--
 assert.deepEqual(shields(step(full,'Nexus-1')),[5,5,7])
 const healed=step(full,'Nexus-0',1)
 assert.deepEqual([hp(healed),shields(healed)],[[48,32,32],[0,6,2]])
 assert.deepEqual(shields(step(healed,'Nexus-1')),[6,12,8])
 full.heroes.team[0].hp=0
 assert.deepEqual(shields(step(full,'Nexus-1')),[0,5,7])
 full.heroes.team[1].hp=0
 assert.deepEqual(shields(step(full,'Nexus-1')),[0,0,5])
})

test('B7.2c2 · Pulz counts live shielded teammates, not Nexus, stacks or shielding actions',()=>{
 for(const [moves,power] of [
  [[],5],[[['Nexus-0',2]],5],[[['Nexus-0',0],['v',0]],6],
  [[['Nexus-0',0],['v',1]],7],[[['Nexus-1']],7]
 ]){
  const before=play(nexus,...moves),next=step(before,'Nexus-2')
  assert.equal(next.heroes.boss,144-power)
  assert.equal(next.previousDirect,power)
  assert.deepEqual(shields(next),shields(before))
 }
})

test('B7.2c2 · Dve dýky checks the ward again after the first cut, including an exact break',()=>{
 for(const [shield,loss,left,bonus] of [[0,14,0,true],[4,10,0,true],[6,8,0,true],[7,6,1,false]]){
  const s=step(ward(nox,shield),'Nox-1')
  assert.deepEqual([s.heroes.boss,s.heroes.ward,s.heroes.round.triggered.includes('nox')],
   [144-loss,left,bonus])
  assert.deepEqual([s.heroes.energy,s.heroes.charge,s.heroes.lastAttack],[2,2,6])
 }
 const opening=ward(nox,6)
 const pierce=step(opening,'Nox-0')
 assert.deepEqual([pierce.heroes.boss,pierce.heroes.ward,pierce.heroes.round.triggered],[139,6,[]])
 assert.equal(step(pierce,'Nox-1').heroes.boss,131)
 for(const moves of [[['Nox-0'],['Nox-1']],[['Nox-1'],['Nox-0']]]){
  const ready=play(nox,...moves)
  assert.deepEqual([ready.heroes.boss,ready.heroes.round.triggered],[125,['nox']])
 }
})

test('B7.2c2 · Úkryt uses the only actual target at payment, including redirection and after discard',()=>{
 const s=redirect(2)
 assert.deepEqual(shields(step(s,'Nox-2',2)),[0,0,8])
 assert.deepEqual(shields(step(s,'Nox-2',0)),[5,0,0])
 assert.deepEqual(shields(play(s,['A'],['Nox-2',0])),[19,0,0])
 assert.deepEqual(shields(play(s,['Nox-2',0],['A'])),[16,0,0])
 const reply=end(startInboxFight(entry('Nox',['nox','ember','aegis'],'p')))
 for(const keep of [reply,step(reply,'discard',['p'])]){
  assert.deepEqual(shields(step(keep,'Nox-2',0)),[5,0,0])
 }
 const urgent=end(end(nox))
 assert.equal(inboxIntent(urgent).hand.mark,0)
 const reduced=step(urgent,'discard',['d'])
 assert.deepEqual([inboxIntent(reduced).force,shields(step(reduced,'Nox-2',0))],[15,[8,0,0]])
})

test('B7.2c2 · rejected casts leave the choice, costs, charges and deferred effects untouched',()=>{
 for(const [s,targeted,other] of [[volt,'Volt-2','Volt-1'],[nexus,'Nexus-0','Nexus-1'],[nox,'Nox-2','Nox-1']]){
  const down=reload(s)
  down.heroes.team[1].hp=0
  const before=reload(down)
  for(const aim of [1,-1,3,0.5,null,undefined,'0'])
   assert.throws(()=>step(down,targeted,aim),/cieľ/)
  assert.throws(()=>step(down,targeted),/cieľ/)
  assert.throws(()=>step(down,other,0),/cieľ/)
  assert.deepEqual(down,before)
  const poor=reload(s)
  poor.heroes.energy=0
  assert.throws(()=>step(poor,targeted,0),/nemožno/)
  assert.throws(()=>step(poor,other),/nemožno/)
  assert.deepEqual(poor,{...s,heroes:{...s.heroes,energy:0}})
  const wave=end(s),key=targeted.split('-')[0]+'-0',ready=step(wave,'discard',[key])
  assert.throws(()=>step(ready,key,...(s===nexus?[1]:[])),/ruke/)
 }
})

test('B7.2c2 · replay from each prefix retains targets, shield timing, counters and the next deal',()=>{
 const logs=[
  [wave,[...counters,['end'],['end']]],
  [entries[0],[['Volt-1'],['Volt-2',2],['Volt-0'],['end'],['end'],['end']]],
  [entries[1],[['Nexus-0',1],['Nexus-1'],['Nexus-2'],['end'],['end'],['end']]],
  [entries[2],[['Nox-2',2],['Nox-1'],['Nox-0'],['end'],['end'],['end']]]
 ]
 for(const [entry,moves] of logs){
  const log={rules,entry,moves},before=reload(log)
  const {initial,steps,final}=replayInbox(log)
  for(let n=0;n<=moves.length;n++){
   const prefix=replayInbox(reload({...log,moves:moves.slice(0,n)})).final
   assert.deepEqual(prefix,n?steps[n-1].state:initial)
   assert.deepEqual(play(prefix,...moves.slice(n)),final)
  }
  assert.deepEqual(log,before)
 }
})

test('B7.2c2 · earlier formats still allow discards and ultimates, never the nine new casts',()=>{
 for(const old of ['B7.2b/inbox-cycle/model/1','B7.2c1/inbox-cycle/model/1']){
  for(const [i,entry] of entries.entries()){
   const who=heroNames[i],moves=[['end'],['discard',[who+'-0']],['end'],['end']]
   assert.deepEqual(replayInbox({rules:old,entry,moves}),replayInbox({rules,entry,moves}))
   const casts=[['v',2],['r'],['end'],['d'],['a'],['end'],['v',0],['d'],['!2'],['end']]
   const original=replayInbox({rules:old,entry,moves:casts})
   assert.equal(original.final.heroes.usedBy,who.toLowerCase())
   assert.deepEqual(original,replayInbox({rules,entry,moves:casts}))
   for(let j=0;j<3;j++){
    const move=[who+'-'+j]
    if(j===(i===1?0:2))move.push(0)
    assert.throws(()=>replayInbox({rules:old,entry,moves:[move]}),
     e=>e.cause?.message.endsWith(old.split('/')[0]))
   }
  }
 }
 const log={rules,entry:entry('Hex'),moves:[['Hex-0'],['Hex-1'],['Hex-2'],['end']]}
 assert.deepEqual(replayInbox({...log,rules:'B7.2c1/inbox-cycle/model/1'}),replayInbox(log))
})

// Independent tier-I arithmetic for all legal one- and two-card sequences
// by the rescued hero. Start each sequence from an unmodified deal.
function verifyCast(s,key,target,prior){
 const team=s.heroes.team,life=hp(s),sh=shields(s),plan=inboxIntent(s)
 const cost=key.endsWith('-1')?2:1
 let damage=0
 switch(key){
  case 'Volt-0':damage=7;break
  case 'Volt-1':damage=12;break
  case 'Volt-2':sh[target]+=6;break
  case 'Nexus-0':{
   sh[target]+=6
   const missing=team.map(t=>t.hp?t.max-t.hp:-1)
   const i=missing.indexOf(Math.max(...missing))
   life[i]+=Math.min(2,missing[i])
   break
  }
  case 'Nexus-1':
   for(const [i,t] of team.entries())if(t.hp)sh[i]+=team.every(h=>h.hp===h.max)?6:5
   break
  case 'Nexus-2':damage=5+team.filter((h,i)=>h.hp&&h.id!=='nexus'&&sh[i]).length;break
  case 'Nox-0':damage=5;break
  case 'Nox-1':damage=12;break
  case 'Nox-2':sh[target]+=plan.target.length===1&&plan.target[0]===target?8:5;break
  default:assert.fail('Unrecognised key '+key)
 }
 if(prior&&key.startsWith('Volt-'))damage+=3
 if(key.startsWith('Nox-')&&damage&&(!prior||prior==='Nox-2'))damage+=2
 if(key==='Nexus-0'||key==='Nexus-1'){
  const i=team.findIndex(h=>h.id==='nexus')
  const protectedAlly=team.some((h,j)=>i!==j&&sh[j]>h.shield)
  const already=team.some((h,j)=>i!==j&&h.shield)
  if(protectedAlly&&!already)sh[i]+=2
 }
 const next=stepInbox(s,target===undefined?[key]:[key,target]).state
 const h=next.heroes
 assert.deepEqual([hp(next),shields(next)],[life,sh],key)
 assert.deepEqual([h.energy,h.charge,h.boss],[s.heroes.energy-cost,s.heroes.charge+cost,s.heroes.boss-damage],key)
 assert.deepEqual(h.hand,s.heroes.hand.filter(k=>k!==key))
 assert.deepEqual(next.discard,s.discard.concat(key))
 assert.deepEqual(inboxIntent(next),plan)
 const {result}=stepInbox(next,['end'])
 assert.deepEqual(result.strike,plan)
 assert.deepEqual(result.after.life,life.map((n,i)=>Math.max(0,n-Math.max(0,plan.forces[i]-sh[i]))))
 return next
}

test('B7.2c2 · deal 47, all orders of the available trios, both rewards, all targets and first two plays',t=>{
 const counts={},slots=[0,1,2],targeted=['Volt-2','Nexus-0','Nox-2']
 let starts=0,first=0,pairs=0,afterDiscard=0
 for(const [index,who] of heroNames.entries()){
  const stop=prepareInbox(entries[index].keeper)
  const teams=stop.teams.filter(ids=>ids.includes(who.toLowerCase()))
  assert.equal(teams.length,6)
  function inspect(s,prior){
   for(const key of s.heroes.hand.filter(k=>k.startsWith(who+'-'))){
    const targets=targeted.includes(key)?slots.filter(j=>s.heroes.team[j].hp):[undefined]
    for(const aim of targets){
     const next=verifyCast(s,key,aim,prior)
     if(s.removed?.length)afterDiscard++
     if(prior)pairs++
     else{
      counts[key]=(counts[key]??0)+1
      first++
      inspect(next,key)
     }
    }
   }
  }
  for(const ids of teams)for(const a of ids)for(const b of ids){
   if(a===b)continue
   const team=[a,b,ids.find(id=>id!==a&&id!==b)],offers=stop.rewards(team)
   for(const kind of ['II','NEW']){
    let s=inboxBattle(stop.start(team,offers.find(r=>r.kind===kind)))
    starts++
    for(let i=0;i<3;i++){
     const {eligible,maxDiscard}=inboxIntent(s).hand
     const before=structuredClone(s)
     inspect(s)
     if(maxDiscard)for(const key of eligible)inspect(step(s,'discard',[key]))
     assert.deepEqual(s,before)
     s=end(s)
    }
   }
  }
 }
 t.diagnostic(JSON.stringify({starts,first,pairs,afterDiscard,counts}))
 assert.deepEqual([starts,first,pairs,afterDiscard],[216,5056,5136,6136])
 assert.deepEqual(counts,{
  'Volt-0':348,'Volt-1':360,'Volt-2':972,
  'Nexus-0':1020,'Nexus-1':352,'Nexus-2':324,
  'Nox-0':348,'Nox-1':360,'Nox-2':972
 })
})
