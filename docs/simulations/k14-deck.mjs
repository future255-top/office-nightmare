/*
 * K1.4, isolated tabletop simulation. Run with Node. No game imports, writes or deployment.
 * Symbols: v personal shield, g group shield, d 6, a 9/8, r draw,
 * u cash burn, w weaken, h apply burn, p conditional counterattack.
 */
import assert from 'node:assert/strict'
// Same rules and policies as K1.3. Keep the older test frozen for reproducibility.
// Old/new profiles use the same seeds. An independent seed range is also supported.
const values = {
 base: {a:9,d:6,p:4,u:10,h:6,reflect:3},
 k14:  {a:8,d:6,p:3,u:10,h:4,reflect:4}
}
import { makeArena } from './k14-arena.mjs'
let power, deck, cost, owner, life, total, begin, announce, effect, resolve, fight
function checks(){
 const old=power===values.base
 const free=begin(0,42)
 const expected=[[35,32,28],[27,24,20],[27,24,20],[14,24,20],[6,16,12],[6,16,12]]
 for(const team of expected){
  announce(free);free.discard.push(...free.hand);free.hand=[]
  resolve(free);assert.deepEqual(free.life,team)
 }
 for(const hp of [17,18]){
  const h=begin(0,7);h.turn=2;announce(h);h.boss-=hp;resolve(h)
  assert.equal(h.ward,hp===18?0:11)
 }
 const z=begin(1,8);z.turn=1;z.prev=0;z.boss=56;announce(z)
 assert.equal(z.base,12);assert.deepEqual(z.target,[1]);z.e=0;resolve(z);assert.equal(z.life[1],14)
 const a=begin(0,2);a.turn=2;announce(a);effect(a,'w',0);resolve(a);assert(a.weak)
 announce(a);resolve(a);assert(!a.weak);assert.equal(a.life[0],38)
 const h=begin(0,9);h.ward=11;h.burn=1;announce(h);effect(h,'a',0);resolve(h)
 assert.equal(h.boss,80-power.h);assert.equal(h.ward,11-power.a)
 const f=begin(0,5); f.life[0]=0;f.discard=f.discard.filter(c=>owner(c)!==0);announce(f)
 assert(f.hand.every(c=>owner(c)!==0));assert.deepEqual(f.target,[1])
 for(const [b,t,seq,expected] of [[0,0,'gv',0],[0,1,'gw',0],[1,1,'',9],[1,1,'v',7],[1,1,'w',12],[1,2,'gw',3]]){
  const s=begin(b,1);s.turn=t;announce(s)
  if(b&&t===1)s.e=1
  for(const c of seq)effect(s,c,s.target[0])
  resolve(s)
  assert.equal(108-total(s.life),expected)
 }
 for(const [seq,hp,ward,burn] of (old?[['hu',58,0,0],['uh',64,11,1],['adp',61,0,0]]:[['hu',62,0,0],['uh',66,11,1],['adp',63,11,0],['au',62,0,0],['adh',62,0,1],['dpu',61,0,0]])){
  const s=begin(0,1);s.turn=2;announce(s)
  for(const c of seq)effect(s,c,0)
  resolve(s);assert.deepEqual([s.boss,s.ward,s.burn],[hp,ward,burn])
 }
 const s=begin(1,1);s.boss=57;announce(s);effect(s,'a',0);resolve(s)
 assert.equal(s.life[0],33);announce(s)
 assert.deepEqual([s.base,...s.target],[12,1])
 const x=begin(0,1);x.boss=power.h;x.burn=1;announce(x);resolve(x);assert.deepEqual([x.boss,total(x.life)],[0,108])
 const y=begin(0,9);y.turn=1;announce(y)
 for(const c of 'gwp')effect(y,c,1)
 resolve(y);assert.equal(y.boss,old?67:65)
 assert.deepEqual([0,1,2].map(i=>deck.filter(k=>owner(k)===i).join('')),['vgd','aru','whp'])
 assert.deepEqual(fight(1,15,'plan'),fight(1,15,'plan'))
}
function hands(){
 // All hands of 5, before any extra draw, in Hydra turn 3.
 let wins=[],paths=new Set(),n=0
 for(let mask=0;mask<512;mask++){
  const hand=deck.filter((_,idx)=>mask&(1<<idx))
  if(hand.length!==5)continue
  n++
  let ok=false
  for(let sub=1;sub<32;sub++){
   const seq=hand.filter((_,idx)=>sub&(1<<idx))
   if(seq.some(k=>'vgwr'.includes(k))||total(seq.map(cost))>4)continue
   const x=begin(0,1);x.turn=2;announce(x)
   if(seq.includes('u')&&seq.includes('h'))seq.reverse()
   for(const c of seq)effect(x,c,0)
   resolve(x)
   if(x.interrupted){ok=true;paths.add(seq.join(''))}
  }
  if(ok)wins.push(hand)
 }
 const minimal=[...paths].filter(path=>![...paths].some(other=>other.length<path.length&&[...other].every(c=>path.includes(c))))
 for(const k of deck)assert(wins.some(hand=>!hand.includes(k)))
 assert.equal(n,126);assert.equal(wins.length,power===values.k14?71:83)
 if(power===values.k14)assert.equal(minimal.length,4)
 return {n,wins:wins.length,minimal}
}
function replies(){
 // All 126 sets, no redraw or carried effects. Keep every hero alive.
 // A hand without Aegis cards is a coverage check, not a substitute roster.
 const rows=[]
 for(const [b,t,phase] of [[0,0,1],[0,1,1],[1,0,1],[1,1,1],[1,2,1],[1,0,2],[1,1,2],[1,2,2]]){
  const losses=[],noAegis=[]
  let reflectAll=0
  for(let mask=0;mask<512;mask++){
   const hand=deck.filter((_,idx)=>mask&(1<<idx))
   if(hand.length!==5)continue
   let min=Infinity,fullReturn=false
   for(let sub=0;sub<32;sub++){
    const seq=hand.filter((_,idx)=>sub&(1<<idx))
    if(seq.some(k=>!'vgwp'.includes(k))||total(seq.map(cost))>4)continue
    for(const aim of seq.includes('v')?[0,1,2]:[0]){
     const x=begin(b,1)
     x.turn=t
     if(phase===2)x.boss=56
     if(b&&t===1)x.prev=0
     announce(x)
     for(const c of seq)effect(x,c,aim)
     resolve(x)
     const lost=108-total(x.life)
     min=Math.min(min,lost)
     if(!lost&&x.target.length===3&&x.before-x.boss===15)fullReturn=true
    }
   }
   losses.push(min)
   if(hand.every(c=>owner(c)!==0))noAegis.push(min)
   if(fullReturn)reflectAll++
  }
  assert.equal(losses.length,126);assert.equal(noAegis.length,6)
  rows.push({b,t,phase,perfect:losses.filter(x=>x===0).length,best:Math.min(...losses),reflectAll,noAegis})
 }
 assert.equal(rows[1].perfect,35)
 assert.equal(rows[1].reflectAll,15)
 assert.deepEqual(rows[1].noAegis.slice().sort((a,b)=>a-b),[15,15,15,15,15,24])
 return rows
}
const N=Number(process.argv[2]||5000),offset=Number(process.argv[3]||0)
assert(Number.isInteger(N)&&N>0&&Number.isInteger(offset)&&offset>=0)
for(const profile of ['base','k14']){
 power=values[profile]
 ;({deck,cost,owner,life,total,begin,announce,effect,resolve,fight}=makeArena({power}))
 checks()
 console.error(profile,hands())
 if(profile==='k14')console.error(JSON.stringify(replies()))
 for(const b of [0,1])for(const kind of ['first','blind','rush','plan']){
 let r=Array.from({length:N},(_,i)=>fight(b,i+1+offset,kind)),wins=r.filter(x=>x.win),turns=wins.map(x=>x.turns).sort((a,b)=>a-b)
 const sum=(f,a=r)=>total(a.map(x=>Number(x[f])))
 const q=t=>turns[Math.floor(t*turns.length)]
 let w=wins.length
 console.log(JSON.stringify({profile,b,kind,N,w,full:sum('intact',wins),avgT:+(sum('turns',wins)/w).toFixed(2),turns:[q(.1),q(.5),q(.9)],hp:+(sum('health',wins)/w).toFixed(1),target:wins.filter(x=>x.turns>=4+b&&x.turns<=6+b).length,...(b?{overtime:sum('overtime'),empty:sum('empty')}:{gates:sum('gates'),stops:sum('stops')})}))
 }
}
