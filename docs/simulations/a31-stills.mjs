import {createRequire} from 'node:module'
import {writeFileSync,mkdirSync} from 'node:fs'
import {make} from './a31-scene.mjs'
import {action} from './a31-action.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2];mkdirSync(out,{recursive:true})
const r2=process.argv.includes('--r2')
const {draw}=await make(r2?await import('./a31r-force.mjs'):null),I=action(1),II=action(2,true)
const c=createCanvas(1672,941),g=c.getContext('2d')
const save=(canvas,file)=>writeFileSync(out+'/'+file+'.png',canvas.toBuffer('image/png'))
const sheet=createCanvas(4*403,4*338),r=sheet.getContext('2d')
for(const [i,t] of (r2?[-.3,.125,.18,.23,.27,.325,.38,.42,.465,.50,.53,.58,.642,.72,.83,.96]:[-.3,.085,.13,.166,.196,.228,.248,.268,.30,.335,.366,.422,.494,.55,.63,.78]).entries()){
 draw(g,II,t)
 r.drawImage(c,650,150,403,338,i%4*403,Math.floor(i/4)*338,403,338)
 if([0,5,11].includes(i))save(c,'inspect'+i)
}
save(sheet,'stages')
draw(g,I,r2?.35:.23);save(c,'I')
