// Run with the same build dependencies as live/check.mjs. No drawing APIs on the client.
import assert from 'node:assert/strict'
import {imageBoard} from './images.mjs'
import {cards,dealt,context,action,finish,prize,advance} from './combat.mjs'
import {artwork} from './boot.mjs'
cards()
class Element{
 constructor(){this.style={setProperty(){}};this.classList={add(){}};this.nodes=[]}
 append(node){this.nodes.push(node)}
 replaceChildren(){this.nodes=[]}
 cloneNode(){return new Element()}
 setAttribute(k,v){assert(v);this[k]=v}
 walk(){return [this,...this.nodes.flatMap(n=>n.walk())]}
}
const root=new Element()
globalThis.document={createElementNS(ns,type){assert(['svg','text'].includes(type));return new Element()},createElement(type){assert.equal(type,'div');return new Element()}}
const art=Object.fromEntries(Object.keys(artwork.images).map(k=>[k,{...new Element(),naturalWidth:1672,naturalHeight:941,cloneNode:()=>new Element()}]))
const paint=imageBoard(root,art)
let seq=0
function frame(run,opt={}){
 const ui={run,ctx:context(run),key:null,info:null,seq:++seq,ult:null,fx:null,...opt}
 const saved=JSON.stringify(run)
 paint(ui,0)
 if(ui.fx)paint(ui,ui.fx.at+.01)
 assert.equal(JSON.stringify(run),saved)
 const nodes=root.walk()
 assert(nodes.length>12)
 for(const n of nodes)for(const value of Object.values(n.style))assert(!/NaN|Infinity/.test(value))
 return nodes.filter(n=>n['aria-label']).length
}
for(let seed=1;seed<=20;seed++){
 const r=dealt(seed)
 assert.equal(frame(r),5)
 for(const key of r.s.hand){
  frame(r,{key})
  const fx=action(context(r),r.s,key,1)
  frame({...r,s:fx.after},{fx})
 }
 r.s.charge=6
 for(let i=0;i<3;i++){
  frame(r,{ult:i})
  const fx=action(context(r),r.s,'!'+i)
  frame({...r,s:fx.after},{fx})
 }
 r.s.boss=0;finish(r)
 assert.equal(frame(r),4)
 const initial=r.reward
 for(const [page,list] of prize.pages(initial).entries())for(const key of list){
  let t=prize.act({...initial,page},'select',key);frame({...r,reward:t})
  if(!prize.preview(t)){
   t=prize.act(t,'replace');frame({...r,reward:t})
   t=prize.act(t,'remove',prize.candidates(t).find(c=>!c.locked).key)
   frame({...r,reward:t})
  }
  t=prize.act(t,'confirm')
  assert.equal(frame({...r,reward:t}),9)
  assert.equal(frame(advance({...r,reward:t})),5)
 }
}
import {samples} from './bake-spells.mjs'
for(const [ctx,fx] of samples()){
 const run={team:[0,1,2,3].find(i=>prize.active({team:i}).join()===ctx.a.slots.join()),s:fx.after}
 frame(run,{ctx,fx})
 frame(run,{ctx,ult:fx.owner})
}
console.log('Native image state checks',seq)
