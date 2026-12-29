import assert from 'node:assert/strict'
import {game,options,selection,light,alternative} from './k212c-spells.mjs'
import {setup} from './k212-audit.mjs'
import {slotsFor} from './k212c-run.mjs'
import {sum} from './k15-rules.mjs'
const fresh=ctx=>{
 const s=ctx.begin(30006)
 s.hand=ctx.a.deck.slice();s.discard=[];s.pile=[]
 return s
}
let cases=0
for(const k of Object.keys(options))for(let team=0;team<4;team++)for(const slot of slotsFor(team,k)){
 for(const high of [false,true]){
  const prize=k!==slot?'*'+slot:high?'+'+slot:''
  for(const name of new Set([...options[k],selection[k],light[k],alternative[k]])){
   const ctx=game(team,'normal',prize,high,{[k]:name}),{a,cast}=ctx
   for(const spare of [0,1])for(const ward of [0,7,30])for(const fire of [0,2,4]){
    const s=fresh(ctx)
    s.e=a.cost(slot)+spare;s.ward=ward;s.fire=Array(fire).fill(4);s.burn=fire
    s.t=2;s.charge=5;s.signer=-1;s.life[2]=0
    // Restore the caster if the synthetic KO happened to select them.
    const j=a.owner(slot)
    if(!s.life[j])s.life[j]=5
    const old=structuredClone(s)
    cast(s,slot,0)
    assert.equal(s.e,spare);assert.equal(s.charge,6);assert.equal(s.signer,j)
    assert.equal(s.plus,k==='B'&&!spare)
    assert.equal(s.fire.length,s.burn);assert(s.burn<=4)
    assert.equal(s.hand.length,old.hand.length-1)
    assert.equal(s.loan,0);assert.deepEqual(s.discard,[slot])
    assert(s.ward>=0&&s.ward<=ward&&s.boss<=old.boss)
    assert(s.life.every((v,i)=>v<=a.life[i]&&(old.life[i]>0||!v)))
    assert.throws(()=>cast(s,slot,0))
    const z=fresh(ctx);z.e=a.cost(slot)-1;assert.throws(()=>cast(z,slot))
    cases++
   }
  }
  const real=game(team,'normal',prize,high)
  const ref=setup(team,'normal',prize,high)
  const s=real.begin(50007),copy=structuredClone(s)
  assert.deepEqual(real.plans(s),ref.plans(copy))
  assert.deepEqual(s,copy)
 }
}
for(const high of [false,true]){
 for(const opts of [light,selection]){
  const m=game(3,'normal',high?'+t':'',false,opts),trial=fresh(m)
  trial.life=[1,1,1]
  m.cast(trial,'t',1)
  const focus=opts===light?3:4
  assert.deepEqual(trial.life,[3+Number(high),3+Number(high)+focus,3+Number(high)])
  assert.equal(sum(trial.recover),1)
  const temp=game(3,'normal',high?'+x':'',false,opts),z=fresh(temp)
  z.life=[0,1,15];temp.cast(z,'x')
  assert.deepEqual(z.life,[0,opts===light?3:4,15]);assert.equal(z.boss,136-(opts===light?7:8)-2*high)
  const board=fresh(temp);board.fire=[4];board.burn=1
  temp.cast(board,'x')
  assert.equal(board.boss,136-(opts===light?15:16)-2*high);assert.deepEqual(board.fire,[4])
  const def=game(0,'normal',high?'+d':'',false,opts),s=fresh(def)
  def.cast(s,'d');assert.equal(s.boss,136-(opts===light?4:5)-2*high)
  const covered=fresh(def);covered.sh[0]=1;def.cast(covered,'d')
  assert.equal(covered.boss,136-8-2*high);assert.equal(covered.sh[0],1)
 }
 const d=game(0,'normal',high?'+d':'',false,selection)
 for(const armed of [false,true]){
  const s=fresh(d)
  if(armed)d.cast(s,'v',0)
  const shield=s.sh[0]
  d.cast(s,'d');assert.equal(136-s.boss,5+2*high+3*armed)
  assert.equal(s.sh[0],shield)
 }
 const b=game(0,'normal','*u',high,selection)
 for(const [prev,extra] of [[[],0],[['d'],5],[['p'],3],[['a'],6],[['a','r'],0],[['a','v'],0],[['h'],0]]){
  const s=fresh(b);s.e=6
  for(const k of prev)b.cast(s,k)
  const before=s.boss;b.cast(s,'u')
  assert.equal(before-s.boss,8+2*high+extra)
 }
 const s=fresh(b);s.ward=18;b.cast(s,'a');b.cast(s,'u')
 assert.equal(s.ward,0);assert.equal(136-s.boss,4+2*high)
 const ult=fresh(b);ult.e=6;ult.charge=6;b.cast(ult,'a');b.cast(ult,'!1')
 const before=ult.boss;b.cast(ult,'u');assert.equal(before-ult.boss,8+2*high)
 const reset=fresh(b);b.cast(reset,'a');reset.turn++;b.cast(reset,'u')
 assert.equal(136-reset.boss,16+2*high)
 const x=game(1,'normal',high?'+x':'',false,selection)
 for(const burn of [false,true]){
  const st=fresh(x);st.life=[12,10,0]
  if(burn){st.fire=[4];st.burn=1}
  x.cast(st,'x');assert.equal(st.boss,136-8-2*high-8*burn)
  assert.deepEqual(st.life,[12,burn?10:13,0]);assert.equal(st.recover[1],burn?0:1)
  assert.equal(st.burn,Number(burn))
 }
 const t=game(1,'normal',high?'+t':'',false,selection)
 const med=fresh(t);med.life=[30,1,0];assert.throws(()=>t.cast(med,'t',2))
 t.cast(med,'t',1);assert.deepEqual(med.life,[32+Number(high),7+Number(high),0])
 assert.equal(sum(med.recover),1)
 const c=game(0,'normal','*h',high,selection)
 for(const energy of [1,2]){
  const st=fresh(c);st.e=energy;st.t=1;st.target=[1]
  c.cast(st,'h');assert.deepEqual(st.fire,Array(energy===1?2:1).fill(4+Number(high)))
  if(energy===2){c.cast(st,'a');assert.equal(st.burn,1)}
 }
 const alt=game(0,'normal','*h',high,alternative)
 for(const energy of [1,2]){
  const st=fresh(alt);st.e=energy;st.t=1;st.target=[1];st.ward=3
  alt.cast(st,'h')
  assert.deepEqual(st.fire,energy===1?[]:[4+Number(high)])
  assert.equal(st.boss,energy===1?131-2*high:136)
  assert.equal(st.ward,energy===1?0:3)
  if(energy===2){alt.cast(st,'a');assert.equal(st.burn,1)}
 }
 const z=fresh(c);z.target=[0,1,2];z.fire=[4,4,4];z.burn=3
 c.cast(z,'h');assert.equal(z.burn,4)
}
// The same legal hand, four energy and no ultimate. Echo replaces Súčet hodnôt.
const chain=game(0,'normal','*u',false,light)
let seed=1
while(seed<5000&&!['d','v','u'].every(k=>chain.begin(seed).hand.includes(k)))seed++
assert(seed<5000)
for(const [line,damage] of [['vdu',23],['dvu',13]]){
 const st=chain.begin(seed)
 assert.equal(st.hand.length,5)
 for(const key of line)chain.cast(st,key,0)
 assert.equal(136-st.boss,damage)
 assert.equal(st.sh[0],8)
 assert.equal(st.e,0)
}
console.log('PASS real hand',seed,'vdu/dvu: 23/13')
console.log('PASS',cases,'casts plus bonuses, passive, previous direct hit, last energy, block, KO, cap, targets, slot cost and control plans')
