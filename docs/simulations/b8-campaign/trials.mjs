import {engine,setup,base} from './synergy.mjs'
import {decision} from './play.mjs'
import {models} from './models.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const heroes=[...new Set(base.map(c=>c.heroId))].sort()
export const teams=heroes.flatMap((a,i)=>heroes.slice(i+1).flatMap((b,j)=>heroes.slice(i+j+2).map(c=>[a,b,c])))
export function battle(b,initial,policy,mode){
 const trial=engine(b,mode,5,1),m=models[b]
 let s=initial,steps=0
 while(s.outcome==='active'){
  assert(++steps<1024&&s.heroes.turn<=120)
  const move=decision(m,s,policy)
  s=trial.play(s,move).state
 }
 const {count}=trial
 assert(count.refunds<=count.turns*2&&count.triples<=1)
 return {...count,win:Number(s.outcome==='win'),draw:Number(s.outcome==='draw'),hp:s.heroes.team.map(t=>t.hp)}
}
export function run(seeds){
 const rows={},frequency=Array(55).fill(0),withCombo=Array(55).fill(0),lineups={},changed=[]
 for(const team of teams)for(const b of [8,10])for(const seed of seeds){
  const init=setup(b,team,seed)
  for(const policy of ['beginner','average']){
   const answers={}
   for(const mode of ['0','A','B','P','C']){
    const r=battle(b,init,policy,mode)
    answers[mode]=r
    const row=rows[mode]??={}
    for(const group of ['total',b,policy]){
     const d=row[group]??={n:0,better:0,worse:0,seen:0}
     d.n++;d.seen+=Number(r.pairs>0)
     d.better+=Number(r.win>answers['0'].win)
     d.worse+=Number(r.win<answers['0'].win)
     for(const [k,v] of Object.entries(r))if(typeof v==='number')d[k]=(d[k]??0)+v
    }
    if(mode==='C'){
     for(const id of r.used)frequency[id-1]++
     for(const id of new Set(r.used))withCombo[id-1]++
     const name=team.join('/')
     const t=lineups[name]??={control:0,wins:0,pairs:0,triples:0}
     t.control+=answers['0'].win;t.wins+=r.win;t.pairs+=r.pairs;t.triples+=r.triples
     if(!r.triples)assert.deepEqual(r,answers.P)
     if(r.win!==answers.P.win)changed.push({name,b,policy,seed,win:r.win})
    }
   }
  }
 }
 return {seeds,rows,frequency,withCombo,changed,lineups}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(run([1,47,10001,10003]),null,2))
