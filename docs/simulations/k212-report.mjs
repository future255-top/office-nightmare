import {readFileSync,writeFileSync} from 'node:fs'
import {byKey,setup} from './k212-audit.mjs'
import {tradable} from './k15-rules.mjs'
import assert from 'node:assert/strict'
const out=process.argv[2]
const csv=(name,rows)=>writeFileSync(out+'/k212-'+name+'.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(cols=>cols.join(',')).join('\n')+'\n')
const rows=[]
for(const state of ['normal','low','hydra'])for(const team of state==='hydra'?[0]:[0,1,2,3]){
 const data=JSON.parse(readFileSync(out+'/'+team+'-'+state+'.json','utf8'))
 const keys=setup(team,state).a.deck
 const span=9+(keys.includes('r')?1:0)
 assert.equal(data.length,state==='hydra'?span:span*2+2*keys.filter(tradable).length)
 for(const x of data){
  assert(x.n===100&&x.state===state&&x.team===team&&x.id===byKey.get(x.k).id)
  assert(x.seen>=x.used&&x.used>=x.needed&&x.intact<=x.wins)
  if(x.prize==='-')assert(x.rank===1)
  if(x.prize.startsWith('*'))assert(tradable(x.prize[1]))
 }
 rows.push(...data)
}
csv('trials',rows)
const summary=[]
for(const state of ['normal','low','hydra'])for(const [k,c] of byKey)for(const rank of [1,2]){
 const set=rows.filter(r=>r.state===state&&r.k===k&&r.rank===rank&&r.mode==='6')
 if(!set.length){assert.equal(state,'hydra');continue}
 const s=field=>set.reduce((a,x)=>a+x[field],0)
 summary.push({state,k,card:c.name,rank,n:s('n'),seen:s('seen'),used:s('used'),needed:s('needed'),
  winDelta:s('wins')-s('withoutWins'),intactDelta:s('intact')-s('withoutIntact'),hpDelta:s('hp')-s('withoutHP'),
  turnDelta:s('turns')-s('withoutTurns'),vsBaseWin:s('wins')-s('baseWins'),vsBaseIntact:s('intact')-s('baseIntact'),
  vsBaseHP:s('hp')-s('baseHP'),vsBaseTurns:s('turns')-s('baseTurns')})
}
assert.equal(summary.length,73)
csv('summary',summary)
// Compare independent casts of every pair. Use the same ally, boss, incoming
// attack and energy. Keep numeric effects separate from the kind of outcome.
// No claim of interchangeability outside the probes, especially across owners.
function probe(c,rank){
 const team=c.heroId==='elixir'?1:0
 const base=setup(team,'normal')
 const slot=c.starter?c.key:base.a.deck.find(k=>base.a.owner(k)===['aegis','chronos','ember','elixir'].indexOf(c.heroId)%3&&tradable(k))
 const ctx=setup(team,'normal',c.starter?(rank===2?'+'+slot:''):'*'+slot,!c.starter&&rank===2)
 const {a,begin,cast}=ctx
 assert.equal(a.active(slot),c.key)
 const trials=[]
 for(const hurt of [0,5,12])for(const burn of [0,2])for(const ward of [0,6])
 for(const group of [false,true])for(const covered of [false,true])for(const last of [false,true]){
  const s=begin(30001)
  Object.assign(s,{hand:[slot],discard:[],pile:a.deck.filter(k=>k!==slot),boss:80,
   e:last?c.cost:4,life:a.life.map(x=>x-hurt),fire:Array(burn).fill(4),burn,
   sh:Array(3).fill(covered?18:0),ward,base:group?8:15,t:0,target:group?[0,1,2]:[1]})
  const z=structuredClone(s)
  cast(z,slot,1)
  const hp=z.life.map((v,i)=>v-s.life[i]),sh=z.sh.map((v,i)=>v-s.sh[i])
  const residualFire=z.burn,changed=z.burn-s.burn
  const damage=s.boss+s.ward-z.boss-z.ward
  const tag=[c.cost,c.target,z.loan,Number(z.weak),Number(z.guard),Number(z.echo),Math.sign(changed),
   Number(damage>0),Number(hp.some(n=>n>0)),Number(sh.some(n=>n>0)),Number(z.recover.some(n=>n>0)),Number(z.plus)]
  const result=a.resolve(z)
  const exact=[...tag,damage,...hp,...sh,...z.recover,residualFire,z.boss,z.ward,z.e,...result.forces,...z.life]
  trials.push({last,tag:tag.join('/'),exact:exact.join('/')})
 }
 return trials
}
const probes=[...byKey.values()].map(c=>({k:c.key,tests:[...probe(c,1),...probe(c,2)]}))
const pairs=[]
for(const [i,l] of probes.entries())for(const r of probes.slice(i+1)){
 const n=l.tests.length
 const count=(field,last)=>l.tests.filter((v,j)=>v.last===last&&v[field]===r.tests[j][field]).length
 const row={a:l.k,b:r.k,perEnergy:n/2,kindAt4:count('tag',false),kindLast:count('tag',true),
  sameAt4:count('exact',false),sameLast:count('exact',true)}
 pairs.push(row)
}
assert.equal(pairs.length,120)
assert(pairs.some(p=>p.a==='d'&&p.b==='a'&&p.kindAt4===p.perEnergy&&!p.kindLast&&!p.sameAt4))
csv('pairs',pairs)
console.log({conditions:rows.length,pairs:pairs.length,casts:probes.flatMap(x=>x.tests).length})
