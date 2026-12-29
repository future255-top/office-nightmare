// Reverse a whole played sequence on the same initial state. No card substitution,
// draws, changed target, incomplete play or unaffordable ultimate is counted.
import assert from 'node:assert/strict'
import {isDeepStrictEqual as equal} from 'node:util'
import {observe} from './k28-trace.mjs'
import {setup} from './k22-cards.mjs'
import {over} from './k15-rules.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {ranges,size} from './k28-run.mjs'
function outcome(a,start,steps){
 const s=structuredClone(start)
 for(const [k,i] of steps){
  if(over(s))return null
  if(k.startsWith('!')&&!a.available(s,Number(k[1])))return null
  a.cast(s,k,i)
 }
 const signer=s.signer
 if(!over(s))a.resolve(s)
 return {life:s.life,boss:s.boss,signer,ward:s.ward}
}
function study(a,b,seed,hp,counts){
 let consequences=0,ko=0
 const result=observe(a,b,seed,'plan',hp,{finish(start,moves){
  counts.turns++
  if(moves.length<2||moves.some(([k])=>a.active(k)==='r'))return
  const p=outcome(a,start,moves),q=outcome(a,start,moves.slice().reverse())
  if(!q)return
  counts.tested++
  const team=!equal(p.life,q.life),hit=p.boss!==q.boss,fall=!equal(p.life.map(Boolean),q.life.map(Boolean))
  if(team||hit){counts.changed++;consequences++}
  if(!team&&Math.abs(p.boss-q.boss)===1&&p.boss&&q.boss)counts.onlyOne++
  if(team||Math.abs(p.boss-q.boss)>=4||Boolean(p.boss)!==Boolean(q.boss))counts.tactical++
  if(fall&&start.t===2&&b&&p.signer!==q.signer)counts.signatureKO++
  if(hit)counts.bossHP++
  if(team)counts.partyHP++
  if(Boolean(p.boss)!==Boolean(q.boss))counts.lethal++
  if(fall){
   counts.knockout++;ko++
   if(!counts.example&&b&&start.t===2&&!moves.some(([k])=>k.startsWith('!'))&&
      p.life.every(Boolean)&&p.boss===q.boss&&p.boss>0&&p.signer!==q.signer)
    counts.example={seed,turn:start.turn,hp:start.life,boss:start.boss,sh:start.sh,moves,p,q}
  }
 }})
 counts.fights++;counts.wins+=Number(result.win)
 counts.fightsChanged+=Number(consequences>0);counts.fightsKO+=Number(ko>0)
 return result
}
const empty=()=>({turns:0,tested:0,changed:0,onlyOne:0,tactical:0,signatureKO:0,partyHP:0,bossHP:0,lethal:0,knockout:0,fights:0,wins:0,fightsChanged:0,fightsKO:0})
const hydra=empty(),keeper=empty()
const first=setup(),next=setup({prize:'+v'})
for(const base of ranges)for(let seed=base+1;seed<=base+size;seed++){
 const z=study(first,0,seed,first.life,hydra)
 assert(z.win)
 const found=!!keeper.example
 study(next,1,keeperSeed(seed),entry(z.life,'half',0),keeper)
 if(!found&&keeper.example)keeper.example.sourceSeed=seed
}
assert.equal(hydra.wins,500);assert.equal(keeper.wins,499)
assert(keeper.example)
console.log(JSON.stringify({hydra,keeper},null,2))
