import {make} from '../a41/scene.mjs'
import {path,linear,glint,stroke,aura} from '../../../docs/simulations/a37-jewels.mjs'

// Only the review copies carry these labels. Values in the comparison
// come from the same two independent end-turn actions as the pictures.
const gold=(g,w)=>linear(g,0,0,w,0,'#80501a','#efd48a','#fff3b1','#f9bf5a','#fff3bf','#d99839','#956021')
export function plate(h){
 const c=make(1600,h),g=c.getContext('2d')
 const metal=gold(g,1600)
 g.fillStyle=linear(g,0,0,0,h,'#060915','#102037','#061426','#020916')
 g.fillRect(0,0,1600,h)
 aura(g,[800,0],640,'45,104,197',.135)
 for(const edge of [0,1600]){
  g.save();g.translate(edge,0);if(edge)g.scale(-1,1)
  stroke(g,[[2,2],[800,2]],metal,3)
  stroke(g,[[0,14],[33,14],[49,23],[286,23],[315,10],[800,10]],metal,1.65)
  stroke(g,[[6,0],[6,h-46],[42,h-10],[800,h-10]],metal,2.1)
  stroke(g,[[10,h-68],[10,h-50],[42,h-18],[266,h-18]],'#936435',1.45)
  g.restore()
 }
 g.textAlign='center';g.textBaseline='middle'
 return {c,g,metal}
}
export function type(g,x,y,text,sz,max,plain=false){
 g.font=plain?sz+'px "DejaVu Sans",sans-serif':'bold '+sz+'px "Liberation Serif",serif'
 g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#030812'
 g.strokeText(text,x,y,max)
 g.fillStyle=plain?'#ecf6ff':linear(g,0,y-sz*.5,0,sz,'#fffadc','#ffedb2','#ffce68','#ffedb7')
 g.fillText(text,x,y,max)
}
export function gem(g,x,y,metal){
 path(g,[[x-15,y],[x,y-15],[x+15,y],[x,y+15]],'#481908',metal,2)
 path(g,[[x-7,y],[x,y-7],[x+7,y],[x,y+7]],'#ffba3c')
 glint(g,[x,y],14,'255,124,11',.74)
}
export function caption(take,total,name='NADČAS'){
 const {c,g,metal}=plate(292)
 for(const edge of [0,1600]){
  g.save();g.translate(edge,0);if(edge)g.scale(-1,1)
  stroke(g,[[134,116],[207,116],[224,103],[354,103],[372,116],[409,116]],metal,2.2)
  stroke(g,[[167,126],[359,126]],'#91692e',1.4)
  gem(g,335,116,metal)
  g.restore()
 }
 type(g,800,55,name+'    ·    0'+(take.index+1)+' / 0'+total+'    ·    0,5×',25,530)
 type(g,800,118,take.title.toUpperCase(),56,744)
 type(g,800,196,take.note,35,1470,true)
 return c
}
export function compare(first,second){
 const {c,g,metal}=plate(900)
 type(g,800,97,'NADČAS',76,960)
 type(g,800,169,'Rovnaký ťah, rozdiel jednej karty',35,1260,true)
 for(const [j,take] of [first,second].entries()){
  const x=406+788*j
  stroke(g,[[x-386,608],[x-386,223],[x-366,203],[x+366,203],[x+386,223],[x+386,608],
            [x+366,628],[x-366,628],[x-386,608]],metal,2.8)
  type(g,x,266,take.title.toUpperCase(),41,676)
  type(g,x,710,j?'Zahráš Úder štítom':'Ukončíš ťah',35,744,true)
  const n=take.a.strike.force
  type(g,x,799,(j?'Každý stratí ':'Aegis stratí ')+n+' HP',53,735)
 }
 gem(g,800,711,metal)
 return c
}
