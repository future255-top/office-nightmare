// Offline design comparison only. Team order is Aegis, Chronos, Ember.
// Reuse K2.1 identifiers, K2.8 rules, K2.10 seeds and the visible-hand score of K1.6.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {training,over,sum} from './k15-rules.mjs'
import {keeperSeed} from './k16-match.mjs'
import {matrix} from './k21-cards.mjs'
import {profile} from './k161-keeper.mjs'
import {policy} from './k16-run.mjs'
const original=readFileSync(new URL('./k210-sample.csv',import.meta.url),'utf8').trim().split('\n')
const seeds=[30000,50000].flatMap(b=>Array.from({length:250},(_,i)=>b+i+1))
const variants={
 never:{gate:0}, // keep the draw card but never play it
 plus1:{gate:4,payout:2,cap:5},
 cap4:{gate:3,payout:2,cap:4},
 last:{gate:1,payout:2,cap:4},
 lastTwo:{gate:2,payout:2,cap:4},
 plus2:{gate:4,payout:3,cap:6}
}
const team=0
function experiment(b,m,prize=b?'+v':''){
 const a=training({team,handSize:5,keeper:profile(),prize,matrixPower:matrix.value,rememberRedirect:true})
 const allowed=s=>s.e>=1&&s.e<=m.gate&&s.life[1]>0&&s.hand.includes('r')&&!over(s)
 // The ordinary card pays 1, immediately restores its payout, then checks the passive.
 // No temporary zero for the passive or for Nadčas. No peek at the draw pile.
 function cast(s,k,aim){
  if(k!=='r')return a.cast(s,k,aim)
  assert(allowed(s))
  s.hand.splice(s.hand.indexOf(k),1)
  s.discard.push(k)
  s.e=Math.min(m.cap,s.e-1+m.payout)
  s.marks|=2
  if(!s.fired)s.charge=Math.min(a.cap,s.charge+1)
  if(s.b&&s.t===2){s.attended|=2;s.signer=1}
 }
 // Mirror policy(a,s,'never') and its tie breaks, adding the energy action at legal points.
 // Skip hidden piles in speculation. No draw action can occur in these variants.
 const branch=s=>({...s,life:s.life.slice(),sh:s.sh.slice(),fire:s.fire.slice(),
  recover:s.recover.slice(),discard:[],hand:s.hand.slice(),pile:[]})
 function plan(s){
  const h=sum(s.life),alive=a.indices(s),steps=[]
  let best=-Infinity,seq=[]
  function visit(x){
   const y=branch(x)
   a.resolve(y)
   const lost=h-sum(y.life),fallen=alive.filter(i=>!y.life[i]).length
   const rank=(y.boss?0:1000)+s.boss-y.boss+s.ward-y.ward+3*(y.burn-s.burn)
    +(-.85*lost-18*fallen+.5*sum(y.recover)+(y.weak?1:0)+(y.crystal ? .65 : 0))+.4*y.charge+.001*x.e
   if(rank>best){best=rank;seq=steps.slice()}
   if(!x.e||!x.boss)return
   function go(k,aim){
    const z=branch(x);cast(z,k,aim);steps.push([k,aim]);visit(z);steps.pop()
   }
   for(const k of x.hand){
    if(a.cost(k)>x.e||(k==='r'&&!allowed(x)))continue
    if(a.targeted(k))for(const i of alive)go(k,i)
    else go(k,0)
   }
   for(const i of alive)if(a.available(x,i))go('!'+i,0)
  }
  visit(s);return seq
 }
 return {...a,cast,plan,allowed}
}
for(const m of Object.values(variants)){
 const a=experiment(1,m)
 for(const e of [0,1,2,3,4]){
  const s=a.begin(1,keeperSeed(30001))
  Object.assign(s,{hand:['r','a'],discard:[],pile:a.deck.filter(k=>!['a','r'].includes(k)),e,charge:5,t:2})
  assert.equal(a.allowed(s),e>0&&e<=m.gate)
  if(!a.allowed(s)){assert.throws(()=>a.cast(s,'r'));continue}
  const before=structuredClone(s)
  a.cast(s,'r')
  assert.equal(s.e,e+m.payout-1)
  assert.equal(s.charge,6);assert.equal(s.boss,before.boss);assert(!s.plus)
  assert.equal(s.signer,1);assert.deepEqual(s.pile,before.pile)
  assert.deepEqual(s.hand,['a']);assert.deepEqual(s.discard,['r'])
  assert(!a.allowed(s));assert(a.available(s,1))
  a.cast(s,'!1',0);assert(!a.available(s,1))
  a.end(s);assert.equal(s.e,4);assert(!a.available(s,1))
 }
}
// Real starting hand with the four-card combination. No tricks with future draws.
{
 const a=experiment(0,variants.last)
 let s
 for(const seed of seeds){
  const x=a.begin(0,seed)
  if(['h','d','r','u'].every(k=>x.hand.includes(k))){s=x;console.error({seed,hand:x.hand});break}
 }
 assert(s&&!a.allowed(s))
 const trace=[]
 for(const k of ['h','d','r','u']){a.cast(s,k,0);trace.push(s.e)}
 assert.deepEqual(trace,[2,1,2,0])
 assert.equal(s.boss,54);assert(s.plus);assert.equal(s.charge,6)
 assert(!a.available(s,1))
}
console.log('fight,mode,n,wins,intact,turns,inHand,uses,spentOverFour,chargeTurnOne')
for(const [label,b,life] of [['Hydra',0,[48,32,28]],['Keeper',1,[40,31,27]],['stress',1,[22,16,14]],['KeeperII',1,[40,31,27]]]){
 for(const [mode,m] of Object.entries(variants)){
  const second=label==='KeeperII'
  if(second&&!['never','lastTwo','plus2'].includes(mode))continue
  const a=experiment(b,m,second?'+r':b?'+v':'')
  if(label==='stress'){a.life[1]=24;a.life[2]=21}
  let wins=0,intact=0,turns=0,inHand=0,uses=0,spentOverFour=0,charged=0
  for(const seed of seeds){
   const s=a.begin(b,b?keeperSeed(seed):seed,life)
   while(!over(s)){
    assert(s.turn<=40&&s.e===4)
    turns++;inHand+=Number(s.hand.includes('r'))
    const seq=a.plan(s)
    if(mode==='never'&&seed%10===0)assert.deepEqual(seq,policy(a,s,'never'))
    let spend=0
    for(const [k,i] of seq){
     if(k==='r')uses++
     else spend+=k.startsWith('!')?2:a.cost(k)
     a.cast(s,k,i)
     assert(s.e>=0&&s.e<=(m.cap??4))
    }
    if(spend>4)spentOverFour++
    if(s.turn===1&&s.charge===6)charged++
    if(!over(s))a.end(s)
   }
   wins+=Number(!s.boss);intact+=Number(!s.boss&&s.life.every(Boolean))
  }
  if(mode==='never'){
   const baseline=original.find(l=>l.startsWith((second?'Keeper,+r':label+','+(b?'+v':'base'))+',never,')).split(',')
   assert.deepEqual([wins,intact,turns,inHand],[4,7,10,11].map(i=>Number(baseline[i])))
  }
  assert(spentOverFour<=uses&&uses<=inHand)
  console.log([label,mode,seeds.length,wins,intact,turns,inHand,uses,spentOverFour,charged].join(','))
 }
}
