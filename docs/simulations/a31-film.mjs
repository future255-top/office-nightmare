import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {make} from './a31-scene.mjs'
import {action} from './a31-action.mjs'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {painter} from './k2-board.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2],stills=process.argv.includes('--preview')
mkdirSync(out,{recursive:true})
const canvas=createCanvas(1672,942),g=canvas.getContext('2d')
const r2=process.argv.includes('--r2')
const {draw}=await make(r2?await import('./a31r-force.mjs'):null)
const tests=[action(1),action(2),action(2,true)]
function caption(g,a,t){
 const {text,diamond,line,horiz,vert,oct}=painter(g,'ruby')
 const v=g.createLinearGradient(0,727,0,942)
 v.addColorStop(0,'#00081200');v.addColorStop(1,'#000711bd');g.fillStyle=v;g.fillRect(0,727,1672,215)
 const x=58,y=844,w=a.passive?481:456
 g.save();g.translate(x,y)
 g.shadowColor='#080c18';g.shadowBlur=10
 oct(0,-52,w,104,15,vert(-52,104,'#1c2639f5','#081224f7','#020b18f7'),'#cd9147',2)
 g.shadowBlur=0
 const gold=horiz(0,w,'#ad641a','#fff7a4','#d19942','#ffd88a','#a06514')
 line([[14,-50],[w-14,-50]],gold,2.1)
 oct(12,-39,78,78,14,vert(-39,78,'#f19541','#a61a14','#59020c','#aa1d16'),gold,2.3)
 text(a.rank===1?'I':'II',51,2,47,'#ffeeb3',69,true,2)
 const mid=(w+94)/2
 text(a.passive?'Presný súčet':'Absolútna hodnota',mid,-17,30,'#ffecb3',w-129,true,1.6)
 const label=a.passive?'10 + 1  ·  posledná energia':'Útok '+(a.rank===1?'8':'10')+'   ·   ¼ rýchlosti'
 text(label,mid,22,23,'#fff6db',w-119,false,1)
 diamond(w,0,6,'#ffd768')
 g.restore()
}
const save=name=>writeFileSync(out+'/'+name+'.png',canvas.toBuffer('image/png'))
function drawFrame(index,detail,time,length){
 const a=tests[index]
 const t=detail?time*.25-.072:time-1.12
 g.save()
 if(detail){
  const u=S(time,0,length)
  const scale=2.14+.205*u
  g.translate(836,471);g.scale(scale,scale);g.translate(-835,-(319-11*u))
 }
 draw(g,a,t,{time:t+1.4,ui:!detail})
 g.restore()
 if(detail)caption(g,a,t)
 if(!detail)g.drawImage(canvas,0,940,1672,1,0,941,1672,1)
 if(!stills){
   const f=.85*(1-(index===0&&!detail?1:S(time,0,.085))*S(length-time,0,.10))
   if(f>.001){g.fillStyle='rgba(1,7,17,'+f+')';g.fillRect(0,0,1672,942)}
 }
}
if(stills){
 for(const [i,t] of (r2?[[0,.326],[1,.335],[1,.485],[1,.58],[2,.79]]:[[0,.234],[1,.234],[1,.345],[1,.431],[2,.62]])){
  drawFrame(i,true,(t+.072)*4,r2?4.6:4);save('frame'+i+'-'+Math.round(t*1000))
 }
 drawFrame(2,false,1.886,2.8);save('passive')
}else{
 for(const index of [0,1,2])for(const detail of [false,true]){
  const length=detail?(r2?4.6:(index===2?4.1:3.6)):2.7
  for(let i=0;i<Math.round(60*length);i++){
   drawFrame(index,detail,i/60,length)
   const raw=Buffer.from(g.getImageData(0,0,1672,942).data.buffer)
   if(!process.stdout.write(raw))await once(process.stdout,'drain')
  }
 }
}
