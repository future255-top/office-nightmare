import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkDashboard} from './b7-dashboard-entry-check.mjs'
import {choose,targets} from './b7-dashboard-cycle-check.mjs'
import {dashboardBattle,dashboardIntent,stepDashboardCycle,stepDashboardFight} from './b7-dashboard.mjs'
import {previewDashboard} from './b7-dashboard-preview.mjs'
import {forecastDashboard} from './b7-dashboard-forecast.mjs'

// Independent impact calculation. Read the opening target and the current
// shields, without invoking B4's intent, hit or response functions.
function impact(s,f){
 const h=s.heroes,o=s.opening,c=o.crystals
 const live=[0,1,2].filter(i=>h.team[i].hp)
 const first=live.includes(s.redirect)?s.redirect:
  live.reduce((a,b)=>o.openingLife[b]>o.openingLife[a]?b:a)
 const turn=(h.turn-1)%3+1,base=[0,c.filter?20:14,c.dax?10:7,14][turn]
 const force=base+(o.before<=60?3:0)-(o.weak?(s.weakPower??3):0)
 const ember=h.team.some(t=>t.hp&&t.id==='ember')&&!h.round.triggered.includes('ember')
 const tick=h.fire.length?Math.min(h.boss,h.fire[0]+Number(ember)):0
 assert.equal(f.tick,tick)
 const slots=tick===h.boss?[]:turn===2?live:[first]
 assert.deepEqual(f.strike?.target??[],slots)
 let blocked=0,full=0,guard=0
 for(const [i,t] of h.team.entries()){
  const power=slots.includes(i)?force:0,shield=Math.min(t.shield,power)
  const lost=Math.min(t.hp,power-shield),hero=f.team[i]
  assert.deepEqual([hero.id,hero.before,hero.blocked,hero.lost,hero.impact],
   [t.id,t.hp,shield,lost,t.hp-lost])
  blocked+=shield
  if(power&&shield===power){
   full++
   if(s.guard?.slot===i)guard=s.guard.damage
  }
 }
 const echo=full*s.perBlock,reflected=h.round.reflect?Math.min(8,Math.floor(blocked/2)):0
 assert.deepEqual(f.counter,{echo,reflected,guard})
 const raw=echo+reflected+guard
 assert.equal(f.wardAtImpact,Math.max(0,h.ward-raw))
 assert.equal(f.boss,Math.max(0,h.boss-tick-Math.max(0,raw-h.ward)))
}

export function checkForecasts({whole=false}={}){
 const advance=whole?stepDashboardFight:stepDashboardCycle
 const complete={phase2:0,combo:0,expired:0,finish:{card:0,fire:0,counter:0,strike:0}}
 const stats={runs:0,replies:0,withMove:0,spread:0,healed:0,restored:0,interrupted:0,fire:0,blocked:0}
 checkDashboard(entry=>{
  for(const order of targets){
   let s=dashboardBattle(entry),last=null
   stats.runs++
   while(s.outcome==='active'&&(whole||s.heroes.turn<=3)){
    assert.ok(s.heroes.turn<=100)
    const move=choose(s,order)
    if(move[0]!=='end'){
     const step=advance(s,move)
     last={s,move,combo:step.blockedCombo??null}
     if(s.blockFirstCombo){
      const preview=previewDashboard(s,move)
      assert.equal(preview.blockedCombo,last.combo)
      assert.equal(preview.blockFirstCombo,step.state.outcome==='active'&&!!step.state.blockFirstCombo)
      if(last.combo){
       assert.equal(forecastDashboard(s,move).blockedCombo,last.combo)
       complete.combo++
      }
     }
     if(step.state.outcome==='win'){
      const f=forecastDashboard(s,move)
      assert.deepEqual([f.outcome,f.finish,f.boss,f.next,f.strike,f.nextIntent],['win','card',0,null,null,null])
      assert.deepEqual(f.team.map(t=>t.hp),step.state.heroes.team.map(t=>t.hp))
      complete.finish.card++
     }
     s=step.state
     continue
    }
    const f=last?forecastDashboard(last.s,last.move):forecastDashboard(s)
    assert.equal(f.blockedCombo,last?.combo??null)
    if(last)stats.withMove++
    last=null
    impact(s,f)
    const {state:after,result:r}=advance(s,move)
    if(s.blockFirstCombo)complete.expired++
    if(s.opening.before<=60)complete.phase2++
    assert.deepEqual(f.nextIntent,dashboardIntent(after))
    if(after.outcome==='active'){
     assert.equal(f.finish,null)
     assert.equal(f.nextIntent.phase,after.heroes.boss<=60?2:1)
    }else{
     const cause=after.heroes.boss?'strike':f.tick===s.heroes.boss?'fire':'counter'
     assert.equal(f.finish,cause)
     complete.finish[cause]++
    }
    assert.deepEqual([f.outcome,f.strike,f.boss,f.ward,f.crystals,f.restored,f.interrupted],
     [after.outcome,r.strike,after.heroes.boss,after.heroes.ward,r.after.crystals,r.restored,r.interrupted])
    assert.deepEqual(f.team.map(t=>[t.id,t.hp,t.shield]),after.heroes.team.map(t=>[t.id,t.hp,t.shield]))
    assert.deepEqual(f.next,after.outcome==='active'?{energy:after.heroes.energy,loan:s.loan,
     penalty:r.next.energyPenalty,blockFirstCombo:after.blockFirstCombo}:null)
    stats.replies++
    if(f.strike?.spread)stats.spread++
    if(f.team.some(t=>t.hp>t.impact))stats.healed++
    if(f.restored)stats.restored++
    if(f.interrupted)stats.interrupted++
    if(f.tick)stats.fire++
    if(f.team.some(t=>t.blocked))stats.blocked++
    s=after
   }
  }
 })
 if(whole){
  assert.deepEqual(complete.finish,{card:1665,fire:48,counter:6,strike:5247})
  assert.deepEqual([stats.runs,complete.combo,complete.expired],[6966,534,35])
  assert.ok(complete.phase2>0)
  return {...stats,...complete}
 }
 assert.deepEqual([stats.runs,stats.replies],[6966,20898])
 assert.ok(Object.values(stats).every(x=>x>0))
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkForecasts({whole:process.argv.includes('--whole')})))
