import assert from 'node:assert/strict'
import {duel161,profile,moves,healthOptions} from './k161-keeper.mjs'
import {training} from './k15-rules.mjs'
import {fight} from './k16-run.mjs'
import {keeperSeed,entry} from './k16-match.mjs'

const previous=[27,18,14]
function round(opts={},order=''){
 const d=duel161({seed:6,previous,prize:'+a',...opts}),{a,s}=d
 for(const cards of ['dap','hu',order]){
  for(const key of cards)a.cast(s,key,key==='v'?1:0)
  if(s.turn<3)a.end(s)
 }
 return d
}
function fixed({a,s},ids){
 s.hand=[...ids];s.discard=[];s.pile=a.deck.filter(k=>!s.hand.includes(k))
}
assert.throws(()=>profile(7))
assert.throws(()=>profile(3,180))
assert.deepEqual(entry(fight(training(),0,9,'greedy').life,'half',0),[39,31,27])
for(const hp of healthOptions){
 for(const [style,m] of moves.entries()){
  const cfg={style,hp,seed:6}
  const hy=duel161(cfg)
  assert.deepEqual(hy.s,training().begin(0,6))
  for(const second of [false,true]){
   const {a,s}=duel161({...cfg,previous})
   assert.equal(s.boss,hp);assert.equal(s.base,m.pressure)
   s.boss=hp/2+(second?0:1)
   const extra=second?3:0
   assert.equal(s.base,m.pressure)
   a.end(s)
   assert.equal(a.intent(s).force,9+extra)
   assert.equal(a.intent(s).target.length,1)
   s.e=0
   assert.equal(a.intent(s).force,5+extra)
   assert.equal(a.intent(s).target.length,3)
   a.end(s)
   assert.equal(s.turn,3)
   assert.equal(s.late,second)
   assert.equal(s.base,m.sweep+extra)
   assert.equal(a.intent(s).special,m.move)
   assert.equal(s.attended,0)
   assert.equal(a.intent(s).forces[s.signer],m.sweep+extra+(style===3?8:0))
   s.life=[48,32,28];a.end(s)
   assert.equal(s.base,m.pressure+extra)
   assert.equal(a.intent(s).special,'normal')
   assert.equal(s.attended,0)
  }
 }
 for(const [order,life] of [['vadp',[10,20,0]],['vapd',[2,20,8]]]){
  const {a,s}=round({hp},order)
  assert.equal(s.e,0)
  const result=a.end(s)
  assert.deepEqual(s.life,life);assert.equal(result.echo,4)
  assert.equal(s.boss,hp-39-23)
  if(!life[2])assert(s.hand.every(k=>a.owner(k)!==2))
 }
}
{
 const {a,s}=round()
 assert.equal(s.signer,1)
 const before=structuredClone(s)
 a.cast(s,'v',1)
 assert.equal(s.signer,0)
 assert.deepEqual(a.intent(s).forces,[16,8,8])
 a.cast(s,'!2')
 assert.deepEqual(a.intent(s).forces,[8,8,16])
 assert.equal(s.marks,1) // ultimates do not retroactively grant Chronos a card bonus
 assert.equal(before.signer,1)
 fixed({a,s},'w');a.cast(s,'w')
 assert.deepEqual(a.intent(s).forces,[5,5,13])
}
{
 const d=round({style:2}),{a,s}=d
 assert.deepEqual(a.intent(s).forces,[15,15,15])
 a.cast(s,'v',2);a.cast(s,'d')
 assert.deepEqual(a.intent(s).forces,[9,15,15])
 a.cast(s,'!1')
 assert.deepEqual(a.intent(s).forces,[9,9,15])
 a.end(s);assert.equal(s.attended,0)
}
{
 const {a,s}=round({style:3},'p')
 s.boss=3;s.fire=[4];s.burn=1
 const hp=[...s.life],out=a.end(s)
 assert.equal(s.boss,0);assert.deepEqual(s.life,hp);assert.deepEqual(out.target,[])
}
{
 const {a,s}=round({style:2})
 a.cast(s,'!0')
 const r=a.end(s)
 assert.equal(r.reflected,8)
 assert.deepEqual(s.life,[17,13,9])
}
{
 const {a,s}=round({style:3})
 s.life=[0,12,0];s.target=[1];s.signer=1
 fixed({a,s},'a');a.cast(s,'a')
 assert.deepEqual(a.intent(s).forces,[0,16,0])
 a.end(s);assert.deepEqual(s.life,[0,0,0])
}
for(const kind of ['plan','rush','first','greedy'])for(let seed=1;seed<=20;seed++){
 const old=training({prize:'+a',handSize:5,area:2})
 const current=duel161({previous,seed,style:0,hp:112,prize:'+a'})
 assert.deepEqual(fight(old,1,keeperSeed(seed),kind,current.hp),fight(current.a,1,keeperSeed(seed),kind,current.hp))
}
console.log('PASS K1.6.1 profiles, stage boundaries, telegraph, order, casts, wards, fallen, burn, previous rules')
