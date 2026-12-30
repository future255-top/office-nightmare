// Transparent, reusable frames for browsers that cannot present any 2D
// canvas. No backdrop, enemy, companions, HUD or combat values are baked in.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {cast} from '../lab/a2/cast.js'
import {lights} from '../lab/a2/currents.js'
import {streams} from '../../docs/simulations/a32-spell.mjs'
import {echoBeam} from '../../docs/simulations/a33-sum.mjs'
import {action,rules} from './combat.mjs'
import {prepared} from './display.mjs'
import {launch,impact,magic,auxiliary,dialImage} from './effects.mjs'
import {clipKeys} from './presentation.mjs'
const {createCanvas:make,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const fps=24,scale=.5,edge=2048
// Tight bounds keep a travelling projectile from allocating a screen-sized tile.
function trim(g){
 const {width:w,height:h}=g.canvas
 const {data}=g.getImageData(0,0,w,h)
 let x=w,y=h,r=-1,b=-1
 for(let j=0,i=3;j<h;j++)for(let k=0;k<w;k++,i+=4)if(data[i]>3){
  x=Math.min(x,k);r=Math.max(r,k);y=Math.min(y,j);b=j
 }
 return r<0?null:[x,y,r-x+1,b-y+1]
}
function atlas(dir,name,duration,paint){
 const frame=make(836,471),g=frame.getContext('2d')
 const sheet=make(edge,edge),v=sheet.getContext('2d')
 const files=[],frames=[]
 let u=2,v0=2,row=0
 function flush(){
  const file='spells-143/'+name+'-'+files.length+'.webp'
  const out=make(edge,v0+row+2)
  out.getContext('2d').drawImage(sheet,0,0)
  writeFileSync(dir+'/'+file,out.toBuffer('image/webp',86))
  files.push(file)
  v.clearRect(0,0,edge,edge);u=v0=2;row=0
 }
 for(let i=0;i<Math.ceil(fps*duration);i++){
  g.clearRect(0,0,frame.width,frame.height)
  g.save();g.scale(scale,scale);paint(g,i/fps);g.restore()
  const bounds=trim(g)
  if(!bounds){frames.push(null);continue}
  const [x,y,w,h]=bounds
  if(u+w+2>edge){u=2;v0+=row+4;row=0}
  if(v0+h+2>edge)flush()
  v.drawImage(frame,x,y,w,h,u,v0,w,h)
  frames.push([files.length,x,y,w,h,u,v0])
  u+=w+4;row=Math.max(row,h)
 }
 if(row)flush()
 return {files,frames}
}
function example(k,prize='',overrides={}){
 const ctx=rules(prize)
 for(let seed=1;seed<100;seed++){
  const s=ctx.begin(seed)
  if(!k.startsWith('!')&&!s.hand.includes(k))continue
  return action(ctx,Object.assign(s,{charge:6,watchTurn:s.turn,atLoan:s.loan},overrides),k)
 }
 throw Error('Missing fixture: '+k)
}
export async function bakeSpells(dir,packed){
 const layers=prepared({packed,rig:await loadImage(dir+'/rig-142.png')})
 const {guard,man,mage}=cast(layers),face=dialImage(make)
 const clips={}
 function add(name,duration,draw){
  clips[name]=atlas(dir,name,duration,draw)
 }
 function caster(a){
  const [key]=clipKeys(a)
  add(key,a.duration,(g,t)=>{
   const p=launch(a,t,1.6+t)
   g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
   if(a.owner===1){
    impact(g,p,a,t)
    man(g,p.chronos)
    magic(g,p,a,t,face)
   }else{
    const ice=a.owner===0
    for(const foot of layers.feet.slice(a.owner,a.owner+2))foot(g)
    if(ice)guard(g,p.aegis);else mage(g,p.ember)
   }
   if(t<=.06||t>=a.duration-.18)lights(g,p,[0,1,2].map(i=>i===a.owner))
   g.restore()
   if(a.id==='r')streams(g,a,t)
  })
 }
 for(const rank of [1,2]){
  for(const e of [1,4])caster(example('a',rank===2?'+a':'',{e}))
  for(const k of ['r','u'])caster(example(k,rank===2?'+'+k:''))
 }
 for(const direct of [0,1,2,3,4,5])caster(example('u','*u',{direct}))
 for(const marks of [0,1,5])caster(example('!1','',{marks}))
 // Secondary hits are independent overlays. They play only when present
 // on the resolved action, including a lethal hit which cancels the rest.
 const a=example('u','',{e:2,fire:[4],burn:1})
 for(const kind of ['fire','echo']){
  const hit=a.hits.find(h=>h.kind===kind)
  const f={...a,hits:[hit],doses:[],echo:kind==='echo'?hit.at:null}
  add(kind,1.16,(g,t)=>{
   t+=hit.at-.31
   const p=launch(f,t,1.6+t)
   g.beginPath();g.rect(0,79,1672,507);g.clip()
   impact(g,p,f,t);echoBeam(g,p,f,t)
  })
 }
 // A caster's movement and each trajectory are separate. A dead or
 // unselected hero can never receive another player's shield animation.
 for(const k of ['d','p','!0','!2']){
  const f=example(k),[name]=clipKeys(f)
  caster(f)
  const dest=k==='!0'?[0,1,2]:k==='!2'?[-1]:[-1,0,1,2]
  for(const i of dest)add(name+'-to-'+(i<0?'boss':i),f.at+.33,(g,t)=>{
   auxiliary(g,launch(f,t,1.6+t),f,t,[i])
  })
 }
 return {fps,scale,clips}
}
