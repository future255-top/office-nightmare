// Transparent, reusable frames for browsers that cannot present any 2D
// canvas. No backdrop, enemy, companions, HUD or combat values are baked in.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {partyStage} from './party.mjs'
import {trial} from './practice.mjs'
import {artworkMotifs} from './motifs.mjs'
import {streams} from '../../docs/simulations/a32-spell.mjs'
import {echoBeam} from '../../docs/simulations/a33-sum.mjs'
import {action,rules,context} from './combat.mjs'
import {prepared} from './display.mjs'
import {launch,impact,dialImage} from './effects.mjs'
import {tracks} from './presentation.mjs'
const {createCanvas:make,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const fps=24,scale=.25,edge=2048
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
 const frame=make(Math.ceil(1672*scale),Math.ceil(941*scale)),g=frame.getContext('2d')
 const sheet=make(edge,edge),v=sheet.getContext('2d')
 const files=[],frames=[]
 let u=2,v0=2,row=0
 function flush(){
  const file='spells-16/'+name+'-'+files.length+'.webp'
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
// The rasteriser holds native pixel buffers until its event loop unwinds.
// Batch the build so the mobile fallback can also be generated on small CI hosts.
const batch=14
export function bakeSpells(dir,packed){
 const clips={}
 const total=new Set(Array.from(samples(),([,f])=>tracks(f)[0].key)).size
 for(let first=0;first<total;first+=batch){
  const out=execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--batch',dir,String(first)],
   {input:JSON.stringify(packed),encoding:'utf8'})
  Object.assign(clips,JSON.parse(out))
 }
 return {fps,scale,clips}
}
if(process.argv[2]==='--batch'&&process.argv[1]===fileURLToPath(import.meta.url)){
 let raw=''
 for await(const data of process.stdin)raw+=data
 process.stdout.write(JSON.stringify(await bakeBatch(process.argv[3],JSON.parse(raw),Number(process.argv[4]))))
}
async function bakeBatch(dir,packed,first){
 const art={packed,rig:await loadImage(dir+'/rig-142.png'),arena:await loadImage(dir+'/arena.webp'),
  elixir:await loadImage(dir+'/elixir.webp')}
 const draw=partyStage(make,prepared(art),art,dialImage(make),true)
 const clips={}
 function add(name,duration,draw,family){
  // Older service workers still intercept their original paths until every
  // open tab closes. Keep the new fire tiles and their coordinates together.
  clips[name]=atlas(dir,family==='fire'?name+'-17':name,duration,draw)
 }
 const seen=new Set()
 for(const [ctx,a] of samples()){
  const [{key}]=tracks(a)
  if(seen.has(key))continue
  seen.add(key)
  if(seen.size<=first||seen.size>first+batch)continue
  add(key,a.duration,(g,t)=>{
   draw(g,a.before,a,t,1.6+t,false,null,true,ctx)
   if(a.id==='r')streams(g,a,t)
  },a.family)
 }
 if(first)return clips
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
 return clips
}

// Reuse the live spell at build time. Record each approved pose in its
// home position only. The runtime can project it from any other location.
export function* samples(){
 // These fixtures supply the original drawing data only. Adding another
 // ability to a deck, or equipping it on another actor, cannot grow the book.
 for(const {rig:hero,code} of artworkMotifs()){
  const id=code.startsWith('!')?'ult':code,team=hero===3?3:0
  const aims=['l','t','v','C','E'].includes(id)?[0,1,2]:[0]
  const cases={C:[0,1],x:[-1,0,1,2,3],a:[1,4],B:[0,1,2,3,4,5],ult:hero===1?[0,1,5]:[0]}
  for(const rank of id==='ult'||id==='B'?[1]:[1,2])for(const opt of cases[id]||[0]){
   const {run,slot}=trial(hero,id,rank,id==='x'&&opt===3,team),ctx=context(run),s=run.s
   if(id==='x'&&opt!==3)s.life=ctx.a.life.map((hp,i)=>i===opt?hp-6:hp)
   if(id==='a')s.e=opt
   if(id==='u'){s.burn=0;s.fire=[]}
   if(id==='B')s.direct=opt
   if(id==='ult'&&hero===1)s.marks=opt
   if(id==='C'&&!opt){s.t=0;s.target=[0]}
   for(const i of aims)yield [ctx,action(ctx,s,slot,i)]
  }
 }
}
