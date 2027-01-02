import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {common,fork,receipts} from './fixtures5.mjs'
import {dependencies} from './route5.mjs'
import {readCommit,config5,lineage} from './encounter5.mjs'
import {session5} from './session5.mjs'
import {traces,play5} from './traces5.mjs'
const root=process.env.B11_ROOT,api=await dependencies(root),{memory,p}=api
const x=common()[0],d=x.battles[0],opts={profile:'one'},cfg=r=>config5(r,{run:'slot'})
const entry=(f,stage=3)=>readCommit(p,f.db,{stage,source:'commit',state:f.state})
test('BD53 · uninterrupted vs restart after every opening and every confirmed action',()=>{
 const t=traces()
 assert.deepEqual(t,JSON.parse(readFileSync(new URL('./routes5.json',import.meta.url))))
 assert.equal(t.routes.flatMap(x=>x.battles.flatMap(b=>b.steps)).length,487)
})
test('BD53 · delayed acknowledgement, interrupted offer, two campaigns sharing 47',()=>{
 const f=fork(api,d,0),r=entry(f),a=cfg(r),g=session5(a,opts)
 const v=g.accept(r).view,u=g.offer(v)
 assert.equal(g.offer(v),null)
 const saved=g.save('r0')
 const resume=session5(a,{...opts,saved,revision:'r0'})
 assert.equal(resume.offer(v),null)
 assert.equal(resume.ack(u.token,v),false)
 assert.deepEqual(resume.heard().used,[])
 assert.equal(session5(a,{...opts,saved,revision:'old'}),null)
 const fresh=p.choose(p.next(p.startCampaign(d.start,x.contract)),'Elixir',47)
 assert.equal(fresh.run.seed,d.start.run.seed)
 assert.equal(fresh.campaignNo,2)
 // Substitute only the campaign number in an equivalent, validated opening.
 const state={...d.start,campaignNo:fresh.campaignNo}
 const b=entry({state,db:memory(state)})
 assert.notEqual(cfg(b).battleId,a.battleId)
 assert.equal(session5(cfg(b),{...opts,saved,revision:'r0'}),null)
 const other=session5(cfg(b),opts)
 const view=other.accept(b).view,item=other.offer(view)
 assert.equal(other.ack(u.token,v),false)
 assert.equal(other.ack(item.token,view),true)
 assert.equal(other.memory().texts.length,1)
 g.accept(readCommit(p,f.db,f.step(['end'])))
 assert.equal(g.ack(u.token,v),false)
 assert.equal(g.memory().texts.length,0)
})
test('BD53 · loss, changed party, confirmed energy assistance',()=>{
 const f=fork(api,d,0),r=entry(f),g=session5(cfg(r),opts)
 play5(g,r)
 let a
 do{
  a=readCommit(p,f.db,f.step(['end']))
  const row=play5(g,a)
  if(row[5]==='loss')assert.deepEqual(row.at(-1),[])
 }while(a.after.battle.outcome==='active')
 assert.equal(a.after.battle.outcome,'loss')
 const reset=readCommit(p,f.db,f.step(['retry',['chronos','aegis','elixir'],{},'energy']))
 assert.equal(reset.reset,'retry')
 assert.equal(reset.after.aid,'energy')
 assert.equal(g.accept(reset),null)
 const c=cfg(reset)
 assert.equal(c.attempt,2)
 assert.ok(!c.party.includes('ember'))
 const next=session5(c,{...opts,heard:g.heard(),prior:g.memory()})
 const ids=play5(next,reset).at(-1)
 assert.ok(ids.some(id=>id.includes('.retry.')))
 assert.equal(next.accept(a),null)
})
test('BD53 · real draw resets offset, keeps hand and engine attempt',()=>{
 const file=readFileSync(resolve(root,'v2/campaign/test-inbox-path.mjs'),'utf8')
 const moves=JSON.parse(file.split("test('real draw")[1].match(/const line=(\[.*\])/)[1])
 const f=fork(api,d,0),r=entry(f),g=session5(cfg(r),opts)
 play5(g,r)
 for(const m of moves.slice(0,-1))play5(g,readCommit(p,f.db,f.step(m)))
 const a=readCommit(p,f.db,f.step(moves.at(-1)))
 assert.equal(a.reset,'draw')
 assert.deepEqual(a.after.battle,r.after.battle)
 assert.equal(a.after.attempt,r.after.attempt)
 assert.equal(g.accept(a),null)
 assert.notEqual(cfg(a).battleId,cfg(r).battleId)
 const j=session5(cfg(a),opts)
 play5(j,a)
 play5(j,readCommit(p,f.db,f.step(moves[0])))
})
test('BD53 · free6 rollback invalidates even the same dashboard party',()=>{
 const old=x.battles[1],f=fork(api,old,0),a=entry(f,4)
 const db=memory(x.back),state=p.confirmDashboard(db,x.back)
 const b=entry({state,db},4)
 assert.notEqual(lineage(old.start),lineage(state))
 assert.deepEqual(cfg(a).party,cfg(b).party)
 assert.equal(session5(cfg(b),opts).accept(a),null)
 assert.equal(readCommit(p,db,{source:'commit',stage:4,state:old.start}),null)
})
test('BD53 · no memory for skipped or muted lines',()=>{
 const rs=receipts(x,d),r=rs[0],g=session5(cfg(r),opts)
 g.setMuted(true)
 assert.equal(g.accept(r).count,0)
 const snapshot=g.save('0')
 const after=session5(cfg(r),{...opts,saved:snapshot,revision:'0'})
 assert.ok(after.status().muted)
 after.setMuted(false)
 assert.deepEqual(after.memory().texts,[])
})
