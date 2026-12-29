import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {make} from './a32-scene.mjs'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {painter} from './k2-board.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2],preview=process.argv.includes('--preview')
mkdirSync(out,{recursive:true})
const canvas=createCanvas(1672,942),g=canvas.getContext('2d')
const {draw,tests,set}=await make()
function label(g,a){
 const {oct,crown,text,vert,diamond}=painter(g,'ruby')
 g.save();g.translate(64,853)
 g.shadowColor='#100812';g.shadowBlur=13
 oct(0,-49,421,98,15,vert(-49,98,'#1a2636f7','#061325f5','#020b1aee'),crown(0,421),2.1)
 g.shadowBlur=0
 oct(10,-38,75,76,13,vert(-38,76,'#e69030','#97141b','#5b0313','#bc2317'),crown(9,76),2)
 text(a.rank===1?'I':'II',48,0,42,'#ffefb1',64)
 text('Požičaný čas',251,-16,33,'#ffefbf',303,true,1)
 text('Cena 1   ·   Získaš '+a.refund+' energie',251,18,22,'#fff4d7',310,false)
 diamond(421,0,6,'#ffd663')
 g.restore()
}
function frame(a,t,detail=false){
 g.save()
 if(detail==='meter'){
  // Keep the entire indicator and the next-turn cost on screen.
  const z=2.22+.15*S(t,1.3,2.4)
  g.translate(0,943);g.scale(z,z);g.translate(0,-941)
 }else if(detail){
  const z=2.04+.224*S(t,.01,.95)-.28*S(t,.96,1.42)
  g.translate(836,471);g.scale(z,z);g.translate(-810+46*S(t,.92,1.37),-307+8*S(t,.13,1.2))
 }
 draw(g,a,t)
 g.restore()
 if(detail===true)label(g,a)
 if(!detail)g.drawImage(canvas,0,940,1672,1,0,941,1672,1)
}
if(preview){
 const still=createCanvas(1672,941)
 draw(still.getContext('2d'),tests[1],.75)
 writeFileSync(out+'/a32-loan.webp',still.toBuffer('image/webp',89))
 for(const [index,t,close] of [[0,-.17],[0,.38],[0,.72],[1,.771],[1,.692,true],[0,.49,true],[1,1.09,true],[0,1.18],[1,1.255],[1,1.46],[1,1.807],[1,2.13],[0,2.66],[0,1.491,'meter'],[1,2.19,'meter']]){
  frame(tests[index],t,close)
  writeFileSync(out+'/f'+Math.round(t*1000)+'.png',canvas.toBuffer('image/png'))
 }
 for(const [i,set1] of [set.medium,set.upgraded].entries())writeFileSync(out+'/card'+i+'.png',set1.get('r').toBuffer('image/png'))
}else{
 for(const a of tests)for(const [close,n,start,hz] of [
  [false,254,-1.10,60],[true,242,-12/180,180],['meter',132,230/180,100]
 ]){
  for(let i=0;i<n;i++){
   const t=start+i/hz
   frame(a,t,close)
   const f=.91*(1-(a.rank===1&&!close||close==='meter'?1:S(i,0,7))*(close===true?1:S(n-1-i,0,8)))
   if(f>.001){g.fillStyle='rgba(2,6,18,'+f+')';g.fillRect(0,0,1672,942)}
   const raw=Buffer.from(g.getImageData(0,0,1672,942).data.buffer)
   if(!process.stdout.write(raw))await once(process.stdout,'drain')
  }
 }
}
