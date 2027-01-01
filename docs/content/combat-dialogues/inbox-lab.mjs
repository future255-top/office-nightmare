import {registerHooks} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {bench} from './bench.mjs'
import {cohort,count} from './cohort.mjs'
const [root,folder]=process.argv.slice(2)
const base=pathToFileURL(resolve(root,'docs/simulations')+'/').href
const probe=globalThis.__bdInbox={
 mode:'D5',
 apply(s){
  const h=s.heroes
  if(this.mode==='swap'){
   const old=h.hand[4]
   h.hand[4]=h.pile.shift()
   h.pile.push(old)
   const byKey=new Map(s.deck.map(c=>[c.slot,c.owner]))
   s.opening.openingHand=h.hand.map(id=>({id,owner:h.team.findIndex(t=>t.id===byKey.get(id))}))
  }
  if(this.mode==='energy'&&this.attempt>1)h.energy++
 },
 decide(normal,m,s,style,legal){
  return normal(m,s,this.mode==='defend'?'defender':this.mode==='expert'?'expert':style,legal)
 }
}
registerHooks({load(url,ctx,next){
 const out=next(url,ctx)
 if(![base+'b4/inbox.mjs',base+'b8-campaign/campaign15.mjs'].includes(url))return out
 let src=out.source.toString()
 function patch(a,b){assert.equal(src.split(a).length,2);src=src.replace(a,()=>b)}
 if(url.endsWith('inbox.mjs')){
  patch('hand.remainingSpam * move.perSpam',"hand.remainingSpam * (globalThis.__bdInbox.mode==='spam'?2:move.perSpam)")
  patch('let power = move.power[phase - 1]',"let power = move.power[phase - 1] - Number(globalThis.__bdInbox.mode==='flood'&&move.id==='flood')*2")
 }else patch(' let announced=0',' if(stage===3)globalThis.__bdInbox.apply(s)\n let announced=0')
 return {...out,source:src}
}})
const b=await bench(root,'extra2',probe)
const {combatVitals}=await import(base+'b5/recovery.mjs')
const modes=['D5','swap','defend','expert','flood','spam','energy','hp']
const runs=[...cohort(folder,'extra2',Array.from({length:24},(_,i)=>i))]
const target='chronos/elixir/oracle'
const routes=[]
for(const c of runs){
 const fights=c.rows.flatMap((r,i)=>r.boss==='inbox'?[i]:[])
 const first=c.rows[fights[0]]
 if(first.team.join('/')!==target)continue
 const inputs=c.inputs(),attempts=[]
 for(const i of fights){
  const {attempt,stage,...original}=c.rows[i]
  const args=inputs[i],results={}
  probe.attempt=attempt
  for(const mode of modes){
   probe.mode=mode
   const test=structuredClone(args)
   if(mode==='hp'&&attempt>1){
    const hp=test[0].hp,{maxHp}=combatVitals(hp)
    for(const id of test[2])hp[id].hp=Math.min(maxHp[id],hp[id].hp+4)
   }
   const r=b.replay(test)
   if(mode==='D5')assert.deepEqual(r,original)
   const [life,hand,pile,rng]=JSON.parse(r.opening)
   const [old,deal,stock,seed]=JSON.parse(original.opening)
   assert.equal(rng,seed)
   assert.deepEqual(hand.concat(pile).sort(),deal.concat(stock).sort())
   if(mode!=='swap')assert.deepEqual(hand,deal)
   if(mode!=='hp')assert.deepEqual(life,old)
   results[mode]=[r.outcome,r.turns,r.actions.at(-1)?.boss??null]
  }
  const [life,hand]=JSON.parse(original.opening)
  attempts.push({attempt,seed:args[4],style:args[5],aid:args[11].aid,life,hand,
   openingLoss:original.actions.slice(0,3).map(x=>x.loss??0),
   replies:original.actions.filter(t=>t.id==='Odpovedať všetkým').map(t=>t.loss??0),results})
 }
 routes.push({route:c.id,lockedOut:Object.entries(inputs[fights[0]][0].hp).filter(([,h])=>h.down).map(([id])=>id),
  stalled:c.rows.at(-1).boss==='inbox',attempts})
}
const stalled=routes.filter(x=>x.stalled)
assert.equal(stalled.length,5)
assert.equal(count(runs,c=>c.rows.at(-1).boss==='inbox'),5)
const totals=Object.fromEntries(modes.map(mode=>{
 const wins=x=>x.results[mode][0]==='win'
 return [mode,{routes:count(stalled,r=>r.attempts.some(wins)),wins:count(stalled.flatMap(r=>r.attempts),wins),
  matchedWins:count(routes.filter(r=>!r.stalled).flatMap(r=>r.attempts),wins)}]
}))
console.log(JSON.stringify({team:target,all:runs.length,totals,routes},null,1))
