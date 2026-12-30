import {make,loadImage} from '../lab/a41/scene.mjs'
import {detail} from './finish-art.mjs'
import {segments,rims} from '../lab/a43/keeper.mjs'
import {legArt} from '../lab/a43/scene.mjs'
import {split} from '../../docs/simulations/a39-actor.mjs'
import {palette,rings,ringSide} from './ambient.mjs'
import {emberRing} from '../../docs/simulations/a38-fire.mjs'
import {aura} from '../lab/a01/spell.js'
import {plateSheet} from './plates.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function bakePlates(dir){
 const read=name=>loadImage(resolve(dir,name+'.webp'))
 const pieces=[]
 function cut(name,image){
  if(!name.startsWith('rim-'))detail(image)
  const w=image.width,h=image.height
  const pixels=image.getContext('2d').getImageData(0,0,w,h).data
  let left=w,top=h,right=0,bottom=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(!pixels[(y*w+x)*4+3])continue
   left=Math.min(left,x);top=Math.min(top,y)
   right=Math.max(right,x);bottom=Math.max(bottom,y)
  }
  if(left>right)throw Error('Empty cutout '+name)
  pieces.push({name,image,w:right-left+1,h:bottom-top+1,left,top})
 }
 for(const [id,c] of Object.entries(segments(await read('keeper16'),true)))cut('boss-'+id,c)
 for(const [id,c] of rims().entries())cut('rim-'+id,c)
 for(const [id,c] of Object.entries(split(await read('elixir'))))cut('care-'+id,c)
 const legs=legArt({arena:await read('arena')})
 for(const [id,x] of [330,1120].entries()){
  const c=make(226,149)
  c.getContext('2d').drawImage(legs,x,434,226,149,0,0,226,149)
  cut('legs-'+id,c)
 }
 const width=1536,cuts={}
 let u=2,v=2,row=0
 pieces.sort((a,b)=>b.h-a.h)
 for(const {name,w,h,left,top} of pieces){
  if(u+w+2>width){u=2;v+=row+4;row=0}
  cuts[name]=[u,v,w,h,left,top]
  row=Math.max(row,h);u+=w+4
 }
 if(v+row+194+ringSide>2048||palette.length>32||ringSide*rings.length>width)throw Error('Cutouts exceed a mobile sheet')
 const atlas=make(width,v+row+194+ringSide),g=atlas.getContext('2d')
 for(const [i,radius] of rings.entries()){
  const scale=(ringSide-2)/(2*radius*1.43)
  g.save();g.translate((i+.5)*ringSide,v+row+2+ringSide/2)
  g.scale(scale,scale/.129)
  emberRing(g,0,0,radius,1,0)
  g.restore()
 }
 for(const [i,tint] of palette.entries())aura(g,[i%16*96+48,atlas.height-144+(i>>4)*96],47,tint,1)
 for(const {name,image,w,h,left,top} of pieces){
  const [x,y]=cuts[name]
  g.drawImage(image,left,top,w,h,x,y,w,h)
 }
 writeFileSync(resolve(dir,plateSheet),atlas.toBuffer('image/png'))
 return cuts
}
