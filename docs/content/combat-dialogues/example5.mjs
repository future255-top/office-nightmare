// Headless example using only confirmed B11 writes. Nothing is written to the game.
import assert from 'node:assert/strict'
import {dependencies} from './route5.mjs'
import {readCommit,config5} from './encounter5.mjs'
import {session5} from './session5.mjs'
const {p,through,memory,starters,winLines}=await dependencies(process.argv[2])
const setup=through(0,'Elixir'),db=memory(setup)
let state=p.confirmInbox(db,setup,starters)
const input={source:'commit',stage:3}
const entry=readCommit(p,db,{...input,state})
const cfg=config5(entry,{run:'example-1',timing:'salient',seed:47})
const profile='demo',line=winLines[0],mid=Math.floor(line.length/2)
let g=session5(cfg,{profile})
function consume(r){
 const a=g.accept(r)
 assert.ok(a)
 let item
 while((item=g.offer(a.view))){
  const {token,line}=item
  console.log(a.view.turn,line.speaker,line.text)
  assert.ok(g.ack(token,a.view))
 }
}
consume(entry)
for(const [i,move] of line.entries()){
 const prior=state
 state=p.commitInbox(db,prior,move)
 const r=readCommit(p,db,{...input,prior,state,move})
 consume(r)
 if(i+1===mid){
  // The host normally supplies a durable revision. Exact primary bytes suffice in this demo.
  const snapshot=JSON.stringify(g.save(db.getItem(p.checkpoint)))
  state=p.readSave(db)
  const saved=JSON.parse(snapshot)
  g=session5(cfg,{profile,saved,revision:db.getItem(p.checkpoint)})
  assert.ok(g)
  assert.equal(g.accept(r),null)
  assert.equal(g.status().seq,mid+1)
  console.log('Obnovené po kroku',mid,'z',line.length)
 }
}
assert.equal(state.phase,'free3')
assert.deepEqual(p.readSave(db),state)
console.log('PASS',state.phase,g.heard().used.length)
