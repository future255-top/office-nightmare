import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {P,C,BD,tips} from './fixture3.mjs'
import {heroes} from './catalog.mjs'
import {fresh,unlockCards,validateState,v21Battle,v21Check} from './campaign.mjs'
import {rescuable} from './.inputs/mp3/v2/campaign/catalog.mjs'
import {action,context,outcome,retryRun} from './.inputs/mp3/v2/live/combat.mjs'
import {hydraSteps,beforeKeeperDraw} from './.inputs/mp3/v2/live/replay.mjs'
const traces=readFileSync('keeper3.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x))
const lower=a=>a.map(x=>x.toLowerCase())
const json=x=>JSON.parse(JSON.stringify(x))
const stats={hydra:0,keeper:0,rewards:0,swaps:0,paired:0,downs:0,loss:0,draw:0}
function reload(p){
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}
 assert.ok(P.writeSave(storage,p),p.phase)
 const x=P.readSave(storage)
 assert.deepEqual(x,json(p))
 return x
}
function snapshot(p){
 const s=fresh('live',p.difficulty,lower(p.route))
 s.team=lower(P.partyFor(p))
 s.rescued=lower(p.rescued)
 s.chapter=p.run.s.b+1
 for(const h of s.rescued)unlockCards(s.owned,s.equipped,h)
 s.team.forEach((h,i)=>{const hp=p.run.s.life[i];Object.assign(s.health[h],{hp,down:hp===0})})
 s.battle=v21Battle(p,'try1')
 return validateState(json(s),{battle:v21Check(P)}).battle.payload
}
function paired(start,ops,wanted){
 let a=start,b=json(start),seq=0
 const party=lower(P.partyFor(a))
 const cfg={campaignId:'live',battleId:'try1',party,attempt:1,boss:a.phase,mode:'story',seed:343}
 let d=BD.dialogueBridge(cfg)
 const view=s=>({team:party.map((id,i)=>({id,hp:s.life[i],max:heroes.find(h=>h.id===id).hp,shield:s.sh[i]})),boss:s.boss,maxBoss:start.run.s.boss,ward:s.ward})
 const history=tips({wins:a.run.s.b},undefined,()=>.3)
 assert.equal(history.texts.length,2)
 let result
 for(const k of ops){
   const f=action(context(a.run),a.run.s,k)
   assert.ok(f,k)
   const g=action(context(b.run),b.run.s,k)
   assert.deepEqual(json(f.after),json(g.after))
   result=outcome(g.after)
   const packet={source:'commit',model:b.run.s.b+1,battleId:'try1',turn:b.run.s.turn,phase:b.run.s.late?2:1,seq:++seq,
     outcome:result,steps:[{confirmed:true,action:k==='end'?'end':k.startsWith('!')?'ultimate':'card',actor:party[g.owner],before:view(b.run.s),after:view(g.after)}]}
   d.accept(packet)
   assert.equal(d.status().fault,null)
   const saved=json(d.save())
   d=BD.dialogueBridge(cfg,null,saved)
   assert.equal(d.status().fault,null)
   assert.equal(d.accept(packet),0)
   stats.downs+=g.after.life.filter((hp,i)=>!hp&&b.run.s.life[i]).length
   a=P.saveTurn(a,{...a.run,s:f.after})
   b=reload(P.saveTurn(b,{...b.run,s:g.after}))
   if(result==='active')b=snapshot(b)
   assert.deepEqual(json(a),b)
   stats.paired++
   if(result!=='active')break
 }
 assert.equal(result,wanted)
 if(wanted==='win')stats[start.phase]++
 else{
   stats[wanted]++
   assert.deepEqual(json(retryRun(b.run,b.pool)),json(start.run))
   assert.deepEqual(b.claims,json(start.claims))
 }
 return b
}
function rewards(p){
 for(const t of P.teams(p))for(const i of P.eligible(p,t))for(const d of P.offers(p,t,i)){
   for(const replace of d.kind==='NEW'?P.changeable(p,d.key).map(x=>x.key):[null]){
     const q=reload(P.commitReward(p,t,{...d,replace}))
     assert.equal(q.claims.length,p.claims.length+1)
     assert.equal(P.commitReward(q,t,d),q)
     stats.rewards++
     if(replace)stats.swaps++
   }
 }
}
for(const name of C.contracts)for(const h of rescuable)test(name+' / '+h,()=>{
 const p=P.next(P.next(P.choose(P.next(P.fresh(undefined,name)),h,47)))
 const lose=Array(40).fill('end')
 paired(p,lose,'loss')
 let q=paired(p,[...hydraSteps,'d'],'win')
 while(q.phase!=='prize1')q=P.next(q)
 assert.deepEqual(q.rescued,[h])
 rewards(q)
 for(const t of P.teams(q)){
   const [,,offer,steps]=traces.find(([n,i])=>n===name&&i===t)
   const r=P.next(P.commitReward(q,t,offer))
   paired(r,lose,'loss')
   const won=paired(r,steps.split(' '),'win')
   assert.deepEqual(won.rescued,p.route.slice(0,2))
   rewards(P.next(P.next(won)))
 }
 if(name===C.contracts[1]&&h==='Elixir'){
   const r=P.next(P.commitReward(q,0,{key:'a',kind:'II'}))
   assert.equal(paired(r,[...beforeKeeperDraw,'end'],'draw').retry,'draw')
 }
})
test('paired totals',()=>{console.log(stats);assert.equal(stats.keeper,30);assert.ok(stats.swaps&&stats.draw)})
