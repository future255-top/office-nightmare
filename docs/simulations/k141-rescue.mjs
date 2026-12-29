// K1.4.1. Run: node docs/simulations/k141-rescue.mjs 5000 [offset]
// Hero IDs are Aegis, Chronos, Ember, Elixir, in that order. The missing
// hero is replaced in-place so that the initial card slots match across teams.
import { makeArena } from './k14-arena.mjs'
import assert from 'node:assert/strict'
const N=Number(process.argv[2]||5000),offset=Number(process.argv[3]||0)
assert(Number.isSafeInteger(N)&&N>0&&Number.isSafeInteger(offset)&&offset>=0)
const lineups=[[0,1,2],[3,1,2],[0,3,2],[0,1,3]]
const before={heal:7,overflow:false,group:5,damage:5,shield:3,price:1,hot:0}

function check(){
 for(const slots of lineups){
  const A=makeArena({slots}),B=makeArena({slots,spread:true})
  for(const a of [A,B]){
   assert.equal(new Set(a.deck).size,9)
   assert.equal(a.deck.filter(k=>a.owner(k)===slots.indexOf(3)).length,slots.includes(3)?3:0)
   assert.deepEqual(a.life,slots.map(i=>[48,32,28,34][i]))
   for(let seed=1;seed<=20;seed++)assert.deepEqual(A.fight(0,seed,'plan'),B.fight(0,seed,'plan'))
  }
 }
 const a=makeArena({slots:lineups[2],spread:true})
 const state=(turn=0,hp=112)=>{
  const s=a.begin(1,7);s.turn=turn;s.boss=hp;s.prev=0;a.announce(s);return s
 }
 let s=state()
 s.life[1]=31;a.effect(s,'l',1)
 assert.deepEqual([s.life[1],s.sh[1]],[34,4])
 s.life[0]=0;s.life[2]=15;a.effect(s,'t',0)
 assert.deepEqual(s.life,[0,34,18])
 assert.equal(s.e,1)
 for(const [seq,expected] of [['hx',92],['xh',100]]){
  s=state()
  for(const c of seq)a.effect(s,c,0)
  a.resolve(s)
  assert.deepEqual([s.boss,s.burn,s.e],[expected,1,0])
 }
 for(const [hp,solo,spread] of [[57,9,5],[56,12,8]]){
  s=state(1,hp);s.e=1
  assert.deepEqual(a.intent(s),{force:solo,target:[1]})
  s.e=0
  assert.deepEqual(a.intent(s),{force:spread,target:[0,1,2]})
  s.life[2]=0
  assert.deepEqual(a.intent(s),{force:spread,target:[0,1]})
  const normal=makeArena({slots:lineups[2]})
  assert.deepEqual(normal.intent(s),{force:solo+6,target:[1]})
 }
 s=state(1,56)
 for(const c of 'gwp')a.effect(s,c,0)
 a.resolve(s)
 assert.deepEqual([s.boss,...s.life],[41,48,34,28])
 const ag=makeArena({slots:lineups[1],spread:true})
 const j=ag.begin(1,297);ag.announce(j)
 const before=JSON.stringify(j);ag.options(j,false);assert.equal(JSON.stringify(j),before)
 assert.throws(()=>ag.play(j,'v',1))
}
check()
function run(slots,variant,kind){
 const a=makeArena({slots,spread:variant==='B',elixir:variant==='reference'?before:undefined})
 let w=0,intact=0,turns=0,hp=0,ot=0,spent=0,timely=0
 for(let i=1;i<=N;i++){
  const r=a.fight(1,offset+i,kind)
  assert(!r.timeout)
  ot+=r.overtime;spent+=r.empty
  if(!r.win)continue
  w++;intact+=+r.intact;turns+=r.turns;hp+=r.health
  if(r.turns>=5&&r.turns<=7)timely++
 }
 const mean=q=>w?+(q/w).toFixed(2):null
 console.log(JSON.stringify({variant,team:slots.join(''),kind,N,w,intact,T:mean(turns),hp:mean(hp),timely,spent,ot}))
}
for(const slots of lineups){
 if(slots.includes(3))run(slots,'reference','plan')
 for(const v of ['A','B'])for(const kind of ['first','rush','tempo','plan','spend'])run(slots,v,kind)
}
