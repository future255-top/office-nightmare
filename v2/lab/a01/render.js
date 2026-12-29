import {actors} from './players.js'
import {pose,play,contact,match,smooth as S,clamp,tau} from './pose.js'
import {aura,backlight,magic} from './spell.js'
const mid=(c,label,x,y,size,color='#fffae5')=>{
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+size+'px Georgia, "DejaVu Serif",serif'
 c.lineWidth=3.5;c.strokeStyle='#130b13';c.strokeText(label,x,y)
 c.fillStyle=color;c.fillText(label,x,y)
}
function ui(c,p,layers){
 const {t,impact}=p
 const img=layers.art
 layers.hud(c)
 const deck=S(t,play,play+.47),highlight=S(t,.43,play)
 if(highlight>0){
   // Spatial proxy for the fifth real card, not a clickable game screen.
   const x=469,y=713,w=748,h=204
   const navy=c.createLinearGradient(0,y,0,y+h);navy.addColorStop(0,'#051324');navy.addColorStop(.52,'#071a2e');navy.addColorStop(1,'#051324');c.fillStyle=navy;c.fillRect(x,y,w,h)
   c.drawImage(img,x,y,598,h,x+deck*75,y,598,h)
   const f=S(t,play,play+.29)
   if(f<1){
    c.save();c.globalAlpha=1-f
    c.translate(1143+f*62,815-13*highlight-32*f);c.scale(1-f*.31,1-f*.31)
    c.shadowBlur=18*highlight;c.shadowColor='#ff6c14'
    c.drawImage(img,1067,y,150,h,-76,-102,150,h);c.shadowBlur=0
    c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,154,50,'+highlight+')';c.lineWidth=3
    c.beginPath();c.roundRect(-70,-98,140,194,10);c.stroke()
    aura(c,[0,0],125,'255,51,13',highlight*.39+f);c.restore()
   }
 }
 if(t>=play){
   c.fillStyle='#06182b';c.fillRect(166,735,78,35)
   mid(c,match.after.energy+'/'+match.before.energy,207,753,31,'#ffecb3')
   c.drawImage(img,142,862,8,24,235,862,17,24)
   mid(c,match.after.discard.length,243,873,22,'#ffecb3')
 }
 if(impact>=0){
   let hp=match.after.boss.hp
   const goal=508+644*hp/match.before.boss.maxHp
   c.save()
   c.beginPath();c.moveTo(506,55);c.lineTo(523,41);c.lineTo(1139,41);c.lineTo(1154,55);c.lineTo(1141,67);c.lineTo(522,67);c.closePath();c.clip()
   c.fillStyle='#0a1630';c.fillRect(goal,40,170,31)
   c.fillStyle='#ffcb70';c.fillRect(goal,39,(1155-goal)*(1-S(impact,.11,.52)),31)
   c.drawImage(img,620,40,140,28,765,40,140,28)
   c.restore()
   mid(c,hp+' / '+match.after.boss.maxHp,834,55,26)
   if(impact<1.17){
     c.save();c.globalAlpha=S(impact,0,.1)*(1-S(impact,.67,1.17))
     const y=243-63*(1-(1-impact/1.17)**3)
     c.shadowColor='#fa2a05';c.shadowBlur=11
     mid(c,'−'+match.events[1].amount,908,y,39+11*Math.sin(Math.PI*S(impact,0,.25)),'#fff5b3')
     c.restore()
   }
 }
}
export function createScene(layers){
 const {dragon,man}=actors(layers)
 return function render(c,t,fx=true){
  const p=pose(t)
  c.save()
  layers.ground(c)
  dragon(c,p)
  if(fx)backlight(c,p)
  layers.friends.aegis(c);layers.friends.ember(c)
  man(c,p)
  if(fx)magic(c,p)
  ui(c,p,layers)
  c.restore()
  return p
 }
}
