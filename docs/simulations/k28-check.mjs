import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {routes} from './k28-run.mjs'
import {observe} from './k28-trace.mjs'
import {sum} from './k15-rules.mjs'
import {keeperSeed,entry} from './k16-match.mjs'
import {setup,preview as chronos} from './k21-cards.mjs'
import {preview as aegis} from './k22-cards.mjs'
import {preview as ember} from './k23-cards.mjs'
import {preview as elixir} from './k24-cards.mjs'
import {byKey,collection} from './k25-collection.mjs'
import {snapshot,drawRow,W,H} from './k25-hand.mjs'
import {preview as ulti,gauge} from './k26-ulti.mjs'
import {open,victory,keeper,act} from './k27-rewards.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const totals={fights:0,turns:0,casts:0,ultis:0,previews:0,one:0,two:0,three:0,
 fullBlock:0,plus:0,ignited:0,mended:0,remembered:0,redirect:0,interrupted:0,fireKill:0}
const spells=new Set(),supers=new Set(),bossMoves=new Set(),modes=new Set()
function verifyCast(a,s,x,k,aim){
 const special=k[0]==='!',slot=special?+k[1]:a.owner(k),hero=a.slots[slot]
 const cost=special?2:a.cost(k)
 assert(s.life[slot]>0&&x.e===s.e-cost&&x.e>=0)
 assert.equal(x.charge,special||s.fired?0:Math.min(6,s.charge+cost))
 assert.equal(x.fired,special?1<<slot:s.fired)
 assert.equal(x.fire.length,x.burn)
 assert(x.fire.length<=4&&x.fire.every(n=>n===4||n===5))
 if(s.b&&s.t===2)assert.equal(x.signer,slot)
 if(!s.plus&&x.plus)totals.plus++
 if(!s.ignited&&x.ignited)totals.ignited++
 if(s.mended<0&&x.mended>=0)totals.mended++
 assert.equal(x.plus,s.plus||(!special&&hero===1&&x.e===0))
 const before=structuredClone(s),after=structuredClone(x)
 a.resolve(after)
 if(special){
  assert(!s.fired&&s.charge===6)
  const p=ulti(a,s,slot)
  assert.deepEqual([p.after,p.team,p.hit,p.shield,p.heal,p.stillBurning],
   [after.boss,sum(after.life)-sum(s.life),s.boss-x.boss,x.sh.map((n,j)=>n-s.sh[j]),
    x.life.map((n,j)=>n-s.life[j]),after.fire])
  if(hero===1)assert.equal(s.boss-x.boss+s.ward-x.ward,Math.min(s.ward+s.boss,14+4*a.allies(s)))
  supers.add(hero);totals.ultis++
 }else{
  const c=byKey.get(a.active(k))
  assert.equal(c.cost,cost)
  const p=[aegis,chronos,ember,elixir][hero](a,s,k,aim)
  assert.equal(p.id,c.id)
  assert.equal(p.damage,s.boss-x.boss)
  assert.equal(p.charge,x.charge)
  if(hero===1)assert.equal(p.cards,x.hand.length-s.hand.length+1)
  else{
   assert.equal(p.remaining,after.boss)
   assert.deepEqual(p.loss,x.life.map((n,j)=>n-after.life[j]))
  }
  spells.add(c.key+(a.up(k)?'II':''))
 }
 assert.deepEqual(before,s)
 totals.casts++;totals.previews++
}
// Recalculate the boss's response from the announced phase, actual shields and queued fire.
// Do not use intent() or resolve() to derive these expected amounts.
function verifyEnd(a,start,next,s,result){
 if(!s){assert.equal(next.boss,0);return}
 const {life,sh,b,t}=s
 const alive=life.map((n,i)=>n?i:-1).filter(i=>i>=0)
 const tick=Math.min(s.boss,s.fire.length?s.fire[0]+Number(!s.ignited&&life[a.slots.indexOf(2)]>0):0)
 assert.equal(result.tick,tick)
 if(tick===s.boss){
  assert.deepEqual(next.life,life);assert.deepEqual(result.target,[])
  assert.equal(next.boss,0);totals.fireKill++;return
 }
 const late=b&&start.boss<=68?3:0
 const highest=alive.slice().sort((i,j)=>start.life[j]-start.life[i]||i-j)
 const weak=s.weak?(a.up('w')?4:3):0
 if(!b&&t===2){
  const stop=s.before-s.boss+tick>=18
  assert.equal(next.ward,stop?s.ward:Math.max(s.ward,11))
  assert.equal(next.weak,s.weak)
  assert.deepEqual(result.target,[])
  assert.equal(next.boss,s.boss-tick)
  totals.interrupted+=Number(stop)
  return
 }
 const group=b?(t===2||(t===1&&s.e===0)):t===1
 const original=b&&t===1?(highest.find(i=>i!==s.prev)??highest[0]):highest[0]
 const single=s.guard?a.slots.indexOf(0):original
 const targets=group?alive:[single]
 if(!group&&original!==single)totals.redirect++
 if(b&&t===0)assert.equal(next.prev,single)
 assert.deepEqual(result.target,targets)
 const base=b?[15,s.e?9:5,8][t]+late:[13,8][t]
 const hp=life.slice()
 let blocks=0,absorbed=0
 for(const i of targets){
  const n=base-weak+(b&&t===2&&s.signer===i?8:0)
  assert.equal(result.forces[i],n)
  blocks+=Number(n>0&&n<=sh[i])
  absorbed+=Math.min(n,sh[i])
  hp[i]=Math.max(0,hp[i]-Math.max(0,n-sh[i]))
 }
 const echo=s.echo?blocks*4:0,reflect=s.reflect?Math.min(8,Math.floor(absorbed/2)):0
 assert.deepEqual([result.echo,result.reflected],[echo,reflect])
 assert.equal(next.boss,Math.max(0,s.boss-tick-Math.max(0,echo+reflect-s.ward)))
 assert.equal(next.ward,Math.max(0,s.ward-echo-reflect))
 totals.fullBlock+=blocks
 const ongoing=next.boss>0&&sum(hp)>0
 const restored=hp.map((n,i)=>ongoing&&n?Math.min(n+s.recover[i],a.life[i]):n)
 assert.deepEqual(next.life,restored)
 if(ongoing){
  const shield=hp.map((n,i)=>Number(!!n&&!!blocks&&a.slots[i]===0))
  assert.deepEqual(next.sh,shield);totals.remembered+=sum(shield)
  assert(!next.weak)
 }
}
function check(a,b,seed,kind,hp){
 totals.fights++
 return observe(a,b,seed,kind,hp,{
  turn(s){
   totals.turns++
   bossMoves.add([b,s.t,Number(!!s.late)].join(':'))
   const live=a.indices(s).length
   const view=snapshot(a,s)
   assert.equal(view.keys.length,Math.min(5,live*3))
   totals[['','one','two','three'][live]]++
   assert.equal(s.e,4)
   if(b)assert.equal(s.late,s.boss<=68)
   modes.add(gauge(a,s).mode)
  },
  action(before,s,k,i){
   verifyCast(a,before,s,k,i)
   assert(snapshot(a,s).keys.length<=7)
   modes.add(gauge(a,s).mode)
  },
  finish(start,moves,next,pre,res){verifyEnd(a,start,next,pre,res)}
 })
}
const paid=routes().filter(r=>r.prize!=='none')
for(const kind of ['first','greedy','plan']){
 const intro=setup()
 for(let seed=71001;seed<=71008;seed++){
  const z=check(intro,0,seed,kind,intro.life)
  assert(z.win)
  for(const {a,team} of paid)check(a,1,keeperSeed(seed),kind,entry(z.life,'half',team))
 }
}
assert.equal(spells.size,28)
assert.equal(supers.size,4)
assert.equal(bossMoves.size,9)
assert.equal(modes.size,5)
for(const [k,n] of Object.entries(totals))assert(n>0,k)
// Regression from deal 13. At the start of Keeper turn 7, Ember is down.
const initial=open(victory(13)),claim=act(act(initial,'select','v'),'confirm')
const {a,state}=keeper(claim)
let saved
observe(a,1,keeperSeed(13),'greedy',state.life,{turn(s){if(s.turn===7)saved=structuredClone(s)}})
assert.deepEqual(saved.life,[6,15,0])
const row=snapshot(a,saved)
assert.deepEqual(row.upgraded,['v'])
assert.equal(row.keys.length+row.stock+row.discard,6)
const stale=structuredClone(saved);stale.pile[0]='w'
assert.throws(()=>snapshot(a,stale))
const duplicate=structuredClone(saved);duplicate.pile[0]=duplicate.hand[0]
assert.throws(()=>snapshot(a,duplicate))
// The next hand must display the actual purchased tier, not only simulate its effect.
const set=await collection()
assert.equal(set.upgraded.size,12)
const pixels=state=>{
 const f=createCanvas(W,H),g=f.getContext('2d')
 drawRow(g,set,state)
 return Buffer.from(g.getImageData(0,704,W,H-704).data)
}
assert(!pixels(row).equals(pixels({...row,upgraded:[]})))
console.log(JSON.stringify({totals,versions:spells.size,ultis:supers.size,bossMoves:bossMoves.size,modes:[...modes]}))
