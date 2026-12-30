import {createRequire} from 'node:module'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {clock} from './a38-actions.mjs'
import {scene} from './a38-scene.mjs'
import {painter} from './k2-board.mjs'
import {S,linear,fire} from './a38-fire.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const [dir,out,mode,which]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const {draw,cases}=await scene(dir)
const w=1672,h=942,canvas=make(w,h),g=canvas.getContext('2d')
function caption(a,t){
 const {id,rank,plan,intent}=a
 if(a.tick&&a.core&&t>=a.tick-.57)return ['Žeravé jadro','Horenie '+a.after.fire[0]+' + 1   ·   −'+a.strike.tick+' HP']
 if(id==='!2')return [a.title,t<1.568?'Ulti   ·   nabíjanie':'Útok 12   ·   horenie 2 × 4']
 const label=a.title+(rank===1?' I':' II')
 if(id==='w')return [label,'Útok bossa z '+intent.force+' na '+plan.force]
 if(id==='h')return [label,'Dve dávky   ·   horenie 2 × '+a.burn[0]]
 if(id==='p'){
  if(a.counter&&t>=.825)return [label,t>=a.impact?'Tri bloky   ·   odplata 12':'Tri štíty   ·   výdych za 5']
  return [label,'Útok '+a.power+'   ·   +4 za plný blok']
 }
 const name=['Aegis','Chronos','Ember'][a.aim]
 if(a.demo&&t<.049)return [label,'Skúška II   ·   horenie 5']
 return [label,'Horenie '+a.burn[0]+'   ·   '+(a.extra[a.aim]?name+'  +4':'bez štítu')]
}
function plate(a,t){
 const {oct,vert,crown,text}=painter(g,'amber'),w=392
 const [label,sub]=caption(a,t)
 g.save();g.translate(28,108)
 g.shadowColor='#010914';g.shadowBlur=14
 oct(0,0,w,100,15,vert(0,100,'#562014fb','#25101af9','#0d0e21fa'),crown(0,w),2.6)
 g.shadowBlur=0
 oct(5,5,w-10,90,12,null,'#d7a6489e',.9)
 fire(g,[43,65],18,t+clock[cases.indexOf(a)])
 const x=(w+60)/2
 text(label,x,31,32,'#ffe8ac',w-87)
 g.fillStyle=linear(g,66,54,w-86,0,'#ffb11700','#fbe7a2ad','#ffb11700')
 g.fillRect(66,53,w-86,1)
 text(sub,x,74,20,'#fff2d6',w-78,false)
 g.restore()
}
const main=[[0,132,-.703],[1,132,-.741],[2,228,-.779],[3,222,-.746],
 [4,258,-.822],[5,144,-.782],[6,222,-.746],[7,222,-.755],[8,234,-.841],[9,408,-1.167]]
const details=[[1,219,-.08,166],[3,270,-.06,94],[4,408,-.145,124],[8,225,-.113,141]]
function frame(i,t,close=false,bare=false){
 const a=cases[i]
 g.save()
 if(close){
  const u=S(t,.139,.648),v=S(t,.18,.79)
  const [x,y,z]=i===4?[828,332.5,1.38]:i===8?[899-72*v,332.5,1.38]:
   i===3?[1052-58*u,317-23*u,1.867]:[1037-59*u,312-33*u,1.966]
  g.translate(836,471);g.scale(z,z);g.translate(-x,-y)
 }else g.scale(1,h/941)
 draw(g,a,t,{time:t+clock[i],detail:close||bare})
 g.restore()
 if(!bare&&!close)plate(a,t)
}
const stills=[
 [.216,.404,.58],[.244,.482],[.256,.43,.558,.782,1.579,1.913],
 [.297,.462,.706,1.664,1.893],[.221,.356,1.522,1.672,1.879,2.183],
 [.2,.399],[.338,.764],[.527,.776],[.342,.578,.802,1.907],
 [-.22,.369,.842,1.179,1.512,1.862,2.044,2.254,2.401,2.48,2.565,2.658,2.747,2.931,3.126,3.459,3.771,4.003,4.326]
]
const active=i=>!which||which.split(',').map(Number).includes(i)
const send=async(x,y,w,h)=>{
 const pixels=g.getImageData(x,y,w,h)
 if(!process.stdout.write(Buffer.from(pixels.data.buffer)))await once(process.stdout,'drain')
}
if(mode==='--preview'){
 for(const [i,times] of stills.entries())if(active(i))for(const t of times){
  frame(i,t)
  const dest=out+'/s'+i+'-'+Math.round(t*1000)
  writeFileSync(dest+'.jpg',canvas.toBuffer('image/jpeg',96))
  if([.482,.43,1.579,1.879,.802,1.862,2.565].includes(t))writeFileSync(dest+'.webp',canvas.toBuffer('image/webp',86))
 }
 for(const [i,t] of [[1,.45],[3,.412],[4,1.797],[8,.614]])if(active(i)){
  frame(i,t,true)
  const crop=make(w,694)
  crop.getContext('2d').drawImage(canvas,0,-124)
  writeFileSync(out+'/detail'+i+'.jpg',crop.toBuffer('image/jpeg',96))
 }
}else if(mode==='--loop'){
 for(let f=0;f<132;f++){
  frame(9,f/25-.167,false,true)
  await send(158,80,1356,506)
 }
}else{
 const detail=mode==='--detail'
 for(const [i,n,start,hz=60] of (detail?details:main))if(active(i)){
  for(let f=0;f<n;f++){
   frame(i,start+f/hz,detail)
   const head=i===0||detail&&i===1?1:S(f,0,9),tail=S(n-1-f,0,9)
   const alpha=.958*(1-head*tail)
   if(alpha>.001){g.fillStyle='rgba(2,6,18,'+alpha+')';g.fillRect(0,0,w,h)}
   if(detail)await send(0,124,w,694)
   else await send(0,0,w,h)
  }
 }
}
