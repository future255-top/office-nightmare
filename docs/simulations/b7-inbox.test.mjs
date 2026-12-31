import test from 'node:test'
import assert from 'node:assert/strict'
import {canUseUltimate,cardCost} from './b3-abilities.mjs'
import {rules as entryRules,startInbox} from './b7-inbox-entry.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {inboxBattle,inboxIntent,replayInbox,rules,startInboxFight,stepInbox} from './b7-inbox.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const entry={rules:entryRules,keeper:keeperLog(1028,'Elixir',3,'*g'),
 team:['aegis','ember','oracle'],reward:{kind:'II',key:'A'}}
const team47={rules:entryRules,keeper:keeperLog(47,'Elixir',0,'+g'),
 team:['aegis','chronos','ember'],reward:{kind:'II',key:'w'}}
const step=(s,...move)=>stepInbox(s,move).state
const hp=s=>s.heroes.team.map(h=>h.hp)
const shields=s=>s.heroes.team.map(h=>h.shield)
const end=s=>step(s,'end')
const first=startInboxFight(entry)
const reply=end(first)

test('B7.2b · 1028, three announced strikes, casualties and no fourth action',()=>{
 const source=startInbox(entry),before=reload(source)
 let s=inboxBattle(source)
 for(const [name,target,force,life,spam] of [
  ['Duplicitné správy',[0],15,[20,14,30],1],
  ['Odpovedať všetkým',[0,1,2],10,[10,4,20],0],
  ['Hlásenie o incidente',[0],20,[0,4,20],0]
 ]){
  const announced=inboxIntent(s)
  assert.deepEqual([announced.name,announced.target,announced.force],[name,target,force])
  const {result,state}=stepInbox(s,['end'])
  assert.deepEqual(result.strike,announced)
  assert.deepEqual([hp(state),state.opening.spam],[life,spam])
  s=state
 }
 assert.equal(s.heroes.turn,4)
 assert.equal(s.outcome,'active')
 assert.deepEqual(s.heroes.hand,['Oracle-0','Oracle-2','p','w','Oracle-1'])
 assert.deepEqual(s.heroes.pile,['h'])
 assert.deepEqual(s.discard,[])
 assert.throws(()=>end(s),/cyklus/)
 assert.deepEqual(source,before)
})

test('B7.2b · a real discard spends no charge, energy, passive or RNG and cannot be replayed',()=>{
 const before=reload(reply)
 const ids=['p'],chosen=step(reply,'discard',ids)
 ids[0]='A'
 assert.deepEqual([chosen.removed,chosen.discard],[['p'],['p']])
 assert.deepEqual(chosen.heroes.hand,['v','A','Oracle-0','Oracle-2'])
 assert.deepEqual([chosen.rng,chosen.heroes.energy,chosen.heroes.charge,chosen.heroes.boss],
  [reply.rng,4,0,144])
 assert.deepEqual(chosen.heroes.round.played,{})
 assert.deepEqual(chosen.heroes.round.triggered,[])
 assert.deepEqual(chosen.opening,reply.opening)
 assert.deepEqual([inboxIntent(chosen).force,inboxIntent(chosen).hand.remainingSpam],[7,0])
 assert.throws(()=>step(chosen,'p'),/ruke/)
 for(const s of [chosen,step(reply,'discard',[]),step(reply,'A')])
  assert.throws(()=>step(s,'discard',['v']),/odhodenie/)
 for(const ids of [['spam'],['g'],['v','p'],['A','A'],null,'v'])
  assert.throws(()=>step(reply,'discard',ids))
 assert.throws(()=>step(first,'discard',['d']))
 assert.deepEqual(reply,before)
 assert.deepEqual(hp(end(chosen)),[13,7,23])
})

test('B7.2b · original majority wins even when a discard changes the majority',()=>{
 const urgent=end(step(reply,'discard',['p']))
 assert.deepEqual(inboxIntent(urgent).hand.eligible,['w','h','p'])
 assert.throws(()=>step(urgent,'discard',['d']))
 const saved=step(urgent,'discard',['h'])
 assert.deepEqual(saved.opening.openingHand.map(c=>c.owner),[1,2,0,1,1])
 const cast=step(saved,'w')
 assert.deepEqual(cast.heroes.hand,['Oracle-1','d','p'])
 const hit=inboxIntent(cast)
 assert.deepEqual([hit.hand.mark,hit.target,hit.force],[1,[1],12])
 assert.deepEqual(stepInbox(cast,['end']).result.strike,hit)
})

test('B7.2b · 1028, same shield and target, two decisions let Aegis survive',()=>{
 const unsafe=end(reply),better=end(step(reply,'discard',['v']))
 assert.deepEqual(unsafe.heroes.hand,better.heroes.hand)
 assert.deepEqual(hp(end(step(unsafe,'v',0))),[0,4,20])
 const guard=step(step(better,'discard',['d']),'v',0)
 assert.deepEqual(inboxIntent(guard).target,[0])
 assert.deepEqual(hp(end(guard)),[6,7,23])
})

test('B7.2b · every prefix reloads from decisions only, including a confirmed empty choice',()=>{
 const moves=[['discard',[]],['end'],['discard',['v']],['end'],['discard',['d']],['v',0],['end']]
 const record={rules,entry,moves},before=reload(record)
 const {initial,steps,final}=replayInbox(record)
 for(let n=0;n<=moves.length;n++){
  let s=replayInbox(reload({...record,moves:moves.slice(0,n)})).final
  assert.deepEqual(s,n?steps[n-1].state:initial)
  for(const move of moves.slice(n))s=stepInbox(s,move).state
  assert.deepEqual(s,final)
 }
 assert.deepEqual(record,before)
 for(const invalid of [{...record,rules:entryRules},{...record,hp:[1,1,1]},
  {...record,entry:{...entry,spam:1}},{...record,moves:null}])
  assert.throws(()=>replayInbox(invalid))
 assert.throws(()=>replayInbox({...record,moves:[['end'],['discard',['v']],['v',1]]}),
  e=>/ťah 2 · akcia 3/.test(e.message)&&/ruke/.test(e.cause.message))
 for(const m of [[1],[],['end',0],['!0',0],['discard'],['discard',[],0],['v'],['v',3],['A',1]])
  assert.throws(()=>stepInbox(reply,m))
})

// Controlled thresholds on a copy of the real first hand. These are not
// alternate entry records or outcomes attained on deal 1028.
function threshold(hp){
 const s=reload(first)
 s.heroes.boss=s.opening.boss=s.opening.before=hp
 return s
}

test('B7.2b · crossing 72 after announcing does not double a message already in flight',()=>{
 const at72=step(threshold(76),'d')
 assert.equal(at72.heroes.boss,72)
 assert.equal(inboxIntent(at72).phase,1)
 const b=end(at72),attack=inboxIntent(b)
 assert.deepEqual([attack.phase,b.opening.spam,attack.force],[2,1,11])
 const upper=end(step(threshold(77),'d'))
 assert.deepEqual([upper.heroes.boss,inboxIntent(upper).phase,inboxIntent(upper).force],[73,1,10])
 const two=end(threshold(72))
 assert.deepEqual([two.opening.spam,inboxIntent(two).force],[2,14])
 assert.equal(inboxIntent(step(two,'discard',['v'])).force,11)
 const clear=step(two,'discard',['p','A'])
 assert.deepEqual(clear.discard,['A','p'])
 assert.deepEqual([inboxIntent(clear).force,inboxIntent(clear).hand.remainingSpam],[8,0])
 assert.throws(()=>step(two,'discard',['v','v']))
 assert.deepEqual([end(two).opening.spam,end(two).heroes.round.handLimit],[0,7])
})

test('B7.2b · spam allows one or zero extra draws, clearing it restores the second slot',()=>{
 const one=reload(reply),two=end(threshold(72))
 one.heroes.charge=two.heroes.charge=6
 const before=reload(two)
 assert(!canUseUltimate(two.heroes,'oracle'))
 assert.throws(()=>step(two,'!2'),/Ulti/)
 assert.deepEqual(two,before)
 const blocked=step(one,'!2')
 assert.deepEqual(blocked.heroes.hand,[...one.heroes.hand,'w'])
 assert.deepEqual(blocked.heroes.pile,['Oracle-1','d','h'])
 assert.deepEqual(shields(blocked),[0,0,2])
 assert.equal(cardCost(blocked.heroes,'w'),0)
 const open=step(step(one,'discard',['p']),'!2')
 assert.deepEqual(open.heroes.hand.slice(-2),['w','Oracle-1'])
 assert.equal(cardCost(open.heroes,'Oracle-1'),1)
 assert.equal(open.heroes.usedBy,'oracle')
 assert.equal(open.heroes.energy,2)
 assert.equal(inboxIntent(open).hand.remainingSpam,0)
 const after=step(open,'w')
 assert.equal(after.heroes.round.discount,null)
 assert.equal(after.heroes.energy,2)
 assert.throws(()=>step(after,'!0'))
})

test('B7.2b · Oracle selects in order, never draws a discarded or phantom card',()=>{
 const pick=step(reply,'Oracle-0',1)
 assert.deepEqual(pick.heroes.hand,['v','A','p','Oracle-2','Oracle-1'])
 assert.deepEqual(pick.heroes.pile,['w','d','h'])
 assert.deepEqual(shields(pick),[0,0,2])
 assert.equal(step(pick,'Oracle-1').heroes.boss,137)
 assert.equal(step(first,'Oracle-1').heroes.boss,140)
 const next=step(pick,'Oracle-2')
 assert.deepEqual(shields(next),[4,4,6])
 assert.deepEqual(next.heroes.pile,['d','h'])
 assert.deepEqual(next.opening.openingHand,reply.opening.openingHand)
 assert.throws(()=>step(next,'discard',['w']))
 assert.throws(()=>step(reply,'Oracle-0',2))
 const empty=reload(reply)
 empty.discard=empty.heroes.pile.splice(0)
 assert.throws(()=>step(empty,'Oracle-0',0))
 assert.deepEqual(shields(step(empty,'Oracle-2')),[4,4,4])
})

test('B7.2b · 47, both upgrades, burn and reflection pass through exactly one resolution',()=>{
 const moves=[['h'],['v',0],['w'],['end'],['discard',['r']],['g'],['!0'],['end']]
 const {steps,final}=replayInbox({rules,entry:team47,moves})
 assert.deepEqual(steps[3].result.loss,[3,0,0])
 assert.equal(steps[3].result.strike.force,11)
 assert.deepEqual(steps[3].state.heroes.fire,[4])
 assert.deepEqual(shields(steps[5].state),[6,6,6])
 const result=steps.at(-1).result
 assert.deepEqual([result.tick,result.fullBlocks,result.reflected,result.echo],[5,3,8,0])
 assert.deepEqual([final.heroes.boss,final.heroes.fire,hp(final),shields(final)],[126,[],[22,17,17],[1,0,0]])
 assert.equal(final.heroes.usedBy,'aegis')
 assert.equal(final.heroes.round.handLimit,7)
})

test('B7.2b · 47, a swapped bodyguard redirects the hit without altering the mark',()=>{
 const start=startInboxFight({...team47,team:['chronos','aegis','ember'],
  reward:{kind:'NEW',key:'A',replace:'v'}})
 const wave=end(start)
 assert.deepEqual(inboxIntent(step(wave,'A')).target,[0,1,2])
 const third=end(step(wave,'discard',['A']))
 const ready=step(step(third,'discard',['h']),'A')
 assert.deepEqual(inboxIntent(third).target,[2])
 assert.deepEqual(inboxIntent(ready).target,[1])
 assert.equal(inboxIntent(ready).hand.mark,2)
 assert.equal(inboxIntent(ready).force,15)
 assert.deepEqual(shields(ready),[0,11,0])
 assert.deepEqual(hp(end(ready)),[10,0,10])
})

test('B7.2b · 47, timing of Echo and loan, an equipped card cannot be played under its old key',()=>{
 const s=startInboxFight({...team47,team:['chronos','aegis','ember'],
  reward:{kind:'NEW',key:'B',replace:'a'}})
 assert.throws(()=>step(s,'a'))
 assert.equal(step(step(s,'d'),'B').heroes.boss,128)
 assert.equal(step(step(step(s,'d'),'w'),'B').heroes.boss,131)
 const loan=step(startInboxFight(team47),'r')
 assert.deepEqual([loan.heroes.energy,end(loan).heroes.energy],[5,3])
 assert.equal(end(end(loan)).heroes.energy,4)
})

test('B7.2b · 47, regen is added to the passive once, only for a survivor',()=>{
 const s=startInboxFight({rules:entryRules,keeper:keeperLog(47,'Elixir',1,'+u'),
  team:['elixir','aegis','oracle'],reward:{kind:'NEW',key:'E',replace:'l'}})
 const cast=step(s,'E',1)
 assert.deepEqual(hp(cast),[21,44,30])
 const hit=stepInbox(cast,['end'])
 assert.deepEqual(hit.result.after.life,[21,29,30])
 assert.deepEqual(hp(hit.state),[21,34,30])
 assert.deepEqual(hit.state.opening.openingLife,[21,34,30])
 assert.deepEqual(hp(end(hit.state)),[11,24,20])
 const fragile=reload(s)
 fragile.heroes.team[1].hp=6
 fragile.opening.life[1]=6
 // First target stays on the marked slot even if HP changed during play.
 assert.equal(hp(end(step(fragile,'E',1)))[1],0)
})

test('B7.2b · immediate hit, lethal tick, simultaneous knockout and a terminal loss stop the deal',()=>{
 const win=step(threshold(4),'d')
 assert.deepEqual([win.outcome,win.opening,inboxIntent(win)],['win',null,null])
 assert.throws(()=>end(win))
 const burned=stepInbox(step(threshold(5),'h'),['end'])
 assert.equal(burned.result.strike,null)
 assert.equal(burned.result.after.spam,0)
 assert.deepEqual(burned.state.heroes.hand,[])
 assert.equal(burned.state.opening,null)
 const alone=threshold(4)
 for(const h of alone.heroes.team)h.hp=0
 alone.heroes.team[0].hp=1
 alone.heroes.hand=['d','v','A']
 alone.heroes.pile=[]
 alone.opening.openingHand=alone.heroes.hand.map(id=>({id,owner:0}))
 alone.opening.life=alone.opening.openingLife=[1,0,0]
 alone.heroes.charge=6
 for(const [s,outcome] of [[alone,'loss'],[step(alone,'!0'),'draw']]){
  const final=stepInbox(s,['end'])
  assert.deepEqual([final.state.outcome,final.state.opening,final.result.after.spam],[outcome,null,0])
  assert.equal(final.state.rng,s.rng)
  assert.deepEqual(final.state.heroes.hand,[])
  assert.throws(()=>end(final.state))
 }
})

test('B7.2b · spent spam, fire, three full blocks, counters and one capped reflection',()=>{
 const s=reload(reply)
 s.heroes.charge=5
 s.heroes.fire=[4,4]
 const prepared=step(step(step(s,'discard',['v']),'p'),'!0')
 const {state:after,result}=stepInbox(prepared,['end'])
 assert.deepEqual(result.blocked,[7,7,7])
 assert.deepEqual([result.tick,result.fullBlocks,result.echo,result.reflected],[5,3,12,8])
 assert.equal(after.heroes.boss,144-3-5-12-8)
 assert.deepEqual(after.heroes.fire,[4])
 assert.deepEqual(shields(after),[1,0,0])
 assert.deepEqual(hp(after),hp(s))
 assert.equal(after.perBlock,0)
})

test('B7.2b · 47, Cover Fire keeps the paid discard and requires a living ally',()=>{
 const s=startInboxFight({...team47,reward:{kind:'NEW',key:'C',replace:'w'}})
 assert.deepEqual(shields(step(s,'C',1)),[0,0,0])
 const wave=step(end(s),'discard',['u'])
 const cover=step(wave,'C',1)
 assert.deepEqual(shields(cover),[0,4,0])
 assert.deepEqual(cover.heroes.fire,[4])
 assert.deepEqual(inboxIntent(cover).hand.discarded,['u'])
 const result=stepInbox(cover,['end']).result
 assert.deepEqual([result.tick,result.loss],[5,[7,3,7]])
 const fragile=reload(wave)
 fragile.heroes.team[1].hp=0
 assert.throws(()=>step(fragile,'C',1),/cieľ/)
})

test('B7.2b · 1028, real draw chain, free card and reload before urgent redirection',()=>{
 const moves=[['Oracle-2'],['Oracle-1'],['d'],['end'],['Oracle-0',1],['A'],['!2'],['w'],
  ['end'],['discard',['Oracle-0']],['A'],['end']]
 const {steps,final}=replayInbox({rules,entry,moves})
 const oracle=steps[6].state
 assert.equal(oracle.heroes.energy,0)
 assert.equal(oracle.heroes.hand.length,6)
 assert.equal(cardCost(oracle.heroes,'w'),0)
 assert.deepEqual(shields(oracle),[13,0,2])
 assert.deepEqual(hp(steps[8].state),[24,7,25])
 assert.deepEqual(inboxIntent(steps[10].state).target,[0])
 assert.equal(inboxIntent(steps[10].state).hand.mark,2)
 // Full block on turn two grants Aegis 1 before the upgraded guard adds 13.
 assert.deepEqual(shields(steps[8].state),[1,0,0])
 assert.deepEqual(steps[11].result.blocked,[14,0,0])
 assert.deepEqual(hp(final),[23,7,25])
 const resumed=replayInbox(reload({rules,entry,moves:moves.slice(0,7)})).final
 assert.deepEqual(moves.slice(7).reduce((s,m)=>stepInbox(s,m).state,resumed),final)
})
