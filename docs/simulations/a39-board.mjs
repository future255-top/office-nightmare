// Isolated v14.5-style HUD for a post-rescue party, including boss intent.
// Reuse the printed frame but rebuild each title, emblem, health and guard
// value from the mapping between rule order and the three visible slots.
import {media,W,H} from '../../v2/live/display.mjs'
import {cardLines,paintLabels} from '../../v2/live/lettering.mjs'
import {names} from '../../v2/live/combat.mjs'
import {meter,seal,slab} from './k26-design.mjs'
import {gauge,preview} from './k26-ulti.mjs'
import {drawTray} from './k26-panel.mjs'
import {drawRow,guardUI,snapshot} from './k25-hand.mjs'
import {painter} from './k2-board.mjs'
import {glint,windowAt} from './a39-water.mjs'
const X=[426,820,1244],ink='#061327'
function block(g,x,y,w,h,top,bottom){
 g.save();const {vert,text}=painter(g,'ruby')
 slab(g,x,y,w,h,13,vert(y,h,'#142d4b','#061427','#0a1a2e'))
 text(top,x+w/2,y+h*(bottom?.31:.51),bottom?22:25,'#ffe596',w-19)
 if(bottom)text(bottom,x+w/2,y+h*.72,21,'#eaf6ff',w-19,false)
 g.restore()
}
function bars(g,hp,max,ids){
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
 text(s.b?'Deadline Keeper':'EXCEL HYDRA',836,17,30,'#ffe699',320)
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
 text(title,1344,25,22,'#fff2b0',165);text(detail,1344,51,22,'#fff2b0',165);g.restore()
 if(s.fire.length)block(g,978,83,166,43,'Oheň  '+s.fire.join(' + '))
}
export function board(make,l,art){
 const hud=make(W,H),v=hud.getContext('2d')
 const set=media(art.cards)
 // The second rank of the reserve is a sandbox trial, outside the reward pool.
 const upgraded=cardLines('E',1).map(l=>({...l,str:l.str.replace('+4','+5')}))
 set.upgraded.set('E',{paint(g,x,y,w,h){
  g.save();g.translate(x,y);g.scale(w/336,h/473)
  g.drawImage(art.cards,7*280,3*394,280,394,0,0,336,473)
  paintLabels(g,upgraded);g.restore()
 }})
 let last
 return (g,a,s,t,red)=>{
  if(s!==last){
   const rules=a.ctx.a,ids=a.order.map(i=>a.slots[i]),ul=t<0&&a.id==='ult'
   v.clearRect(0,0,W,H)
   l.hud(v);captions(v,ids);boss(v,s,rules,s.boss,s.ward)
   bars(v,a.order.map(i=>s.life[i]),a.order.map(i=>rules.life[i]),ids)
   guardUI(v,a.order.map(i=>s.sh[i]),a.order.map(i=>+(ul||t<0&&a.id!=='x'&&a.aim===i)))
   const m=gauge(rules,s)
   meter(v,{...m,open:ul},55,579,1.3)
   for(const [j,x] of [327,707,1132].entries())seal(v,ids[j],x,605,21,+(ul&&ids[j]===3))
   if(ul){
    const opts=m.choices.map(i=>preview(rules,s,i))
    v.save();v.translate(39,711);v.beginPath();v.rect(0,0,1594,210);v.clip()
    drawTray(v,art.ulti,opts,a.caster,1,'Keeper','team')
    v.restore()
   }else{
    const data=snapshot(rules,s)
    if(a.demo)data.upgraded.push('E')
    drawRow(v,set,data,{focus:t<0?a.id:'',amount:1})
    if(t<0)block(v,1359,575,281,96,a.id==='x'?'Ťukni na bossa':'Vyber spojenca',a.title)
   }
   last=s
  }
  g.drawImage(hud,0,0)
  if(a.release&&a.patient>=0){
   const dt=t-a.release
   const k=red?+(dt>=0&&dt<.68):windowAt(dt,-.363,-.133,.365,.772)
   if(k>.01){
    seal(g,3,1132,605,21,k)
    if(!red)glint(g,[1132,605],35,'51,251,131',k*.68)
   }
  }
 }
}
