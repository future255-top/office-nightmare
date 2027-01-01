import {campaign,choose} from './paths.mjs'
import {models} from './models.mjs'
import {fight} from './energy.mjs'
// Select only by available roster, never by outcome or drawn cards.
const pairs={fire:['ember','chronos'],shield:['aegis','ember'],curse:['hex','nox'],heal:['elixir','aurora']}
const rows={}
for(const seed of [1,47,10001]){
 campaign(seed,'nox','average',{control:true,visit({boss,stop}){
  if(boss<5)return
  const m=models[boss]
  for(const [kind,ids] of Object.entries(pairs)){
   const team=stop.teams.find(t=>ids.every(id=>t.includes(id)))
   if(!team)continue
   const initial=m.battle(stop.start(team,choose(stop,team,m.kitchen,0)))
   const r=rows[kind]??={n:0,turns:0,triggers:0}
   for(const style of ['average','beginner']){
    const {a}=fight(boss,initial,style,[seed,'nox',boss,1].join('/'),3)
    r.n++
    r.turns+=a.turns
    r.triggers+=a[kind]
   }
  }
 }})
}
console.log(JSON.stringify(rows,null,2))
