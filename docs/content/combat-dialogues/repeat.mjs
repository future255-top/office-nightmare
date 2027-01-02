import {voiceHistory,groupForLine} from './voice-history.mjs'
import {clients} from './client-data.mjs'
import {replay} from './reactions.mjs'
import assert from 'node:assert/strict'
const rows=clients(process.argv[2])
function play(remember){
 const ledger=voiceHistory('single')
 const recent=new Map()
 const counts={}
 let synonyms=0
 function check(key,context,value){
  const k=key+'/'+context
  const c=counts[key]??={n:0,compared:0,repeat:0}
  c.n++
  if(recent.has(k)){
   c.compared++
   if(recent.get(k)===value)c.repeat++
  }
  recent.set(k,value)
 }
 let maxBytes=0,attempts=0,afterLoss=0
 for(const x of rows){
  let prior,last
  for(const d of x.duels){
   attempts++
   const {cfg}=d
   const input=remember?ledger.prior(cfg.campaignId,prior):prior
   const res=replay(d,'salient',input)
   prior=res.prior
   const opening=res.lines.filter(l=>l.turn===1)
   const first=opening.find(l=>l.speaker===cfg.boss)
   const intro=cfg.boss+'/'+(cfg.attempt===1?'first':'retry')
   if(first)check('open',intro,first.id)
   if(last==='loss'){
    afterLoss++
    if(first)check('afterLoss',cfg.boss,first.id)
   }
   for(const l of res.lines){
    const g=groupForLine(l.id)
    check('line',l.speaker+'/'+g.event,l.id)
    const family=[g.kind,g.event,g.boss??'',g.combo??'',g.recipe??''].join('/')
    if(recent.get('family/'+l.speaker)===family&&recent.get('word/'+l.speaker)!==l.id)synonyms++
    recent.set('word/'+l.speaker,l.id)
    check('family',l.speaker,family)
    if(g.kind==='pair'&&g.lines[0].id===l.id)check('joke',g.combo,g.id)
    if(remember)ledger.heard(l)
   }
   for(const t of new Set(res.lines.map(l=>l.turn))){
    const w=res.lines.filter(l=>l.turn===t)
    if(w.length===2)check('exchange',w.map(l=>l.speaker).join('/'),w.map(l=>l.id).join('/'))
   }
   maxBytes=Math.max(maxBytes,Buffer.byteLength(JSON.stringify(ledger.save())))
   last=d.result
  }
 }
 return {campaigns:rows.length,attempts,afterLoss,maxBytes,synonyms,counts}
}
const result={reset:play(false),persistent:play(true)}
assert.equal(result.reset.attempts,result.persistent.attempts)
console.log(JSON.stringify(result,null,1))
