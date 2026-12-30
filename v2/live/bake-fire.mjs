import {make} from '../lab/a41/scene.mjs'
import {bay} from '../../docs/simulations/a38-collapse.mjs'
import {fire,flicker} from '../../docs/simulations/a38-fire.mjs'
import {sheet,cell} from './fire-plates.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export function bakeFire(folder){
 const canvas=make(1536,1768),g=canvas.getContext('2d')
 function tile(kind,i,x,y,paint){
  const [u,v,w,h]=cell(kind,i)
  g.save();g.beginPath();g.rect(u+1,v+1,w-2,h-2);g.clip()
  g.translate(u+1+x,v+1+y);paint();g.restore()
 }
 for(let i=0;i<50;i++)tile('drive',i,75,40,()=>{
  bay(g,[0,0],100,32,-.99+i%10*.095,0,[0,.24,.51,.73,1][Math.floor(i/10)],i%5,0)
 })
 for(let i=0;i<36;i++){
  const t=i/36
  for(const grade of [1,2])tile('fire',i+36*(grade-1),55,117,()=>{
   fire(g,[0,0],42,t*6*Math.PI/6.7,grade,0,null,true)
  })
  tile('sparks',i,20,97,()=>flicker(g,[0,0],12,86,t,4,1,null,true))
  tile('ash',i,41,159.6,()=>flicker(g,[0,0],25,141.2,t,24,1,null,true))
 }
 writeFileSync(resolve(folder,sheet),canvas.toBuffer('image/webp',95))
}
