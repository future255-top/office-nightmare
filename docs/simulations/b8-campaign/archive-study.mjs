import {prototype} from './prototypes.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {initial,prefix,order,play,advance} from './length.mjs'
import {archivist} from './archivist.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const refs=JSON.parse(readFileSync(new URL('length.json',import.meta.url)))
const id='Archivist',rows=[]
function trial(initialState,seed,reward){
 const m=archivist(seed,reward)
 const stats={offers:[0,0,0],breaks:[0,0,0],rests:0,extra:0}
 const index=s=>['damage','shield','team'].indexOf(s.seal.kind)
 function observe(s,move,n){
  if(move[0]==='end'&&n.outcome==='active'){
   if(n.seal)stats.offers[index(n)]++
   if(n.rest){
    assert(!n.seal)
    stats.rests++
    assert.equal(n.heroes.hand.length,Math.min(6,3*n.heroes.team.filter(t=>t.hp).length))
    stats.extra+=Number(n.heroes.hand.length===6)
   }
  }else if(n.broken>s.broken)stats.breaks[index(s)]++
 }
 const r=play(m.start(structuredClone(initialState)),id,'average',m,observe)
 assert(!r.stalled&&stats.rests<=1)
 return {...stats,win:r.win,turns:r.turns}
}
for(const seed of new Set(refs.map(r=>r.seed)))for(const rescue of FIRST_RESCUES){
 const start=prefix(seed,rescue)
 for(const rotate of [false,true]){
  const p=structuredClone(start)
  assert(advance(p,'Firewall',8,rotate)&&advance(p,8,9,rotate))
  p.hp=initialHealth(p.route)
  const team=order(p,rotate,0),s=initial(p,id,team,p.slots)
  const ref=refs.find(r=>r.n===15&&r.seed===seed&&r.rotate===rotate&&r.rescue===rescue).fights.find(x=>x[0]===id)
  const old=play(structuredClone(s),id,'average')
  assert.deepEqual([old.turns,+old.win],ref.slice(1,3))
  const fixed=play(structuredClone(s),id,"average",prototype(id,0))
  const key=seed*997+FIRST_RESCUES.indexOf(rescue)
  const c=trial(s,key,true),control=trial(s,key,false)
  if(!c.rests)assert.deepEqual(c,control)
  rows.push({seed,rescue,rotate,historical:old.win,old:fixed.win,oldTurns:fixed.turns,...c,without:control.win})
 }
}
console.log(JSON.stringify(rows))
