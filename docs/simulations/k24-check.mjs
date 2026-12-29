import assert from 'node:assert/strict'
import {cards,setup,preview} from './k24-cards.mjs'
import {checkSet,deal,state,checkForecast} from './k2-verify.mjs'
checkSet(cards,'../visuals/elixir-k24.webp','7b9d843db084046014e2e1c8102853ea09cff5ceb0fffdc926e77d8be3b97962')
for(const opts of [{team:0},{prize:'*x'},{prize:'*v'},{prize:'*l',power:7},{rankII:true},{prize:'+t',rankII:true}])
 assert.throws(()=>setup(opts))
assert.throws(()=>setup().begin(0,7))
let cases=0
for(const team of [1,2,3])for(const c of cards)for(const ii of [false,true]){
 for(const k of c.starter?[c.key]:['l','t']){
  const a=setup({team,prize:c.starter?(ii?'+'+k:''):'*'+k,rankII:ii&&!c.starter})
  for(const turn of [1,2,3])for(const last of [true,false])for(const ward of [0,5,20]){
   for(const aim of a.targeted(k)?[0,1,2]:[undefined])for(const missing of [0,3,12]){
    for(const burning of team===3?[false]:[false,true]){
     const s=state(a,k,turn)
     s.e=last?c.cost:4;s.ward=ward
     s.life=a.life.map(hp=>hp-missing)
     if(burning){s.fire=[4];s.burn=1}
     const p=checkForecast(preview,a,s,k,c,aim)
     const hit=c.key==='x'?(ii?10:8)+(burning?8:0):0
     const power={l:ii?9:7,t:ii?4:3,E:ii?5:4,x:0}[c.key]
     const heal=[0,1,2].map(i=>c.key==='t'||i===aim?Math.min(missing,power):0)
     const shield=[0,1,2].map(i=>c.key==='l'&&i===aim?power-heal[i]:0)
     assert.deepEqual([p.heal,p.shield,p.damage,p.absorbed,p.tick,p.queued,p.charge],
      [heal,shield,Math.max(0,hit-ward),Math.min(ward,hit),burning?5:0,s.fire,c.cost])
     const first=heal.findIndex(v=>v>0)
     const expected=heal.map((v,i)=>{
      const held=(i===first?1:0)+(c.key==='E'&&i===aim?power:0)
      return s.life[i]+v>p.loss[i]?Math.min(held,missing-v+p.loss[i]):0
     })
     assert.deepEqual(p.recovery,expected)
     cases++
    }
   }
  }
 }
}
// A fire primer doubles the base attack but the catalyst does not consume any fire.
{
 const a=setup({team:2}),s=state(a,'hx'),t=structuredClone(s)
 a.cast(s,'h')
 const p=preview(a,s,'x')
 assert.deepEqual([p.damage,p.queued,p.tick,p.remainingFire],[16,[4,4],5,[4]])
 a.cast(s,'x');a.end(s)
 a.cast(t,'x');a.cast(t,'h');a.end(t)
 assert.deepEqual([s.boss,t.boss,s.burn,t.burn],[115,123,1,1])
}
// A transfer at full HP adds only a shield. Team healing triggers the passive once.
{
 const a=setup(),s=state(a,'lt')
 s.life=[34,24,25]
 a.cast(s,'l',0)
 assert.deepEqual([s.sh,s.mended],[[7,0,0],-1])
 a.cast(s,'t')
 assert.deepEqual([s.life,s.recover,s.mended],[[34,27,28],[0,1,0],1])
 a.end(s)
 assert.deepEqual(s.life,[26,28,28])
}
// Healing order changes the overflow. The first HP restored gets the passive.
{
 const a=setup(),s=state(a,'lt'),t=structuredClone(s)
 s.life[0]=t.life[0]=30
 a.cast(s,'t');a.cast(s,'l',0)
 a.cast(t,'l',0);a.cast(t,'t')
 assert.deepEqual([s.sh[0],t.sh[0],s.recover[0],t.recover[0]],[6,3,1,1])
}
// Don't heal a dead hero. A delayed dose survives the caster, not the recipient.
{
 const a=setup({prize:'*l'}),s=state(a,'l')
 s.life[0]=6
 const p=preview(a,s,'l',0)
 assert.deepEqual([p.heal[0],p.loss[0],p.recovery[0]],[4,10,0])
 a.cast(s,'l',0);a.end(s)
 assert.equal(s.life[0],0)
 const t=state(a,'l')
 t.life=[6,20,28]
 a.cast(t,'l',1);a.end(t)
 assert.deepEqual(t.life,[0,29,28])
 const z=state(a,'l');z.life[1]=0
 for(const aim of [1,-1,3,undefined])assert.throws(()=>preview(a,z,'l',aim))
 const j=state(a,'l')
 const q=preview(a,j,'l',0)
 assert.deepEqual([q.heal[0],q.recovery[0]],[0,4])
 j.boss=2;j.burn=1;j.fire=[4];j.life[1]=10
 assert.deepEqual(preview(a,j,'l',1).recovery,[0,0,0])
}
// The team ultimate grants at most five points of shield per living hero.
{
 const a=setup(),s=state(a,'x',3)
 s.charge=6;s.life=[34,29,0]
 a.cast(s,'!0')
 assert.deepEqual([s.life,s.sh,s.recover,s.signer,s.charge,s.e],[[34,32,0],[5,5,0],[0,1,0],0,0,2])
}
// K1.5: an isolated Elixir always keeps access to her one attack after a swap.
for(const prize of ['*l','*t']){
 const a=setup({prize}),s=state(a,'ltx')
 s.life=[12,0,0];s.boss=3
 assert.equal(preview(a,s,'x').remaining,0)
 a.cast(s,'x')
 assert.equal(s.boss,0)
}
console.log('PASS',cases,'Elixir casts and forecasts, healing, shields, fire, order, delayed recovery, ultimate, last attack')
