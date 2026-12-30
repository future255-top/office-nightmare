import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {make} from '../a41/scene.mjs'
import {W,H} from '../../live/display.mjs'
import {assets,stage,entry} from './scene.mjs'

const [dir,out,mode]=process.argv.slice(2)
const art=await assets(dir),take=entry(),paint=stage(art,take)
const detail=mode==='detail'
const canvas=detail?make(1504,846):make(W*2,H*2)
const g=canvas.getContext('2d')
g.scale(2,2)
if(detail)g.translate(-494,-79)
for(let n=0;n<480;n++){
 paint(g,n/60,false,detail)
 if(!detail&&n===99)writeFileSync(resolve(out,'board-2x.png'),canvas.toBuffer('image/png'))
 if(!process.stdout.write(canvas.data()))await once(process.stdout,'drain')
}
console.error(mode+' · 480 frames')
