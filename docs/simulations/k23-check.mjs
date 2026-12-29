import assert from 'node:assert/strict'
import {cards,setup,preview} from './k23-cards.mjs'
import {checkSet,deal,state,checkForecast} from './k2-verify.mjs'
checkSet(cards,'../visuals/ember-k23.webp','4b113a043db9203abefc4b262d0bc3dcd2f318591f1c08199c9c9ca0ea4f22b3')
for(const opts of [{team:3,prize:'+h'},{prize:'*v'},{prize:'*h',power:5},{rankII:true},{prize:'+w',rankII:true}])
 assert.throws(()=>setup(opts))
let cases=0
for(const team of [0,1,2])for(const c of cards)for(const ii of [false,true]){
 for(const k of c.starter?[c.key]:['w','h','p']){
  const a=setup({team,prize:c.starter?(ii?'+'+k:''):'*'+k,rankII:ii&&!c.starter})
  for(const turn of [1,2,3])for(const last of [true,false])for(const ward of [0,3,11])for(const count of [0,1,3,4]){
   const s=state(a,k,turn)
   s.e=last?c.cost:4;s.ward=ward
   s.fire=[4,5,4,5].slice(0,count);s.burn=count
   const p=checkForecast(preview,a,s,k,c)
   const hit=c.key==='p'?(ii?5:3):c.key==='C'?(ii?3:2):0
   const added=c.key==='h'?(ii?[5,5]:[4,4]):c.key==='C'?[4]:[]
   const queue=[...s.fire,...added].slice(0,4)
   const weak=c.key==='w'?(ii?4:3):0
   assert.deepEqual([p.queued,p.remainingFire,p.damage,p.absorbed,p.tick,p.charge,p.weak],
    [queue,queue.slice(1),Math.max(0,hit-ward),Math.min(ward,hit),queue.length?queue[0]+1:0,c.cost,!!weak])
   const dmg=turn===1?[15,0,0]:turn===2?(last?[5,5,5]:[0,9,0]):[8,8,16]
   assert.deepEqual(p.loss,dmg.map(n=>Math.max(0,n-weak)))
   cases++
  }
 }
}
// A mark at full capacity never replaces an older dose. Detonation takes the one passive.
{
 const a=setup(),s=state(a,'hu'),t=structuredClone(s)
 a.cast(s,'h');a.cast(s,'u');a.end(s)
 a.cast(t,'u');a.cast(t,'h');a.end(t)
 assert.deepEqual([s.boss,t.boss,s.burn,t.burn],[116,121,0,1])
}
{
 const a=setup({prize:'*p'}),s=state(a,'hp')
 s.ward=11;s.charge=6;s.fire=[5,4,5];s.burn=3
 a.cast(s,'!2')
 assert.deepEqual(s.fire,[5,4,5,4])
 assert.equal(s.boss,135)
 assert.deepEqual(preview(a,s,'p').queued,[5,4,5,4])
}
{
 const a=setup({prize:'*h'}),s=state(a,'hu')
 s.fire=[4];s.burn=1
 a.cast(s,'u')
 assert.equal(s.boss,121)
 assert.equal(preview(a,s,'h').tick,4)
}
// Fire cancels a killing blow before it lands. Full blocks, never partial ones, trigger echo.
{
 const a=setup(),s=a.begin(0,2)
 a.end(s);deal(a,s,'p')
 s.sh=[8,7,9]
 const p=preview(a,s,'p')
 assert.deepEqual([p.loss,p.echo,p.remaining,p.crystal],[[0,1,0],8,69,true])
 s.boss=7
 s.fire=[4];s.burn=1
 const q=preview(a,s,'p')
 assert.deepEqual([q.targets,q.tick,q.loss,q.echo],[[],4,[0,0,0],0])
}
{
 const a=setup(),s=a.begin(0,3)
 a.end(s);a.end(s);deal(a,s,'hw')
 s.boss=s.before-13
 assert.equal(preview(a,s,'h').interrupted,true)
 s.boss++
 assert.equal(preview(a,s,'h').interrupted,false)
 a.cast(s,'w');a.end(s)
 assert.equal(a.intent(s).force,10)
 a.end(s);assert.equal(a.intent(s).force,8)
}
console.log('PASS',cases,'Ember casts and forecasts, burn queue, weakness, counters, interruption, ultimate, ordering')
