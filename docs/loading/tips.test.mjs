import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pick,catalog,screen} from './tips.mjs'
const bank=catalog(...['herne','pracovne'].map(n=>readFileSync(new URL(n+'.md',import.meta.url),'utf8')))
const full={wins:15,pairs:true,heroes:['hex','nox','aurora','volt','nexus','oracle','elixir']}
test('200 distinct short tips',()=>{
 assert.deepEqual(bank.map(x=>x.length),[100,100])
 assert.equal(new Set(bank.flat().map(x=>x.text)).size,200)
 assert.ok(bank.flat().every(x=>x.text.length<=110))
})
test('unseen before reuse, persistent history and restricted roster',()=>{
 let h
 for(let i=0;i<100;i++){
  const result=pick(bank,full,h)
  h=JSON.parse(JSON.stringify(result.history))
  assert.deepEqual(h.map(x=>x.length),[i+1,i+1])
 }
 const first=pick(bank,{wins:0},h)
 assert.equal(bank[0].find(x=>x.text===first.texts[0]).gate,0)
})
test('new unlocks precede recycled tips, no spoilers',()=>{
 let h
 for(let i=0;i<31;i++)h=pick(bank,{wins:0},h).history
 assert.equal(h[0].length,30)
 for(let i=0;i<5;i++){
  const sel=pick(bank,{wins:0,heroes:['hex']},h)
  assert.equal(bank[0].find(x=>x.text===sel.texts[0]).gate,'hex')
  h=sel.history
 }
})
test('no early click, autoplay or duplicate activation',async()=>{
 const b=new EventTarget(),root={querySelector:()=>b,querySelectorAll:()=>[{querySelector:()=>({})},{querySelector:()=>({})}]}
 let count=0
 screen(root,pick(bank,{}),Promise.resolve(),()=>count++)
 const click=()=>b.dispatchEvent(new Event('click'))
 click();await Promise.resolve();assert.equal(count,0)
 click();click();assert.equal(count,1)
})
