import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('length.json',import.meta.url)))
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
function quantile(a,p){
 const v=a.toSorted((x,y)=>x-y),pos=(v.length-1)*p,i=Math.floor(pos)
 return v[i]+(v[Math.ceil(pos)]-v[i])*(pos-i)
}
const med=a=>quantile(a,0.5)
const fixed=r=>5+3.5*r.n+0.5*r.losses
const minutes=(r,sec)=>fixed(r)+r.turns*sec/60
const f=x=>+x.toFixed(2)
 const stats=rs=>({count:rs.length,turns:med(rs.map(r=>r.turns)),retries:med(rs.map(r=>r.losses)),
  fallen:f(mean(rs.map(r=>r.fallen))),teams:f(mean(rs.map(r=>r.teams))),late:f(mean(rs.map(r=>r.lateTeams))),
  heroes:f(mean(rs.map(r=>r.heroes))),last:f(mean(rs.map(r=>r.lastUses))),rewards:f(mean(rs.map(r=>r.rewards))),
  times:[30,45,60,75,90].map(t=>[t,f(med(rs.map(r=>minutes(r,t)))),rs.filter(r=>minutes(r,t)>=240&&minutes(r,t)<=360).length]),
  seconds:[240,360].map(target=>f(med(rs.map(r=>(target-fixed(r))*60/r.turns)))),
  at60:[.1,.9].map(p=>f(quantile(rs.map(r=>minutes(r,60)),p)))})
for(const n of [10,12,15]){
 const sample=data.filter(r=>r.n===n),done=sample.filter(r=>r.won),clean=done.filter(r=>!r.stalls.length)
 const stops=sample.filter(r=>!r.won).map(r=>r.stop)
 console.log(n,JSON.stringify({done:done.length,stalls:sample.flatMap(r=>r.stalls),stops,clean:stats(clean)}))
 for(const rotate of [false,true])console.log(rotate,JSON.stringify(stats(clean.filter(r=>r.rotate===rotate))))
 const bosses={}
 for(const r of sample){
  const reached=new Set()
  for(const [id,t,w] of r.fights){
   const b=bosses[id]??={entries:0,firstWins:0,turns:[],all:[]}
   if(!reached.has(id)){b.entries++;b.firstWins+=w;b.turns.push(t)}
   reached.add(id);b.all.push(t)
  }
 }
 for(const [id,b] of Object.entries(bosses))if(!Number(id)||Number(id)>7)
  console.log(id,b.entries,b.firstWins,med(b.turns),b.all.length,Math.max(...b.all))
}
const paired=Object.values(Object.groupBy(data,r=>[r.seed,r.rescue,r.rotate].join('/'))).filter(group=>group.every(x=>x.won&&!x.stalls.length))
for(const n of [10,12,15]){
 const a=paired.flat().filter(x=>x.n===n)
 console.log('matched',n,a.length,med(a.map(x=>x.turns)),med(a.map(x=>minutes(x,60))),f(mean(a.map(x=>x.lateTeams))))
}
for(const n of [10,12,15])for(const style of ['both','fixed','rotate']){
 const a=paired.flat().filter(r=>r.n===n&&(style==='both'||r.rotate===(style==='rotate')))
 console.log(n,style,JSON.stringify(stats(a)))
}
