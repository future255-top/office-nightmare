// Headless paired campaign driver. No import from the simulation driver.
import {clientBridge,clientConfig} from './client.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [root,output,start='0',end='24',study]=process.argv.slice(2)
const validate=study==='validation'
const compare=process.argv[7]==='compare'
function stable(_,v){
 return v&&typeof v==='object'&&!Array.isArray(v)?
  Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v
}
const base=pathToFileURL(resolve(root,'v2')+'/').href
const p=await import(base+'campaign/path.mjs')
const {action,context,retryRun,outcome}=await import(base+'live/combat.mjs')
const {contracts}=await import(base+'live/contracts.mjs')
const {forecast}=await import(base+'live/forecast.mjs')
const sum=a=>a.reduce((x,y)=>x+y,0)
function decision(ctx,s,aggr){
 let best=0,choice=['end',0]
 for(const k of [...s.hand,'!0','!1','!2']){
  for(const i of (!k.startsWith('!')&&ctx.a.targeted(k)?[0,1,2]:[0])){
   const f=action(ctx,s,k,i)
   if(!f)continue
   const x=f.after,z=ctx.a.intent(x)
   const absorbed=y=>y.sh.reduce((n,v,j)=>n+Math.min(v,z.forces[j]),0)
   const gain=sum(x.life)-sum(s.life)
   const score=(!x.boss?10000:0)+(s.boss-x.boss+s.ward-x.ward+(sum(x.fire)-sum(s.fire))*.7)*aggr+
    (absorbed(x)-absorbed(s))*1.2+gain*1.35+(x.e-s.e)*1.5+(x.weak&&!s.weak?4:0)+
    Number(k.startsWith('!'))*3+(f.combinations?.length??0)*2+2
   if(score>best){best=score;choice=[k,i]}
  }
 }
 return choice
}
function run(difficulty,n,script){
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
 const hash=createHash('sha256')
 const parts=compare?{game:createHash('sha256'),inbox:createHash('sha256')}:null
 function observe(value,kind='game'){
  hash.update(JSON.stringify(value)+'\n')
  if(parts)parts[kind].update(JSON.stringify(value,stable)+'\n')
 }
 let state,frames=0,prior,draws=0,entryData
 const moves=[],duels=[]
 function persist(q){
  assert.ok(p.writeSave(storage,q),q.phase)
  state=p.readSave(storage)
  assert.equal(JSON.stringify(state),JSON.stringify(q))
  observe(state)
 }
 const seed=[47,3,7,6][n]??(700+n)
 persist(p.next(p.next(p.choose(p.next(p.startCampaign({campaignNo:n},difficulty)),'Elixir',seed))))
 for(const boss of ['hydra','keeper']){
  if(state.phase!==boss)break
  let won=false
  for(let retry=0;retry<5&&!won;retry++){
   if(retry&&outcome(state.run.s)==='loss')persist(p.saveTurn(state,retryRun(state.run,state.pool)))
   if(p.openingHand(state)){
    const slot=n%6===5?null:n%6
    const confirmed=p.confirmOpening(storage,state,slot)
    assert.ok(confirmed)
    persist(confirmed)
   }
   const ctx=context(state.run)
   const cfg=clientConfig(state,ctx,{profile:'probe',seed:seed*31+retry,draws,...(validate?{timing:'salient',personal:true}:{})})
   const bridge=script?clientBridge(cfg,prior):null
   const duel={cfg,team:state.run.team??0,packets:[],counts:{},spoken:0,turns:0,aid:state.run.aid,
    exchange:state.run.exchange,previews:0}
   const pending=new Set()
   const add=k=>duel.counts[k]=(duel.counts[k]??0)+1
   function emit(before,f){
    if(!bridge)return
    const r={battleId:cfg.battleId,seq:duel.packets.length+1,source:'commit',written:true,
     prior:before,current:state,ctx,kind:f?'action':'start',frame:f}
    const result=bridge.accept(r)
    assert.ok(result,[difficulty,n,boss,retry,r.seq,f?.id,JSON.stringify(bridge.status())].join('/'))
    assert.equal(bridge.accept(r),null)
    duel.packets.push(result.packet)
    for(const fact of result.facts){
     add(fact.type)
     if(fact.type==='combination'){
      add(fact.stage)
      if(fact.stage==='pending')pending.add(fact.id)
      if(fact.stage==='settled')assert.ok(pending.delete(fact.id))
     }
    }
    if(validate&&pending.size&&f&&(f.id==='end'||outcome(f.after)!=='active')){
     const reason=f.id!=='end'?'cardFinish':f.lethal?'burn':f.strike.fortify?'fortify':null
     assert.ok(reason,'unaccounted pending combo')
     for(const id of pending)(duel.expired??=[]).push({id,turn:f.before.turn,reason})
     pending.clear()
    }
    for(let i=0;i<result.count;i++){
     const line=bridge.next(result.view)
     assert.ok(line)
     assert.ok(line.speaker===boss||result.view.alive.includes(line.speaker))
     duel.spoken++
    }
   }
   emit(state)
   for(let j=0;j<600&&outcome(state.run.s)==='active';j++){
    const before=state,s=before.run.s
    const op=script?script[moves.length]:(retry===0&&n%7===0?['end',0]:decision(ctx,s,[1,1.7,.7][n%3]))
    assert.ok(op)
    const [key,aim]=op
    if(bridge&&key!=='end'){
     const preview=forecast(ctx,s,key,aim)
     assert.equal(bridge.accept({source:'preview',frame:preview}),null)
     duel.previews++
    }
    const f=action(ctx,s,key,aim)
    assert.ok(f)
    if(key==='end'&&!f.lethal)assert.deepEqual(f.intent.forces,f.strike.forces)
    observe([op,f.before,f.after,f.intent,f.strike,f.combinations])
    persist(p.saveTurn(before,{...before.run,s:f.after}))
    moves.push(op);frames++
    emit(before,f)
    duel.turns=s.turn
    duel.result=outcome(f.after)
    if(duel.result!=='active')break
   }
   assert.notEqual(duel.result,'active')
   if(bridge)prior=bridge.memory()
   duels.push(duel)
   won=duel.result==='win'
   if(duel.result==='draw')draws++
  }
  if(!won)break
  draws=0
  while(!state.phase.startsWith('prize'))state=p.next(state)
  const teams=p.teams(state),t=teams.includes(n%4)?n%4:teams[0]
  const choices=[0,1,2,3].flatMap(i=>p.offers(state,t,i))
  const choice=choices.find(c=>c.key==='a')??choices[0]
  const q=p.commitReward(state,t,choice)
  assert.notEqual(q,state)
  persist(boss==='hydra'?p.next(q):q)
 }
 if(validate&&state.phase==='done'){
  const teams=p.inboxTeams(state)
  assert.ok(teams.length)
  const team=teams[n%teams.length].toReversed()
  assert.equal(p.inboxEntry(state),null)
  const committed=p.confirmInbox(storage,state,team)
  assert.ok(committed)
  const actual=p.readSave(storage),entry=p.inboxEntry(actual)
  assert.deepEqual(actual,committed)
  assert.deepEqual(entry,p.inboxEntry(committed))
  assert.ok(entry.announcement&&entry.battle.heroes.hand.length)
  assert.throws(()=>clientConfig(actual,context(actual.run),{profile:'probe'}))
  hash.update(JSON.stringify([actual,entry]))
  if(parts){
   parts.inbox.update(JSON.stringify([actual,entry],stable))
   const {tactics,...rest}=entry.battle
   entryData={tactics,core:createHash('sha256').update(JSON.stringify([actual,rest,entry.announcement],stable)).digest('hex')}
  }
 }
 const sorted=parts?{entryData,game:parts.game.digest('hex'),inbox:parts.inbox.digest('hex')}:undefined
 return {duels,moves,frames,hash:hash.digest('hex'),last:state.phase,sorted}
}
const rows=[]
for(const difficulty of contracts)for(let n=+start;n<+end;n++){
 const off=run(difficulty,n)
 const on=run(difficulty,n,off.moves)
 assert.equal(on.hash,off.hash)
 assert.equal(on.frames,off.frames)
 assert.deepEqual(on.sorted,off.sorted)
 rows.push({difficulty,n,hash:on.hash,frames:on.frames,duels:on.duels,last:on.last,sorted:on.sorted})
}
writeFileSync(output,JSON.stringify(rows))
