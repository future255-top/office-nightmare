import {painter} from './k2-board.mjs'
import {picture,slab} from './k26-design.mjs'
import {heroes} from './k26-ulti.mjs'
import {createRequire} from 'node:module'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')

function caption(v){
 switch(v.id){
  case 0:return 'Štít 8 pre tím  ·  Odraz '+v.reflect
  case 1:return 'Útok '+(v.hit+v.ward)
  case 2:return 'Útok 12  ·  Horenie '+v.fire.length+' × 4'
  case 3:return 'Obnova HP  ·  Zvyšok na štít'
 }
}
function choice(g,atlas,v,x,chosen,t){
 const h=heroes[v.id]
 const {vert,text,horiz,line,oct,diamond,shine}=painter(g,h.theme)
 const w=356,top=chosen?6:12,center=w/2
 g.save();g.translate(x,top)
 if(chosen){
  g.save();g.shadowBlur=15;g.shadowColor=h.color
  oct(-3,-3,w+6,200,20,h.color,'#fffada',2);g.restore()
 }
 slab(g,0,0,w,194,17,'#061729',chosen?.5:0,h.color)
 g.save();oct(7,7,w-14,180,13);g.clip()
 g.fillStyle=horiz(0,w,'#030913',h.ink,'#030913')
 g.fillRect(4,4,w-8,181)
 picture(g,atlas,v.id,center-100,4,200,133)
 for(const dir of [-1,1]){
  g.save();g.translate(center,0);g.scale(dir,1)
  g.fillStyle=horiz(64,68,h.ink+'00',h.ink,h.ink)
  g.fillRect(64,6,115,135);g.fillStyle=horiz(105,72,h.ink,'#030913');g.fillRect(105,6,73,135)
  const gold=horiz(88,91,'#ffc15600','#f5b858','#d78523')
  for(const d of [-1,1])line([[90,61+d*4],[113,61+d*4],[124,61+d*15],[134,61+d*5],[181,61+d*5]],gold,1.8)
  diamond(124,61,7,h.color)
  line([[122,9],[179,65],[132,111]],'#ffe69822',1.8)
  line([[146,9],[180,44]],'#ffe6983b',1.3)
  g.restore()
 }
 g.fillStyle=vert(89,58,'#01081700','#050510f9','#030415')
 g.fillRect(5,89,w-10,62)
 g.fillStyle=vert(148,39,'#d7a557','#ffefc0','#f4ddaa','#c48941')
 g.fillRect(6,148,w-12,40)
 line([[0,148],[w,148]],'#ffdd69',2)
 text(h.title,center,129,29,'#fff1c1',329)
 text(caption(v),center,168,23,'#2c1208',330)
 g.restore()
 if(chosen){
  oct(296,11,45,38,10,'#062029','#fff1a7',2)
  line([[307,29],[315,37],[330,20]],'#fff9bf',4.4)
  shine(69+(t*66)%208,2,23,11)
 }
 g.restore()
}
export function tray(atlas,opts,selected,t=0,boss='Hydra'){
 const f=createCanvas(1594,210)
 drawTray(f.getContext('2d'),atlas,opts,selected,t,boss)
 return f
}
export function drawTray(g,atlas,opts,selected,t,boss,target){
 g.imageSmoothingQuality='high'
 const {vert,text,diamond,line,haze}=painter(g,'ruby')
 g.fillStyle=vert(0,210,'#011327','#081f37','#021121');g.fillRect(0,0,1594,210)
 haze(555,115,600,'#34385788')
 for(const v of opts){
  choice(g,atlas,v,[210,604,1025][v.i],v.i===selected,t)
 }
 const v=opts.find(v=>v.i===selected)
 const gold=vert(0,210,'#d4882000','#ffd988','#ffb33a00')
 for(const x of [585,992]){
  line([[x,0],[x,210]],gold,1.4);diamond(x,105,6,'#dd9e38')
 }
 const l=106,r=1481
 text('VYBER ULTI',l,41,26,'#ffe392',184,true,.6)
 text('Jedna za súboj',l,83,21,'#ecf5ff',176,false)
 slab(g,23,120,166,70,15,vert(120,70,'#193550','#061222','#13233b'))
 text('SPÄŤ',l,156,25,'#fee6a9',153)
 if(v){
  text('PO ŤAHU',r,28,21,'#ffe392',178,true,1.7)
  const sign=v.team<0?'−':v.team>0?'+':''
  text(boss+'  '+v.after+' HP',r,62,24,'#feefa5',179)
  text(v.team===0?'Tím bez strát':'Tím  '+sign+Math.abs(v.team)+' HP',r,92,24,v.team<0?'#ff8b79':'#83ffca',173)
 }else if(target===undefined){
  text('Zvoľ hrdinu',r,46,25,'#fee6ad',174)
  text('a potvrď',r,80,25,'#fee6ad',173)
 }
 if(target!==undefined){
  if(!v){
   text('Zvoľ hrdinu',r,82,26,'#fee6ad',176)
   text('a potom cieľ',r,118,25,'#fee6ad',176)
  }else{
   line([[r-65,117],[r+65,117]],'#c49345',1.6)
   text('Ťukni',r,143,26,'#fff0c1',179)
   text(target==='team'?'na tím':'na bossa',r,175,27,target==='team'?'#86f5ff':'#ffdc71',179)
  }
  return
 }
 slab(g,1397,120,170,70,15,v?vert(120,70,'#f8980a','#6a3005','#381501','#a55605'):'#182032',v?.7:0)
 text('POTVRDIŤ',r,156,24,v?'#ffefad':'#959ca5',148)
}
