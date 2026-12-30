import {once} from 'node:events'
import {make} from '../a41/scene.mjs'
import {W,H} from '../../live/display.mjs'
import {example,frames,start,land,wingLand} from './motion.mjs'
import {setup} from './scene.mjs'
import {glint,stroke,path,linear,S,rgb} from '../../../docs/simulations/a37-jewels.mjs'

// The lower strip belongs only to the 0.5x inspection copy.
function chapter(g,t){
 g.save();g.translate(0,H)
 g.fillStyle=linear(g,0,0,0,184,'#020a1a','#0d2038','#041327','#030813')
 g.fillRect(0,0,1440,184)
 const gold=linear(g,0,0,1440,0,'#80501a','#efd48a','#fff3b1','#f9bf5a','#fff3bf','#d99839','#956021')
 const tone=linear(g,0,28,0,57,'#fffed6','#ffe9a7','#f2bf6e','#fff3c4')
 for(const side of [-1,1]){
  g.save();g.translate(side<0?0:1440,0);g.scale(-side,1)
  stroke(g,[[3,0],[3,144],[35,176],[675,176],[691,160],[720,160]],gold,2.4)
  stroke(g,[[0,8],[42,8],[59,25],[224,25],[238,12],[647,12],[667,3],[720,3]],gold,1.8)
  stroke(g,[[0,106],[0,157],[20,181],[367,181]],'#82501f',2)
  stroke(g,[[229,51],[268,51],[279,40],[427,40],[442,51],[497,51]],gold,1.6)
  stroke(g,[[254,43],[270,43],[284,33],[420,33]],'#966027',1.45)
  path(g,[[433,45],[445,32],[457,45],[445,58]],'#09221d',gold,2)
  path(g,[[439,45],[445,39],[451,45],[445,51]],'#4ff392')
  glint(g,[445,45],16,'75,255,162',.59)
  g.restore()
 }
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold 43px "Liberation Serif",serif'
 g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#030812'
 g.strokeText('SMRŤ EXCEL HYDRY',720,46,418)
 g.fillStyle=tone;g.fillText('SMRŤ EXCEL HYDRY',720,46,418)
 g.font='bold 21px "DejaVu Sans",sans-serif';g.fillStyle='#ffeab0'
 g.fillText('A4.2b',139,51);g.fillText('0,5×',1300,51)
 const names=['Posledný zásah','Prasknutie znaku','Pád troch hláv','Zrútenie krídel','Víťazstvo']
 const steps=[start,.241,land[0]-.67,land[1]+.015,3.184,4.95]
 const idx=Math.min(4,steps.findLastIndex(u=>t>=u)),x=i=>184+i*268
 stroke(g,[[86,93],[1354,93]],'#6c643f',2.2)
 const tip=idx===4?1354:x(idx)+268*S(t,steps[idx],steps[idx+1])
 stroke(g,[[86,93],[tip,93]],gold,3)
 for(let i=0;i<5;i++){
  const xx=x(i),on=idx===i
  g.save();g.translate(xx,93)
  const size=on?13:8
  path(g,[[-size,0],[0,size],[size,0],[0,-size]],i<=idx?'#fbcb63':'#021629',i<=idx?'#ffe5ac':'#8c7c53',2)
  if(on){
   glint(g,[0,0],32,'255,140,21',.69)
   path(g,[[-8,0],[0,8],[8,0],[0,-8]],'#2ef398','#fff7a4',1.4)
  }
  g.font=(on?'bold ':'')+'25px "DejaVu Sans",sans-serif'
  g.fillStyle=on?'#ffe599':i<idx?'#c9d8e6':'#9eb1c5'
  g.fillText(names[i],0,43,254);g.restore()
 }
 g.restore()
}
const take=example(),draw=await setup(process.argv[2])
const stage=make(W,H),v=stage.getContext('2d')
const c=make(W,H+184),g=c.getContext('2d')
for(let i=0;i<frames;i++){
 const t=start+i/60
 v.reset();draw(v,take,t);g.drawImage(stage,0,0);chapter(g,t)
 if(!process.stdout.write(c.data()))await once(process.stdout,'drain')
}
console.error('A4.2b',frames,'frames')
