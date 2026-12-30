import {streams} from '../../docs/simulations/a32-spell.mjs'
import {cast} from '../lab/a2/cast.js'
import {stage} from './effects.mjs'
import {sets} from '../../docs/simulations/k25-collection.mjs'
import {drawRow,guardUI,snapshot} from '../../docs/simulations/k25-hand.mjs'
import {painter} from '../../docs/simulations/k2-board.mjs'
import {meter,seal,slab} from '../../docs/simulations/k26-design.mjs'
import {gauge,preview} from '../../docs/simulations/k26-ulti.mjs'
import {tray} from '../../docs/simulations/k26-panel.mjs'
import {panel} from '../../docs/simulations/k27-panel.mjs'
import {names,goal,byKey,over,heroes,nextTeam} from './combat.mjs'
export const W=1672,H=941
export function media(make,sheet){
 // Only materialise cards which have actually been drawn. The initial hand
 // needs five tiles, not all 48 ranks and reward variants.
 const indices=new Map(sets.flatMap(s=>s.cards).map(({key},i)=>[key,i]))
 function tiles(row){
  const cache=new Map()
  return {get(key){
   const i=indices.get(key)
   if(i===undefined)throw Error('Neznáma karta '+key)
   if(!cache.has(key)){
    const c=make(280,394)
    c.getContext('2d').drawImage(sheet,i%8*280,(Math.floor(i/8)+row*2)*394,280,394,0,0,280,394)
    cache.set(key,c)
   }
   return cache.get(key)
  }}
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
function bars(g,hp,max){
 const {poly,vert,text}=painter(g,'ruby')
 for(const [i,x] of X.entries()){
  g.save();g.translate(x,648)
  poly([[-113,0],[-100,-14],[100,-14],[113,0],[100,14],[-100,14]],'#130e1b')
  g.clip()
  const colors=[['#a5eaff','#00a4fa','#064282','#004e91'],['#ff8971','#eb113d','#7d0318','#ad0110'],['#fff394','#ff9811','#a55306','#d57904']]
  g.fillStyle=vert(-14,28,...colors[i]);g.fillRect(-114,-14,228*hp[i]/max[i],28)
  g.shadowColor='#080210';g.shadowBlur=4
  text(hp[i]+' / '+max[i],0,1,26,'#fff5c9',153)
  g.restore()
 }
}
function boss(g,s,a,hp,ward){
 const {poly,vert,text}=painter(g,'ruby')
 const v=a.intent(s),max=s.b?136:80
 if(s.b){
  g.fillStyle=ink;g.fillRect(61,14,146,45);g.fillRect(659,0,347,31)
  text('LEVEL 2',132,39,32,'#ffe699',141)
  text('Deadline Keeper',832,17,30,'#ffe699',334)
 }
 g.fillStyle=ink;g.fillRect(328,15,51,43)
 text(String(s.turn),347,38,33,'#ffe28d',44)
 g.save()
 poly([[510,53],[523,40],[1137,40],[1149,53],[1136,66],[523,66]],'#171427')
 g.clip();g.fillStyle=vert(40,26,'#5cff4e','#09c82e','#017b17','#026d0e','#043609','#1ace14')
 g.fillRect(510,40,640*hp/max,26);g.shadowColor='#020517';g.shadowBlur=5
 for(let j=0;j<2;j++)text(hp+' / '+max,833,54,27,'#fff5b9',144)
 g.restore()
 if(ward)block(g,1047,0,107,37,'◆ '+ward)
 const title=(s.b?['Tlak termínu','Nadčas','Posledný podpis']:['Chyba vzorca','Trojitý výdych','Ochrana dát'])[s.t]
 const detail=v.fortify?'Štít 11':v.special==='signature'?v.force+' + 8 '+names[s.signer]:v.force+' → '+(v.target.length>1?'všetci':names[v.target[0]])
 g.save();poly([[1257,11],[1421,11],[1439,28],[1439,51],[1421,65],[1257,65]],vert(11,54,'#280910','#170510','#22090d'))
 text(title,1344,25,22,'#fff2b0',165);text(detail,1344,51,22,'#fff2b0',165);g.restore()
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
export function display(make,Path,art){
 const l=prepared(art)
 const actors=stage(make,l,cast(l)),set=media(make,art.cards)
 const plate=make(W,H),v=plate.getContext('2d')
 let last=''
 function hud(ui,s,hp,ward){
  const {ctx:{a},key,ult,run}=ui
  const r=run.reward
  v.clearRect(0,0,W,H)
  if(r){
   v.drawImage(art.victory,0,0)
   bars(v,r.prize?r.healed:r.before,a.life)
   panel(v,set,r)
   if(r.before.includes(0)){
    const info=nextTeam(r)
    block(v,355,442,958,67,'Núdzová pomoc',info.give.map((n,i)=>names[i]+" "+info.pool[i].hp+"/"+(info.pool[i].wound?Math.ceil(info.pool[i].max*.75):info.pool[i].max)+(n?" (−"+n+")":" (zranenie)")).join('   ·   '))
   }
   return
  }
  l.hud(v);boss(v,s,a,hp,ward);bars(v,s.life,a.life)
  const target=key?goal(a,key):null
  guardUI(v,s.sh,s.life.map(n=>n&&['team','ally'].includes(target)?1:0))
  const m=gauge(a,s)
  meter(v,{...m,open:ult!==null},55,579,1.3)
  for(const [i,x] of [327,707,1132].entries())seal(v,i,x,605,21,i===ult?1:0)
  if(ult!==null&&m.mode==='ready'){
   const opts=m.choices.map(i=>preview(a,s,i))
   v.drawImage(tray(art.ulti,opts,ult,1,s.b?'Keeper':'Hydra'),39,711)
  }else if(!over(s)){
   drawRow(v,set,snapshot(a,s),{focus:key?a.active(key):'',amount:1})
  }
  if(key){
   const label=target==='team'?'Ťukni na tím':target==='ally'?'Vyber spojenca':'Ťukni na bossa'
   let hint=byKey.get(a.active(key)).name
   if(a.active(key)==='B')hint+='  +'+(s.watchTurn===s.turn&&s.atLoan===s.loan?Math.min(5,s.direct):0)
   block(v,1359,575,281,96,label,hint)
  }else if(s.loan)block(v,1385,606,234,64,'Ďalší ťah  −1 ⚡')
  if(ui.info&&!ui.fx)block(v,459,86,754,75,...ui.info)
 }
 return function draw(g,ui,time,t){
  const {run,fx:a,reduced}=ui
  const after=a&&t>=(a.id==='r'?1.505+(a.refund-1)*.126+.052*(a.rank-1):a.id==='end'?a.at:0)
  const s=a&&!after?a.before:run.s
  const visible=a?.hits.filter(h=>t>=h.at).at(-1)
  const hp=visible?.hp??a?.hp??s.boss,ward=a&&t<a.at?a.ward:visible?.ward??s.ward
  const stamp=JSON.stringify([ui.seq,s===run.s,hp,ward,ui.key,ui.ult,ui.info,run.reward])
  if(stamp!==last){v.save();hud(ui,s,hp,ward);v.restore();last=stamp}
  if(!run.reward)actors(g,s,a,t,time,reduced,ui.key?goal(ui.ctx.a,ui.key):'')
  g.drawImage(plate,0,0)
  if(a?.id==='r'&&a.paths&&!reduced)streams(g,a,t)
 }
}
