import {createRequire} from 'node:module'
import {prepare} from '../../v2/lab/a2/layers.js'
import {cast} from '../../v2/lab/a2/cast.js'
import {reflections,lights} from '../../v2/lab/a2/currents.js'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {windowAt as W} from './a32-watch.mjs'
import {painter} from './k2-board.mjs'
import {collection,byKey,rankMarker} from './k25-collection.mjs'
import {drawCard,layout,guardUI,backdrop,counters} from './k25-hand.mjs'
import {hud,numerals} from './a33-scene.mjs'
import {guard as ward} from './a33-impact.mjs'
import {echoBeam} from './a33-sum.mjs'
import {pose,echoCard,examples} from './a34-action.mjs'
import {castEcho,darken,rupture} from './a34-spell.mjs'
import {cardArt,bashArt} from './a34-glass.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

const catalogue=new Map(byKey)
catalogue.set('B',{...byKey.get('B'),...echoCard,tile:0})
catalogue.set('d',{...byKey.get('d'),name:'Úder štítom',tile:0})
export const effect=(a)=>'Útok '+a.base+'|Ozvena +'+a.bonus
function card(key,face,rank=1){
 const art=createCanvas(768,512),ctx=art.getContext('2d')
 const c=createCanvas(336,473),g=c.getContext('2d')
 if(key==='B')cardArt(ctx,rank);else bashArt(ctx)
 painter(g,key==='B'?'ruby':'sapphire',art,{small:true}).card({...catalogue.get(key),face},0,0)
 if(rank===2)rankMarker(g)
 return c
}
function hand(g,set,a,t,red){
 const s=t<0?a.before:a.after
 const q=red?Number(t>=0):S(t,.085,.38)
 const from=layout(a.before.keys),end=layout(a.after.keys)
 const slots=red?layout(s.keys):q===1?end:from.map(f=>{
  const z=end.find(r=>r.key===f.key)
  return z?{...f,x:f.x+q*(z.x-f.x)}:{...f,y:f.y-61*S(t,0,.18),alpha:1-S(t,0,.172)}
 })
 backdrop(g,slots.length,1-Math.sin(q*Math.PI));counters(g,s)
 const focus=red?0:W(t,-.845,-.49,0,.178)
 for(const slot of slots){
  const media=slot.key==='B'?set.echo.get(a.rank+'-'+a.bonus):set.medium
  drawCard(g,media,slot,s.energy,slot.key==='B'?focus:0,catalogue)
 }
 guardUI(g,s.sh)
}
export async function make(){
 const set=await collection()
 set.medium.set('d',card('d','Útok 4|So štítom +3'))
 set.echo=new Map()
 for(const rank of [1,2])for(let bonus=0;bonus<=5;bonus++){
  const face=effect({base:rank===1?8:10,bonus})
  set.echo.set(rank+'-'+bonus,new Map([['B',card('B',face,rank)]]))
 }
 const art=await loadImage('../visuals/bojisko-R2.1.png')
 const office=await loadImage('../../v2/lab/a01/office.webp')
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
  if(!red)darken(g,p,a,t)
  ward(g,p,a,t,red)
  if(!red)rupture(g,p,a,t)
  guard(g,p.aegis);man(g,p.chronos);mage(g,p.ember)
  const hide=red?0:W(t,.006,.136,a.echo?a.echo-.115:1.324,a.echo?a.echo+.17:1.682)
  if(hide){
   g.save();g.beginPath();g.rect(0,79,1672,507);g.rect(724,262,268,213);g.clip('evenodd')
   lights(g,p);g.restore()
   if(hide<1){
    f.clearRect(0,0,268,213);f.save();f.translate(-724,-262);lights(f,p);f.restore()
    g.save();g.globalAlpha=1-hide;g.globalCompositeOperation='lighter'
    g.drawImage(tile,724,262);g.restore()
   }
  }else lights(g,p)
  if(!red){castEcho(g,p,a,t);echoBeam(g,p,a,t);numerals(g,a,t)}
  g.restore()
  l.hud(g);hud(g,a,t,red);hand(g,set,a,t,red)
  g.restore()
  return p
 }
 return {draw,tests:examples(),set}
}
