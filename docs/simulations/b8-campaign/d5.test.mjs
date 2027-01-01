import test from 'node:test'
import assert from 'node:assert/strict'
import {temporary,advice,copyCost} from './d5.mjs'
import {storyEntry} from './d4.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {initialBook} from './mastery.mjs'
import {campaign} from './campaign15.mjs'
test('temporary II is confined to the battle slots, including retries',()=>{
 const book=initialBook(),owned=Object.fromEntries(Object.entries(book.owned).map(([id,v])=>[id,{id,...v}]))
 const p={book,owned,hp:initialHealth(['hex']),slots:Object.values(owned),d4:{shield:12}}
 const before=structuredClone(p),info=storyEntry(p,9)
 assert.ok(info.temporary)
 for(let i=0;i<6;i++)assert.equal(temporary(p.slots,9,info).filter(x=>x.tier==='II').length,1)
 assert.deepEqual(p,before)
})
test('advice retains Hex and respects fallen healers',()=>{
 const hp=initialHealth(['hex','aurora','elixir']);hp.elixir.down=true
 const team=['ember','chronos','hex']
 assert.deepEqual(advice(hp,team,team),['ember','aurora','hex'])
})
test('copy penalty is limited to actual uninterrupted copies',()=>{
 const p={forces:[8,0,9]},s={scan:{left:1,copies:{nox:1}}}
 assert.deepEqual(copyCost(s,p).forces,[10,0,11])
 assert.equal(copyCost({...s,replaceCopy:true},p),p)
 for(const mod of [{left:2},{copies:{}},{broken:10}])assert.equal(copyCost({scan:{...s.scan,...mod}},p),p)
})
test('previously blocked route takes advice and reaches kitchen',()=>{
 const x=campaign(30004,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   d2:true,d3:true,relief:1,master:'mixed',stop:9,d4:{policy:'steady',powers:true,shield:12}})
 assert.ok(x.rows.some(r=>r.advice&&r.team.includes('hex')&&r.team.includes('elixir')))
 assert.ok(x.rows.at(-1).win)
})
