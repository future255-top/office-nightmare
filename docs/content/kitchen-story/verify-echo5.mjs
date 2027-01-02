import test from 'node:test'
import assert from 'node:assert/strict'
import {journal,respond,nextText} from './journal5.mjs'
import {options,choose,echoes} from './echo5.mjs'
import {roster} from './rescues.mjs'
import {cast} from './room.mjs'
const read=s=>{while(nextText(s))s=respond(s,nextText(s).status==='available'?'offer':'next');return s}
test('KS57 · model alternatív C2, presné podmienky a spoločný limit',()=>{
 const found=new Set()
 for(const visit of [1,2])for(const first of cast.slice(3)){
  let s={...journal('a'),phase:visit===1?'room':'room2',room:{visit,people:roster(first,3*visit)}}
  s.done['IN-'+visit]='read'
  assert.ok(!options(s).some(x=>['team','loss'].includes(x.condition)))
  assert.equal(options(choose(s,'quiet')).length,0)
  const quiet=choose(s,'quiet')
  const reread=read(choose(quiet,'Q-'+visit+'-ember-humor'))
  assert.equal(reread.done['Q-'+visit+'-ember-humor'],'read')
  assert.equal(nextText(choose(reread,'Q-'+visit+'-ember-humor')).kind,'conversation')
  if(visit===1){
   s=read(choose(s,'P-ember-1'))
   assert.ok(options(s).some(x=>x.condition==='P-ember-1'))
  }
  for(const x of echoes)if(x.condition.startsWith('P-')||x.condition.startsWith('Q-'))s.done[x.condition]='read'
  s.losses=[visit*3];s.changed=[visit]
  for(const x of options(s))found.add(x.id)
  for(const idle of [12,30])s=read(choose(s,options(s)[1].id,{idle}))
  assert.equal(options(s).length,0)
 }
 assert.ok(echoes.every(x=>found.has(x.id)))
 assert.equal(new Set(echoes.flatMap(x=>x.lines.map(l=>l.text))).size,echoes.flatMap(x=>x.lines).length)
})
