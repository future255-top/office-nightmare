import {make} from '../lab/a41/scene.mjs'
import {sample} from '../lab/a2/tracks.js'
import {lights} from '../lab/a2/currents.js'
import {glowSheet,region,cycle,ornamentHz} from './ambient.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export function bakeAmbient(dir){
 const sheet=make(2016,2040),g=sheet.getContext('2d')
 for(let f=0;f<cycle*ornamentHz;f++){
  const p=sample(f/ornamentHz)
  const anchors=[p.aegis.palmR,p.chronos.hand,p.ember.palmL]
  for(const [id,[u,v]] of anchors.entries()){
   const [x,y,n,w,dx,dy]=region(id,f)
   const s=(n-2)/w
   g.save();g.beginPath();g.rect(x+1,y+1,n-2,n-2);g.clip()
   g.translate(x+n/2,y+n/2);g.scale(s,s);g.translate(-u-dx,-v-dy)
   lights(g,p,anchors.map((_,j)=>j===id),true)
   g.restore()
  }
 }
 writeFileSync(resolve(dir,glowSheet),sheet.toBuffer('image/webp',96))
}
