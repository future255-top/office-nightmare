import {once} from 'node:events'
import {makeDraft} from './k26-view.mjs'
import {shot,paint,duration} from './k26-view.mjs'
import {W,H} from './k25-hand.mjs'
const view=await makeDraft()
for(let i=0;i<duration*30;i++){
 const canvas=paint(view,i/30,shot(view,i/30))
 const pixels=canvas.getContext('2d').getImageData(0,0,W,H)
 if(!process.stdout.write(Buffer.from(pixels.data.buffer)))await once(process.stdout,'drain')
}
