import {createRequire} from 'node:module'
import {makeView} from './k25-preview.mjs'
import {snapshot,drawRow,guardUI,layout,base} from './k25-hand.mjs'
import {painter} from './k2-board.mjs'
import {scenario,gauge} from './k26-ulti.mjs'
import {meter,seal,slab} from './k26-design.mjs'
import {tray} from './k26-panel.mjs'
import assert from 'node:assert/strict'
const {loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

export async function makeDraft(){
 const view=await makeView(),atlas=await loadImage('../visuals/k26-atlas.webp')
 assert.equal(atlas.width,1536);assert.equal(atlas.height,1024)
 return {...view,atlas,data:scenario()}
}
function hp(g,x,y,w,h,n,max,colors,pt){
 const {poly,line,vert,text}=painter(g,'ruby'),d=h/2
 g.save();g.translate(x,y)
 poly([[0,d],[d,0],[w-d,0],[w,d],[w-d,h],[d,h]],'#110e13')
 g.clip()
 g.fillStyle=vert(0,h,'#10151d','#443237','#130f1d')
 g.fillRect(0,0,w,h)
 const end=w*n/max
 g.fillStyle=vert(0,h,...colors)
 g.fillRect(0,0,end,h)
 for(let i=0;i<end-34;i+=34){
  poly([[i,2],[i+31,1],[i+22,h-2]],'#ffffff0c')
  poly([[i,h-2],[i+20,h-2],[i+10,1]],'#00000014')
 }
 line([[0,3],[end,3]],'#eeffe7c0',2.1)
 line([[end,0],[end,h]],'#f7ffbf',2)
 g.restore()
 g.save();g.shadowColor='#080210';g.shadowBlur=5
 for(let j=0;j<3;j++)text(n+' / '+max,x+w/2,y+d+1,pt,j===2?'#fff5b9':'#100912',145)
 g.restore()
}
function hud(g,a,s){
 const {text,vert,poly}=painter(g,'ruby')
 hp(g,511,39,637,27,s.boss,80,['#1efd36','#059f1c','#016911','#043b08','#219300'],28)
 hp(g,314,635,226,27,s.life[0],a.life[0],['#68ffff','#00a6ff','#0750b5','#08297f','#0cd3ff'],27)
 g.fillStyle=vert(11,53,'#041928','#001426','#00101e')
 g.fillRect(253,16,115,43)
 text('ŤAH '+s.turn,308,39,32,'#ffec99',116)
 g.save()
 poly([[1259,12],[1421,12],[1438,28],[1438,49],[1422,64],[1259,64]],vert(12,52,'#1b080a','#21070a','#10030a'))
 const p=a.intent(s)
 text(p.fortify?'Kruhový odkaz':'Trojitý výdych',1344,25,23,'#fff2b0',166)
 text(p.fortify?'Štít 11  ·  0/18':p.force+' → všetci',1344,51,23,'#fff2b0',164)
 g.restore()
}

function memory(g,alpha){
 const {text,vert,shine}=painter(g,'sapphire')
 g.save();g.beginPath();g.rect(0,320,350,240);g.clip();g.globalAlpha=alpha
 g.translate(17,397+14*(1-alpha))
 slab(g,0,0,298,86,17,vert(0,86,'#12558a','#031631','#003664'),alpha*.28,'#19ceff')
 seal(g,0,42,44,30,1)
 text('Pamäť kryštálu',176,28,26,'#ffebae',210)
 text('+1 štít',176,59,25,'#9bfbff',196,false)
 shine(238,3,18,11)
 g.restore()
}

export function paint(v,t,{step='six',selected=-1,open=0,style={},pulse=0,passive=0}={}){
 const {field,fields,set,data,atlas}=v,{a,options}=data
 const g=field.getContext('2d'),s=data[step],m=gauge(a,s)
 assert(!open||s===data.six)
 assert(!passive||s.remembered)
 fields(g,t)
 g.save()
 g.imageSmoothingQuality='high'
 hud(g,a,s)
 drawRow(g,set,snapshot(a,s),style)
 guardUI(g,s.sh,[pulse,pulse,pulse])
 meter(g,{...m,open:!!open},55,579,t)
 g.save();g.beginPath();g.rect(0,570,1672,58);g.clip()
 for(const [id,x] of [327,707,1132].entries())seal(g,id,x,605,21,open&&selected===id?1:id===0?passive:0)
 g.restore()
 if(passive)memory(g,passive)
 if(open>0){
  g.save()
  g.globalAlpha=open
  painter(g,'ruby').oct(39,711,1594,209,36);g.clip()
  g.drawImage(tray(atlas,options,selected,t),39,711+20*(1-open))
  g.restore()
 }
 g.restore()
 return field
}
const ramp=(t,a,b)=>{
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
export function shot(v,t){
 const {a}=v.data
 const o={step:'start'}
 for(const [from,to,k,at] of [['start','five','p',1.45],['five','six','d',3.3]]){
  const u=t-at
  if(u<-.7)break
  if(u>=.5){o.step=to;continue}
  const before=layout(snapshot(a,v.data[from]).keys)
  if(u<0){
   const f=ramp(u,-.19,0)
   o.style={focus:k,amount:ramp(u,-.7,-.45),slots:before.map(r=>r.key===k?{...r,y:base-28*f,alpha:1-f}:r)}
  }else{
   o.step=to
   const f=ramp(u,0,.4)
   o.style={slots:layout(snapshot(a,v.data[to]).keys).map(r=>({...r,x:f*r.x+(1-f)*before.find(b=>b.key===r.key).x})),ornaments:ramp(u,.2,.5)}
  }
  break
 }
 o.open=ramp(t,5,5.3)*(1-ramp(t,13.4,13.7))
 o.selected=t<6.35?-1:t<8.48?1:t<10.65?2:0
 if(t>=13.7){
  o.step='used';o.pulse=ramp(t,13.7,14.18)*(1-ramp(t,14.64,15.33))
 }
 if(t>=15.8){
  o.step='memory';o.passive=ramp(t,15.8,16.18)*(1-ramp(t,18.05,18.45))
 }
 return o
}
export const duration=19
