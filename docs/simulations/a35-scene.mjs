import {createRequire} from 'node:module'
import {prepare} from '../../v2/lab/a2/layers.js'
import {cast} from '../../v2/lab/a2/cast.js'
import {reflections,lights} from '../../v2/lab/a2/currents.js'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {windowAt as W} from './a32-watch.mjs'
import {painter} from './k2-board.mjs'
import {collection} from './k25-collection.mjs'
import {drawRow,guardUI} from './k25-hand.mjs'
import {meter,seal} from './k26-design.mjs'
import {tray} from './k26-panel.mjs'
import {hud,numerals} from './a33-scene.mjs'
import {pose,examples,hit} from './a35-action.mjs'
import {invoke,shade,fracture} from './a35-spell.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

function controls(g,set,atlas,a,t,red){
 const s=t<0?a.before:a.after,tick=red?0:t+2.2
 const {poly,vert,text,oct}=painter(g,'ruby')
 g.save()
 hud(g,a,t,red)
 poly([[1259,12],[1421,12],[1438,28],[1438,49],[1422,64],[1259,64]],vert(12,52,'#1b080a','#21070a','#10030a'))
 text('Trojitý výdych',1344,25,23,'#fff2b0',166)
 text(a.force+' → všetci',1344,51,23,'#fff2b0',164)
 drawRow(g,set,s)
 guardUI(g,s.sh)
 const open=red?Number(t<0):1-S(t,0,.222)
 meter(g,{...(t<0?a.ready:a.spent),open:t<0},55,579,tick)
 for(const [id,x] of [327,707,1132].entries()){
  const power=id===1?open:a.allies.includes(id)&&!red?W(t,.22,.52,1.35,1.87):0
  seal(g,id,x,605,21,power)
 }
 if(open){
  g.globalAlpha=open
  oct(39,711,1594,209,36);g.clip()
  g.drawImage(tray(atlas,a.options,1,tick),39,711+20*(1-open))
 }
 g.restore()
}
export async function make(){
 const set=await collection()
 const art=await loadImage('../visuals/bojisko-R2.1.png')
 const office=await loadImage('../../v2/lab/a01/office.webp')
 const atlas=await loadImage('../visuals/k26-atlas.webp')
 const l=prepare({art,office,make:createCanvas,Path:Path2D})
 const {guard,man,mage,dragon}=cast(l)
 const tile=createCanvas(268,213),f=tile.getContext('2d')
 function draw(g,a,t,{red=false,time=t+1.6,body=false}={}){
  const p=pose(a,t,time,red)
  g.save()
  if(body){man(g,p.chronos);g.restore();return p}
  l.ground(g)
  g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
  dragon(g,p.hydra,p.t);reflections(g,p)
  for(const foot of l.feet)foot(g)
  if(!red){shade(g,a,p,t);fracture(g,p,a,t)}
  guard(g,p.aegis);man(g,p.chronos);mage(g,p.ember)
  const hide=red?0:W(t,.025,.21,hit+.26,hit+.683)
  if(hide){
   g.save();g.beginPath();g.rect(0,79,1672,507);g.rect(724,262,268,213);g.clip('evenodd')
   lights(g,p);g.restore()
   if(hide<1){
    f.clearRect(0,0,268,213);f.save();f.translate(-724,-262);lights(f,p);f.restore()
    g.save();g.globalAlpha=1-hide;g.globalCompositeOperation='lighter'
    g.drawImage(tile,724,262);g.restore()
   }
  }else lights(g,p)
  if(!red){invoke(g,p,a,t);numerals(g,a,t)}
  g.restore()
  l.hud(g);controls(g,set,atlas,a,t,red)
  g.restore()
  return p
 }
 return {draw,tests:examples()}
}
