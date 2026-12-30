import {createRequire} from 'node:module'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {clock,nameAt} from './a39-actions.mjs'
import {scene} from './a39-scene.mjs'
import {painter} from './k2-board.mjs'
import {S,linear,drop} from './a39-water.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const [dir,out,mode,which]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const {draw,cases}=await scene(dir)
const w=1672,h=942,canvas=make(w,h),g=canvas.getContext('2d')
function caption(a,t){
 const {id,rank}=a
 const title=a.title+(rank===1?' I':' II')
 const name=nameAt(a,a.aim)
 if(id==='ult')return [a.title,t<1.713?'Ulti   ·   nabíjanie':'Tím +8 HP   ·   štít do 5']
 if(a.strike&&t>a.turn-.184){
  if(id==='t')return ['Druhá dávka','Ďalší ťah   ·   '+nameAt(a,a.patient)+' +1 HP']
  return [a.title,'+'+(a.next.gains[a.patient]-1)+' HP   ·   Druhá dávka +1']
 }
 if(id==='l')return [title,name+'   ·   '+(a.delta[a.aim]?' +3 HP a štít 4':'plné HP, štít 9')]
 if(id==='t')return [title,'Tím +'+(1+rank)+' HP   ·   '+name+' ešte +3']
 if(id==='x')return [title,'Útok '+a.power+'   ·   '+(a.burning?'reakcia s ohňom':nameAt(a,a.patient)+' +2 HP')]
 const n=a.delta[a.aim]
 return [title,(a.demo?'Skúška II':'Dve dávky')+'   ·   '+n+' + '+n+' HP']
}
function plate(a,t){
 const {oct,vert,crown,text}=painter(g,'amber'),w=402
 const [label,sub]=caption(a,t)
 g.save();g.translate(28,108)
 g.shadowColor='#010914';g.shadowBlur=14
 oct(0,0,w,100,15,vert(0,100,'#09453afa','#062a2bf9','#051229fa'),crown(0,w),2.6)
 g.shadowBlur=0
 oct(5,5,w-10,90,12,null,'#d7a6489e',.9)
 drop(g,[44,55],28,t+clock[cases.indexOf(a)])
 const x=(w+60)/2
 text(label,x,31,32,'#ffe8ac',w-87)
 g.fillStyle=linear(g,66,54,w-86,0,'#ffb11700','#fbe7a2ad','#ffb11700')
 g.fillRect(66,53,w-86,1)
 text(sub,x,74,20,'#fff2d6',w-78,false)
 g.restore()
}
const main=[[0,158,-.779],[1,156,-.781],[2,308,-.802],[3,156,-.761],
 [4,154,-.796],[5,154,-.772],[6,150,-.808],[7,150,-.771],[8,302,-.817],[9,302,-.818],[10,364,-1.204]]
const details=[[0,225,-.113,142],[2,350,-.08,86],[7,211,-.113,159],[9,350,-.113,88]]
function frame(i,t,close=false,bare=false){
 const a=cases[i]
 g.save()
 if(close){
  const u=S(t,.139,.648),v=S(t,.18,.79)
  const [x,y,z]=i===0?[1049-40*v,303-13*v,1.74]:
   i===7?[1071-71*u,306-18*u,1.848]:[837,332.5,1.38]
  g.translate(836,471);g.scale(z,z);g.translate(-x,-y)
 }else g.scale(1,h/941)
 draw(g,a,t,{time:t+clock[i],detail:close||bare})
 g.restore()
 if(!bare&&!close)plate(a,t)
}
const stills=[
 [-.49,.145,.266,.381,.46,.53,.769,1.076],[-.426,.251,.357,.45,.709],
 [.157,.288,.412,.532,.641,.808,1.1,1.862,2.053,2.424,2.876,3.187],
 [-.5,.341,.502,.59,.778],[.221,.31,.539,.785],[-.36,.498,.729],
 [.3,.446,.559],[-.31,.304,.465,.566,.755],
 [.194,.326,.44,.588,.783,1.253,1.748,2.719,3.067],
 [-.51,.281,.46,1.316,2.694,3.018],
 [-.38,.233,.537,.814,1.18,1.376,1.596,1.817,1.948,2.083,2.199,2.29,2.375,2.48,2.598,2.816,2.972,3.154,3.567,3.819]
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
  if([.381,.641,.539,.566,.326,3.018,1.817,2.816].includes(t))writeFileSync(dest+'.webp',canvas.toBuffer('image/webp',86))
 }
 for(const [i,t] of [[0,.326],[2,.517],[7,.318],[9,2.725]])if(active(i)){
  frame(i,t,true)
  const crop=make(w,694)
  crop.getContext('2d').drawImage(canvas,0,-124)
  writeFileSync(out+'/detail'+i+'.jpg',crop.toBuffer('image/jpeg',96))
 }
}else if(mode==='--loop'){
 for(let f=0;f<108;f++){
  frame(10,f/25-.14,false,true)
  await send(158,80,1356,506)
 }
}else{
 const detail=mode==='--detail'
 for(const [i,n,start,hz=60] of (detail?details:main))if(active(i)){
  for(let f=0;f<n;f++){
   frame(i,start+f/hz,detail)
   const head=i===0?1:S(f,0,9),tail=S(n-1-f,0,9)
   const alpha=.958*(1-head*tail)
   if(alpha>.001){g.fillStyle='rgba(2,6,18,'+alpha+')';g.fillRect(0,0,w,h)}
   if(detail)await send(0,124,w,694)
   else await send(0,0,w,h)
  }
 }
}
