import {createRequire} from 'node:module'
import {collection,header,page} from './k25-collection.mjs'
import {painter} from './k2-board.mjs'
import {deal,drawRow,guardUI,alternatives,W,H} from './k25-hand.mjs'
import {prepare} from '../../v2/lab/a2/layers.js'
import {scene} from '../../v2/lab/a2/scene.js'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

export async function makeView(){
 const set=await collection()
 const art=await loadImage('../visuals/bojisko-R2.1.png')
 const office=await loadImage('../../v2/lab/a01/office.webp')
 const layers=prepare({art,office,make:createCanvas,Path:Path2D})
 const fields=scene(layers),turns=deal()
 const field=createCanvas(W,H),g=field.getContext('2d')
 const draw=(t,index=0,style={})=>{
  fields(g,t)
  const state=turns[index]
  g.save();g.imageSmoothingQuality='high'
  drawRow(g,set,state,style)
  guardUI(g,state.sh,style.lights)
  g.restore()
  return field
 }
 return {draw,field,set,art,fields,turns}
}

export function comparisons({art,set}){
 const sheet=createCanvas(1800,1270),g=sheet.getContext('2d')
 page(g,1800,1270);header(g,'KARTY V RUKE',1800)
 const {line,diamond,text,horiz}=painter(g,'ruby')
 const captions=[
  ['3 KARTY','Hydra   ·   po použití dvoch kariet'],
  ['5 KARIET','Keeper   ·   po záchrane Elixir'],
  ['7 KARIET','Keeper   ·   po dobratí cez Náhodnú vzorku II']
 ]
 for(const [i,state] of alternatives().entries()){
  const y=223+358*i
  const [title,subtitle]=captions[i]
  diamond(83,y-38,10,'#ffc44c')
  text(title,238,y-37,34,'#fff0c1',240,true,2.1)
  line([[398,y-38],[961,y-38]],horiz(398,563,'#ad7934','#ffe3a2','#ad7934'),1.8)
  diamond(973,y-38,6,'#ed9236')
  text(subtitle,1368,y-38,25,'#fee6b5',718,false,.4)
  g.save();g.translate(64,y-701)
  g.beginPath();g.rect(0,701,W,H-701);g.clip()
  g.drawImage(art,0,0)
  drawRow(g,set,state)
  g.restore()
 }
 return sheet
}
