import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {W,H} from '../../live/display.mjs'
import {make} from '../a41/scene.mjs'
import {assets} from '../a43/scene.mjs'
import {example,takes} from './motion.mjs'
import {stage} from './scene.mjs'
import {path,linear,stroke,glint,S} from '../../../docs/simulations/a37-jewels.mjs'

// A separate half-speed camera. Only the inspection copy has a caption.
const [dir,out,id,mode,still]=process.argv.slice(2)
const take=example(Number(id)),paint=stage(await assets(dir),take)
const detail=mode==='detail',w=detail?1440:2368,h=detail?960:1332
const c=make(w,h),g=c.getContext('2d')
const count=take.frames*(detail?2:1)
const left=[583,186,552,563][take.index]

function caption(){
 const c=make(w,180),g=c.getContext('2d')
 const metal=linear(g,0,0,w,0,'#80501a','#efd48a','#fff3b1','#f9bf5a','#fff3bf','#d99839','#956021')
 g.fillStyle=linear(g,0,0,0,180,'#060915','#102037','#061426','#020916')
 g.fillRect(0,0,w,180)
 for(const edge of [0,w]){
  g.save();g.translate(edge,0);if(edge)g.scale(-1,1)
  stroke(g,[[2,2],[720,2]],metal,3)
  stroke(g,[[0,14],[33,14],[49,23],[286,23],[315,10],[720,10]],metal,1.65)
  stroke(g,[[6,0],[6,136],[42,172],[688,172],[705,160],[720,160]],metal,2.1)
  stroke(g,[[10,112],[10,130],[42,162],[266,162]],'#936435',1.45)
  stroke(g,[[182,65],[256,65],[269,53],[362,53],[385,65],[431,65]],metal,2.3)
  stroke(g,[[212,74],[375,74]],'#91692e',1.4)
  path(g,[[357,66],[370,52],[383,66],[370,80]],'#481908',metal,2)
  path(g,[[364,66],[370,58],[376,66],[370,74]],'#ffba3c')
  glint(g,[370,66],14,'255,124,11',.74)
  g.restore()
 }
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold 47px "Liberation Serif",serif'
 g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#030812'
 const title=take.title.toUpperCase()
 g.strokeText(title,720,66,536)
 g.fillStyle=linear(g,0,42,0,48,'#fffed6','#ffe8b0','#f0b04c','#fff4cf')
 g.fillText(title,720,66,536)
 g.font='30px "DejaVu Sans",sans-serif';g.fillStyle='#edf5ff'
 g.fillText(take.note,720,121,1012)
 g.font='bold 23px "DejaVu Sans",sans-serif';g.fillStyle='#ffeab0'
 g.fillText('0'+(take.index+1)+' / 0'+takes.length,109,91)
 g.fillText('0,5×',1331,91)
 return c
}
const footer=detail?caption():null
function frame(t){
 g.save()
 if(detail){
  // Follow the memory spark to Aegis after the reflected hit.
  const pan=take.a.remember?350*S(t,take.a.back+.04,take.a.release-.084):0
  g.scale(1.56,1.56);g.translate(pan-left,-79)
 }else g.scale(w/W,h/H)
 paint(g,t)
 g.restore()
 if(detail){
  g.drawImage(footer,0,780)
  // The lower rail marks the actual length of this independent shot.
  const x=56+1328*(t-take.start)*120/count
  const u=S(t,take.a.impact-.16,take.a.impact)
  stroke(g,[[56,932],[1384,932]],'#64523a',1)
  stroke(g,[[56,932],[x,932]],'#ffcd65',2.45)
  glint(g,[x,932],11+17*u*(1-S(t,take.a.impact,take.a.impact+.24)),'255,130,21')
 }
}
if(still!==undefined){
 frame(take.a.impact+Number(still))
 writeFileSync(resolve(out,mode+id+'.jpg'),c.toBuffer('image/jpeg',96))
}else{
 for(let n=0;n<count;n++){
  frame(take.start+n/(detail?120:60))
  if(!process.stdout.write(c.data()))await once(process.stdout,'drain')
 }
 console.error(take.id,mode,count)
}
