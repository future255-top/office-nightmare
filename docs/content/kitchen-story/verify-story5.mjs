import test from 'node:test'
import assert from 'node:assert/strict'
import {storyAt,permitted} from './story5.mjs'
import {journal,begin,respond,nextText,archive} from './journal5.mjs'
import {route} from './route5.mjs'
import {map} from './learning-map.mjs'
import {notebook} from './clues4.mjs'
import {chapters} from './campaign.mjs'
import {bossBook} from './boss-guide.mjs'
import {manual} from './handbook.mjs'
import {main,at} from './reference4.mjs'
import {loadingBank} from './loading-guide.mjs'
import {readFileSync} from 'node:fs'
const tips=await main('docs/loading/tips.mjs')
const source=file=>readFileSync(new URL(at('main','docs/loading/'+file+'.md')),'utf8')
test('KS50 · 01 iba raz, potvrdená voľba čaká na kľúč a kamera na výhru',()=>{
 let s=journal('a')
 route(1,'Oracle',x=>{
  const e=x.event
  s=begin(s,x.seq,e);storyAt(s,x)
  while(nextText(s)){
   const t=nextText(s)
   if(e.phase==='02')assert.equal(e.rescued.length,0)
   if(t.id.startsWith('FREE-'))assert.equal(e.phase,'free'+e.rescued.length)
   if(t.id==='04b')assert.match(JSON.stringify(t.lines),/3\/3.*uzáver.*štít.*zápästie/)
   if(!s.known.includes('05b.K2')&&t.id!=='05b.K2')assert.ok(permitted(s,JSON.stringify(t.lines)))
   if(t.id==='05b.K2')assert.equal(e.phase,'free3')
   s=respond(s,t.status==='available'?'offer':'next')
  }
 },'room')
 assert.deepEqual(archive(s).slice(0,12),['01','02','02-choice','03a','03b','FREE-oracle','03c','04a','04b','FREE-elixir','05a','05b.K2'])
 const n=journal('b',s.profile)
 storyAt(n,{event:{phase:'01',stage:1}})
 assert.equal(nextText(n),null)
 assert.ok(!permitted(n,'Ember sa vrátila po Aegis.'))
 for(const t of map)assert.ok(permitted(n,JSON.stringify(t)))
 const before={stage:3,wins:2,unlocked:map.map(t=>t.id)}
 const pages=bossBook(chapters.slice(0,3).flatMap(({id:boss,stage})=>
  (stage===3?['met']:['met','won','exit']).map(type=>({source:'commit',type,boss,stage}))))
 assert.equal(pages.length,3)
 assert.ok(permitted(n,JSON.stringify([manual(before),pages])))
 for(const tip of loadingBank(tips,source('herne'),source('pracovne')).flat())assert.ok(permitted(n,tip.text))
 assert.ok(permitted(n,JSON.stringify(notebook({stage:2,seen:chapters.slice(0,2).map(x=>x.win.id)}))))
})
