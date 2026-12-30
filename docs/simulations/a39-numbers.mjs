import {target,boss} from './a39-actions.mjs'
import {windowAt as gate} from './a39-water.mjs'
function number(g,text,x,y,dt,span,kind,red){
 if(!Number.isFinite(dt)||dt<0||dt>span)return
 const k=red?1:gate(dt,0,.048,span*.594,span)
 const f=red?1:1+.16*gate(dt,0,.063,.089,.172)
 g.save();g.globalAlpha*=k
 g.translate(x,red?y:y-37*(1-(1-dt/span)**3));g.scale(f,f)
 g.lineJoin='round';g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+[54,46,54,33][kind]+'px "Liberation Serif",serif'
 g.lineWidth=7.6
 g.strokeStyle=['#003822','#053771','#620512','#15360c'][kind]
 g.shadowColor=['#00bd65','#019ee8','#fc3702','#c6bd20'][kind]
 g.shadowBlur=9;g.strokeText(text,0,0);g.shadowBlur=0
 g.fillStyle=['#deffbc','#ccffff','#fff2c2','#ffe690'][kind]
 g.fillText(text,0,0)
 g.restore()
}
export function marks(g,a,p,t,red){
 const b=boss(p)
 if(a.power&&!a.externalNumbers)number(g,'−'+a.power,b[0]+142,b[1]+24,t-a.hit,.823,2,red)
 for(const i of a.order){
  const [x,y]=target(a,p,i)
  if(a.delta[i])number(g,'+'+a.delta[i],x,y-52,t-(a.mendAt||a.hit),a.id==='ult'?1.09:.739,0,red)
  if(a.guard[i])number(g,'+'+a.guard[i],x+(a.pos[i]===2?-86:84),y-23,t-a.shieldAt,a.id==='ult'?.969:.719,1,red)
  if(!a.strike)continue
  if(a.loss[i])number(g,'−'+a.loss[i],x,y-25,t-a.impact,.602,2,red)
  const n=a.next.gains[i]
  if(n){
   const bonus=+(a.patient===i&&n===a.after.recover[i]&&n>1)
   number(g,'+'+(n-bonus),x-(bonus?23:0),y-14,t-a.release,.825,0,red)
   if(bonus)number(g,'+1',x+39,y-14,t-a.release,.825,3,red)
  }
 }
}
