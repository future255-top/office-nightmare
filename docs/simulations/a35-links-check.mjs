import assert from 'node:assert/strict'
import {companions,contributions,connect,source} from './a35-links.mjs'
import {current} from './a35-spell.mjs'
import {arena} from './k212d-lab.mjs'
import {plan} from './a35-action.mjs'
import {visualFormation} from '../../v2/src/game/visual-formation.js'
const roster=['aegis','ember','elixir','oracle','hex','aurora','volt','nexus','nox']
assert.deepEqual(new Set(companions),new Set(roster))
function orders([a,b,c]){return [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]]}
let pairs=0,cases=0,rays=0
const at=[804,243],scale=.875
for(const [i,x] of roster.entries())for(const y of roster.slice(i+1)){
 pairs++
 const trios=orders(['chronos',x,y]).map(Object.freeze)
 for(const team of trios)for(const screen of trios)for(let marks=0;marks<8;marks++){
  // Synthetic pose sockets test the geometry contract, not unreleased character artwork.
  const played=[x,y].filter(id=>marks&(1<<team.indexOf(id)))
  const links=connect(team,marks,screen)
  assert.deepEqual(links.map(l=>l.id),screen.filter(id=>played.includes(id)))
  assert.equal(new Set(links.map(l=>l.side)).size,played.length)
  assert.equal(new Set(links.map(l=>l.glow)).size,played.length)
  const pose=Object.fromEntries(screen.map((id,j)=>[id,{channel:[450+360*j,401-j*3]}]))
  for(const [j,link] of links.entries()){
   const side=played.length===2?2*j-1:Math.sign(screen.indexOf(link.id)-screen.indexOf('chronos'))
   assert.equal(link.side,side)
   const start=pose[link.id].channel
   const f=current(pose,at,link,scale)
   assert.deepEqual(f(0),start)
   assert.deepEqual(f(1),[at[0]+123*scale*side,at[1]])
   assert(f(.5).every(Number.isFinite))
   const moved=[start[0]+5,start[1]-2]
   pose[link.id].channel=moved
   assert.deepEqual(current(pose,at,link,scale)(0),moved)
   const missing={...pose,[link.id]:undefined}
   assert.equal(current(missing,at,link,scale),null)
   rays++
  }
  cases++
 }
}
assert.deepEqual([pairs,cases,rays],[36,10368,10368])
const initial=['aegis','chronos','ember']
assert.deepEqual(source({aegis:{palmR:[0,0]}},'aegis'),[0,0])
assert.deepEqual(source({ember:{palmL:[5,9]}},'ember'),[5,9])
for(const id of roster.filter(id=>id!=='ember')){
 assert.equal(source({ember:{palmL:[5,9]}},id),null)
 assert.equal(source({[id]:{channel:[NaN,3]}},id),null)
}
for(const ids of [['aegis','ember','elixir'],['aegis','chronos','aegis'],['aegis','chronos','?']])
 assert.throws(()=>contributions(ids,7))
assert.throws(()=>connect(initial,7,['aegis','chronos','elixir']))
// Compare the numeric K2 slots and the real four-hero visual sort, including Elixir.
let lab=0
for(const team of [0,1,3]){
 const ctx=arena(team,'normal','-',1,'cap5',1,3)
 const ids=ctx.a.slots.map(i=>[...initial,'elixir'][i])
 const formation=visualFormation(ids.map(id=>({id}))).map(h=>h.id)
 for(let marks=0;marks<8;marks++){
  const s={...ctx.begin(7),marks,charge:6}
  const shot=plan(ctx,s,formation)
  assert.equal(shot.raw,14+4*shot.links.length)
  assert.equal(shot.raw,14+4*ctx.a.allies(s))
  assert.deepEqual(new Set(shot.links.map(l=>l.id)),new Set(shot.contributors))
  assert.equal(shot.next.boss,s.boss-shot.raw)
  lab++
 }
}
console.log({pairs,cases,rays,lab})
