import {register} from './ambient.mjs'
import {groupFor,feetAt} from './space.mjs'
import {encounter} from './encounter.mjs'
import {badges} from '../lab/a43/scene.mjs'
import {partyStage} from './party.mjs'
import {cardLines,paintLabels} from './lettering.mjs'
import {visibleState} from './presentation.mjs'
import {numerals} from '../../docs/simulations/a33-scene.mjs'
import {streams} from '../../docs/simulations/a32-spell.mjs'
import {cast} from '../lab/a2/cast.js'
import {stage,dialImage} from './effects.mjs'
import {warmHand} from './prepare.mjs'
import {sets} from '../../docs/simulations/k25-collection.mjs'
import {drawRow,guardUI,snapshot} from '../../docs/simulations/k25-hand.mjs'
import {painter} from '../../docs/simulations/k2-board.mjs'
import {meter,seal,slab} from '../../docs/simulations/k26-design.mjs'
import {gauge,preview} from '../../docs/simulations/k26-ulti.mjs'
import {drawTray} from '../../docs/simulations/k26-panel.mjs'
import {panel} from '../../docs/simulations/k27-panel.mjs'
import {names,selectionTarget,byKey,over,nextTeam} from './combat.mjs'
export const W=1672,H=941
export function media(sheet){
 // Sample the original atlas directly. No cropped/rescaled bitmap per card.
 function tiles(row){
  const cards=new Map(sets.flatMap(s=>s.cards).map(({key},i)=>{
   const lines=cardLines(key,row)
   return [key,{paint(g,x,y,w,h){
    g.save()
    g.translate(x,y);g.scale(w/336,h/473)
    g.drawImage(sheet,i%8*280,(Math.floor(i/8)+row*2)*394,280,394,0,0,336,473)
    paintLabels(g,lines)
    g.restore()
   }}]
  }))
  return cards
 }
 const set={medium:tiles(0),upgraded:tiles(1),offers:tiles(2)}
 set.final=set.upgraded
 return set
}
const X=[426,820,1244],ink='#061327'
function block(g,x,y,w,h,top,bottom){
 g.save();const {vert,text}=painter(g,'ruby')
 slab(g,x,y,w,h,13,vert(y,h,'#142d4b','#061427','#0a1a2e'))
 text(top,x+w/2,y+h*(bottom?.31:.51),bottom?22:25,'#ffe596',w-19)
 if(bottom)text(bottom,x+w/2,y+h*.72,21,'#eaf6ff',w-19,false)
 g.restore()
}
function bars(g,hp,max,ids=[0,1,2]){
 const {poly,vert,text}=painter(g,'ruby')
 for(const [i,x] of X.entries()){
  g.save();g.translate(x,648)
  poly([[-113,0],[-100,-14],[100,-14],[113,0],[100,14],[-100,14]],'#130e1b')
  g.clip()
  const colors=[['#a5eaff','#00a4fa','#064282','#004e91'],['#ff8971','#eb113d','#7d0318','#ad0110'],['#fff394','#ff9811','#a55306','#d57904'],['#b2ffb6','#17d785','#075944','#039673']]
  g.fillStyle=vert(-14,28,...colors[ids[i]]);g.fillRect(-114,-14,228*hp[i]/max[i],28)
  g.shadowColor='#080210';g.shadowBlur=4
  text(hp[i]+' / '+max[i],0,1,26,'#fff5c9',153)
  g.restore()
 }
}
function captions(g,ids){
 const {poly,oct,vert,text}=painter(g,'ruby')
 // Reuse the gold frames and replace only their printed interiors.
 g.save()
 for(const [i,x] of [426,818,1241].entries()){
  const w=[69,84,76][i]
  poly([[x-w,608],[x-w+14,593],[x+w-14,593],[x+w,608],[x+w-14,624],[x-w+14,624]],vert(593,31,'#03172b','#06111f','#030914'))
  text(names[ids[i]],x,609,29,'#ffe692',w*2-32)
 }
 oct(1406,770,181,81,16,vert(770,81,'#9b4806','#421600','#210c02','#3e1700','#974006'))
 g.shadowColor='#210900';g.shadowBlur=3
 text('UKONČIŤ',1496,795,31,'#fff2b3',159)
 text('ŤAH',1496,830,31,'#fff2b3',157)
 g.restore()
}
function boss(g,s,a,hp,ward){
 const {poly,vert,text}=painter(g,'ruby')
 const v=a.intent(s),max=s.b?136:80
 g.save()
 g.fillStyle=ink
 g.fillRect(61,14,146,45);g.fillRect(250,14,144,45);g.fillRect(669,0,335,32)
 text('LEVEL '+(s.b+1),132,39,32,'#ffe699',141)
 text('ŤAH '+s.turn,309,39,32,'#ffe699',133)
 text(s.b?(s.late?'Deadline Keeper  ·  II':'Deadline Keeper'):'EXCEL HYDRA',836,17,30,s.late?'#ff9861':'#ffe699',320)
 g.restore()
 g.save()
 poly([[510,53],[523,40],[1137,40],[1149,53],[1136,66],[523,66]],'#171427')
 g.clip();g.fillStyle=vert(40,26,'#5cff4e','#09c82e','#017b17','#026d0e','#043609','#1ace14')
 g.fillRect(510,40,640*hp/max,26);g.shadowColor='#020517';g.shadowBlur=5
 for(let j=0;j<2;j++)text(hp+' / '+max,833,54,27,'#fff5b9',144)
 g.restore()
 if(ward)block(g,1047,0,107,37,'◆ '+ward)
 const title=(s.b?['Tlak termínu','Nadčas','Posledný podpis']:['Chyba vzorca','Trojitý výdych','Ochrana dát'])[s.t]
 const detail=v.fortify?'Štít 11':v.special==='signature'?v.force+' + 8 '+names[a.slots[s.signer]]:v.force+' → '+(v.target.length>1?'všetci':names[a.slots[v.target[0]]])
 g.save();poly([[1257,11],[1421,11],[1439,28],[1439,51],[1421,65],[1257,65]],vert(11,54,'#280910','#170510','#22090d'))
 if(hp>0){text(title,1344,25,22,'#fff2b0',165);text(detail,1344,51,22,'#fff2b0',165)}
 else text(s.b?'PORAZENÝ':'PORAZENÁ',1344,38,23,'#ffe599',167)
 g.restore()
 if(s.fire.length)block(g,978,83,166,43,'Oheň  '+s.fire.join(' + '))
}
export function prepared({floor,rig,packed}){
 const tile=([x,y,w,h,u,v])=>g=>g.drawImage(rig,u,v,w,h,x,y,w,h)
 const layers={
  ground:g=>g.drawImage(floor,0,0),
  hud:g=>{for(const [y,h] of [[0,79],[586,H-586]])g.drawImage(floor,0,y,W,h,0,y,W,h)},
  layer:path=>tile(packed.extra[path]),feet:packed.feet.map(tile)
 }
 for(const key of ['dragon','man','a','e'])layers[key]=Object.fromEntries(Object.entries(packed[key]).map(([name,data])=>[name,tile(data)]))
 return layers
}
// A paid action can publish several states in a single burst (damage,
// then each burning stack). Equality here concerns the displayed hand,
// hero bars and meter, not the identity of the resolved rules object.
const same=(a,b)=>a===b||a.length===b.length&&a.every((n,i)=>n===b[i])
function sameTray(a,b){
 return !over(a)&&!over(b)&&a.e===b.e&&a.loan===b.loan&&a.charge===b.charge&&a.fired===b.fired&&
  a.pile.length===b.pile.length&&a.discard.length===b.discard.length&&
  same(a.life,b.life)&&same(a.sh,b.sh)&&same(a.hand,b.hand)
}
export function display(make,Path,art,layers){
 const l=prepared(art)
 const full=!!((art.tiles||art.keeper)&&art.down&&art.room)
 const cut=full&&badges()
 const face=dialImage(make),actors=full?encounter(make,Path,art,l,face,layers?.terrain):art.elixir?partyStage(make,l,art,face):stage(make,l,cast(l),face),set=media(art.cards)
 const plate=layers?.hud||make(W,H),v=plate.getContext('2d')
 v.scale(plate.width/W,plate.height/H)
 let last=null
 const header=(s,a,hp,ward)=>{
  v.drawImage(art.floor,0,0,W,79,0,0,W,79)
  boss(v,s,a,hp,ward)
 }
 function hud(ui,s,hp,ward){
  const {ctx:{a},key,ult,run}=ui
  const r=run.reward
  const group=groupFor(ui.ctx),{order,pos}=group
  const ids=order.map(i=>a.slots[i]),sort=v=>order.map(i=>v[i])
  v.clearRect(0,0,W,H)
  if(r){
   v.drawImage(art.victory,0,0)
   bars(v,r.prize?r.healed:r.before,a.life)
   panel(v,set,r)
   if(r.before.includes(0)){
    const info=nextTeam(r)
    block(v,355,442,958,67,'Núdzová pomoc',info.party.map(i=>{const n=info.give[i];return names[i]+" "+info.pool[i].hp+"/"+(info.pool[i].wound?Math.ceil(info.pool[i].max*.75):info.pool[i].max)+(n?" (−"+n+")": info.pool[i].wound?" (zranenie)":"")}).join('   ·   '))
   }
   return
  }
  l.hud(v)
  if(full&&s.b){
   v.drawImage(art.room,0,507,W,114,0,586,W,114)
   v.save();v.clip(cut);v.drawImage(art.floor,0,0);v.restore()
  }
  captions(v,ids);boss(v,s,a,hp,ward);bars(v,sort(s.life),sort(a.life),ids)
  const target=selectionTarget(ui)
  guardUI(v,sort(s.sh),sort(s.life).map(n=>n&&['team','ally'].includes(target)?1:0),group.custom?order.map(i=>feetAt(group,i)):null)
  const m=gauge(a,s)
  meter(v,{...m,open:ult!==null},55,579,1.3)
  for(const [i,x] of [327,707,1132].entries())seal(v,ids[i],x,605,21,order[i]===ult?1:0)
  if(ult!==null&&m.mode==='ready'){
   const opts=m.choices.map(i=>({...preview(a,s,i),i:pos[i]}))
   v.save();v.translate(39,711);v.beginPath();v.rect(0,0,1594,210);v.clip()
   drawTray(v,art.ulti,opts,pos[ult]??-1,1,s.b?'Keeper':'Hydra',target)
   v.restore()
  }else if(!over(s)||full&&ui.fx?.killAt!=null&&!ui.fx.strike){
   drawRow(v,set,snapshot(a,s),{focus:key?a.active(key):'',amount:1})
  }
  if(full&&over(s)){
   // The template contains placeholder counters. Never show a fresh hand
   // or an active end-turn button during a terminal animation.
   v.save();v.fillStyle='#020c1bc2';v.fillRect(0,705,W,233);v.restore()
  }
  if(key){
   const label=ui.next?'V poradí':target==='team'?'Ťukni na tím':target==='ally'?'Vyber spojenca':'Ťukni na bossa'
   let hint=byKey.get(a.active(key)).name
   if(a.active(key)==='B')hint+='  +'+(s.watchTurn===s.turn&&s.atLoan===s.loan?Math.min(5,s.direct):0)
   block(v,1359,575,281,96,label,hint)
  }else if(s.loan)block(v,1385,606,234,64,'Ďalší ťah  −1 ⚡')
  if(ui.info&&!ui.fx)block(v,459,86,754,75,...ui.info)
 }
 function draw(g,ui,time,t){
  register(g,art.glows,ui.eco,art.tiles)
  if(full&&layers?.terrain&&!ui.run.reward){
   g.save();g.resetTransform();g.clearRect(0,0,g.canvas.width,g.canvas.height);g.restore()
  }
  const {run,fx:a,reduced}=ui
  const {state:s,hp,ward}=visibleState(run,a,t)
  // The combat state is immutable between actions. A boss hit changes
  // only the top strip. The hand is not redrawn on impact or at idle.
  // An insufficient-energy notice queued during a spell first becomes
  // visible when that spell ends, even if the underlying hand is unchanged.
  const info=a?null:ui.info
  const invalid=!last||last.next!==ui.next||last.key!==ui.key||
   last.ult!==ui.ult||last.info!==info||last.reward!==run.reward||last.ctx!==ui.ctx||last.field!==ui.ctx.field
  const partial=!invalid&&last.s!==s&&a&&a===last.fx&&!a.strike&&!ui.key&&ui.ult===null&&
   !run.reward&&sameTray(last.s,s)
  const changed=invalid||last.s!==s&&!partial
  const hit=!changed&&(partial||hp!==last.hp||ward!==last.ward)
  if(changed){
   v.save();hud(ui,s,hp,ward);v.restore()
   last={s,hp,ward,fx:a,ctx:ui.ctx,field:ui.ctx.field,key:ui.key,ult:ui.ult,info,next:ui.next,reward:run.reward}
  }else if(hit){
   v.save();v.beginPath();v.rect(0,0,W,79)
   if(partial&&!same(last.s.fire,s.fire)){
    v.clearRect(970,80,183,55)
    v.rect(970,80,183,55)
   }
   v.clip();header(s,ui.ctx.a,hp,ward);v.restore()
   last.s=s;last.hp=hp;last.ward=ward
  }
  // Fixed small overlays are an optimisation for the default camera only.
  const movable=!!a?.field
  if(!run.reward)actors(g,s,a,t,time,reduced,selectionTarget(ui),!!layers&&!movable,ui.ctx)
  const loan=a?.motif==='loan'&&a.paths&&!reduced
  if(layers){
   const numbers=!!a&&!(full&&a.strike)&&!movable&&!reduced&&a.hits.some(h=>t>=h.at&&t<h.at+.74)
   layers.damage(numbers,ctx=>numerals(ctx,a,t))
   layers.loan(!!loan&&!movable,ctx=>streams(ctx,a,t))
   if(loan&&movable)streams(g,a,t)
   return false
  }
  g.drawImage(plate,0,0)
  if(loan)streams(g,a,t)
  return changed||hit||!!a||!!run.reward
 }
 draw.warm=(run,first)=>warmHand(make,face,run,undefined,full||art.elixir?actors:null,first,art)
 return draw
}
