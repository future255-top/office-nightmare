import {createRequire} from 'node:module'
import {rewardArt} from './k27-cards.mjs'
import {panel} from './k27-panel.mjs'
import {W,H} from './k25-hand.mjs'
import {maxHP} from './k16-match.mjs'
import {page,header} from './k25-collection.mjs'
import {names,pages} from './k27-rewards.mjs'
import {painter} from './k2-board.mjs'
import {victory,open,act} from './k27-rewards.mjs'
import assert from 'node:assert/strict'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

export async function makeView(){
 const art=await loadImage('../visuals/vitazstvo-R2.2.png')
 assert.deepEqual([art.width,art.height],[W,H])
 const result=victory()
 assert.deepEqual(result.hp,[32,29,25])
 const s=open(result)
 const chosen=act(s,'select','B'),replace=act(chosen,'replace'),swap=act(replace,'remove','r')
 const alt=act(open(result,1,'elixir'),'filter',3)
 const warning=act(act(act(alt,'select','E'),'replace'),'remove','l')
 const up=act(s,'select','v')
 return {art,...await rewardArt(),field:createCanvas(W,H),
  states:{start:s,up,chosen,replace,swap,warning,new:act(swap,'confirm'),improved:act(up,'confirm'),alt,
   second:act(s,'page',1),third:act(s,'page',-1),filter:act(s,'filter',1)}}
}
export function paint(v,name,t=0,bloom=0,heal=1,flash=0){
 const s=typeof name==='string'?v.states[name]:name
 const g=v.field.getContext('2d')
 g.drawImage(v.art,0,0)
 if(s.prize)restored(g,s,heal,flash)
 panel(g,v,s,t,bloom)
 return v.field
}
function restored(g,s,k,flash){
 const {poly,line,vert,haze,text}=painter(g,'ruby')
 const colors=[['#6bfaff','#00a6ff','#04589e','#01277e','#058ae3'],
  ['#ffd375','#ff4039','#cd050d','#7f0509','#e52210'],['#fff591','#ffba09','#d86800','#963c00','#ff7a00']]
 for(const [i,x] of [426,820,1244].entries()){
  const m=maxHP[i],gain=s.healed[i]-s.before[i],hp=s.before[i]+Math.round(gain*k)
  const bar=226*hp/m-113
  g.save();g.translate(x,649)
  poly([[-113,0],[-100,-14],[100,-14],[113,0],[100,14],[-100,14]],'#17111b')
  g.save();g.clip()
  g.fillStyle=vert(-14,28,...colors[i]);g.fillRect(-114,-14,bar+114,28)
  line([[-115,-11],[bar,-11]],'#ffffcb99',2)
  line([[bar,-14],[bar,14]],'#b2ffda',2)
  if(flash)haze(bar,1,55,'#8effad99')
  g.restore()
  g.shadowColor='#080514';g.shadowBlur=6
  for(let n=0;n<3;n++)text(hp+' / '+m,0,1,28,n===2?'#fff5b9':'#100912',145)
  if(flash&&gain){
   g.globalAlpha=flash
   const dy=-28-k*29
   haze(143,dy,37,'#003b23fe')
   text('+'+gain,143,dy,32,'#92ffb7',66,false)
  }
  g.restore()
 }
}

export function overview(v){
 const w=1540,h=2556,f=createCanvas(w,h),g=f.getContext('2d')
 page(g,w,h);header(g,'ODMENY HRDINOV',w)
 const {diamond,text,horiz,line,ornament}=painter(g,'ruby')
 const order=[1,0,2,3]
 for(const [i,h] of order.entries()){
  const y=225+567*i
  diamond(80,y-37,10,['#56eeff','#ff614f','#ffa725','#66ffa2'][h])
  text(names[h].toUpperCase(),242,y-37,35,'#fff0c1',255,true,2.4)
  line([[393,y-37],[704,y-37]],horiz(393,311,'#ab7627','#ffd993','#b37325'),1.8)
  diamond(704,y-37,5,'#e6a333')
  text('VYLEPŠENIA   ·   II',920,y-37,24,'#fee6b5',344,false,2)
  ornament(1146,y-37,336,'VÝMENA   ·   NEW',202)
  const s=h===3?v.states.alt:act(v.states.start,'filter',h)
  for(const [j,key] of pages(s)[0].entries()){
   const x=[50,406,762,1146][j]
   g.drawImage(v.offers.get(key),x,y)
  }
 }
 text('Vyber jednu odmenu. Nová karta nahradí jednu z kariet toho istého hrdinu.',770,2489,28,'#ffecbf',1413,false,.3)
 return f
}
