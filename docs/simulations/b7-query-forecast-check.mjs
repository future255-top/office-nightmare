import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {choose,samples} from './b7-query-cards-check.mjs'
import {queryBattle,queryIntent,stepQueryFight} from './b7-query.mjs'
import {forecastQuery} from './b7-query-forecast.mjs'

// Calculate expected damage from the opening order and shields, without
// calling the B4 intent or result helpers. Only subsequent healing uses B3.
function verifyImpact(s,f){
 const h=s.heroes,o=s.opening,phase=o.before<=78?1:0,turn=(h.turn-1)%3
 const live=[0,1,2].filter(i=>h.team[i].hp).sort((a,b)=>o.openingLife[b]-o.openingLife[a])
 const power=[[22,16,12],[26,19,15]][phase][turn]-(o.weak?s.weakPower??3:0)
 const targets=turn===0?live.slice(0,2):[live.includes(s.redirect)?s.redirect:live[0]]
 const ember=h.team.some(t=>t.hp&&t.id==='ember')&&!h.round.triggered.includes('ember')
 const tick=h.fire.length?Math.min(h.boss,h.fire[0]+Number(ember)):0
 const hits=tick===h.boss?[]:targets
 assert.equal(f.tick,tick)
 assert.deepEqual(f.strike?.target??[],hits)
 let full=0,absorbed=0,guard=0
 for(const [i,t] of h.team.entries()){
  const n=!hits.includes(i)?0:turn?power:Math.ceil((power-hits.indexOf(i))/2)
  const blocked=Math.min(t.shield,n),lost=Math.min(t.hp,n-blocked),v=f.team[i]
  assert.deepEqual([v.id,v.before,v.blocked,v.lost,v.impact],[t.id,t.hp,blocked,lost,t.hp-lost])
  absorbed+=blocked
  if(n&&blocked===n){
   full++
   if(s.guard?.slot===i)guard=s.guard.damage
  }
 }
 const reflected=h.round.reflect?Math.min(8,Math.floor(absorbed/2)):0
 const echo=full*s.perBlock
 assert.deepEqual(f.counter,{echo,reflected,guard})
 const boss=Math.max(0,h.boss-tick-echo-guard-reflected)
 const alive=f.team.filter(t=>t.impact>0).length
 const outcome=boss?(alive?'active':'loss'):(alive?'win':'draw')
 assert.equal(f.outcome,outcome)
 const stopped=turn===0?null:turn===1?absorbed>=8:
  s.actionLoss.some((loss,i)=>loss>0&&s.actionLoss[i-1]>0)
 const heal=turn===2&&outcome==='active'&&!stopped?Math.min(phase?14:10,o.before-h.boss):0
 assert.equal(f.interrupted,outcome==='active'?stopped:null)
 assert.equal(f.healed,heal)
 assert.equal(f.boss,boss+heal)
 if(outcome==='active'){
  const deleted=turn===1&&!stopped
  assert.deepEqual(f.next,{energy:4-s.loan+h.round.bonusEnergy,loan:s.loan,
   handSize:Math.min(5,alive*3)-Number(deleted),deleted})
 }else assert.equal(f.next,null)
}

export function checkQueryForecasts(){
 const stats={runs:0,replies:0,defended:0,deleted:0,healed:0,prevented:0,card:0,fire:0,counter:0,strike:0}
 samples(start=>{
  for(const reversed of [false,true]){
   let s=queryBattle(start),previous=null
   stats.runs++
   while(s.outcome==='active'){
    assert.ok(s.heroes.turn<=100)
    const move=choose(s,reversed)
    const {state:after,result}=stepQueryFight(s,move)
    if(!result){
     previous={s,move}
     if(after.outcome==='win'){
      const f=forecastQuery(s,move)
      assert.deepEqual([f.outcome,f.boss,f.finish,f.next,f.strike,f.nextIntent],['win',0,'card',null,null,null])
      stats.card++
     }
    }else{
     const f=previous?forecastQuery(previous.s,previous.move):forecastQuery(s)
     assert.equal(f.actionLoss,previous?s.actionLoss.at(-1):0)
     previous=null
     verifyImpact(s,f)
     assert.deepEqual(f.nextIntent,queryIntent(after))
     assert.deepEqual(f.team.map(t=>[t.hp,t.shield]),after.heroes.team.map(t=>[t.hp,t.shield]))
     assert.deepEqual([f.outcome,f.boss,f.healed,f.next?.handSize??0],
      [after.outcome,after.heroes.boss,result.healed,after.heroes.hand.length])
     const cause=after.outcome==='active'?null:after.heroes.boss?'strike':result.strike?'counter':'fire'
     assert.equal(f.finish,cause)
     if(cause)stats[cause]++
     if(f.next?.deleted)stats.deleted++
     if(f.interrupted&&f.strike.blockNeeded)stats.defended++
     if(f.interrupted&&f.strike.healCap)stats.prevented++
     if(f.healed)stats.healed++
     stats.replies++
    }
    s=after
   }
  }
 })
 assert.deepEqual([stats.runs,stats.replies,stats.card,stats.fire,stats.counter,stats.strike],
  [11824,163810,1674,73,4,10073])
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkQueryForecasts()))
