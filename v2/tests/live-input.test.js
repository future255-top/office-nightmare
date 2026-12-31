import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dealt,context,action} from '../live/combat.mjs'
import {bindBoard,cardAt,handTap,takePending,queueEnd} from '../live/input.mjs'
import {bufferedScreen} from '../live/screen.mjs'
import {layout} from '../../docs/simulations/k25-hand.mjs'

function trial(){
 const run=dealt(),ui={run,ctx:context(run),key:null,ult:null,fx:null}
 const casts=[]
 const cast=(key,aim=0)=>{
  assert(!ui.fx,'only one active spell')
  const fx=action(ui.ctx,run.s,key,aim)
  if(!fx)return false
  casts.push([key,aim]);ui.fx=fx;ui.key=null;run.s=fx.after
  return true
 }
 const tap=(x,y,time=0)=>handTap(ui,cardAt(ui,time,x,y),x,y,cast)
 const finish=()=>{ui.fx=null;takePending(ui,cast)}
 return {ui,casts,cast,tap,finish}
}

test('A single tap selects a visible card during a spell, without casting or spending',()=>{
 const {ui,cast,tap,finish,casts}=trial()
 cast('a')
 const saved=JSON.stringify(ui.run)
 tap(604,815,.22)
 assert.equal(ui.key,'p')
 finish()
 assert.equal(ui.key,'p')
 assert.equal(JSON.stringify(ui.run),saved)
 assert.deepEqual(casts,[['a',0]])
 tap(830,230)
 assert.equal(ui.run.s.boss,69)
 assert.equal(ui.run.s.e,2)
})

test('Card then target during another animation resolves once at the end, not on selection',()=>{
 const {ui,cast,tap,finish,casts}=trial()
 cast('a')
 const saved=JSON.stringify(ui.run)
 tap(604,815,.46);tap(890,205,.49);tap(890,205,.5)
 assert.deepEqual(ui.next,{key:'p',aim:0})
 assert.equal(JSON.stringify(ui.run),saved)
 finish();finish()
 assert.equal(ui.next,null)
 assert.equal(ui.run.s.boss,69)
 assert.equal(ui.run.s.e,2)
 assert.deepEqual(casts,[['a',0],['p',0]])
})

test('A team card is a quick action and resolves without an artificial target',()=>{
 const {ui,cast,casts}=trial()
 const slot=layout(ui.run.s.hand)[4]
 assert.equal(cardAt(ui,0,slot.x,815),'r')
 handTap(ui,'r',slot.x,815,cast)
 assert.deepEqual(casts,[['r',0]])
 assert.equal(ui.run.s.e,5)
})

test('A quick team card can queue once behind an animation',()=>{
 const {ui,cast,finish,casts}=trial()
 cast('a')
 handTap(ui,'r',604,815,cast)
 assert.deepEqual(ui.next,{key:'r',aim:0})
 finish()
 assert.deepEqual(casts,[['a',0],['r',0]])
 assert.equal(ui.next,null)
})

test('End turn queues during an animation and repeated taps do not duplicate it',()=>{
 const {ui,cast,finish,casts}=trial()
 cast('a')
 assert.equal(queueEnd(ui),true)
 assert.deepEqual(ui.next,{key:'end',aim:0})
 assert.equal(queueEnd(ui),true)
 assert.equal(ui.next,null)
 assert.equal(queueEnd(ui),true)
 finish()
 assert.deepEqual(casts,[['a',0],['end',0]])
 assert.equal(ui.run.s.turn,2)
})

test('A queued choice can be replaced, cancelled or invalidated without touching the old target',()=>{
 for(const option of ['replace','cancel','fallen','victory','energy']){
  const {ui,cast,tap,finish,casts}=trial()
  cast('a');tap(604,815);tap(899,210)
  tap(759,815);tap(1245,418)
  assert.deepEqual(ui.next,{key:'v',aim:2})
  if(option==='cancel')tap(759,815)
  if(option==='fallen')ui.run.s.life[2]=0
  if(option==='victory')ui.run.s.boss=0
  if(option==='energy')ui.run.s.e=0
  finish()
  assert.equal(casts.length,option==='replace'?2:1,option)
  assert.equal(ui.next,null)
  if(option==='replace')assert.equal(ui.run.s.sh[2],8)
 }
})

test('Before a loan settles, selection follows the visible hand rather than a shifted slot',()=>{
 const {ui,cast,tap,finish}=trial()
 cast('r')
 const before=layout(ui.fx.before.hand),after=layout(ui.run.s.hand)
 const x=before[2].x-34
 assert.equal(cardAt(ui,.4,x,815),'v')
 assert.equal(cardAt(ui,2,x,815),'a')
 tap(x,815,.4)
 finish()
 assert.equal(ui.key,'v')
 for(const slot of after)for(const d of [-72,0,72])assert.equal(cardAt(ui,0,slot.x+d,815),slot.key)
})

test('Finger drift, synthetic click, cancellation, mouse and keyboard on the same board',()=>{
 const {ui}=trial(),calls=[],events={}
 const node={getBoundingClientRect:()=>({left:42,top:7,width:836,height:470.5}),
  addEventListener:(type,fn)=>events[type]=fn,setPointerCapture(){}}
 bindBoard(node,()=>({ui,t:0}),(...args)=>calls.push(args))
 function event(type,overrides={}){
  events[type]({clientX:416,clientY:414.5,pointerId:6,isPrimary:true,pointerType:'touch',
   timeStamp:100,detail:1,button:0,...overrides})
 }
 event('pointerdown');event('pointerup',{clientX:430});event('click',{timeStamp:160,clientX:430})
 assert.deepEqual(calls,[[748,815,'a']])
 event('pointerdown');event('pointercancel');event('pointerup');event('click')
 event('pointerdown');event('pointerup',{clientX:447});event('click',{clientX:447})
 assert.equal(calls.length,1)
 event('pointerdown',{pointerType:'mouse'});event('click',{pointerType:'mouse'})
 event('click',{detail:0})
 assert.equal(calls.length,3)
})

test('Moving a hand between pointer down and up retains the key seen by the player',()=>{
 const {ui,cast}=trial(),events={},calls=[]
 cast('r')
 const node={getBoundingClientRect:()=>({left:0,top:0,width:1672,height:941}),
  addEventListener:(type,fn)=>events[type]=fn}
 let t=.28
 bindBoard(node,()=>({ui,t}),(...args)=>calls.push(args))
 const e={clientX:802,clientY:815,pointerId:8,isPrimary:true,pointerType:'touch',timeStamp:1,button:0}
 events.pointerdown(e)
 t=2.1
 events.pointerup(e)
 assert.equal(calls[0][2],'v')
})

test('The visible board receives one complete copy per draw, preserving static areas while idle',()=>{
 const calls=[],options=[]
 const stub=()=>({width:1120,height:630,getContext(type,o){
  options.push(o)
  return {canvas:this,drawImage:(...a)=>calls.push(a)}
 }})
 const front=stub(),back=stub(),b=bufferedScreen(front,()=>back)
 assert.equal(b.draw.canvas,back)
 assert(options.every(o=>o.alpha===false&&o.desynchronized===false))
 assert.equal(calls.length,0)
 b.submit(false);b.submit(false);b.submit(true)
 assert.equal(calls.length,3)
 assert.deepEqual(calls[0],[back,0,0])
 assert.deepEqual(calls[1],[back,0,52,1120,341,0,52,1120,341])
 assert.deepEqual(calls[2],calls[0])
 b.draw.isContextLost=()=>true
 assert.throws(()=>b.submit(true))
 assert.equal(calls.length,3)
})
