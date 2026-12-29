import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {CARDS} from '../../v2/src/game/catalog.js'

export function checkSet(cards,atlas,hash){
 assert.equal(createHash('sha256').update(readFileSync(atlas)).digest('hex'),hash)
 assert.equal(cards.length,4)
 for(const f of ['id','tile','key','artId','animation'])assert.equal(new Set(cards.map(c=>c[f])).size,4)
 for(const [i,c] of cards.entries()){
  const base=CARDS.find(k=>k.id===c.id)
  for(const p of ['heroId','starter','artId'])assert.equal(c[p],base[p])
  assert.equal(c.tile,i)
  assert(c.face.includes(String(c.value))&&c.rankII.includes(String(c.upgraded)))
 }
}
export function deal(a,s,hand){
 s.hand=[...hand]
 s.pile=a.deck.filter(k=>!s.hand.includes(k))
 s.discard=[]
 assert.equal([...s.hand,...s.pile].sort().join(''),a.deck.slice().sort().join(''))
}
export function state(a,hand,turn=1){
 const s=a.begin(1,7)
 assert.deepEqual([s.hand.length,s.boss,s.e,s.charge],[5,136,4,0])
 for(let i=1;i<turn;i++)a.end(s)
 deal(a,s,hand)
 return s
}
// Run the forecast and then the original rules on a separate state through the next turn.
export function checkForecast(preview,a,s,k,c,aim){
 const snap=structuredClone(s),p=preview(a,s,k,aim)
 assert.deepEqual(s,snap)
 assert.deepEqual([p.id,p.cost,a.active(k),a.cost(k),a.targeted(k)],[c.id,c.cost,c.key,c.cost,c.target==='ally'])
 assert.equal(p.signer,s.t===2&&s.b?a.slots.indexOf(c.heroId==='ember'?2:3):null)
 const x=structuredClone(s)
 a.cast(x,k,aim)
 assert.deepEqual([x.e,x.charge,x.ward,x.boss,x.fire],[s.e-p.cost,p.charge,s.ward-p.absorbed,s.boss-p.damage,p.queued])
 assert.deepEqual(x.life,s.life.map((hp,i)=>hp+p.heal[i]))
 assert.deepEqual(x.sh,s.sh.map((n,i)=>n+p.shield[i]))
 if(x.boss){
  const res=a.end(x)
  assert.deepEqual([res.target,res.tick,res.echo,res.reflected],[p.targets,p.tick,p.echo,p.reflected])
  assert.deepEqual(x.life,s.life.map((hp,i)=>hp+p.heal[i]-p.loss[i]+p.recovery[i]))
  assert.deepEqual([x.boss,x.fire],[p.remaining,p.remainingFire])
 }
 return p
}
