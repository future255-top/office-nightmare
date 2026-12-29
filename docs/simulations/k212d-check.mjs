import assert from 'node:assert/strict'
import {arena,duel} from './k212d-lab.mjs'
import {game,light} from './k212c-spells.mjs'
import {slotsFor,fight} from './k212c-run.mjs'
import {entry} from './k16-match.mjs'

const fresh=ctx=>{
 const s=ctx.begin(7)
 s.hand=ctx.a.deck.slice();s.discard=[];s.pile=[]
 return s
}
let cases=0
for(const rank of [1,2]){
 for(const cap of [4,5,6]){
  const b=arena(0,'normal','u',rank,'cap'+cap)
  for(const [prior,power] of [['',0],['d',4],['p',3],['a',8],['vd',8],['ar',0],['av',0],['ad',4]]){
   for(const ward of [0,50]){
    const s=fresh(b);s.e=6;s.ward=ward
    for(const k of prior)b.cast(s,k)
    const before=s.boss+s.ward
    b.cast(s,'u')
    assert.equal(before-s.boss-s.ward,6+2*rank+Math.min(power,cap))
    assert.equal(s.feature,power!==0)
    cases++
   }
  }
  for(const [line,total] of [['vdu',17+cap],['dvu',13]]){
   const s=b.begin(4)
   assert.equal(s.hand.length,5)
   for(const k of line)b.cast(s,k,0)
   assert.equal(136-s.boss,total+2*(rank-1))
   assert.equal(s.sh[0],8)
   assert(s.plus&&s.e===0)
  }
  const s=fresh(b)
  b.cast(s,'a');s.turn++;b.cast(s,'u')
  assert.equal(136-s.boss,8+6+2*rank)
 }
 for(const team of [0,1,2])for(const slot of slotsFor(team,'C')){
  for(const name of ['self3','self4','single3','group4']){
   const ctx=arena(team,'normal',slot,rank,name)
   const {a,cast}=ctx
   const j=a.owner(slot)
   assert.equal(a.slots[j],2)
   for(const target of [[0],[j],[0,1,2]])for(const burn of [0,3,4])for(const e of [1,2]){
    const s=fresh(ctx)
    s.t=2;s.target=target;s.life=[15,9,10];s.sh=[1,2,3]
    s.e=e;s.burn=burn;s.fire=Array(burn).fill(4)
    const expect=name.startsWith('self')?(target.includes(j)?j:-1):name==='single3'?(target.length===1?target[0]:-1):(target.length>1?1:-1)
    const shields=s.sh.slice()
    if(expect!==-1)shields[expect]+=Number(name.at(-1))
    cast(s,slot)
    assert.deepEqual(s.sh,shields)
    assert.equal(s.feature,expect!==-1)
    assert.equal(s.signer,j);assert.equal(s.charge,1);assert.equal(s.e,e-1)
    assert.deepEqual(s.fire,[...Array(burn).fill(4),3+rank].slice(0,4))
    assert.equal(s.burn,s.fire.length);assert.equal(s.boss,136)
    assert.throws(()=>cast(s,slot))
    cases++
   }
   const ko=fresh(ctx);ko.life[j]=0
   assert.throws(()=>cast(ko,slot))
  }
 }
}
for(const rank of [1,2]){
 for(const name of ['spread4','spread5','pick3','smoke5']){
  const ctx=arena(1,'normal','w',rank,name)
  assert(ctx.a.targeted('w'))
  for(const aim of [0,1,2])for(const energy of [1,2]){
   const s=fresh(ctx);s.t=1;s.target=[0];s.e=energy
   ctx.cast(s,'w',aim)
   const shield=[0,0,0]
   if(energy===1||name==='pick3')shield[aim]=Number(name.at(-1))
   assert.deepEqual(s.sh,shield);assert.deepEqual(s.fire,[name==='smoke5'?2+rank:3+rank])
   if(energy===2){ctx.cast(s,'a');assert.deepEqual(s.sh,shield)}
   cases++
  }
  const dead=fresh(ctx);dead.life[0]=0
  assert.throws(()=>ctx.cast(dead,'w',0))
 }
 for(const shift of [0,1])for(const burns of [true,false]){
  const el=game(1,'normal',rank===2?'+x':'',false,light,{serumShift:shift})
  const s=fresh(el);s.life=[27,22,10]
  if(burns){s.fire=[4];s.burn=1}
  el.cast(s,'x')
  assert.equal(136-s.boss,(burns?15+shift:7-shift)+2*(rank-1))
  assert.equal(s.life[2],burns?10:12)
  assert.equal(s.burn,Number(burns));cases++
 }
}
const c=arena(0,'normal','h',1,'self4')
for(const energy of [1,2]){
 const s=fresh(c);s.t=1;s.target=[0];s.e=energy
 c.cast(s,'h')
 if(energy===2)c.cast(s,'a')
 assert.equal(s.sh[2],energy===1?4:0)
 assert.deepEqual(s.fire,[4])
}
// Last signature hits Ember harder if she goes last, even with her new protection.
for(const [line,damage] of [['ha',4],['ah',12]]){
 const s=fresh(c);s.t=2;s.target=[0,1,2];s.base=8;s.e=2
 const before=s.life[2]
 for(const k of line)c.cast(s,k)
 c.a.resolve(s)
 assert.equal(before-s.life[2],damage)
}
// Preserve the K2.12c control and ensure observing a cast never changes a duel.
let comparisons=0
for(let team=0;team<4;team++)for(const key of ['B','C'])for(const slot of slotsFor(team,key)){
 for(const state of ['normal','low'])for(const rank of [1,2]){
  for(const name of ['original','c',...(key==='B'?['cap4','cap5']:['self3','self4','spread4','spread5','pick3','smoke5'])]){
   const ctx=arena(team,state,slot,rank,name)
   const spec=name==='original'||name==='c'?game(team,state,'*'+slot,rank===2,name==='c'?light:{}):arena(team,state,slot,rank,name)
   const orig=fight(spec,38211,key)
   const observed=duel(ctx,38211,slot)
   for(const col of ['w','i','turns','hp','seen','used'])assert.equal(observed[col],orig[col])
   comparisons++
  }
 }
}
const h=duel(arena(0,'hydra','-',1,'c'),410006,'-')
assert.equal(h.i,1)
for(let team=0;team<4;team++){
 const after=arena(team,'route','-',1,'c').begin(410006,h.life)
 assert.deepEqual(after.life,entry(h.life,'half',team))
 assert.equal(after.boss,136);assert.equal(after.e,4);assert.equal(after.hand.length,5)
}
// Final candidate. Respect the four-energy budget and the charge of the last card.
for(const bonus of [3,4]){
 const chain=arena(0,'normal','u',1,'cap5',1,bonus)
 for(const line of ['vdu','dvu']){
  const s=chain.begin(4)
  for(const k of line)chain.cast(s,k,0)
  assert.equal(136-s.boss,line==='vdu'?18+bonus:13)
  assert.equal(s.e,0);assert.equal(s.sh[0],8)
 }
 for(const rank of [1,2]){
  const ctx=game(0,'normal',rank===2?'+d':'',false,light,{bashBonus:bonus})
  for(const sh of [0,1,8]){
   const s=fresh(ctx);s.sh[0]=sh;ctx.cast(s,'d')
   assert.equal(s.sh[0],sh)
   assert.equal(136-s.boss,2+2*rank+(sh?bonus:0));cases++
  }
 }
}
const cover=arena(1,'normal','w',1,'spread4',1,3)
for(const line of ['wx','xw']){
 const s=fresh(cover)
 s.t=2;s.base=8;s.target=[0,1,2];s.life=[21,16,14]
 for(const k of line)cover.cast(s,k,2)
 assert.equal(136-s.boss,line==='wx'?16:6)
 assert.equal(s.life[2],line==='wx'?14:16)
 assert.deepEqual(s.sh,[0,0,4])
 assert.equal(s.fire.length,1);assert.equal(s.e,1)
 const {forces,tick}=cover.a.resolve(s)
 assert.equal(tick,5);assert.equal(forces[2],line==='wx'?8:16)
}
console.log('PASS',cases,'casts,',comparisons,'duels, signature order, overtime, replay and HP transfer')
// Two actual deals in the balance run. Same cards, same target and energy.
// Play exactly the two indicated cards instead of the planner's move for that turn.
const endgame=arena(1,'normal','w',1,'spread4',1,3)
for(const [seed,turn,hp,fireFirst,serumFirst] of [
 [610009,6,[27,16,8],[8,5,1],[16,5,0]],
 [630018,3,[14,32,22],[0,21,15],[5,21,7]]
]){
 const s=endgame.begin(seed)
 while(s.turn<turn)endgame.advance(s,endgame.pick(endgame.plans(s),'6').seq)
 assert.equal(s.t,2)
 assert.equal(s.e,3);assert.equal(s.burn,0)
 assert.deepEqual(s.life,hp)
 assert(s.hand.includes('w')&&s.hand.includes('x'))
 for(const [line,expect] of [['wx',fireFirst],['xw',serumFirst]]){
  const z=structuredClone(s)
  endgame.advance(z,[...line].map(k=>[k,2]))
  assert.equal(s.boss-z.boss,line==='wx'?21:11)
  assert.deepEqual(z.life.map((v,i)=>v-z.gains[i]),expect)
  for(const [i,n] of expect.entries())if(!n)assert.equal(z.life[i],0)
 }
}
console.log('PASS opposing choices against Last Signature for deals 610009, 630018')
