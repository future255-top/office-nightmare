import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {catalog,startDialogue} from './dialogue.mjs'
import {bosses} from './roster.mjs'
test('BD10 · stable BD9 IDs, no near copies, no early attribution',()=>{
 const old=catalog.filter(x=>['hero','boss','pair','architect','story'].includes(x.kind))
 const lines=old.flatMap(x=>x.lines)
 assert.equal(lines.length,1189)
 assert.equal(createHash('sha256').update(lines.map(l=>l.id).sort().join('\n')).digest('hex'),
  'fbf5dd27601d8ae4a65edd2ac925503f44b5f2350c0b959eb4089bcde488849b')
 const tokens=lines.map(l=>[...new Set(l.text.toLowerCase().match(/\p{L}+/gu))])
 for(let i=0;i<lines.length;i++){
  const a=tokens[i]
  for(let j=0;j<i;j++){
   const b=tokens[j]
   let common=0
   for(const word of a)if(b.includes(word))common++
   if(common>=3&&2*common/(a.length+b.length)>=.74)assert.fail(lines[i].id+' / '+lines[j].id)
  }
 }
 for(const g of old)for(const l of g.lines)
  if(/Architekt/u.test(l.text))assert.ok(['replica','admin'].includes(g.boss)&&g.event==='defeated')
})
test('BD10 · loss and knockout suppress queued victories, threats and stale actors',()=>{
 for(const boss of bosses){
  const party=['aegis','chronos','ember'],d=startDialogue({boss,party,seed:1,battleId:'q'})
  const f={seq:1,battleId:'q',phase:1,turn:1,alive:['ember'],events:[
   {type:'defeated'},{type:'hit',amount:3,actor:'chronos'},{type:'threat',target:'aegis'}]}
  assert.deepEqual(d.advance(f),[])
  assert.deepEqual(d.advance({...f,seq:2,turn:3,outcome:'loss',alive:[]}),[])
 }
})
