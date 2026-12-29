import {training, sum, over} from './k15-rules.mjs'
import assert from 'node:assert/strict'

// Place known cards in hand without duplicating them in the draw pile.
function fixed(a,hand,b=1){
 const s=a.begin(b,53)
 s.hand=Array.from(hand);s.pile=a.deck.filter(k=>!hand.includes(k))
 return s
}
const a=training()
{
 const s=a.begin(0,53)
 assert.throws(()=>a.cast(s,'!0'))
 a.cast(s,'h');a.cast(s,'u')
 assert.deepEqual([s.boss,s.charge,s.plus,s.ignited,s.burn],[60,4,true,true,0])
 a.end(s)
 a.cast(s,'g')
 assert(a.available(s,0))
 const u=structuredClone(s)
 a.cast(s,'!0')
 const r=a.end(s)
 assert.deepEqual([s.boss,s.charge,s.life,s.sh,r.reflected],[52,0,[35,32,28],[1,0,0],8])
 s.charge=6
 for(let i=0;i<3;i++)assert(!a.available(s,i))
 a.cast(u,'!1');assert.equal(u.boss,42)
}
{
 const s=fixed(a,'dp');s.charge=4
 a.cast(s,'d');a.cast(s,'p')
 assert.equal(a.allies(s),2)
 a.cast(s,'!1')
 assert.equal(s.boss,112-6-3-22)
}
{
 const s=fixed(a,'u');s.charge=6
 a.cast(s,'!2');assert.deepEqual(s.fire,[4,4])
 a.cast(s,'u');assert.deepEqual([s.boss,s.burn,s.charge],[80,0,0])
}
{
 const el=training({team:1})
 const s=fixed(el,'lt');s.life=[27,22,10];s.charge=6
 el.cast(s,'!0')
 assert.deepEqual([s.life,s.sh,s.recover],[[34,30,18],[1,0,0],[1,0,0]])
 el.cast(s,'l',2);assert.equal(sum(s.recover),1)
 el.end(s);assert.deepEqual([s.life[0],s.gains[0]],[21,1])
}
{
 const s=fixed(a,'vdg');s.charge=3
 a.cast(s,'g');a.cast(s,'d')
 assert.equal(s.charge,6);assert(!a.available(s,2))
 a.end(s);assert(a.available(s,2))
 s.life[2]=0
 assert.throws(()=>a.cast(s,'!2'));assert.equal(s.charge,6)
}
{
 const e=training({team:1,prize:'*t'}),s=fixed(e,'t')
 s.life[0]=23
 e.cast(s,'t',0);assert.deepEqual([s.life[0],s.recover[0]],[27,5])
 s.life[0]=0;e.end(s)
 assert(!s.life[0]&&!s.gains[0]);assert(s.hand.every(k=>e.owner(k)!==0))
}
{
 const h=training({prize:'+h'}),s=fixed(h,'h')
 h.cast(s,'h');s.ward=11;h.end(s)
 assert.deepEqual([s.boss,s.ward,s.fire],[106,11,[5]])
 h.end(s);assert.equal(s.boss,100)
}
{
 const z=training({prize:'*g'}),s=fixed(z,'g')
 s.target=[1];z.cast(s,'g');assert.deepEqual(z.intent(s).target,[0])
 s.t=1;s.base=9;s.e=0
 assert.deepEqual(z.intent(s).target,[0,1,2])
 assert.equal(z.intent(s).force,5)
}
{
 const s=fixed(a,'h');s.boss=4
 a.cast(s,'h');a.end(s)
 assert(over(s));assert.equal(sum(s.life),108)
}
console.log('K1.5 rule checks passed')
