import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {CARDS} from '../../v2/src/game/catalog.js'
import {cards,setup,preview} from './k22-cards.mjs'
import {entry} from './k16-match.mjs'

const file=process.argv[2]||'../visuals/aegis-k22.webp'
assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),'ec8cf16def6bffcad0b622bc0157f0e580293a85b63dd9affed006018ac4656d')
assert.equal(cards.length,4)
for(const field of ['id','tile','key','artId','animation'])assert.equal(new Set(cards.map(c=>c[field])).size,4)
for(const c of cards){
 const base=CARDS.find(k=>k.id===c.id)
 for(const prop of ['id','heroId','cost','target','starter','artId'])assert.equal(c[prop],base[prop])
 if(c.starter)assert.equal(c.name,base.name)
 else assert.deepEqual([base.name,c.name],['Ochrana dátového skladu','Zastupovanie'])
 assert(c.face.includes(String(c.value))&&c.rankII.includes(String(c.upgraded)))
}
assert.deepEqual(entry([0,31,15],'half',0),[24,32,22])
for(const opts of [{team:1,prize:'+v'},{prize:'*d'},{prize:'*a'},{prize:'*v',power:14},{rankII:true},{prize:'+g',rankII:true}])
 assert.throws(()=>setup(opts))
function deal(a,s,hand){
 s.hand=[...hand];s.pile=a.deck.filter(k=>!s.hand.includes(k));s.discard=[]
 assert.equal(new Set([...s.hand,...s.pile]).size,9)
}
function state(a,hand,turn=1){
 const s=a.begin(1,7)
 assert.deepEqual([s.hand.length,s.boss,s.e,s.charge],[5,136,4,0])
 for(let i=1;i<turn;i++)a.end(s)
 deal(a,s,hand)
 return s
}
let cases=0
for(const team of [0,2,3])for(const c of cards)for(const ii of [false,true]){
 for(const k of c.starter?[c.key]:['v','g']){
  const a=setup({team,prize:c.starter?(ii?'+'+k:''):'*'+k,rankII:ii&&!c.starter})
  assert.equal(a.cost(k),c.cost)
  assert.equal(a.active(k),c.key)
  assert.equal(a.targeted(k),c.target==='ally')
  for(const turn of [1,2,3])for(const last of [true,false])for(const ward of [0,4,11]){
   for(const aim of a.targeted(k)?[0,1,2]:[undefined]){
    const s=state(a,k,turn)
    s.e=last?c.cost:4;s.ward=ward
    const before=structuredClone(s),p=preview(a,s,k,aim)
    assert.deepEqual(s,before)
    const n=ii?c.upgraded:c.value
    const shield=[0,1,2].map(i=>c.key==='g'||(c.key==='A'&&i===0)||(c.key==='v'&&i===aim)?n:0)
    const hit=c.key==='d'?n:0
    const group=turn===3||(turn===2&&last)
    const target=group?[0,1,2]:[turn===1||c.key==='A'?0:team===3?2:1]
    const raw=turn===1?[15,0,0]:turn===3?[16,8,8]:last?[5,5,5]:[0,1,2].map(i=>i===target[0]?9:0)
    const loss=raw.map((v,i)=>Math.max(0,v-shield[i]))
    assert.deepEqual([p.id,p.cost,p.damage,p.absorbed,p.shield,p.charge,p.signer,p.targets,p.loss],
      [c.id,c.cost,Math.max(0,hit-ward),Math.min(hit,ward),shield,c.cost,turn===3?0:null,target,loss])
    a.cast(s,k,aim)
    assert.deepEqual([s.e,s.sh,s.ward],[before.e-c.cost,shield,ward-p.absorbed])
    a.end(s)
    assert.deepEqual(s.life,before.life.map((hp,i)=>hp-loss[i]))
    assert.equal(s.boss,p.remaining)
    assert.deepEqual(s.sh,[Number(p.crystal),0,0])
    assert(!s.guard)
    cases++
   }
  }
 }
}
// K1.3 excludes the real recipient of Pressure, even if a different ally was announced.
for(const hp of [27,1]){
 const a=setup({prize:'*g'}),s=a.begin(1,7,[hp,32,28])
 deal(a,s,'g')
 assert.deepEqual(s.target,[1])
 assert.deepEqual(preview(a,s,'g').targets,[0])
 assert.equal(s.prev,1)
 a.cast(s,'g')
 assert.deepEqual(a.end(s).target,[0])
 assert.equal(s.life[0],Math.max(0,hp-4))
 assert.equal(s.prev,0)
 assert.deepEqual(a.intent(s).target,[1])
}
{
 const a=setup({prize:'*g'}),s=state(a,'g')
 s.life=[42,0,0]
 s.pile=['v','d']
 a.cast(s,'g');a.end(s)
 assert.deepEqual(a.intent(s).target,[0])
}
// The last point of energy changes the attack even after a redirect has been played.
{
 const a=setup({prize:'*v'}),s=state(a,'vdg',2)
 s.e=2
 const p=preview(a,s,'v')
 assert.deepEqual([p.targets,p.loss,p.crystal],[[0],[0,0,0],true])
 a.cast(s,'v')
 const q=preview(a,s,'d')
 assert.deepEqual([q.targets,q.loss],[[0,1,2],[0,5,5]])
 a.cast(s,'d');a.end(s)
 assert.deepEqual(s.sh,[1,0,0])
}
// Order matters. Weakness reduces the signature to 13 on the final caster.
for(const ii of [false,true]){
 const a=setup({prize:'*g',rankII:ii}),s=state(a,'gw',3),t=structuredClone(s)
 a.cast(s,'w')
 const p=preview(a,s,'g')
 assert.deepEqual([p.loss,p.signer,p.crystal],[[ii?0:2,5,5],0,ii])
 a.cast(t,'g');a.cast(t,'w')
 assert.deepEqual(a.intent(t).forces,[5,5,13])
}
// Only living allies can be shielded. A dead Aegis cannot cast or react.
{
 const a=setup(),s=state(a,'vg')
 s.life[1]=0
 for(const aim of [1,3,-1,undefined])assert.throws(()=>preview(a,s,'v',aim))
 assert.deepEqual(preview(a,s,'g').shield,[5,0,5])
 s.life[0]=0
 assert.throws(()=>preview(a,s,'g'))
}
// Three full blocks are worth one point of crystal memory. The passive never multiplies.
{
 const a=setup(),s=a.begin(0,1)
 a.end(s);deal(a,s,'wgp')
 a.cast(s,'w');a.cast(s,'p')
 const p=preview(a,s,'g')
 assert.deepEqual([p.echo,p.loss,p.crystal,p.remaining],[12,[0,0,0],true,65])
 a.cast(s,'g');a.end(s)
 assert.deepEqual(s.sh,[1,0,0])
 deal(a,s,'g')
 const q=preview(a,s,'g')
 assert.deepEqual([q.targets,q.loss,q.crystal],[[],[0,0,0],false])
}
// The ultimate reflects half of absorption, rounded down, capped at eight.
{
 const a=setup()
 for(const [turn,expected] of [[1,6],[2,8]]){
  const s=a.begin(0,5)
  if(turn===2)a.end(s)
  s.charge=6
  if(turn===1){deal(a,s,'v');a.cast(s,'v',0)}
  a.cast(s,'!0')
  const r=a.end(s)
  assert.equal(r.reflected,expected)
  assert.equal(s.charge,0)
  s.charge=6
  assert(!a.indices(s).some(i=>a.available(s,i)))
 }
}
// End-of-turn fire can cancel the boss action. The guard must not pretend to have blocked it.
{
 const a=setup({prize:'*g'}),s=state(a,'g',2)
 s.boss=3;s.burn=1;s.fire=[4]
 const p=preview(a,s,'g')
 assert.deepEqual([p.fire,p.targets,p.loss,p.crystal,p.remaining],[3,[],[0,0,0],false,0])
}
console.log('PASS',cases,'Aegis forecasts and casts, IDs, allies, redirects, signature, crystal, echo, ultimate and fire')
