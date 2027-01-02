import test from 'node:test'
import assert from 'node:assert/strict'
import {journal,begin,admit,respond,resume,archive,nextText,answer} from './journal5.mjs'
test('KS49 · ponuka, prerušenie, obnova, dočítanie a preskočenie',()=>{
 const e={phase:'hydra',stage:1,turn:1,campaign:1,attempt:0}
 let s=begin(journal('a'),1,e)
 for(const kind of ['note','lesson','story','lesson'])admit(s,e,{id:kind,kind,lines:[{text:'A'},{text:'B'}]})
 assert.equal(nextText(s,{busy:true}),null)
 assert.equal(nextText(s).kind,'story')
 assert.equal(respond(s,'next'),s)
 s=respond(respond(s,'offer'),'next')
 assert.equal(answer(s,{type:'next',seq:0}),s)
 assert.deepEqual(archive(s),[])
 assert.throws(()=>resume(JSON.stringify(s),'a',2))
 s=resume(JSON.stringify(s),'a',1)
 assert.equal(nextText(s).at,1)
 s=respond(s,'next')
 s=respond(respond(s,'offer'),'skip')
 assert.deepEqual(s.profile.read,['story'])
 assert.deepEqual(archive(s),['story','lesson'])
 assert.equal(nextText(s),null)
 assert.equal(nextText(s,{optional:true}).kind,'note')
 assert.equal(begin(s,1,e),s)
 assert.deepEqual(archive(journal('b',s.profile)),[])
})
