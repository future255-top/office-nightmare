import {once} from 'node:events'
import {makeView} from './k27-view.mjs'
import {frame,seconds} from './k27-motion.mjs'
import {W,H} from './k25-hand.mjs'
const view=await makeView()
for(let i=0;i<seconds*30;i++){
 const canvas=frame(view,i/30)
 const pixels=canvas.getContext('2d').getImageData(0,0,W,H)
 if(!process.stdout.write(Buffer.from(pixels.data.buffer)))await once(process.stdout,'drain')
}
