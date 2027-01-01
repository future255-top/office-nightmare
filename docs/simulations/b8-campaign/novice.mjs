import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {campaign,throughKeeper} from './paths.mjs'
import {models} from './models.mjs'
import {decision,simulate} from './play.mjs'
import {hydraIntent,stepHydra} from '../b7-hydra.mjs'
import {players,decide} from '../b8/run.mjs'
import {keeperLine} from '../b8-paired/fight.mjs'
import {startKeeperFight,keeperIntent,stepKeeper} from '../b7-keeper.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'

export const level=b=>b===1?1:b<=4?2:b<=8?3:4
// Only the last encounter in this route. Dialogue never enters combat state.
export function greeting(b,previous){
 if(level(b)!==4||previous?.boss!==b)return null
 return previous.blocked?'Zase ten štít? Môj výpočet bol správny.':'Poznám vás. Výpočet platí.'
}
function roll(key){
 let n=2166136261
 for(const c of key)n=Math.imul(n^c.charCodeAt(0),16777619)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))>>>0)/2**32
}
// Public information only. No scoring, lookahead or search.
export const reduced=b=>[7,8,10].includes(b)
export function aim(rank,team,plan,prior,r,mild=false){
 const {target,forces,spread}=plan
 if(rank<2||spread||target?.length!==1||!forces||!forces[target[0]])return null
 const eligible=i=>i!==target[0]&&team[i].hp>Math.max(team[i].max/2,forces[target[0]])
 if(rank>=3&&prior.follow!=null)return eligible(prior.follow)?prior.follow:null
 if(prior.cool||r>=(mild?(prior.blocked?0.39:0.26):(prior.blocked?0.46:0.31)))return null
 return team.map((_,i)=>i).filter(eligible).sort((a,b)=>team[b].hp-team[a].hp)[0]??null
}
const hydra={intent:hydraIntent,step:stepHydra}
const keeper={intent:keeperIntent,step:stepKeeper}
export function duel(b,initial,style,key,previous=null,mild=reduced(b),trial=null){
 const m=b===1?hydra:b===2?keeper:models[b],player=players.find(p=>p.id===style)
 let s=initial,turn=0,steps=0,prior={},pending=[],changes=0,follows=0
 const hits=[],blocks=[],line=greeting(b,previous)
 while(s.outcome==='active'){
  assert(++steps<=1024&&s.heroes.turn<=120)
  const h=s.heroes,p=m.intent(s)
  if(turn!==h.turn&&!p.pending){
   turn=h.turn
   const i=key===null?null:aim(level(b),h.team,p,prior,roll(key+'/'+turn),mild)
   const follow=prior.follow!=null
   prior={cool:changes>0&&prior.follow!=null}
   if(i!==null&&s.redirect==null){
    const alt={...s,redirect:i},q=m.intent(alt)
    if(q.target.length===1&&q.target[0]===i&&q.name===p.name&&q.forces[i]===p.forces[p.target[0]]){
     s=alt
     changes++
     prior.cool=true
     if(follow)follows++
     else if(level(b)>=3)prior.follow=i
    }
   }
  }
  if(b===2&&!pending.length)pending=keeperLine(s,player).slice()
  const move=b===1?decide(s,player):b===2?pending.shift():decision(m,s,style)
  const {state,result}=m.step(s,move)
  if(result?.strike){
   const a=result.strike
   hits.push([h.turn,a.name,...a.target].join('/'))
   prior.blocked=result.fullBlocks>0
   if(prior.blocked)for(const i of a.target)if(result.blocked[i]>0&&!result.loss[i])blocks.push(a.name+'/'+h.team[i].id)
  }
  s=trial?trial(s,move,state,m):state
 }
 return {line,combat:{hits,blocks,changes,follows,outcome:s.outcome,steps,hp:s.heroes.team.map(t=>t.hp)}}
}
const differs=(a,b)=>a.hits.some((x,i)=>i<b.hits.length&&x!==b.hits[i])
export function measure(seeds){
 const rows={}
 for(const seed of seeds)for(const rescue of FIRST_RESCUES){
  const first=throughKeeper(seed,rescue,'average',{control:true}).fights
  function pair(b,s,style,reference){
   const row=rows[b+'-'+style]??={n:0,loss:0,newLoss:0,worse:0,better:0,changed:0,variant:0,follows:0,memory:0,repeatBlock:0}
   const key=[seed,rescue,b].join('/')
   const base=duel(b,s,style,null).combat
   assert.equal(base.outcome,reference.outcome)
   assert.equal(base.steps,reference.actions)
   assert.deepEqual(base.hp,reference.life)
   const a=duel(b,s,style,key+'/1').combat
   const c=duel(b,s,style,key+'/2').combat
   if(reduced(b)){
    const old=duel(b,s,style,key+'/1',null,false).combat
    const diff=row.adjustment??={before:0,after:0,lossBefore:0,worse:0,better:0}
    diff.before+=old.changes
    diff.after+=a.changes
    diff.lossBefore+=+(old.outcome==='loss')
    diff.worse+=+(old.outcome==='win'&&a.outcome==='loss')
    diff.better+=+(old.outcome==='loss'&&a.outcome==='win')
   }
   row.n++
   row.loss+=+(base.outcome==='loss')
   row.newLoss+=+(a.outcome==='loss')
   row.worse+=+(base.outcome==='win'&&a.outcome==='loss')
   row.better+=+(base.outcome==='loss'&&a.outcome==='win')
   row.changed+=+differs(base,a)
   row.variant+=+differs(a,c)
   row.follows+=a.follows
   if(b>=9&&a.outcome==='loss'){
    const retry=duel(b,s,style,key+'/2',{boss:b,blocked:a.blocks.length>0})
    assert(retry.line)
    assert.deepEqual(c,retry.combat)
    row.memory++
    row.repeatBlock+=+a.blocks.some(x=>c.blocks.includes(x))
   }
  }
  if(first[1]){
   const f=first[1]
   pair(2,startKeeperFight(f.record.entry),'average',{...f,actions:f.record.moves.length})
  }
  campaign(seed,rescue,'average',{control:true,visit({boss,initial}){
   for(const style of ['beginner','average'])pair(boss,initial,style,simulate(boss,initial,style).row)
  }})
 }
 return {seeds,routes:seeds.length*FIRST_RESCUES.length,rows}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(JSON.stringify(measure([1,2,3,4,10001,10002,10003,10004]),null,2))
