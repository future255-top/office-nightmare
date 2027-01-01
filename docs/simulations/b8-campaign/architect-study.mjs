import {finish} from './architect-last.mjs'
import {choices,teams,fresh} from './architect-opening.mjs'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(process.argv[2]))
const part=Number(process.argv[3]??0),count=Number(process.argv[4]??1)
for(const x of data){
 if(x.i%count!==part)continue
 const team=teams[x.i],opts=choices(team)
 const base=fresh(team,x.seed)
 base.heroes.boss=48;base.heroes.usedBy=team[0]
 for(const [mode,state] of [['clean',base],['full',x.s]]){
  if(!state)continue
  for(const max of [192,216,240]){
   for(let j=-1;j<opts.length;j++){
    if(j>=0&&j%3!==x.seed-1)continue
    const r=finish(state,max,opts[j])
    console.log([mode,x.i,x.seed,max,j,r.turn,r.outcome,r.used,r.interrupts,r.strikes].join(','))
   }
  }
 }
}
