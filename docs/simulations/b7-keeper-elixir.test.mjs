import test from 'node:test'
import assert from 'node:assert/strict'
import {afterHydra,fight} from './b4-controls.mjs'
import {injuryCases,rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules as hydraRules} from './b7-hydra.mjs'
import {rules as entryRules} from './b7-keeper-entry.mjs'
import {keeperIntent,replayKeeper,rules,startKeeperFight,stepKeeper} from './b7-keeper.mjs'
import {checkKeeper,fightRecord} from './b7-keeper-fight-check.mjs'
import {compareElixir,healingImpact} from './b7-keeper-elixir-check.mjs'

const [,v21]=await loadModels()
const reload=x=>JSON.parse(JSON.stringify(x))
const trio=['aegis','chronos','ember']
const lineup=i=>trio.with(i,'elixir')
function entry(seed,i,key=i===1?'v':'a'){
 const {hydra}=afterHydra(seed,'Elixir',seed>1000?'firstTwo':'greedy')
 return {rules:entryRules,team:lineup(i),reward:{kind:'II',key},
  hydra:{rules:hydraRules,seed,rescue:'elixir',moves:hydra.moves}}
}
const start=(seed,i,key)=>startKeeperFight(entry(seed,i,key))
const play=(s,...moves)=>moves.reduce((state,move)=>stepKeeper(state,Array.isArray(move)?move:[move]).state,s)
const hp=s=>s.heroes.team.map(h=>h.hp)
const shields=s=>s.heroes.team.map(h=>h.shield)

test('B7.1e · all three Elixir slots keep the actual caster, lineup and reward across JSON and v21',()=>{
 const {hydra,reward}=afterHydra(47)
 for(const i of [0,1,2]){
  const {runs}=rewardEntries(reward,i+1)
  assert.equal(Object.keys(runs).length,[12,11,11][i])
  for(const run of Object.values(runs)){
   const {moves}=fight(run)
   const record=reload(fightRecord(run,hydra.moves,moves))
   assert.deepEqual(record.entry.team,lineup(i))
   const sim=replayKeeper(record,v21)
   const checked=checkKeeper(run,record,v21,sim)
   assert.deepEqual(checked,replayKeeper(record).final)
   assert.deepEqual(checked.heroes.team.map(h=>h.id),lineup(i))
   for(const {state:s} of sim.steps){
    if(!s.heroes.team[i].hp){
     const deck=s.heroes.hand.concat(s.heroes.pile,s.discard)
     assert.ok(!deck.some(k=>'ltx'.includes(k)))
    }
   }
  }
 }
})

test('B7.1e · the new recruit cannot take a Hydra reward, enter without rescue or change old replays',()=>{
 const e=entry(47,0)
 const s=startKeeperFight(e)
 assert.deepEqual(hp(s),[34,31,27])
 assert.deepEqual(s.heroes.hand,['l','x','h','r','w'])
 for(const reward of [{kind:'II',key:'l'},{kind:'NEW',key:'E',replace:'t'},{kind:'II',key:'v'}])
  assert.throws(()=>startKeeperFight({...e,reward}))
 assert.throws(()=>startKeeperFight({...e,hydra:{...e.hydra,rescue:'oracle'}}))
 for(const old of ['B7.1c/keeper/v21/1','B7.1d/keeper/v21/1'])
  assert.throws(()=>replayKeeper({rules:old,entry:e,moves:[]}))
 assert.throws(()=>play(s,'v'))
})

function trace(seed,i,prize,line){
 const input=entry(seed,i,prize)
 if(prize.length===2)input.reward={kind:'NEW',replace:prize[0],key:prize[1]}
 const moves=line.split(' ').map(item=>{
  const [key,aim]=item.split('_')
  return aim===undefined?[key]:[key,Number(aim)]
 })
 return replayKeeper({rules,entry:input,moves})
}

test('B7.1e · overflow shields only the excess and does not spend the first heal at full HP',()=>{
 const s=start(47,0),before=reload(s)
 const full=play(s,'l')
 assert.deepEqual(hp(full),[34,31,27])
 assert.deepEqual(shields(full),[7,0,0])
 assert.equal(full.heroes.round.heal,null)
 const serum=play(full,'x')
 assert.deepEqual(hp(serum),[34,31,28])
 assert.equal(serum.heroes.round.heal,'ember')
 const partial=play(s,['l',1],'x')
 assert.deepEqual(hp(partial),[34,32,28])
 assert.deepEqual(shields(partial),[0,6,0])
 assert.equal(partial.heroes.round.heal,'chronos')
 assert.deepEqual(before,s)
})

test('B7.1e · serum keeps both burns and forgoes healing only when fire is already active',()=>{
 const s=start(47,0),hot=play(s,'h'),cold=play(s,'x')
 const boosted=play(hot,'x')
 assert.equal(hot.heroes.boss-boosted.heroes.boss,16)
 assert.deepEqual(boosted.heroes.fire,[4,4])
 assert.deepEqual(hp(boosted),hp(s))
 assert.equal(boosted.heroes.round.heal,null)
 assert.equal(s.heroes.boss-cold.heroes.boss,6)
 assert.equal(cold.heroes.round.heal,'ember')
 assert.deepEqual(play(cold,'h').heroes.fire,[4,4])
})

test('B7.1e · split dose prioritizes party order, pays the delayed HP only once after the strike',()=>{
 const s=start(1028,2)
 assert.deepEqual(hp(s),[24,15,32])
 const split=play(s,['t',1])
 assert.deepEqual(hp(split),[26,20,34])
 assert.equal(split.heroes.round.heal,'aegis')
 const double=play(split,'x')
 assert.deepEqual(hp(double),[26,22,34])
 const {state:next,result}=stepKeeper(reload(double),['end'])
 assert.deepEqual(result.after.life,[26,22,19])
 assert.deepEqual(hp(next),[27,22,19])
 assert.equal(next.heroes.round.heal,null)
 const sim=trace(1028,2,'a','t_1 x end')
 assert.deepEqual(next,sim.final)
 assert.deepEqual(healingImpact(sim),{direct:11,passive:1,saves:0})
})

test('B7.1e · Elixir ultimate follows the caster in each slot and respects wounds and shield cap',()=>{
 for(const [seed,i,prize,line,before,after,shield] of [
  [1028,0,'a','u t_1 end a x w end',[18,18,17],[26,26,21],[0,0,4]],
  [13,1,'gA','h x end A p',[25,34,27],[33,34,28],[11,5,5]],
  [1028,2,'gA','u A v end x',[24,17,32],[32,25,34],[1,0,5]]
 ]){
  const s=trace(seed,i,prize,line).final
  assert.deepEqual(hp(s),before)
  const ult=play(s,'!'+i)
  assert.deepEqual(hp(ult),after)
  assert.deepEqual(shields(ult),shield)
  assert.equal(ult.lastActor,i)
  assert.equal(ult.heroes.usedBy,'elixir')
  assert.equal(ult.heroes.round.heal,['elixir','aegis','chronos'][i])
  assert.throws(()=>play(ult,'!'+i))
 }
})

test('B7.1e · healing cannot retarget Pressure, but Signature follows the healer rather than the patient',()=>{
 const s=trace(47,0,'hC','x l C end u !2 end x w C end u').final
 assert.deepEqual(keeperIntent(s).target,[1])
 const healed=play(s,'t')
 assert.deepEqual(hp(healed),[25,23,12])
 assert.deepEqual(keeperIntent(healed).target,[1])
 const signed=trace(47,2,'v','v d l r t end !1 a end v x l').final
 assert.deepEqual(shields(signed),[10,0,0])
 assert.equal(signed.lastActor,2)
 assert.equal(keeperIntent(signed).signer,2)
})

test('B7.1e · equal wounded HP favour the first slot and a surviving patient still heals if Elixir falls',()=>{
 const s=trace(47,0,'w','h x end x !1 end w h l end x u end h l r w end t_1 l end').final
 assert.deepEqual(hp(s),[9,1,1])
 const serum=play(s,'x')
 assert.deepEqual(hp(serum),[9,3,1])
 assert.equal(serum.heroes.round.heal,'chronos')
 assert.deepEqual(hp(play(serum,'h','end')),[0,4,1])
})

test('B7.1e · direct healing crosses a lethal threshold, delayed healing never revives a fallen patient',()=>{
 const line='h x end x !1 end B h end t x end'
 const sim=trace(47,0,'rB',line)
 assert.deepEqual(sim.steps.at(-2).state.opening.life,[6,18,6])
 assert.deepEqual(hp(sim.final),[12,2,8])
 assert.equal(healingImpact(sim).saves,1)
 const last=play(sim.final,'l','B','end',['t',2],'u')
 assert.equal(last.heroes.round.heal,'elixir')
 assert.deepEqual(hp(play(last,'end')),[0,0,2])
})

test('B7.1e · a fallen ally cannot receive a dose even as part of a group heal',()=>{
 const s=trace(47,1,'w','h v d end x !0 end w h d end x t end h d end t_1 x end g h end t v end w g p end l_1').final
 assert.deepEqual(hp(s),[8,10,0])
 assert.throws(()=>play(s,['t',2]),/cieľ/)
 assert.deepEqual(hp(play(s,['t',1])),[10,15,0])
})

test('B7.1e · the oracle detects a corrupted pending patient, v1 swap replays still work',()=>{
 const {hydra,reward}=afterHydra(47)
 const original=rewardEntries(reward,0).runs['*g']
 const old=fightRecord(original,hydra.moves,fight(original).moves)
 assert.deepEqual(replayKeeper({...old,rules:'B7.1d/keeper/v21/1'}),replayKeeper(old))
 const run=rewardEntries(reward,1).runs['+a']
 const record=fightRecord(run,hydra.moves,fight(run).moves)
 const sim=replayKeeper(record,v21)
 const pending=sim.steps.find(({state})=>state.outcome==='active'&&state.heroes.round.heal)
 assert.ok(pending)
 pending.state.heroes.round.heal=null
 assert.throws(()=>checkKeeper(run,record,v21,sim),assert.AssertionError)
})

test('B7.1e · each two-casualty deal counts once even with two legal replacements',()=>{
 const {byDown:g}=compareElixir(v21,1027,2,'firstTwo')
 assert.deepEqual([g[1].deals,g[1].onlyElixir,g[2].deals,g[2].both],[1,1,1,1])
 assert.deepEqual(Object.keys(g[1].bySlot),['1'])
 assert.deepEqual(Object.keys(g[2].bySlot),['0','2'])
 assert.deepEqual([...Object.values(g[1].bySlot),...Object.values(g[2].bySlot)].map(r=>[r.fights,r.win]),
  [[11,6],[12,0],[11,1]])
 for(const group of Object.values(g))for(const r of Object.values(group.bySlot)){
  assert.equal(r.fights,r.win+r.loss+r.draw)
  assert.equal(r.win,r.originalWins+r.gained-r.lost)
  assert.ok(r.saves>=r.withSave&&r.withSave>=r.wonWithSave&&r.win>=r.wonWithSave)
 }
})

test('B7.1e · on 1987 both substitutes can win by planning, despite no greedy win in either route',()=>{
 const {hydra,down,parties}=injuryCases(1987)
 assert.deepEqual(down,[0,2])
 assert.equal(parties.length,3)
 for(const p of parties)for(const run of Object.values(p.runs))
  assert.notEqual(fight(run).result,'win')
 for(const [party,prize,turn,life] of [[1,'+a',8,[0,9,3]],[2,'+v',10,[4,0,8]]]){
  const run=parties[party].runs[prize]
  const final=checkKeeper(run,fightRecord(run,hydra.moves,fight(run,'plan').moves),v21)
  assert.equal(final.outcome,'win')
  assert.equal(final.heroes.turn,turn)
  assert.deepEqual(hp(final),life)
 }
})

test('B7.1e · four greedy reversals favour the original trio, the alternative still has a winning line',()=>{
 for(const [seed,prize,alternative] of [[1209,'*g','+a'],[1232,'*h','+a'],[1593,'*g','+a'],[1842,'*g','+r']]){
  const {hydra,parties}=injuryCases(seed)
  assert.equal(parties.length,2)
  const [original,substitute]=parties
  assert.equal(fight(original.runs[prize]).result,'win')
  for(const run of Object.values(substitute.runs))assert.notEqual(fight(run).result,'win')
  const run=substitute.runs[alternative]
  const final=checkKeeper(run,fightRecord(run,hydra.moves,fight(run,'plan').moves),v21)
  assert.equal(final.outcome,'win')
 }
})
