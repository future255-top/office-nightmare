import {check,bosses,count} from './catalog.mjs'
import {openFight} from './archive.mjs'
import {summarize,fullHP,equal} from './battle.mjs'

// Trial roster and recovery numbers for review. No campaign economy.
export const series=[
 {size:3,name:'Krátka uzávierka',stages:[1,2,3]},
 {size:5,name:'Mesačná uzávierka',stages:[1,4,7,10,13]},
 {size:15,name:'Ročná uzávierka',stages:bosses.map(b=>b.stage)}
]
function recover(team,hp,n){
 const cap=fullHP(team)
 return hp.map((v,i)=>v===0?(n%3===0?Math.ceil(cap[i]/4):0):
   Math.min(cap[i],v+Math.ceil((cap[i]-v)*0.4)))
}
export function replayRush(profile,{version,run,size,setup,rounds}){
 const route=series.find(s=>s.size===size)
 check(version===1&&typeof run==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(run)&&
   route&&Array.isArray(rounds)&&rounds.length<=size)
 const fights=route.stages.map(n=>openFight(profile,{...setup,boss:bosses[n-1].id,mode:'rush'}))
 let hp=fullHP(setup.team),status='active',turns=0,wins=0,downs=0,ults=0
 const history=[]
 for(const [i,row] of rounds.entries()){
   const s=fights[i],r=row.result
   check(status==='active'&&row.boss===s.boss&&row.key===run+'-'+(i+1))
   const m=summarize(s,r)
   check(equal(hp,r.start)&&hp.every((v,k)=>v>0||r.hp[k]===0))
   downs+=hp.filter((v,k)=>v>0&&!r.hp[k]).length
   turns+=r.turns
   ults+=r.ults.length
   hp=[...r.hp]
   if(!m.win)status='lost'
   else if(++wins===size)status='won'
   else hp=recover(s.team,hp,wins)
   history.push({boss:s.boss,turns:r.turns,outcome:r.outcome,hp:[...r.hp]})
 }
 const next=status==='active'?{...fights[wins],key:run+'-'+(wins+1),start:hp}:null
 const title=status!=='won'?'Bez titulu':downs?'Uzávierka splnená':'Úplná dochádzka'
 return {status,next,summary:{size,wins,turns,downs,ults,losses:Number(status==='lost'),title,history}}
}
export function startRush(profile,run,size,setup){
 const first=openFight(profile,{...setup,boss:'hydra',mode:'rush'})
 const log={version:1,run,size,setup:first,rounds:[]}
 replayRush(profile,log)
 return log
}
export function settleRush(profile,log,row){
 const next={...log,rounds:[...log.rounds,structuredClone(row)]}
 replayRush(profile,next)
 return next
}
export function resumeRush(profile,log,snapshot,restore){
 const state=replayRush(profile,log)
 if(snapshot==null)return state
 check(state.next&&snapshot.key===state.next.key&&count(snapshot.revision)&&typeof restore==='function')
 const battle=restore(structuredClone(snapshot),structuredClone(state.next))
 check(battle&&battle.key===state.next.key&&battle.revision===snapshot.revision)
 return {...state,battle}
}
