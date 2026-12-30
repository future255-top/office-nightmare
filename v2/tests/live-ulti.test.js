import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dealt,context,action,selectionTarget} from '../live/combat.mjs'
import {cardAt,ultiTap} from '../live/input.mjs'

function trial(boss=0){
 const run=dealt(3)
 if(boss){run.prize='*u';run.s=context(run).begin(3)}
 const ui={run,ctx:context(run),key:null,info:null,ult:null,fx:null}
 run.s.charge=6
 const paid=[]
 function cast(k){
  const fx=action(ui.ctx,run.s,k)
  assert(fx)
  ui.fx=fx;ui.ult=null;run.s=fx.after;paid.push(k)
 }
 const tap=(x,y)=>ultiTap(ui,x,y,cast)
 return {ui,tap,paid}
}

test('Offensive ultimates only confirm on a boss, including when switching heroes',()=>{
 for(const b of [0,1])for(const i of [1,2]){
  const {ui,tap,paid}=trial(b),before=structuredClone(ui.run)
  tap(166,624)
  assert.equal(selectionTarget(ui),null)
  tap(830,195)
  tap(429,801)
  assert.equal(selectionTarget(ui),'team')
  tap(i===1?830:1241,816)
  assert.equal(selectionTarget(ui),'boss')
  assert.equal(cardAt(ui,0,825,816),undefined)
  tap(1515,859);tap(825,511);tap(48,383)
  assert.deepEqual(ui.run,before)
  tap(831,196);tap(831,196)
  assert.deepEqual(paid,['!'+i])
  assert.equal(ui.run.s.e,before.s.e-2)
  assert.equal(ui.run.s.fired,1<<i)
  assert.equal(ui.run.s.boss,before.s.boss-(i===1?14:12))
  assert.equal(selectionTarget(ui),null)
  ui.fx=null;tap(166,624)
  assert.equal(ui.ult,null)
 }
})
test('Team protection requires a living hero. Cancel, old button and boss never spend charge',()=>{
 const {ui,tap,paid}=trial()
 ui.run.s.life[1]=0
 tap(145,608);tap(818,813)
 assert.equal(ui.ult,-1)
 tap(420,801);tap(140,869)
 assert.equal(ui.ult,null)
 tap(157,604);tap(420,807)
 tap(834,212);tap(1515,859);tap(836,510)
 assert.deepEqual(paid,[])
 tap(1210,487)
 assert.deepEqual(paid,['!0'])
 assert.deepEqual(ui.run.s.sh,[8,0,8])
})
test('Availability is checked again on targeting, including after a charge or energy change',()=>{
 for(const k of ['e','charge','fired']){
  const {ui,tap,paid}=trial()
  tap(170,600);tap(860,820)
  ui.run.s[k]=k==='fired'?true:1
  tap(831,211)
  assert.equal(ui.ult,null)
  assert.deepEqual(paid,[])
 }
})
