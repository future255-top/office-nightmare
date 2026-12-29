// Render the draft review board. Run in docs/simulations with @napi-rs/canvas and
// Liberation Serif + Noto Sans installed. No game, saved data or network access.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

const themes={
 ruby:{
  inset:'#370409',light:'#fe5351',mid:'#b60e19',dark:'#62000a',
  cap:'#ff947263',left:'#fa402d88',right:'#4e060c77',shade:'#520310',
  header:'#59071a',high:'#1a0710',low:'#3b0818',glow:'#b20b244f',backing:'#280714',
  crest:'#be1b1b',base:'#570717',gem:'#f94f1e',
  seal:'#ed352a',edge:'#630412',haze:'#48162d55',accent:'#c82221'
 },
 sapphire:{
  inset:'#031a3a',light:'#20d8ff',mid:'#0861ac',dark:'#031940',
  cap:'#98ffffaa',left:'#3ad8ff88',right:'#030d3877',shade:'#001034',
  header:'#063364',high:'#031328',low:'#042452',glow:'#077bee4f',backing:'#021028',
  crest:'#168ee3',base:'#042862',gem:'#24eaff',
  seal:'#1685dc',edge:'#042c65',haze:'#104a8c60',accent:'#08bbff'
 },
 emerald:{
  inset:'#07301c',light:'#7fff96',mid:'#08a35e',dark:'#01442a',
  cap:'#cbffbcaa',left:'#47fcb088',right:'#082f2377',shade:'#002213',
  header:'#06553b',high:'#02221a',low:'#043126',glow:'#00b7654f',backing:'#001d15',
  crest:'#21cb7d',base:'#025242',gem:'#62ffba',
  seal:'#10af60',edge:'#04552c',haze:'#136a4855',accent:'#47eb90'
 },
 amber:{
  inset:'#441600',light:'#ffde62',mid:'#f48404',dark:'#8c2800',
  cap:'#fff9a6ac',left:'#ffb63f88',right:'#73200577',shade:'#481000',
  header:'#783608',high:'#291200',low:'#4d1e01',glow:'#f974004f',backing:'#270b00',
  crest:'#f29112',base:'#8a2800',gem:'#ffc027',
  seal:'#ff9d1c',edge:'#923000',haze:'#6c2b0755',accent:'#ff8b00'
 }
}

export function cardValue(c,n){
  if(['double','burn'].includes(c.effect))return '2 × '+n
  if(c.effect==='regen')return n+' + '+n
  if(c.effect==='catalyst')return n+' / '+(n+8)
  return String(n)
 }

export function painter(g,theme,art,{small=false,metrics}={}){
const ink=themes[theme]
const grad=(p,cols)=>{const a=g.createLinearGradient(...p);cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v));return a}
const vert=(y,h,...colors)=>grad([0,y,0,y+h],colors)
const horiz=(x,w,...colors)=>grad([x,0,x+w,0],colors)
function poly(points,fill,stroke,width=1,open=false){
 g.beginPath()
 points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y))
 if(!open)g.closePath()
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
const line=(pts,c,w=1)=>poly(pts,null,c,w,true)
function oct(x,y,w,h,r,fill,border,edge=1){
 poly([[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]],fill,border,edge)
}
function diamond(x,y,r,fill,stroke='#fee496'){
 poly([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],fill,stroke,1.3)
}
function text(str,x,y,size,color,limit,serif=true,tracking=0){
 g.save()
 g.font='bold '+size+'px "'+(serif?'Liberation Serif':'Noto Sans')+'"'
 g.textBaseline='middle'
 g.textAlign='center'
 g.fillStyle=color
 if(tracking)g.letterSpacing=tracking+'px'
 const width=g.measureText(str).width
 if(small&&width>limit*1.06){
  size*=limit*1.055/width
  assert(size>=25,[str,size].join(' • '))
  g.font='bold '+size+'px "'+(serif?'Liberation Serif':'Noto Sans')+'"'
 }
 if(small&&metrics)metrics.push({str,size,limit,width:g.measureText(str).width})
 assert((small?g.measureText(str).width:width)<limit*1.12,[str,width,limit].join(' / '))
 g.fillText(str,x,y,limit)
 g.restore()
}
const alloy=(y,h)=>vert(y,h,'#fff5b4','#d48b28','#fff2ab','#9a4a0e','#f7bd4c','#ffe899','#b97215')
const crown=(x,w)=>horiz(x,w,'#8a4611','#ffcf59','#fff9c6','#b46410','#ffd673','#fff3ab','#a25915','#f7b041')
function haze(cx,cy,r,col){
 const a=g.createRadialGradient(cx,cy,0,cx,cy,r)
 a.addColorStop(0,col);a.addColorStop(1,'#00000000')
 g.fillStyle=a;g.fillRect(cx-r,cy-r,r*2,r*2)
}
function shine(x,y,n,r){
 g.save();g.translate(x,y);haze(0,0,n,'#ffb12199')
 poly([[0,-r],[1.3,-1.2],[n,0],[1.25,1.3],[0,r],[-1.3,1.4],[-n,0],[-1.3,-1.3]],'#fff9cd')
 g.restore()
}
function badge(x,y,cost){
 g.save();g.translate(x,y)
 const hex=(r,c,b,w)=>poly(Array.from({length:6},(_,i)=>[Math.sin(i*Math.PI/3)*r,-Math.cos(i*Math.PI/3)*r]),c,b,w)
 hex(43,'#261206','#1b0903',3)
 hex(41,crown(-36,72),'#ffed97',1.8)
 hex(36,ink.inset,'#55210d',2)
 hex(32,vert(-31,62,ink.light,ink.mid,ink.dark),'#ffb546',1.5)
 poly([[0,-31],[27,-15],[0,-19],[-27,-15]],ink.cap)
 poly([[-27,-15],[-21,12],[0,31],[-27,15]],ink.left)
 poly([[27,-15],[20,12],[0,31],[27,15]],ink.right)
 text(String(cost),0,4,small?48:43,ink.shade,50)
 text(String(cost),0,1.5,small?48:43,'#fff3c1',50)
 g.restore()
}
function card(c,x,y){
 const w=336,h=473,half=w/2
 g.save();g.translate(x,y)
 g.save();g.shadowColor='#000d';g.shadowBlur=21;g.shadowOffsetY=14
 oct(-3,-3,w+6,h+6,21,'#060b15');g.restore()
 oct(0,0,w,h,20,alloy(0,h),'#713005',2)
 oct(2.5,2.5,w-5,h-5,18,null,'#fff5a8',1.8)
 oct(6,6,w-12,h-12,16,'#3b0d07','#522306',2)
 oct(10,10,w-20,h-20,13,vert(0,200,ink.header,ink.high,ink.low),alloy(0,h),2.3)
 g.save();oct(13,13,w-26,h-26,12);g.clip()
 haze(half,65,161,ink.glow)
 for(let j=0;j<13;j++){
  const a=j*24-24
  line([[a-64,9],[a,86],[a+65,9]],'#ffe5ab09',1)
 }
 g.fillStyle=ink.backing;g.fillRect(12,120,w-24,212)
 g.drawImage(art,(c.tile%2)*768+2,Math.floor(c.tile/2)*512+2,764,508,13,118,w-26,207)
 g.fillStyle=vert(326,118,'#e1ab64','#ffedbe','#fff0c9','#f2d89e','#bd8137')
 g.fillRect(11,326,w-22,114)
 g.fillStyle=horiz(11,w-22,'#97410047','#fff7cc22','#fff7cd44','#fff7cc22','#97410047')
 g.fillRect(11,326,w-22,114)
 for(const j of [0,1]){
  g.save();g.translate(j?w:0,0);if(j)g.scale(-1,1)
  poly([[13,330],[13,354],[39,330]],'#96501a')
  poly([[13,330],[13,347],[30,330]],'#ffec9f')
  line([[37,332],[19,352],[19,411],[40,434]],'#aa702e',1.5)
  line([[45,332],[23,354],[23,410],[45,434]],'#fff9d6',1.3)
  diamond(21,382,5,'#ba7527','#ffefc1')
  g.restore()
 }
 g.restore()
 for(const yi of [117,326,439]){
  g.fillStyle='#4b1d09';g.fillRect(11,yi-3,w-22,6)
  g.fillStyle=crown(10,w-20);g.fillRect(11,yi-1.6,w-22,3.2)
 }
 for(const j of [0,1]){
  g.save();g.translate(j?w:0,0)
  if(j)g.scale(-1,1)
  line([[3,54],[3,22],[22,3],[84,3]],'#ffe992',2)
  line([[12,159],[12,133],[27,118],[61,118]],'#ffd675',1.7)
  line([[12,284],[12,310],[27,325],[58,325]],'#ffe798',1.7)
  line([[12,278],[12,296],[21,305],[21,317]],'#c68127',1.5)
  line([[3,428],[3,450],[23,470],[102,470]],'#ffef9d',1.7)
  line([[12,405],[12,427],[36,451],[105,451],[118,464]],'#f7be55',2)
  line([[25,440],[40,456],[101,456],[109,464]],'#ae6a1a',2)
  line([[25,442],[40,459],[99,459]],'#ffefa2',1)
  line([[80,10],[111,10],[120,19],[134,19]],'#ffc43f',1.7)
  line([[46,17],[105,17],[113,25],[142,25]],'#cc8125',1)
  g.restore()
 }
 poly([[123,5],[213,5],[202,20],[184,20],[168,30],[152,20],[134,20]],vert(6,23,ink.crest,ink.base),crown(123,90),2.1)
 diamond(168,14,7,ink.gem)
 const lines=c.name.split(' ')
 assert(lines.length<=2)
 for(const [j,l] of lines.entries()){
  const x=half+28,y=lines.length===1?68:small?48+40*j:50+38*j
  text(l,x,y+2,small?38:34,'#0e0208',232)
  text(l,x,y,small?38:34,vert(y-18,31,'#fffbd3','#fff4ba','#ffc86e'),232)
 }
 badge(45,59,c.cost)
 let body=c.face.split('|')
 body.forEach((l,j)=>{
  const size=small?(body.length===1?40:j===1?32:37):(body.length===1?l.length>11?31:37:j===1?27:34)
  text(l,half,body.length===1?382:360+40*j,size,'#321708',276)
 })
 poly([[109,441],[127,431],[209,431],[227,441],[206,466],[130,466]],crown(110,117),'#5a2007',2)
 poly([[117,442],[130,435],[206,435],[219,442],[202,462],[134,462]],vert(435,27,ink.seal,ink.edge), '#fff39c',1)
 if(theme==='emerald'){
  poly([[168,436],[176,447],[176,453],[173,457],[168,460],[163,457],[160,453],[160,447]],'#5af2a3','#fffabd',1)
  poly([[168,438],[168,451],[161,448]],'#ecffed')
  poly([[168,459],[168,451],[175,448],[175,453]],'#0dad62')
  line([[163,451],[164,454],[167,456]],'#fffcd0',1.8)
 }else if(theme==='amber'){
  poly([[160,451],[162,444],[165,447],[168,436],[175,445],[177,451],[175,456],[168,460],[162,457]],'#ffda5e','#fffaaf',1)
  poly([[164,455],[169,444],[173,453],[168,459]],'#fff9cd')
 }else if(theme==='sapphire'){
  poly([[168,437],[177,448],[168,460],[159,448]],'#5af8ff','#fff8c7',1.5)
  poly([[168,437],[168,448],[159,448]],'#e4ffff')
  poly([[168,460],[168,448],[177,448]],'#0f95f6')
  poly([[168,460],[168,448],[159,448]],'#1dccff')
 }else text('Σ',168,449,26,'#ffefab',46)
 for(const x of [140,196])diamond(x,448,3,'#ffbc47')
 shine(61,5,21,10);shine(280,439,20,7)
 g.restore()
}
function ornament(x,y,width,title,w){
 const color=horiz(x,width,'#9b6821','#ffdb83','#ffde97','#ffdb83','#9b6821')
 for(let j=0;j<2;j++){
  g.save();g.translate(x+j*width,y)
  if(j)g.scale(-1,1)
  line([[0,0],[(width-w)*.5-15,0]],color,1.5)
  diamond((width-w)*.5-11,0,4.7,'#d89228')
  g.restore()
 }
 text(title,x+width/2,y,18,'#ffdd9c',w,false,3)
}
return {vert,horiz,poly,line,oct,diamond,text,haze,shine,card,ornament,crown,alloy}
}

export async function renderBoard({cards,title,artPath,output,theme='ruby',scale=1.5}){
assert(Object.hasOwn(themes,theme))
assert(cards.length===4 && cards.every((c,i)=>c.tile===i&&c.starter===(i<3)))
assert(Number.isFinite(scale)&&scale>0&&scale<=4)
const ink=themes[theme]
const art=await loadImage(artPath)
assert(art.width===1536&&art.height===1024)
const W=1560,H=884
const board=createCanvas(W*scale,H*scale),g=board.getContext('2d')
g.scale(scale,scale)
g.imageSmoothingEnabled=true
g.imageSmoothingQuality='high'
const {vert,horiz,poly,line,oct,diamond,text,haze,shine,card,ornament,crown,alloy}=painter(g,theme,art)
g.fillStyle=vert(0,H,'#081122','#101e33','#091525','#06101d');g.fillRect(0,0,W,H)
haze(780,-15,655,'#2d4d74a4')
haze(785,491,668,ink.haze)
for(let i=-9;i<26;i++){
 const x=i*102
 line([[x,0],[x+820,H]],'#a8c9ff08',.8)
 line([[x,0],[x-820,H]],'#a8c9ff08',.8)
}
for(const j of [0,1])for(const k of [0,1]){
 g.save();g.translate(j*W,k*H);g.scale(j?-1:1,k?-1:1)
 line([[14,165],[14,57],[57,14],[W/2,14]],'#bb8939',1.5)
 line([[22,118],[22,64],[64,22],[235,22]],'#c88c2e',1.4)
 line([[14,97],[46,65],[46,46],[67,46],[99,14]],'#eec263',2)
 diamond(46,46,6,'#a65213')
 g.restore()
}
text('O F F I C E   N I G H T M A R E S',780,60,17,'#eec986',650,false,1)
text(title,780,117,70,vert(80,64,'#ffd77e','#fff4c9','#e69632'),640,true,6)
for(const j of [0,1]){
 g.save();g.translate(780,116);if(j)g.scale(-1,1)
 line([[217,0],[239,0],[250,-10],[260,0],[487,0]],horiz(217,270,'#a86823','#efc879','#69461c00'),1.8)
 diamond(250,0,7,ink.accent)
 line([[263,4],[340,4],[349,13],[365,13]],'#9c763b',1.5)
 g.restore()
}
ornament(57,198,1038,'ŠTARTOVNÉ KARTY',246)
ornament(1164,198,336,'ODMENA  ·  NEW',194)
const xs=[54,413,772,1164]
line([[1136,170],[1136,819]],vert(170,649,'#b1772200','#f4bd6d','#bd7e3400'),1.25)
cards.forEach((c,j)=>{
 const x=xs[j]
 card(c,x,237)
 const before=cardValue(c,c.value),after=cardValue(c,c.upgraded)
 const center=x+168
 text(c.caption??(c.key==='r'?'DOBRANÉ KARTY':'SILA ÚTOKU'),center,763,15,'#abbfd3',314,false,2.4)
 oct(center-123,785,46,39,9,vert(785,39,'#324156','#131d32'),'#d7ad64',1.5)
 text('II',center-100,806,24,'#ffe7a4',39)
 text(before,center-30,805,27,'#edf3fc',68)
 line([[center+22,804],[center+53,804]],'#e7be68',2.4)
 line([[center+43,794],[center+54,804],[center+43,814]],'#e7be68',2.4)
 text(after,center+106,805,29,'#ffe4a0',75)
})
writeFileSync(output,board.toBuffer('image/png'))
}
