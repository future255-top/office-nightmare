import {createRequire} from 'node:module'
import {motion} from './a31-motion.mjs'
import {read} from './a31-action.mjs'
import {spell} from './a31-spell.mjs'
import {painter} from './k2-board.mjs'
import {collection} from './k25-collection.mjs'
import {drawRow,layout,guardUI,W,H} from './k25-hand.mjs'
import {prepare} from '../../v2/lab/a2/layers.js'
import {cast} from '../../v2/lab/a2/cast.js'
import {reflections,lights} from '../../v2/lab/a2/currents.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {smooth as S} from '../../v2/lab/a01/pose.js'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
function cards(g,set,a,t,red){
 const s=t<0?a.before:a.after
 const shift=red?(t>=0?1:0):S(t,.085,.36)
 const sel=red?0:S(t,-.6,-.33)*(1-S(t,0,.172))
 const slots=layout(a.before.keys),end=layout(a.after.keys)
 const adjusted=slots.map(f=>{
  const z=end.find(r=>r.key===f.key)
  if(z)return {...f,x:f.x+shift*(z.x-f.x)}
  return {...f,y:f.y-44*S(t,0,.172),alpha:1-S(t,0,.15)}
 })
 drawRow(g,set,{...s,upgraded:a.before.upgraded},{slots:shift===1?end:adjusted,focus:'a',amount:sel,ornaments:1-Math.sin(Math.PI*shift)})
 guardUI(g,s.sh)
}
function bar(g,a,t,red){
 const hp=read(a,t)
 if(hp===a.hp)return
 const {poly,vert,text}=painter(g,'ruby')
 const end=511+637*hp/80
 const trail=a.hits.reduce((r,k)=>r+(red?0:k.damage*(1-S(t-k.at,.04,.32))),0)*637/80
 g.save()
 poly([[510,53],[523,40],[1137,40],[1149,53],[1136,66],[523,66]],'#171427')
 g.clip()
 g.fillStyle=vert(40,26,'#1d0d24','#21132b','#070e1c')
 g.fillRect(510,40,640,26)
 g.fillStyle=vert(40,26,'#4dff4e','#09c82e','#017b17','#026d0e','#043609','#1ace14')
 g.fillRect(510,40,end-510,26)
 for(let x=510;x<end-30;x+=34)poly([[x,43],[x+33,43],[x+12,63]],'#b2ff900f')
 g.fillStyle='#ffcb53';g.fillRect(end,40,trail,26)
 g.fillStyle='#fffab1';g.fillRect(end-1,40,2,26)
 g.restore()
 g.save();g.shadowColor='#080210';g.shadowBlur=4
 for(let i=0;i<3;i++)text(hp+' / 80',833,54,27,i===2?'#fff5b9':'#100912',145)
 g.restore()
}
function numerals(g,p,a,t,reduced){
 for(const [i,k] of a.hits.entries()){
  const d=t-k.at
  if(d<0||d>.86)continue
  const alpha=reduced?1:S(d,0,.046)*(1-S(d,.51,.86))
  const x=i?1000:966,y=(i?293:243)-(reduced?30:57*(1-(1-d/.86)**3))
  const r=(i?31:46)*(reduced?1:1+.18*Math.sin(Math.PI*S(d,0,.19)))
  g.save();g.globalAlpha=alpha
  g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+r+'px "DejaVu Serif",serif'
  g.lineJoin='round';g.lineWidth=i?5:7
  g.strokeStyle=i?'#622207':'#470715'
  g.shadowColor=i?'#ff8b0d':'#ed1106';g.shadowBlur=11
  g.strokeText('−'+k.damage,x,y);g.shadowBlur=0
  g.fillStyle=i?'#ffe173':'#fff9cf'
  g.fillText('−'+k.damage,x,y)
  g.restore()
 }
}
export async function make(revision=null){
 const set=await collection()
 const art=await loadImage('../visuals/bojisko-R2.1.png')
 const office=await loadImage('../../v2/lab/a01/office.webp')
 const l=prepare({art,office,make:createCanvas,Path:Path2D})
 const {guard,man,mage,dragon}=cast(l)
 const layer=createCanvas(256,210),f=layer.getContext('2d')
 function draw(g,a,t,{time=t+1.4,reduced=false,ui=true,body=false}={}){
  const actual=t
  const p=(revision?.force??motion)(reduced?1.4:time,t,a.rank,a.passive,reduced)
  if(revision)t=revision.phase(t)
  g.save()
  if(body){man(g,p.chronos);g.restore();return p}
  l.ground(g)
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  dragon(g,p.hydra,p.t)
  reflections(g,p)
  for(const foot of l.feet)foot(g)
  const power=reduced?0:S(t,0,.172)*(1-S(t,.36,.67))
  if(power){
   g.save();g.fillStyle='rgba(1,4,22,'+(.24*power)+')';g.fillRect(0,79,W,510)
   g.globalCompositeOperation='lighter'
   g.translate(846,492);g.scale(1,.36)
   aura(g,[0,0],201,'255,28,5',.33*power)
   g.restore()
  }
  if(revision&&!reduced)revision.light(g,p,actual,a.rank)
  if(revision&&!reduced)revision.rupture(g,p,actual,a.rank)
  guard(g,p.aegis);man(g,p.chronos);mage(g,p.ember)
  // Keep the other two heroes' A2 effects at full strength during the cast.
  const vanish=reduced?0:S(t,.003,.1)*(1-S(t,.46,.70))
  if(vanish){
   g.save();g.beginPath();g.rect(0,79,1672,507);g.rect(730,268,256,210);g.clip('evenodd')
   lights(g,p);g.restore()
   if(vanish<1){
    f.clearRect(0,0,256,210);f.save();f.translate(-730,-268);lights(f,p);f.restore()
    g.save();g.globalAlpha=1-vanish;g.globalCompositeOperation='lighter'
    g.drawImage(layer,730,268);g.restore()
   }
  }else lights(g,p)
  if(revision&&!reduced)revision.charge(g,p,actual,a.rank)
  spell(g,p,t,a,reduced)
  numerals(g,p,a,t,reduced)
  g.restore()
  if(ui){l.hud(g);bar(g,a,t,reduced);cards(g,set,a,t,reduced)}
  g.restore()
  return p
 }
 return {draw,set,l}
}
