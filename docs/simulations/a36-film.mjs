import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {scene} from './a36-scene.mjs'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {painter} from './k2-board.mjs'
import {path,linear,flash} from './a32-watch.mjs'
import {aura} from '../../v2/lab/a01/spell.js'
const {createCanvas:make}=createRequire(import.meta.url)('@napi-rs/canvas')
const [dir,out,mode]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const {draw,cases}=await scene(dir)
const w=1672,h=942
const canvas=make(w,h),g=canvas.getContext('2d')
function plaque(g,a,detail){
 const {oct,vert,crown,text}=painter(g,'sapphire')
 g.save();g.translate(detail?38:29,detail?42:111)
 const width=detail?405:337
 g.shadowColor='#010914';g.shadowBlur=15
 oct(0,0,width,99,15,vert(0,99,'#0e3763f8','#051931f6','#040d22fa'),crown(0,width),2.6)
 g.shadowBlur=0
 oct(5,5,width-10,89,12,null,'#d7a6489e',.9)
 g.save();g.translate(44,49)
 aura(g,[0,0],37,'4,117,255',.75)
 const jewel=[[0,-29],[19,0],[0,29],[-19,0]]
 for(let j=0;j<4;j++)path(g,[jewel[j],jewel[(j+1)%4],[1,1]],['#45caff','#0b53df','#16599e','#95ffff'][j],'#a0f7ff',1.25)
 path(g,[[-19,0],[0,-29],[19,0]],null,'#f8ffff',1.8)
 flash(g,[0,0],7)
 g.restore()
 const x=(width+63)/2
 text('Validácia dát '+(a.rank===1?'I':'II'),x,31,34,'#ffe8ac',width-89)
 g.fillStyle=linear(g,66,54,width-86,0,'#ffb11700','#fbe7a2ad','#ffb11700')
 g.fillRect(66,53,width-86,1)
 text(detail?'Spomalený záber  ·  ¼×':a.name+'  ·  štít +'+a.amount,x,74,23,'#d2f6ff',width-84,false)
 g.restore()
}
function frame(i,t,{clean=false,detail=i===3}={}){
 const a=cases[i]
 g.save()
 if(detail){
  const v=S(t,.065,.51),z=clean?2.012:2.015+.108*v-.039*S(t,.55,1.04)
  g.translate(836,471);g.scale(z,z)
  if(clean)g.translate(-646,-340)
  else g.translate(-602-59*v,-346+25*v)
 }else g.scale(1,h/941)
 const time=clean?1.52+.25*(1-Math.cos(2*Math.PI*(t+.08)*130/168)):t+[1.6,3.8,5.5,1.6][i]
 draw(g,a,t,{detail,time})
 g.restore()
 if(!clean)plaque(g,a,detail)
}
if(mode==='--preview'){
 for(const [name,index,t] of [['validation',0,.54],['flight',3,.288]]){
  frame(index,t,{clean:true,detail:index===3})
  writeFileSync(out+'/a36-'+name+'.webp',canvas.toBuffer('image/webp',89))
 }
 for(let i=0;i<4;i++){
  for(const t of [-.35,.17,.248,.291,.344,.396,.437,.529,.69,.851,1.16]){
   frame(i,t)
   writeFileSync(out+'/f'+i+'-'+Math.round(t*1000)+'.jpg',canvas.toBuffer('image/jpeg',96))
  }
 }
}else{
 // Three normal speed casts followed by a quarter speed close-up.
 const shots=mode==='--loop'?[[0,168,-.08,130]]:[[0,144,-.914,60],[1,135,-.764,60],[2,144,-.88,60],[3,321,-.127,240]]
 for(const [index,n,start,hz] of shots){
  for(let i=0;i<n;i++){
   const t=start+i/hz
   frame(index,t,{detail:mode==='--loop'||index===3,clean:mode==='--loop'})
   const dark=mode==='--loop'?0:.95*(1-(index?S(i,0,8):1)*S(n-i-1,0,8))
   if(dark>.001){g.fillStyle='rgba(2,6,18,'+dark+')';g.fillRect(0,0,w,h)}
   if(!process.stdout.write(Buffer.from(g.getImageData(0,0,w,h).data.buffer)))await once(process.stdout,'drain')
  }
 }
}
