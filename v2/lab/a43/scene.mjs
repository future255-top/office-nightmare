// A4.3 · private art review at the opening of a real second battle.
import {fileURLToPath} from 'node:url'
import {display,prepared,W,H} from '../../live/display.mjs'
import {make,Path2D,loadImage} from '../a41/scene.mjs'
import {resources} from '../a42/scene.mjs'
import {example} from '../a42b/motion.mjs'
import {finish,chooseTeam,prize,advance,context} from '../../live/combat.mjs'
import {actors,pedestal} from '../../../docs/simulations/a39-actor.mjs'
import {pose,place} from '../../../docs/simulations/a39-actions.mjs'
import {formation,groupFor,liftAt,artId} from '../../live/space.mjs'
import {handLight} from '../a42/scene.mjs'
import {clockwork} from './keeper.mjs'
import {plate} from '../../live/plates.mjs'
import {roomLight} from './room.mjs'

export async function assets(dir){
 const media=await resources(dir)
 for(const name of ['room','keeper'])media[name]=await loadImage(fileURLToPath(new URL(name+'.webp',import.meta.url)))
 return media
}
export function entry(team=3){
 const round=finish({...example().run,rescue:'Elixir'})
 const r=chooseTeam(round.reward,team)
 const offer=prize.act(r,'select',prize.pages(r)[0][0])
 const run=advance({...round,reward:prize.act(offer,'confirm')})
 const ctx=context(run),group=ctx.group=formation(ctx.a.slots)
 return {ctx,run,group}
}
const hues=['21,157,255','255,41,58','255,138,27','26,254,128']
// The old blue floor is baked into the HUD below the feet. Retain the gold
// frames, live type, meters and icons without copying the old room.
export const badges=()=>new Path2D([
 'M54 598L74 578H256L276 598V656L256 676H74L54 656Z',
 ...[426,820,1244].map((x,i)=>{
  const left=[352,732,1157][i],right=[501,905,1326][i],seal=[327,707,1132][i]
  return 'M'+(x-124)+' 649l17 -22h213l18 22l-18 20h-214Z'+
   'M'+left+' 608l17 -21H'+(right-17)+'L'+right+' 608l-17 20H'+(left+17)+'Z'+
   'M'+(seal-21)+' 596l11 -12h20l11 12v18l-11 12h-20l-11 -12Z'
 })].join(' '))
export function interfaceLayer(art,take,key){
 const hud=make(W,H),v=hud.getContext('2d')
 const paint=display(make,Path2D,art,{hud,damage(){},loan(){}})
 const buf=make(32,18).getContext('2d')
 buf.scale(32/W,18/H)
 paint(buf,{...take,ult:null,fx:null,key,reduced:true},1.6,0)
 const out=make(W,H),g=out.getContext('2d')
 g.drawImage(hud,0,0,W,79,0,0,W,79)
 g.drawImage(hud,0,700,W,H-700,0,700,W,H-700)
 g.save();g.clip(badges());g.drawImage(hud,0,0);g.restore()
 if(key)g.drawImage(hud,1359,575,281,96,1359,575,281,96)
 else if(take.run.s.loan){
  g.save();g.clip(new Path2D('M1398 606H1606L1619 619V657L1606 670H1398L1385 657V619Z'))
  g.drawImage(hud,0,0);g.restore()
 }
 return out
}
// The original hip tiles include a triangle of the blue Open Space floor
// between each pair of trouser legs. Use the same registered artwork with
// a single silhouette all the way from belt to soles in the new room.
export function legArt(art){
 const shape=[
  'M408 442Q432 434 457 446L497 486L518 544L510 549Q535 556 534 568L533 573Q504 578 477 577L478 561L466 560L460 534L461 510L433 476L391 538L393 540L382 552L373 547Q377 553 374 565L372 568Q353 573 334 568Q334 547 347 540L348 533L354 516L361 512L383 486L397 460Z',
  'M1206 447Q1233 441 1258 447L1295 486L1306 505L1312 508L1318 519L1311 525L1318 534L1324 549L1338 562L1339 571L1322 571L1301 574L1300 555L1297 541L1291 534L1282 537L1276 524L1277 519L1232 475L1190 522L1193 528L1183 542L1172 537L1167 557L1168 572L1148 573L1126 571L1127 562L1143 549L1147 533L1154 528L1148 525L1154 512L1159 512L1167 491Z'
 ]
 const legs=make(W,590),v=legs.getContext('2d')
 for(const [j,d] of shape.entries()){
  v.save();v.clip(new Path2D(d));v.drawImage(art.arena,0,0);v.restore()
 }
 return legs
}
export function registered(art){
 const layers=prepared(art),legs=art.tiles?null:legArt(art)
 layers.fullLegs=true
 for(const [j,x] of [330,1120].entries()){
  layers.feet[j*2]=legs?g=>g.drawImage(legs,x,434,226,149,x,434,226,149):g=>plate(art,'legs-'+j,g,x,434)
  layers.feet[j*2+1]=()=>{}
 }
 return {layers,media:art}
}
export function stage(art,take=entry(),key=null){
 const {run}=take,group=groupFor(take.ctx)
 const {layers,media}=registered(art)
 const heroes=actors(layers,media),boss=clockwork(art.keeper)
 const overlay=interfaceLayer(art,take,key)
 const plane=make(W,H),b=plane.getContext('2d')
 b.drawImage(art.room,0,79)
 for(const i of group.order){
  b.save();b.translate(0,liftAt(group,i))
  pedestal(b,place(group,i),hues[artId(group,i)])
  b.restore()
 }
 function frame(g,t,red=false,solo=false){
  const u=red?1.6:t
  g.save()
  g.drawImage(solo?art.room:plane,0,solo?79:0)
  roomLight(g,u)
  const k=boss(g,u,!!key,null,group.field)
  if(!solo){
   const p=pose({id:'idle',duration:0},0,u)
   for(const i of group.order)heroes.draw(g,p,group,i)
   heroes.items(g,p,group,run.s)
   handLight(g,p,group,run.s.life,red)
   g.drawImage(overlay,0,0)
  }
  g.restore()
  return k
 }
 return frame
}
