import assert from 'node:assert/strict'
import {make} from '../a41/scene.mjs'
import {assets} from '../a43/scene.mjs'
import {continuity,near,dist} from '../a43/continuity.mjs'
import {pose,clockwork} from '../a43/keeper.mjs'
import {example} from '../a44/motion.mjs'
import {phase,defeat,transformTime,defeatTime,shock,lastTick} from './transition.mjs'
import {writeFileSync} from 'node:fs'

const art=await assets(process.argv[2])
const stats={frames:0,heroes:0,loose:0}
const actor=clockwork(art.keeper,true,true)
const panel=make(1350,780),g=panel.getContext('2d')
for(const [id,duration,move,decoration,keys] of [
 ['phase',transformTime,phase,shock,[0,.4,.76,.98,1.58]],
 ['defeat',defeatTime,t=>defeat(t,true),lastTick,[.1,.56,1.18,1.61,2.1]],
 ['early',defeatTime,t=>defeat(t,false),lastTick,[]]
]){
 const take={...example(0),start:0,frames:Math.ceil(duration*60),id}
 continuity(art,take,(_,__,t)=>move(t),stats,(t,k)=>{
  const field={boss:[598,272]},v=pose(take.clock+t,move(t),field)
  for(const name of ['watch','head','core','palm','loop'])
   near(dist(k[name],v[name]),dist(k.core,v.core))
 })
 for(const [i,t] of keys.entries()){
  g.save();g.translate(i%3*450,Math.floor(i/3)*390);g.beginPath();g.rect(0,0,450,390);g.clip()
  g.translate(-645,-70);g.drawImage(art.room,0,79)
  const k=actor(g,take.clock+t,false,move(t))
  decoration(g,k,t);g.restore()
 }
 if(keys.length&&process.argv[3])writeFileSync(process.argv[3]+'/'+id+'.jpg',panel.toBuffer('image/jpeg',90))
}
assert.equal(phase(transformTime).heat,1)
assert.equal(phase(transformTime).spin,1)
assert.equal(defeat(defeatTime,true).opacity,0)
console.log('PASS',stats)
