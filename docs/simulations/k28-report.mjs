import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {policies,routes,ranges,size} from './k28-run.mjs'
import {byKey} from './k25-collection.mjs'
import {names} from './k27-rewards.mjs'
const out=process.argv[2]
const data=routes(),columns=['kind','boss','party','prize','slot','reward','games','wins','three_alive_wins','win_gain','win_loss','wins_A','wins_B','max_turns']
const csv=[columns.join(',')]
const table=[]
for(const kind of policies){
 const groups=ranges.map(offset=>{
  const sample=JSON.parse(readFileSync(join(out,kind+'-'+offset+'.json')))
  assert.equal(sample.kind,kind);assert.equal(sample.offset,offset)
  assert.equal(sample.hydra.n,size);assert.equal(sample.rows.length,data.length)
  for(const [i,row] of sample.rows.entries()){
   assert.equal(row.n,sample.hydra.wins)
   assert.equal(row.prize,data[i].prize);assert.equal(row.team,data[i].team)
   const ctrl=sample.rows.find(r=>r.team===row.team&&r.prize==='none')
   assert.equal(row.wins-ctrl.wins,row.gain-row.lost)
   assert(row.all<=row.wins&&row.wins<=row.n)
  }
  return sample
 })
 function add(results,team,prize,a){
  const card=prize==='none'?null:byKey.get(prize[1])
  const result=card?(prize[0]==='+'?card.name+' II':byKey.get(a.active(card.key)).name):''
  const count=key=>results.reduce((n,r)=>n+(r[key]||0),0)
  const row=[kind,a?'Keeper':'Hydra',team,prize.replace('+','II-').replace('*','NEW-'),card?.name||'',result,
   ...['n','wins','all','gain','lost'].map(count),...results.map(r=>r.wins),Math.max(...results.map(r=>r.max))]
  assert.equal(row.length,columns.length)
  assert(!row.some(x=>String(x).includes(',')))
  csv.push(row.join(','))
  table.push(Object.fromEntries(columns.map((k,i)=>[k,row[i]])))
 }
 add(groups.map(g=>g.hydra),names.slice(0,3).join('/'),'none')
 for(const [i,{team,prize,a}] of data.entries())add(groups.map(g=>g.rows[i]),a.slots.map(h=>names[h]).join('/'),prize,a)
}
assert.equal(table.length,284)
writeFileSync(join(out,'k28-results.csv'),csv.join('\n')+'\n')
for(const boss of ['Hydra','Keeper']){
 const f=table.filter(r=>r.boss===boss)
 const total=key=>f.reduce((n,r)=>n+r[key],0)
 console.log(boss,total('games'),total('wins'),total('three_alive_wins'),Math.max(...f.map(r=>r.max_turns)))
 for(const kind of policies){
  const rows=f.filter(r=>r.kind===kind)
  for(const party of new Set(rows.map(r=>r.party))){
   const pick=rows.filter(r=>r.party===party)
   const [base,...paid]=pick
   const stats=r=>r.prize+' '+r.wins+'/'+r.three_alive_wins
   paid.sort((a,b)=>a.wins-b.wins||a.three_alive_wins-b.three_alive_wins)
   const avg=paid.reduce((n,r)=>n+r.wins,0)/(paid.length||1)
   console.log(kind,party,stats(base),paid.length?[stats(paid[0]),avg.toFixed(1),stats(paid.at(-1))].join(' • '):'')
  }
 }
}
