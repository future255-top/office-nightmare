import test from 'node:test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {common,receipts} from './fixtures5.mjs'
import {config5,encounter5} from './encounter5.mjs'
import {gated5} from './priority5.mjs'
const ks=await import(pathToFileURL(resolve(process.env.KS_ROOT,'docs/content/kitchen-story/priority4.mjs')))
const x=common()[0]
for(const d of x.battles)test('BD52 · KS47 priorities before the first real voice B0'+d.stage,()=>{
 const r=receipts(x,d)[0],cfg=config5(r,{run:'slot'})
 const c={source:'commit',run:'slot',battle:cfg.battleId,seq:7,window:4,turn:1,stage:d.stage,
  wins:d.stage-1,step:d.start.phase,mode:'campaign',result:'active',facts:[],events:[],revealed:[],features:{}}
 const decide=(context=c,options={},mode='off')=>ks.deliver(ks.session(c.run,mode),context,options)
 const start=()=>encounter5(cfg)
 const voice=start()
 const open=decide()
 assert.equal(gated5(voice,cfg,{...r,source:'film'},open,c),null)
 assert.equal(voice.status().seq,0)
 const ack=gated5(voice,cfg,r,open,c)
 assert.equal(ack.count,1)
 voice.skip() // on entering pause
 assert.equal(voice.next(ack.view),null)
 assert.equal(gated5(voice,cfg,r,open,c),null)
 for(const flag of ['film','mandatory','rescue','paused','resumed']){
  const g=start()
  assert.equal(gated5(g,cfg,r,open,c,{[flag]:true}).count,0)
  assert.deepEqual(g.memory().texts,[])
 }
 for(const [patch,options,owner] of [[{storyBusy:true},{},'story'],[{}, {emotion:true},'story'],
  [{},{critical:true},'notice'],[{},{reward:true},'reward'],[{lossAdvice:true},{},'loss'],
  [{spokenLesson:true},{},null],[{dialogueBusy:true},{},'dialogue']]){
  const context={...c,...patch},a=decide(context,options)
  assert.equal(a.owner,owner)
  assert.equal(gated5(start(),cfg,r,a,context).count,0)
 }
 const lesson={...c,revealed:['hand'],focus:'hand'}
 const first=decide(lesson,{},'first')
 assert.equal(first.owner,'tutor')
 assert.equal(gated5(start(),cfg,r,first,lesson).count,0)
 assert.equal(gated5(start(),cfg,r,open,{...c,seq:8}).count,0)
 assert.equal(gated5(start(),cfg,r,null,c).count,0)
})
