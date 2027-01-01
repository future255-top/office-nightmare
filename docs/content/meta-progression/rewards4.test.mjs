import test from 'node:test'
import assert from 'node:assert/strict'
import {api,through,reward,advance} from './helpers4.mjs'
import {P,Opening} from './fixture4.mjs'
import {pack,importInto,digest} from './transfer.mjs'
test('MP42 delayed, conflicting and repeated claim after party change',async()=>{
 const h=await through(1,'Elixir',0)
 const choice=reward(1,'v',1)
 const cmd=await h.act(choice)
 const once=await h.db.read()
 assert.equal((await api.step(h.db,cmd,choice)).duplicate,true)
 await assert.rejects(api.step(h.db,cmd,reward(1,'d',0)),/CONFLICT/)
 await assert.rejects(h.act(choice),/STALE_REWARD/)
 assert.deepEqual(await h.db.read(),once)
 await h.act(advance)
 const x=await (await h.reload()).state()
 assert.ok(!x.team.includes('aegis'))
 assert.equal(x.owned['aegis-validacia'].tier,'II')
 assert.ok((await api.step(h.db,cmd,choice)).duplicate)
 assert.deepEqual(await h.state(),x)
})
test('MP42 unlock only after second participation, inactive rank and casualties',async()=>{
 const h=await through(1,'Elixir',2,true)
 const p=await h.path(),s=await h.state()
 const {book,rewards}=Opening.openingProgress(p)
 assert.deepEqual(rewards[1].unlocked,['B','C'])
 assert.equal(book.wins.elixir,1)
 assert.equal(book.wins.aegis,1)
 assert.ok(!s.owned['aegis-sklad'])
 assert.equal(s.owned['ember-makro'].tier,'II')
 assert.ok(!s.equipped.ember.includes('ember-makro'))
 assert.ok(s.health.ember.hp>0&&s.health.ember.down&&s.health.ember.injured)
 assert.deepEqual(P.inboxTeams(p),[['chronos','aegis','oracle']])
 await h.act({type:'inbox',team:P.inboxTeams(p)[0],inactive:{}})
 const x=await (await h.reload()).state()
 assert.deepEqual(x.owned,s.owned)
 assert.deepEqual(x.claims,['stage1','stage2'])
 await assert.rejects(h.act(reward(2,'C',1)))
})
test('MP42 reject changed decision history even after checksum recalculation',async()=>{
 const h=await through(1)
 const good=await h.db.read()
 for(const edit of [s=>s.path4.log.find(x=>x.type==='reward').key='a',
   s=>s.path4.idle.claims[1].key='E',s=>s.owned['ember-makro'].tier='I',s=>s.health.ember.down=true]){
   const {data}=JSON.parse(pack(good))
   edit(data.rows[0].value.current)
   const text=JSON.stringify({data,check:digest(JSON.stringify(data))})
   await assert.rejects(importInto(h.db,good.revision,text,api.codecs))
   assert.deepEqual(await h.db.read(),good)
 }
})
