// Device-space independent vectors. The card and spell share one working dial.
import {tau,smooth as S,clamp} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
const {cos,sin,PI}=Math
export const red='255,32,12',gold='255,127,11',ice='7,136,255'
export const point=(a,r)=>[cos(a)*r,sin(a)*r]
export const inter=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
export const noise=i=>((Math.sin(i*42.623+.9)*23451.94)%1+1)%1
export const windowAt=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
export function path(g,P,fill,ink,w=1){
 g.beginPath();g.moveTo(...P[0]);for(let i=1;i<P.length;i++)g.lineTo(...P[i])
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}
}
export const stroke=(g,P,c,w=1)=>path(g,P,null,c,w)
export function circle(g,r,fill,ink,w=1,lo=0,hi=tau){
 g.beginPath();g.arc(0,0,r,lo,hi)
 if(fill){g.fillStyle=fill;g.fill()}
 if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke()}
}
export function flash(g,o,r,c='#ffffde',aspect=1){
 const k=r*.134,l=r*aspect
 g.save();g.translate(...o)
 path(g,[[0,-r],[k,-k],[l,0],[k,k],[0,r],[-k,k],[-l,0],[-k,-k]],c)
 g.restore()
}
export function linear(g,x,y,w,h,...colors){
 const grad=g.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
 return grad
}
export function gild(g,r){
 return linear(g,-r,-r,r*1.6,r*2.15,'#894213','#ffe489','#fffbcb','#f49927','#a43b09','#ffd75a','#fff3bf','#fa8b19','#853009')
}
export function dial(g){
 const leaf=gild(g,66)
 g.save()
 // Bow, winding crown and rose-cut bezel.
 g.save();g.translate(0,-70)
 circle(g,8,null,'#5d1708',4.7);circle(g,8,null,leaf,3.3)
 path(g,[[-5,12],[-6,3],[6,3],[5,12]],leaf,'#ffec99',.7)
 for(let i=-5;i<=5;i+=2)stroke(g,[[i,5],[i,11]],'#a74106',.7)
 g.restore()
 circle(g,64,'#3f0b12','#ffe890',.94)
 circle(g,62.4,leaf,'#ffab29',1)
 circle(g,58.4,'#70190d','#8a2804',1.8)
 for(let i=0;i<48;i++){
  const a=i*tau/48,b=(i+1)*tau/48,m=(a+b)/2
  path(g,[point(a,58),point(m,62),point(b,58)],i%3?'#a4531050':'#fff79f85')
 }
 circle(g,56.9,'#30101e','#fffac6',1)
 const d=g.createRadialGradient(-4,7,3,0,0,56)
 for(const [at,v] of [[0,'#ff9825'],[.19,'#eb3716'],[.43,'#8a0a23'],[.68,'#36081a'],[1,'#130d24']])d.addColorStop(at,v)
 circle(g,55.6,d,'#e56b13',1.4)
 for(let i=0;i<24;i++){
  const a=i*PI/12
  path(g,[point(a,54),point(a+PI/12,54),point(a+.55,14)],i%2?'#ff643014':'#11042321')
 }
 for(let i=0;i<60;i++){
  const a=i*tau/60
  stroke(g,[point(a,i%5?51.6:48.6),point(a,54.2)],i%5?'#ffbc65':'#fff8c4',i%5?.84:1.55)
 }
 const nums=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<12;i++){
  const a=i*tau/12-PI/2
  const [x,y]=point(a,41.55)
  g.font='bold '+(i%3?10.4:13)+'px "Liberation Serif"'
  g.fillStyle=i%3?'#ffe09e':'#fffcce';g.fillText(nums[i],x,y+.6,16.3)
 }
 circle(g,32.8,null,'#ffaf55bd',.86)
 circle(g,31.2,null,'#f77d4e88',.55)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  stroke(g,[point(a,30),point(a+tau*4/12,30)],'#ffb13e59',.72)
  circle(g,26,null,'#ffe39860',.9,a,a+.18)
 }
 // Dark red cut glass catches the room lights without covering the numerals.
 path(g,[[-52,-15],[-43,-34],[-28,-46],[-11,-53],[21,-50],[-45,21]],'#ffd4b50c')
 path(g,[[49,-21],[54,-7],[51,17],[34,41],[15,51],[-16,52]],'#fb57561c')
 for(const i of [0,1,2,3]){
  g.save();g.rotate(i*PI/2)
  path(g,[[-5,-60],[0,-67],[5,-60],[0,-55]],'#972011','#ffe780',1.05)
  path(g,[[0,-65],[3,-60],[0,-57]],'#ff7e26')
  path(g,[[0,-65],[-3,-60],[0,-61]],'#ffe59a')
  g.restore()
 }
 g.restore()
}
export function hand(g,a,r,hot){
 g.save();g.rotate(a)
 const metal=linear(g,-4,0,8,0,'#ff840b','#ffe176','#ffffda','#ffd046','#bc4b13')
 path(g,[[0,-r],[-4,-r*.68],[-1.8,-r*.66],[-2,7],[0,13],[2,7],[1.8,-r*.66],[4,-r*.68]],metal,'#571211',1)
 stroke(g,[[0,-r+4],[0,-3]],hot?'#fffcff':'#be5518',.8)
 g.restore()
}
export function wheel(g,t,rank,rate=1){
 const turn=-tau*rate
 const a=turn+.95
 // A fan of fading red afterimages makes the backwards sweep legible.
 for(let i=0;i<17;i++){
  const rot=a+i*.05-PI/2
  path(g,[[0,0],point(rot,38),point(rot+.056,38)],'rgba(255,66,8,'+(.35*(1-i/17))+')')
 }
 hand(g,-1.03+turn/12,28,false);hand(g,a,46,true)
 circle(g,6,'#71132b','#ffe386',1.45);circle(g,3.2,'#ffcb59','#fff9da',.88)
 g.save()
 g.globalCompositeOperation='lighter'
 aura(g,[0,0],14,red,.76)
 const tip=point(a-PI/2,44)
 aura(g,tip,13,gold,.72);flash(g,tip,5.3,'#fff6b8',1.5)
 const shine=point(t*4.4-3.85,61)
 aura(g,shine,22,gold,.76);flash(g,shine,7.5,'#ffffbe',2.45)
 g.restore()
}
export function orbit(g,t,rank){
 const tint=rank===2?'#ffdf67':'#ff7745'
 for(const [i,r] of (rank===2?[70,78,87]:[70,77]).entries()){
  const spin=t*(i===0?-3.8:i===1?2.36:-1.84)
  const n=i===1?8:4
  for(let j=0;j<n;j++){
   const a=j*tau/n+spin,b=a+tau/n
   circle(g,r,null,i===0?'#ffe9a1':tint,i===0?1.36:.82,a,b-.147)
   if(i===1){
    const c=b-.056
    path(g,[point(c-.045,r),point(c,r+5),point(c+.045,r),point(c,r-5)],'#ec390c','#ffdfa0',.87)
   }else{
    path(g,[point(a,r-2),point(a,r+3.8),point(a-.12,r)],'#ffcb54')
   }
  }
 }
 for(let j=0;j<12;j++){
  const a=j*PI/6-t*2.4
  stroke(g,[point(a,74),point(a+.5236,74)],rank===2?'#ffe3817d':'#ff614077',1)
  if(rank===2)stroke(g,[point(a,82),point(a+1.046,82)],'#ffb33069',.85)
 }
}
export function badgeArt(g,rank){
 const redSky=g.createRadialGradient(385,261,8,384,252,455)
 redSky.addColorStop(0,'#ffac34');redSky.addColorStop(.38,'#b20f19');redSky.addColorStop(1,'#130320')
 g.fillStyle=redSky;g.fillRect(0,0,768,512)
 g.save();g.translate(384,261)
 for(let i=0;i<80;i++){
  const a=noise(i)*tau,r=185+noise(17*i)*245
  path(g,[point(a,r),point(a+.05,r+67),point(a+.19,r*.51)],i%2?'#ffb33a54':'#f32e0869')
  if(i%3===0)flash(g,point(a,r),3+8*noise(33*i))
 }
 for(const v of [-1,1]){
  g.save();g.scale(v,v)
  stroke(g,[[345,-182],[228,-59],[292,-74],[161,99]],'#ff4a26',33)
  stroke(g,[[345,-182],[228,-59],[292,-74],[161,99]],'#fffcd0',9)
  g.restore()
 }
 g.rotate(-.16);g.scale(2.84,2.84);orbit(g,.651,rank)
 dial(g);wheel(g,.60,rank,1)
 g.restore()
}
