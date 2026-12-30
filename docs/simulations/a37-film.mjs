import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {scene} from './a37-scene.mjs'
import {painter} from './k2-board.mjs'
import {S,linear,gem} from './a37-jewels.mjs'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const [dir,out,mode,which]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const {draw,cases}=await scene(dir)
const w=1672,h=942,canvas=make(w,h),g=canvas.getContext('2d')
const clock=[1.6,3.8,5.6,7.2,9.3,1.08,4.2,1.6,5.5,1.6]
function caption(a,t){
 const {id,rank,amount}=a
 if(a.next?.remembered&&t>=a.memory-.058)return ['Pamäť kryštálu','Pasívna schopnosť   ·   štít +1']
 if(id==='!0'){
  if(t>a.last-.16)return ['Nedobytný archív','Odraz  '+a.strike.reflected+'   ·   tri bloky']
  return [a.name,t<1.78?'Ulti   ·   nabíjanie':'Štít +8 pre každého']
 }
 const title=a.name+(rank===1?' I':' II')
 if(id==='d')return [title,(a.before.sh[0]?'So štítom':'Bez štítu')+'   ·   útok '+amount]
 if(id==='g')return [title,'Celý tím   ·   štít +'+amount]
 if(id==='A')return [title,t<a.last-.04?(a.rewardII?'Skúška II   ·   štít +13':'Štít +'+amount+'   ·   prevzatie útoku'):'Aegis chráni Chronosa']
 return [title,['Aegis','Chronos','Ember'][a.aim]+'   ·   štít +'+amount]
}
function plate(g,a,t){
 const {oct,vert,crown,text}=painter(g,'sapphire')
 const [label,sub]=caption(a,t)
 const w=384
 g.save();g.translate(28,108)
 g.shadowColor='#010914';g.shadowBlur=14
 oct(0,0,w,100,15,vert(0,100,'#0e3763f8','#051931f6','#040d22fa'),crown(0,w),2.6)
 g.shadowBlur=0
 oct(5,5,w-10,90,12,null,'#d7a6489e',.9)
 gem(g,[41,50],27,.8)
 const x=(w+59)/2
 text(label,x,31,32,'#ffe8ac',w-87)
 g.fillStyle=linear(g,66,54,w-86,0,'#ffb11700','#fbe7a2ad','#ffb11700')
 g.fillRect(66,53,w-86,1)
 text(sub,x,74,20,'#d2f6ff',w-81,false)
 g.restore()
}
function frame(i,t,close=false,bare=false,time=t+clock[i]){
 const a=cases[i]
 g.save()
 if(close){
  const shift=S(t,.226,.615),z=i===2?1.905:i===6?2.085:1.38
  const x=i===2?663+69*shift:i===6?629-25*S(t,1.35,1.818):827
  const y=i===2?339-18*shift:i===6?332:332.5
  g.translate(836,471);g.scale(z,z);g.translate(-x,-y)
 }else g.scale(1,h/941)
 draw(g,a,t,{time,detail:close||bare})
 g.restore()
 if(!bare&&!close)plate(g,a,t)
}
// The opener replays the same deal twice. In the second attempt she shields first.
const main=[
 [9,144,-.744,60],[0,132,-.744,60],[1,144,-.744,60],[2,144,-.76,60],[8,144,-.75,60],
 [3,150,-.741,60],[4,150,-.737,60],[5,267,-.849,60],
 [6,267,-.849,60],[7,465,-1.154,60]
]
const stills=[
 [.16,.32,.56],[-.32,.21,.362,.48,.603,.738],[.42,.605],
 [.26,.37,.467,.65,.79,1.06],[.72],
 [-.12,.311,.51,.889,1.577,1.782,1.907,2.24,2.52,2.716],[.82,1.61,1.798],
 [-.35,.67,1.09,1.52,1.819,2.069,2.347,2.598,2.81,3.127,3.68,3.972,4.15,4.28,4.537,4.716,5.42],
 [.28,.58],[.404,.611]
]
if(mode==='--preview'){
 for(const [i,times] of stills.entries())for(const t of times){
  frame(i,t)
  const dest=out+'/s'+i+'-'+Math.round(t*1000)
  writeFileSync(dest+'.jpg',canvas.toBuffer('image/jpeg',96))
  if([.42,.79,1.577,2.069,2.716].includes(t))writeFileSync(dest+'.webp',canvas.toBuffer('image/webp',88))
 }
 for(const [index,t] of [[2,.4],[2,.61],[4,.76],[6,1.679],[6,2.65]]){
  frame(index,t,true)
  const crop=make(w,694)
  crop.getContext('2d').drawImage(canvas,0,-124)
  writeFileSync(out+'/detail'+index+'-'+Math.round(t*1000)+'.jpg',crop.toBuffer('image/jpeg',96))
 }
}else if(mode==='--loop'){
 for(let f=0;f<132;f++){
  frame(7,f/20-.16,false,true)
  if(!process.stdout.write(Buffer.from(g.getImageData(158,80,1356,506).data.buffer)))await once(process.stdout,'drain')
 }
}else{
 const detail=mode==='--detail'
 const shots=detail?[[2,219,-.042,165],[4,219,-.076,134],[6,402,-.121,112]]:
  which===undefined?main:main.filter(([i])=>which.split(',').map(Number).includes(i))
 for(const [index,n,start,hz] of shots){
  for(let f=0;f<n;f++){
   const t=start+f/hz
   frame(index,t,detail)
   const head=index!==9&&index!==1?S(f,0,8):1
   const tail=index===0?1:S(n-1-f,0,8)
   const opacity=.965*(1-head*tail)
   if(opacity>.001){g.fillStyle='rgba(2,6,18,'+opacity+')';g.fillRect(0,0,w,h)}
   const pixels=detail?g.getImageData(0,124,w,694):g.getImageData(0,0,w,h)
   if(!process.stdout.write(Buffer.from(pixels.data.buffer)))await once(process.stdout,'drain')
  }
 }
}
