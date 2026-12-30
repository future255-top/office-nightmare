import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {W,H} from '../../live/display.mjs'
import {make} from '../a41/scene.mjs'
import {assets} from '../a43/scene.mjs'
import {example,takes} from './motion.mjs'
import {stage} from './scene.mjs'
import {glint,stroke,S} from '../../../docs/simulations/a37-jewels.mjs'
import {caption,plate,gem,type} from '../a45/lettering.mjs'

function compare(first,second){
 const {c,g,metal}=plate(900)
 type(g,800,97,'POSLEDNÝ PODPIS',73,1200)
 type(g,800,166,'Tie isté dve karty v opačnom poradí',35,1260,true)
 for(const [j,take] of [first,second].entries()){
  const x=406+788*j
  stroke(g,[[x-386,608],[x-386,223],[x-366,203],[x+366,203],[x+386,223],[x+386,608],
            [x+366,628],[x-366,628],[x-386,608]],metal,2.8)
  type(g,x,266,take.title.toUpperCase(),41,676)
  type(g,x,705,j?'Úder štítom → Tepelná poistka':'Tepelná poistka → Úder štítom',34,729,true)
  const [a,,e]=take.a.after.life
  type(g,x,796,a?'Aegis '+a+' HP   ·   Ember '+e+' HP':'Aegis padne',51,725)
 }
 gem(g,800,711,metal)
 return c
}

// Only the reviews have a caption. Export in separate processes to
// release the native surfaces between shots on small build machines.
const [dir,out,id,mode,still]=process.argv.slice(2)
if(mode==='slate'){
 writeFileSync(resolve(out,'slate.png'),compare(example(0),example(1)).toBuffer('image/png'))
 process.exit(0)
}
const take=example(Number(id)),paint=stage(await assets(dir),take)
const detail=mode==='detail',w=detail?1600:2368,h=detail?900:1332
const c=make(w,h),g=c.getContext('2d')
const count=take.frames*(detail?2:1)
const footer=detail?caption(take,takes.length,'POSLEDNÝ PODPIS'):null
function frame(t){
 g.save()
 if(detail){
  // Identical framing on the two alternative endings. Leave room for
  // floating damage, the left and right guards, and the healing spark.
  const scale=1.2
  g.scale(scale,scale);g.translate(800/scale-836,-79)
 }else g.scale(w/W,h/H)
 paint(g,t)
 g.restore()
 if(detail){
  g.drawImage(footer,0,608)
  const x=74+1452*(t-take.start)*120/count
  const u=S(t,take.a.impact-.17,take.a.impact)*(1-S(t,take.a.impact,take.a.impact+.24))
  stroke(g,[[74,872],[1526,872]],'#765537',2)
  stroke(g,[[74,872],[x,872]],'#ffca62',3)
  glint(g,[x,872],10+16*u,'255,138,20')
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
