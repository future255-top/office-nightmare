// Bake the exact A0–A2 cutouts at build time instead of allocating masks on the phone.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {unifiedTray,detail} from './finish-art.mjs'
import {prepare} from '../lab/a2/layers.js'
import {cast} from '../lab/a2/cast.js'
import {stage} from './effects.mjs'
import {backdrop} from '../../docs/simulations/k25-hand.mjs'
import {seal} from '../../docs/simulations/k26-design.mjs'
import {actors,pedestal} from '../../docs/simulations/a39-actor.mjs'
import {pose} from '../../docs/simulations/a39-actions.mjs'
import {palm} from '../../docs/simulations/a39-spells.mjs'
import {formation} from './cues.mjs'
const {createCanvas:make,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

export async function bake(dir){
 const W=1672,H=941
 const art=await loadImage(dir+'/arena.webp'),office=await loadImage(dir+'/office.webp')
 const l=prepare({make,Path:Path2D,art,office})
 const save=(name,c,q=98)=>writeFileSync(dir+'/'+name+'.webp',c.toBuffer('image/webp',q))
 const floor=make(W,H),v=floor.getContext('2d')
 l.ground(v);l.hud(v);unifiedTray(v,make,backdrop)
 for(const [i,x] of [327,707,1132].entries())seal(v,i,x,605,21,0)
 save('floor-19',floor)
 // Capture only sources used by the actor rig, including Chronos's auxiliary joints.
 const meta={},tiles=[]
 function capture(fn){
  let tile
  fn({drawImage:(img,x,y)=>{tile=[x,y,img.width,img.height];tiles.push({img,tile})}})
  return tile
 }
 for(const key of ['dragon','man','a','e'])meta[key]=Object.fromEntries(Object.entries(l[key]).map(([k,draw])=>[k,capture(draw)]))
 meta.feet=l.feet.map(capture)
 meta.extra={}
 const actor=cast({...l,layer:path=>{const draw=l.layer(path);meta.extra[path]=capture(draw);return draw}})
 let x=2,y=2,h=0
 for(const {tile} of tiles.sort((a,b)=>b.img.height-a.img.height)){
  if(x+tile[2]+2>1536){x=2;y+=h+4;h=0}
  tile.push(x,y);h=Math.max(h,tile[3]);x+=tile[2]+4
 }
 if(y+h+2>2048)throw Error('Oversized actor atlas')
 const sheet=make(1536,y+h+2),g=sheet.getContext('2d')
 for(const {img,tile} of tiles)g.drawImage(img,tile[4],tile[5])
 detail(sheet)
 writeFileSync(dir+'/rig-19.png',sheet.toBuffer('image/png'))

 // Independent image layers also work when all canvas APIs are unavailable.
 const p=pose({id:'idle',duration:0},0,1.6),sprites=make(1648,1110),s=sprites.getContext('2d')
 const field=stage(make,{...l,ground(){},feet:[]},{...actor,guard(){},man(){},mage(){}})
 for(const b of [0,1]){
  s.save();s.beginPath();s.rect(0,b*386,1240,386);s.clip()
  s.translate(-216,b*386-79)
  field(s,{b,life:[0,0,0]},null,0,1.6,true,'')
  s.restore()
 }
 const party=actors(l,{arena:art,elixir:await loadImage(dir+'/elixir.webp')})
 for(const id of [0,1,2,3]){
  const i=Math.min(id,2),group=formation(id===3?[0,1,3]:[0,1,2])
  s.save();s.beginPath();s.rect(id*412,772,412,338);s.clip()
  s.translate(id*412+206-[433,816,1232][i],772-248)
  party.draw(s,p,group,i)
  party.items(s,p,group,{life:[0,1,2].map(j=>i===j)})
  if(id===3)palm(s,p,{id:'idle',hit:-1},-1,true)
  s.restore()
 }
 // One relocatable pedestal in the unused margin of the sprite sheet.
 s.save();s.beginPath();s.rect(1240,0,408,386);s.clip()
 s.translate(1444,-300);pedestal(s,0,'27,181,255');s.restore()
 detail(sprites)
 save('figures-19',sprites)
 v.save();v.beginPath();v.rect(0,79,W,507);v.clip()
 v.drawImage(office,0,0)
 v.restore()
 save('floor-image-19',floor)
 const cards=await loadImage(dir+'/cards-15.webp')
 const small=make(8*224,6*315)
 small.getContext('2d').drawImage(cards,0,0,small.width,small.height)
 save('deck-15',small,96)
 return meta
}
