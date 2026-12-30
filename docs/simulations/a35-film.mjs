import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {make} from './a35-scene.mjs'
import {hit,release,signature} from './a35-action.mjs'
import {jewel} from './a35-seal.mjs'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {painter} from './k2-board.mjs'
import {heroes} from './k26-ulti.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2],preview=process.argv.includes('--preview')
mkdirSync(out,{recursive:true})
const canvas=createCanvas(1672,942),g=canvas.getContext('2d')
const {draw,tests}=await make()
function caption(g,a,t,detail){
 const {oct,crown,text,vert,diamond}=painter(g,'ruby')
 const name='Veľká uzávierka'
 const phase=t<signature?'I   Nabíjanie':t<release?'II   Pečať času':t<hit?'III   Vypustenie':'III   Zásah za '+a.raw
 const bonus=a.allies.map(id=>heroes[id].name+' +4').join('     ')
 const label=t>hit+.37?'Hydre ostáva '+a.resolved.hp+' HP':'Útok '+(a.allies.length?'14'+' + 4'.repeat(a.allies.length)+' = ':'')+a.raw
 const w=detail?390:405,h=detail?103:139
 g.save();g.translate(detail?48:30,detail?805:108)
 g.shadowColor='#080a19';g.shadowBlur=14
 oct(0,0,w,h,16,vert(0,h,'#612429ef','#210e1ef8','#100d20f7','#030817f6'),crown(0,w),2.6)
 g.shadowBlur=0
 oct(5,5,w-10,h-10,13,null,'#d784417a',1)
 jewel(g,[detail?47:44,detail?h/2:33],detail?22:15,0,-.045)
 const x=detail?(w+63)/2:w/2,tw=detail?w-100:w-28
 text(name,detail?x:x+16,31,34,'#ffe19f',w-103,true,.6)
 if(!detail)text(bonus||'Bez bonusu spojencov',x,70,25,'#fff6e2',tw,false)
 text(detail?phase:label,x,h-31,detail?26:28,'#ffde98',tw,false)
 diamond(w,h/2,5,'#ffdf84')
 g.restore()
}
function frame(a,t,detail=false){
 g.save()
 if(detail){
  const close=S(t,.88,1.82),pan=S(t,1.99,2.52)
  const z=1.91+.21*close-.18*pan
  g.translate(836,471);g.scale(z,z);g.translate(-820-67*pan,-333+23*close-20*pan)
 }
 draw(g,a,t)
 g.restore()
 if(!detail)g.drawImage(canvas,0,940,1672,1,0,941,1672,1)
 caption(g,a,t,detail)
}
if(preview){
 const still=createCanvas(1672,941)
 for(const [name,t] of [['charge',.923],['signature',1.714],['release',2.694]]){
  draw(still.getContext('2d'),tests[2],t)
  writeFileSync(out+'/a35-'+name+'.webp',still.toBuffer('image/webp',89))
 }
 for(const i of [0,1,2,3]){
  for(const t of i===3?[.19,.67,1.13,1.52,1.9,2.17,2.298,2.442,2.525,2.706,3.015,3.21]:[-.3,1.76,2.49,3.19]){
   frame(tests[Math.min(i,2)],t,i===3)
   writeFileSync(out+'/f'+i+'-'+Math.round(t*1000)+'.jpg',canvas.toBuffer('image/jpeg',96))
  }
 }
}else{
 // Three full speed takes, followed by a half-speed continuous close-up.
 for(const [index,n,start,hz] of [[0,324,-1.52,60],[1,324,-1.52,60],[2,324,-1.52,60],[2,408,-.08,120]]){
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
