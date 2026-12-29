// Fixed 1672 × 941 K2.5 layout. The extra controls live outside the actors' area.
import {createRequire} from 'node:module'
import {painter} from './k2-board.mjs'
import {page,header} from './k25-collection.mjs'
import {heroes} from './k26-ulti.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')

export function seal(g,id,x,y,r,light=0){
 const h=heroes[id],{poly,oct,diamond,haze,vert,text,line,alloy}=painter(g,h.theme)
 g.save();g.translate(x,y);g.scale(r/24,r/24)
 if(light){haze(0,0,36,h.color+'b8');g.shadowBlur=7*light;g.shadowColor=h.color}
 oct(-21,-21,42,42,12,'#100d10',alloy(-21,42),2.6)
 oct(-18,-18,36,36,10,vert(-18,36,h.ink,'#07152b','#060e1a'),h.color,1.3)
 g.shadowColor=h.color;g.shadowBlur=3+light*6
 if(id===0){
  poly([[0,-15],[10,0],[0,15],[-10,0]],'#00aeff','#c6ffff',1.8)
  poly([[0,-15],[0,0],[-10,0]],'#edffff');poly([[0,15],[0,0],[10,0]],'#1661ee')
  line([[-10,0],[10,0]],'#fff',1.6)
 }else if(id===1)text('Σ',0,.6,30,'#ffffdf',27)
 else if(id===2){
  poly([[-10,5],[-8,-5],[-4,0],[1,-15],[10,0],[8,9],[0,14],[-7,11]],'#ff7400','#ffdc6b',1.6)
  poly([[0,13],[-5,6],[1,-5],[5,6]],'#fff8b6')
 }else{
  poly([[0,-15],[10,2],[8,9],[0,14],[-8,9],[-10,2]],'#009f73','#75ffcc',1.6)
  line([[-6,3],[6,3]],'#ebffdc',3);line([[0,-3],[0,9]],'#ebffdc',3)
 }
 g.restore()
}
export function slab(g,x,y,w,h,cut,fill,glow=0,c='#ffb22c'){
 const {oct,alloy}=painter(g,'ruby')
 g.save()
 g.shadowColor=glow?c:'#040612';g.shadowBlur=glow?13+glow*10:6
 oct(x,y,w,h,cut,'#301407',glow?'#ffe9a1':'#4a260c',3)
 g.shadowBlur=0
 oct(x+1.5,y+1.5,w-3,h-3,cut-1,alloy(y,h),glow?'#fffadc':'#f9c459',1.7)
 oct(x+4,y+4,w-8,h-8,cut-2,fill,'#441d0c',1.8)
 oct(x+7,y+7,w-14,h-14,cut-4,null,glow?'#fff3b1':'#c38d44',glow?1.8:1)
 g.restore()
}
function bolt(g,x,y){
 const {poly}=painter(g,'ruby')
 g.save();g.translate(x,y)
 g.shadowColor='#18cfff';g.shadowBlur=9
 poly([[2,-13],[-10,2],[-1,2],[-3,14],[10,-3],[1,-3]],'#67e9ff','#ebffff',1.8)
 g.restore()
}
export function meter(g,m,x,y,t){
 const {vert,text,haze,shine,poly,line}=painter(g,'ruby')
 const ready=m.mode==='ready',spent=m.mode==='spent',short=m.mode==='short'
 const pulse=.5+.5*Math.sin(t*4.3)
 g.save();g.translate(x,y)
 const base=ready?vert(0,93,'#ed9f1d','#784005','#271009','#854200'):vert(0,93,'#112e50','#041227','#041120')
 slab(g,0,0,220,96,19,base,ready?.65+.35*pulse:0)
 text('ULTI',66,29,30,ready?'#fff7c0':'#ffe194',98,true,1.5)
 text(spent?'Použitá':m.points+' / '+m.cap,157,29,spent?21:28,spent?'#bac6d3':'#fff4c9',95)
 if(spent){
  line([[36,52],[87,52]],'#85765c',2);line([[133,52],[184,52]],'#85765c',2)
  line([[100,53],[107,59],[119,46]],'#ffda83',3.6)
 }
 for(let j=0;!spent&&j<m.cap;j++){
  const cx=35+30*j,on=m.points>j
  const p=[[cx-15,60],[cx-8,46],[cx+15,46],[cx+8,60]]
  poly(p,on?vert(46,14,'#fff4af','#ffaf16','#c45800'):'#071224',on?'#ffed97':'#68829f',1.5)
  if(on){line([[cx-8,47],[cx+12,47]],'#fffdd8',1.7);haze(cx,51,17,'#ffd54655')}
  if(ready&&Math.floor(t*5)%11===j)shine(cx,48,13,10)
 }
 if(ready){bolt(g,163,75);text('2',139,75,24,'#edffff',25);text(m.open?'CENA':'VYBRAŤ',79,76,21,'#fff0b0',115,true,.8)}
 else text(spent?'Raz za súboj':short?(m.short===1?'Chýba 1 energia':'Chýbajú 2 energie'):'Nabíjanie',110,75,18,short?'#ffbe77':'#d0ddee',191,false)
 g.restore()
}
export function picture(g,atlas,id,x,y,w,h){
 const offsetX=768*(id%2),offsetY=512*Math.floor(id/2)
 g.drawImage(atlas,offsetX+4,offsetY+4,760,504,x,y,w,h)
}

export function sheet(atlas){
 const w=1430,h=1784
 const f=createCanvas(w,h),g=f.getContext('2d')
 g.imageSmoothingQuality='high'
 page(g,w,h);header(g,'PASÍVKY A ULTI',w)
 const {haze,oct,vert,horiz,text,line,diamond}=painter(g,'ruby')
 text('Jedna ulti za súboj    ·    Spoločné nabitie 6 / 6    ·    Cena 2 energie',715,174,27,'#fce5b7',1210,false,.5)
 for(const [id,u] of heroes.entries()){
  const y=230+id*356
  slab(g,58,y,1314,327,25,horiz(58,1314,'#0c1829','#081324','#0b172a'))
  g.save()
  oct(67,y+9,1296,309,18);g.clip()
  picture(g,atlas,id,68,y+9,466,309)
  g.fillStyle=horiz(408,132,'#08132400','#081324');g.fillRect(408,y+9,132,309)
  haze(612,y+20,414,u.ink+'70')
  g.restore()
  seal(g,id,560,y+48,30)
  text(u.name.toUpperCase(),717,y+55,38,u.color,254,true,2.4)
  line([[864,y+55],[1314,y+55]],horiz(864,450,'#bd8e49','#ffe395','#936022'),1.8)
  diamond(1308,y+55,7,u.color)
  const left=(s,x,y,pt,col,limit,serif)=>{
   g.save();g.font='bold '+pt+'px "'+(serif?'Liberation Serif':'Noto Sans')+'"'
   const len=Math.min(g.measureText(s).width,limit)
   g.restore();text(s,x+len/2,y,pt,col,limit,serif)
  }
  for(const [j,label] of ['PASÍVKA','ULTI'].entries()){
   const top=y+106+j*115
   oct(521,top-18,139,36,9,vert(top-18,36,u.ink,'#041222'),u.color,1.4)
   text(label,590,top,20,'#fff6d8',126,false,1)
   left(j?u.title:u.passive,680,top,34,'#ffe8a5',620,true)
   const lines=j?u.effect:u.trigger
   for(const [n,s] of lines.entries())left(s,680,top+36+n*29,25,'#eff4ff',650,false)
  }
 }
 text('Každá energia minutá na bežnú kartu pridá tímu jeden bod nabitia.',w/2,1693,26,'#fee3a8',1270,false)
 return f
}
