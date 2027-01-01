import {test} from 'node:test'
import assert from 'node:assert/strict'
import {livePressure} from './personality.mjs'
import {campaign} from './campaign15.mjs'
const p={force:10,forces:[10,0,10],phase:2}
test('C3 prices active targets only, leaves C2 independent',()=>{
 assert.deepEqual(livePressure(3,{},p,'').forces,[9,0,9])
 assert.equal(livePressure(3,{},p,'3a'),p)
 assert.deepEqual(livePressure(11,{},p,'').forces,[11,0,11])
 assert.deepEqual(livePressure(12,{scan:{left:1,broken:0}},p,'').forces,[13,0,13])
 assert.equal(livePressure(12,{scan:{left:1,broken:10}},p,''),p)
 assert.deepEqual(livePressure(13,{locks:['wall','watch']},p,'').forces,[12,0,12])
 assert.equal(livePressure(13,{locks:[]},p,''),p)
 assert.deepEqual(p.forces,[10,0,10])
})
test('Meeting protects the team that responds',()=>{
 assert.equal(livePressure(7,{},p,'7b').force,13)
 assert.equal(livePressure(7,{}, {...p,forces:[3,3,9]},'7b').force,10)
 assert.equal(livePressure(7,{},{...p,name:'Tichý súhlas',needed:1},'').force,15)
})
test('live campaign preserves kitchen gaps, D and the 15-boss route',()=>{
 const x=campaign(1,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,rewards:true})
 const wins=x.rows.filter(r=>r.win)
 assert.equal(wins.length,15)
 assert.deepEqual(wins.filter(r=>r.reward).map(r=>r.stage-1),[1,2,4,5,7,8,10,11,13,14])
 assert.ok(x.rows.every(r=>r.attempt||r.aid==='none'))
 assert.ok(wins.at(-1).phase3>0)
})
