import test from 'node:test'
import {eighthWin} from './auditor-fixtures.mjs'
import {auditorLines} from './auditor-lines.mjs'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {auditorAttempt} from './auditor-opening.mjs'
import {auditorLoadout} from './auditor-prep.mjs'
import {auditorRules,replayAuditor,canWaive} from '../live/auditor-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {decision} from '../../docs/simulations/b8-campaign/play.mjs'
import {engine} from '../../docs/simulations/b8-campaign/synergy.mjs'
test('Auditor · 84 comparisons with D5, including the actual use of Hex',()=>{
 const i=1
 const final=eighthWin(i),{difficulty}=final
 const {teams,hp}=p.auditorPlan(final),win=p.firewallVictory(final)
 let n=0,wins=0,used=0,variants=new Set()
 for(const team of teams){
  const gear=auditorLoadout(final,win,team,{})
  for(const key of [47,40001,40002,60001]){
   const {battle,seed}=auditorAttempt({...final,run:{...final.run,seed:key}},gear)
   const m={...auditorRules(difficulty,seed),special:()=>[]}
   const e=engine(9,'C',5,2,m,{play:[],fire:[]},true)
   let s=battle,redirects=0,history=[],line=[],resolved=[]
   while(s.outcome==='active'&&line.length<512){
    if(s.heroes.turn>history.length){history.push(s.tactics.variant||s.tactics.base);redirects+=Number(s.tactics.redirected)}
    const move=decision(m,s,'average',m.moves(s))
    if(move[0]==='end'&&canWaive(s,m.intent(s))){
     line.push(['end','hex'])
     s=m.prepareEnd(s,line.at(-1),m.intent(s))
    }else line.push(move)
    const out=e.play(s,move)
    if(out.result?.strike)resolved.push(s.tactics.variant||s.tactics.base)
    s=m.advance(s,out).state
   }
   assert.deepEqual(replayAuditor(battle,difficulty,seed,line).battle,s)
   n++;used+=+s.hexUsed;wins+=+(s.outcome==='win')
   history.forEach(x=>variants.add(x))
   {
    const slots=battle.deck.map(({id,tier,branch})=>({id,tier,...(branch?{branch}:{})}))
    const ref=duel({hp,book:win.book,d2:true,d3:true,free:[],d4:{powers:true,shield:12}},9,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,aid:'none'})
    const pair=[[history,ref.history],[resolved,ref.resolved],[redirects,ref.redirect],[s.heroes.team.map(t=>t.hp),ref.life],[s.outcome==='win',ref.win],[e.count.pairs,ref.pairs],[e.count.triples,ref.secret],[e.count.ult,ref.ult],[s.hexUsed,ref.power==='hex']]
    for(const [a,b] of pair)assert.deepEqual(a,b)
   }
  }
 }
 assert.deepEqual([n,wins,used,variants.size],[84,63,12,5])
 const {team,line}=auditorLines[1],cut=line.findIndex(m=>m[1]==='hex')
 const gear=auditorLoadout(final,win,team,{})
 const {battle,seed}=auditorAttempt(final,gear)
 const run=moves=>replayAuditor(battle,difficulty,seed,moves)
 assert.throws(()=>run([['end','hex']]))
 const before=run(line.slice(0,cut))
 assert.ok(before.announcement.bonus>0)
 const spent=run(line.slice(0,cut+1)),held=run([...line.slice(0,cut),['end']])
 assert.equal(spent.battle.hexUsed,true)
 assert.equal(held.battle.hexUsed,false)
 assert.equal(spent.last.result.strike.bonus,0)
 assert.equal(held.last.result.strike.force-spent.last.result.strike.force,before.announcement.bonus)
 assert.deepEqual(spent.battle.opening.recent,held.battle.opening.recent)
 assert.equal(run(line).battle.outcome,'win')
})
