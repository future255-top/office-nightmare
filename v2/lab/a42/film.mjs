import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
import {example,takes} from './motion.mjs'
import {make,setup} from './scene.mjs'
import {W,H} from '../../live/display.mjs'
import {path,linear,stroke,glint} from '../../../docs/simulations/a37-jewels.mjs'

const [dir,id,mode,pathOut]=process.argv.slice(2)
const take=example(Number(id))
const clock=[1.49,3.98,7.19,8.52,10.06,5.51,7.88,3.54]
const {frames,start}=take

function caption({index,title,note}){
 const c=make(1440,184),g=c.getContext('2d')
 g.fillStyle=linear(g,0,0,0,184,'#030916','#0b1c31','#041121','#030810')
 g.fillRect(0,0,1440,184)
 const gold=linear(g,0,0,1440,0,'#80501a','#efd48a','#fff3b1','#f9bf5a','#fff3bf','#d99839','#956021')
 const tone=linear(g,0,33,0,57,'#fffed6','#ffe9a7','#f2bf6e','#fff3c4')
 for(const side of [-1,1]){
  g.save();g.translate(side<0?0:1440,0);g.scale(-side,1)
  stroke(g,[[3,0],[3,144],[35,176],[675,176],[691,160],[720,160]],gold,2.4)
  stroke(g,[[0,8],[42,8],[59,25],[224,25],[238,12],[647,12],[667,3],[720,3]],gold,1.8)
  stroke(g,[[0,106],[0,157],[20,181],[367,181]],'#82501f',2)
  stroke(g,[[91,78],[140,78],[158,62],[343,62],[369,69],[422,69]],gold,1.78)
  stroke(g,[[99,68],[321,68]],'#91692e',1.45)
  path(g,[[344,68],[356,55],[368,68],[356,81]],'#09221d',gold,2)
  path(g,[[350,68],[356,62],[362,68],[356,74]],'#4ff392')
  glint(g,[356,68],14,'75,255,162',.59)
  g.restore()
 }
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold 47px "Liberation Serif",serif'
 g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#030812'
 g.strokeText(title.toUpperCase(),720,68,571)
 g.fillStyle=tone;g.fillText(title.toUpperCase(),720,68,571)
 g.font='29px "DejaVu Sans",sans-serif';g.fillStyle='#e7eefb'
 g.fillText(note,720,121,1030)
 g.font='bold 21px "DejaVu Sans",sans-serif';g.fillStyle='#ffeab0'
 g.fillText('0'+(index+1)+' / 0'+takes.length,141,121)
 g.fillText('0,5×',1299,121)
 return c
}
// The crop only affects the inspection copy, never the combat camera.
if(mode==='crop'){
 const left=[78,425,854][take.focus]
 console.log(take.focus===undefined||take.id==='renew'?'1160:504:256:80':'810:352:'+left+':230')
}else if(mode==='plate'){
 writeFileSync(pathOut,caption(take).toBuffer('image/png'))
}else{
 const draw=await setup(dir),c=make(W,H),g=c.getContext('2d')
 const still=mode==='still'
 for(let n=0;n<frames;n++){
  const t=still?take.a.impact+Number(process.argv[6]||0):n/60+start
  g.save();draw(g,take,t,clock[id]+t);g.restore()
  if(still){writeFileSync(pathOut,c.toBuffer('image/png'));break}
  if(!process.stdout.write(c.data()))await once(process.stdout,'drain')
 }
 if(!still)console.error(take.id,frames,'frames')
}
