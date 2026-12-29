import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {make} from './a33-scene.mjs'
import {state} from './a33-action.mjs'
import {sigma} from './a33-sum.mjs'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {painter} from './k2-board.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2],preview=process.argv.includes('--preview')
mkdirSync(out,{recursive:true})
const canvas=createCanvas(1672,942),g=canvas.getContext('2d')
const {draw,tests}=await make()
function caption(g,a,t,detail){
 const {oct,crown,text,vert,diamond}=painter(g,'ruby')
 const name='Súčet hodnôt '+(a.rank===2?'II':'I')
 const desc=a.ward?'Horenie a štít 11':a.doses.length?'Po Prehriatí':'Bez horenia'
 const last=a.hits.at(-1),k=a.hits.filter(k=>k.at<=t).at(-1)
 const done=t>last.at+.20
 const delta=a.hp-state(a,t).hp
 const stage=!k?'Nabíjanie':k.kind==='direct'?'Priamy zásah':k.kind==='fire'?'Horenie + jadro':'Presný súčet'
 const info=detail&&!done?stage+(k?'   '+k.lost+' HP':''):done?'Hydra stratila '+delta+' HP':desc
 const w=detail?462:356,h=detail?101:94
 g.save();g.translate(detail?52:32,detail?805:108)
 g.shadowColor='#080a19';g.shadowBlur=14
 oct(0,0,w,h,16,vert(0,h,'#612429ef','#210e1ef8','#100d20f7','#030817f6'),crown(0,w),2.6)
 g.shadowBlur=0
 oct(5,5,w-10,h-10,13,null,'#d784417a',1)
 const z=detail?42:36
 sigma(g,[z+6,h/2],z*.58,.07,-.04)
 const x=(w+z*2)/2,tw=w-z*2-20
 text(name,x,29,detail?35:32,'#ffe19f',tw,true,.6)
 text(info,x,h-29,detail?26:23,done?'#ffcd72':'#fff4d8',tw,false)
 diamond(w,h/2,5,'#ffdf84')
 g.restore()
}
function frame(a,t,detail=false){
 g.save()
 if(detail){
  const progress=S(t,.54,1.15)
  const z=2.21-.25*progress+.095*S(t,1.41,1.9)
  g.translate(836,471);g.scale(z,z);g.translate(-810-78*progress,-306-14*progress)
 }
 draw(g,a,t)
 g.restore()
 if(!detail)g.drawImage(canvas,0,940,1672,1,0,941,1672,1)
 caption(g,a,t,detail)
}
if(preview){
 const still=createCanvas(1672,941)
 for(const [name,index,t] of [['sum',3,.59],['burn',1,1.548],['shield',2,.978]]){
  draw(still.getContext('2d'),tests[index],t)
  writeFileSync(out+'/a33-'+name+'.webp',still.toBuffer('image/webp',89))
 }
 for(const [index,times] of [[0,[-.275,.29,.585,.931,1.46]],[1,[.592,.835,1.07,1.28,1.51,1.62,1.85,2.1,2.6]],[2,[-.3,.68,.968,1.528,1.99,2.56]],[3,[.33,.6,.81,1.12,1.31,1.573,1.78,1.98,2.22]]]){
  for(const t of times){
   frame(tests[index],t,index===3)
   writeFileSync(out+'/f'+index+'-'+Math.round(t*1000)+'.jpg',canvas.toBuffer('image/jpeg',96))
  }
 }
}else{
 // Level I alone, after Overheat, through a shield, level II, then slow replay of II.
 for(const [index,n,start,hz] of [[0,207,-1,60],[1,239,-1,60],[2,249,-1.1,60],[3,239,-1,60],[3,362,-.06,144]]){
  for(let i=0;i<n;i++){
   const t=start+i/hz
   frame(tests[index],t,hz!==60)
   const f=.94*(1-(index?S(i,0,8):1)*S(n-1-i,0,8))
   if(f>.001){g.fillStyle='rgba(2,6,18,'+f+')';g.fillRect(0,0,1672,942)}
   const raw=Buffer.from(g.getImageData(0,0,1672,942).data.buffer)
   if(!process.stdout.write(raw))await once(process.stdout,'drain')
  }
 }
}
