import {painter} from './k2-board.mjs'
import {byKey} from './k25-collection.mjs'
import {slab,seal} from './k26-design.mjs'
import {names,owner,pages,candidates,preview,deck,active} from './k27-rewards.mjs'
import {width,height} from './k25-hand.mjs'

const cream='#fff1ab',gold='#ffd063'
export const at=[602,776,950,1124],swap=[492,656,820,1102]
function ground(g){
 const {vert,line,horiz,poly}=painter(g,'ruby')
 g.save()
 g.fillStyle=vert(704,227,'#001123','#031c34','#011c31','#010f22')
 g.fillRect(0,704,1672,237)
 for(let x=-220;x<=1850;x+=77){
  line([[x,710],[x+215,925]],'#98c6ff07')
  line([[x,710],[x-215,925]],'#98c6ff07')
 }
 const border=horiz(0,1672,'#fec637','#f9af1b','#fff5a6','#f79c14','#ffdd50')
 line([[0,704],[1672,704]],border,2)
 line([[0,929],[1672,929]],border,2)
 for(const dir of [1,-1]){
  g.save();g.translate(dir===1?0:1672,0);g.scale(dir,1)
  line([[836,710],[54,710],[6,756],[6,879],[54,922],[836,922]],border,2)
  line([[62,704],[42,723],[28,723],[7,746],[7,755]],'#ffca42',2.6)
  line([[6,878],[6,889],[27,908],[40,908],[61,929]],'#ffba32',2.6)
  g.restore()
 }
 g.restore()
}
const shade=(g,str,x,y,pt,w,serif=true,color=cream)=>{
 const {text,vert}=painter(g,'ruby')
 g.save();g.shadowBlur=6;g.shadowColor='#030007'
 text(str,x,y+2,pt,'#261104',w,serif)
 text(str,x,y,pt,color===cream?vert(y-pt*.5,pt,'#fffada','#ffea7e','#ffc236'):color,w,serif)
 g.restore()
}
function button(g,x,y,w,h,labels,level='normal',t=0,pt=32){
 const {oct,vert,shine,horiz,line,haze}=painter(g,'ruby')
 const hot=level==='hot',off=level==='off'
 const fill=hot?vert(y,h,'#faad1a','#a45a08','#522500','#402009','#b15900','#f69404'):vert(y,h,'#163454','#051b34','#021125')
 if(!off){
  slab(g,x,y,w,h,hot?24:14,fill,hot?.67+.23*Math.sin(t*5):0,hot?'#ff8500':'#ffb22c')
  if(hot){
   g.save()
   g.shadowColor='#ff8400';g.shadowBlur=10
   oct(x+4,y+4,w-8,h-8,20,null,'#fffdd1',3)
   oct(x+9,y+9,w-18,h-18,18,null,'#ffb000',2.5)
   g.restore()
   line([[x+29,y+11],[x+w-29,y+11]],horiz(x,w,'#fff70000','#ffcf4c','#fff70000'),2)
   shine(x+29+(t*80)%(w-58),y+3,24,12)
  }
 }else{
  oct(x,y,w,h,20,'#081224','#987c48',2)
  oct(x+5,y+5,w-10,h-10,17,'#102038','#725f48',1.5)
 }
 for(const [j,l] of labels.entries())shade(g,l,x+w/2,y+h/2+(j-(labels.length-1)/2)*(pt+2),pt,w-32,true,off?'#aab2c3':cream)
}
function navigation(g,dir){
 const {poly,vert}=painter(g,'ruby')
 g.save();g.translate(dir===1?1233:487,817);g.scale(dir,1)
 g.shadowColor='#02101c';g.shadowBlur=5
 poly([[-13,-30],[12,0],[-13,30],[-13,16],[0,0],[-13,-16]],vert(-30,60,'#fffa8a','#ffd11c','#de7413'),'#ffd357',1.4)
 g.restore()
}
function tile(g,f,x,kind,t,w=width,lift=0){
 const h=height*w/width
 const {oct,line,poly,vert,text,shine}=painter(g,'ruby')
 g.save();g.translate(x-w/2,816-h/2-lift)
 if(kind==='pick'||kind==='out'||kind==='in'){
  const c=kind==='out'?'#ff602c':kind==='in'?'#20f2d6':'#ffb100'
  g.save();g.shadowColor=c;g.shadowBlur=13+4*Math.sin(t*5)
  for(let i=0;i<2;i++)oct(-5,-5,w+10,h+10,12,c,c,1.5)
  g.restore()
  oct(-3,-3,w+6,h+6,10,'#4e1b06','#fffbbe',2)
 }
 if(f.paint)f.paint(g,0,0,w,h)
 else g.drawImage(f,0,0,w,h)
 if(kind==='pick'||kind==='out'){
  const X=w-8,Y=68
  oct(X-17,Y-15,34,30,8,kind==='out'?'#a02d0a':'#7d3704','#ffe299',2.5)
  g.save();g.shadowColor='#ffbf1c';g.shadowBlur=6
  line(kind==='out'?[[X-9,Y],[X+9,Y]]:[[X-9,Y],[X-2,Y+7],[X+10,Y-7]],'#fffcd0',3.6)
  g.restore()
  shine(15+(t*64)%(w-56),0,17,9)
 }
 if(kind==='lock'||kind==='dim'){
  oct(0,0,w,h,9,kind==='lock'?'#020a1c88':'#01081c36')
  if(kind==='lock'){
   oct(4,70,w-8,56,9,'#06101fee','#d9b469',1.8)
   text('Posledný',w/2,87,20,'#ffe9b7',120)
   text('útok',w/2,109,20,'#ffe9b7',117)
  }
 }
 g.restore()
}
function heading(g){
 const {oct,vert,poly,line,haze,diamond,shine}=painter(g,'ruby')
 haze(112,785,82,'#e397225d')
 for(const rot of [-.32,.32,0]){
  g.save();g.translate(111,804);g.rotate(rot);g.translate(Math.sign(rot)*14,rot?6:0)
  g.shadowColor='#ff9200';g.shadowBlur=9
  oct(-22,-67,44,75,5,vert(-67,75,'#fdac12','#8b4100','#371400'),'#ffe17c',3)
  g.shadowBlur=0
  oct(-18,-63,36,67,4,null,'#ffdd61',1.8)
  diamond(0,-29,13,'#9b4800','#fdb544')
  diamond(0,-29,6,'#ffdf67','#f59c24')
  shine(-11,-66,10,7)
  g.restore()
 }
 shade(g,'Vyber jednu',310,759,41,265)
 shade(g,'odmenu',284,804,41,260)
}
function browse(g,v,s,t){
 const {poly,vert,diamond}=painter(g,'ruby')
 heading(g)
 const label=s.filter===null?'Všetci hrdinovia':names[s.filter]
 slab(g,80,843,333,52,15,vert(843,52,'#0a2641','#031326','#041b36'))
 shade(g,label,230,870,28,257)
 poly([[375,863],[397,863],[386,875]],'#ffcf35','#fbe369',1.5)
 if(s.filter===null){
  navigation(g,1);navigation(g,-1)
  const count=pages(s).length
  for(let i=0;i<count;i++)diamond(247+(i-(count-1)/2)*28,908,i===s.page?6:4,i===s.page?gold:'#29334c','#ffd36c')
 }
 for(const [j,k] of pages(s)[s.page].entries()){
  tile(g,v.offers.get(k),at[j],s.selected===k?'pick':'',t)
 }
 const card=byKey.get(s.selected)
 const hero=card?names[owner(card.key)]:''
 if(!card){
  shade(g,'Vyber kartu',1464,755,35,327)
  button(g,1317,798,293,99,['POTVRDIŤ','ODMENU'],'off',t)
 }else{
  shade(g,hero,1465,737,36,352)
  shade(g,card.starter?'Vylepšenie II':'Nová karta',1465,773,30,356)
  if(card.starter)button(g,1317,798,293,99,['POTVRDIŤ','ODMENU'],'hot',t)
  else button(g,1317,798,293,99,['VYBRAŤ','VÝMENU'],'hot',t)
 }
}
function exchange(g,v,s,t){
 const {vert,poly,line,haze,shine}=painter(g,'ruby')
 const h=owner(s.selected),choice=preview(s)
 shade(g,'Ktorú kartu',207,choice?.warning?773:758,35,348)
 shade(g,'nahradíš?',207,choice?.warning?809:797,35,348)
 button(g,72,836,267,59,['SPÄŤ'],'normal',t,26)
 for(const [j,{key,locked}] of candidates(s).entries()){
  tile(g,v.medium.get(key),swap[j],locked?'lock':s.out===key?'out':s.out?'dim':'',t)
 }
 g.save();g.translate(958,817)
 haze(0,0,55,'#ffae2166')
 poly([[-39,-6],[5,-6],[5,-20],[36,0],[5,20],[5,6],[-39,6],[-30,0]],vert(-20,40,'#fffaaf','#ffbe1d','#b66007'),'#ffe992',1.8)
 if(s.out)shine((t*42)%64-32,0,11,8)
 g.restore()
 tile(g,v.offers.get(s.selected),swap[3],'in',t)
 if(choice?.warning){
  shade(g,'Elixir  ·  Ďalší boj',207,737,24,342,true,'#88ffc2')
  shade(g,'Tím príde o jedinú',1410,738,28,409,true,'#ffb973')
  shade(g,'kartu so štítom',1410,769,28,403,true,'#ffb973')
 }else{
  shade(g,names[h],1410,738,36,387)
  const detail=choice?'Energia  '+choice.oldCost+'  →  '+choice.cost:'Vyber jednu kartu'
  shade(g,detail,1410,774,29,395)
 }
 button(g,1246,801,328,94,['POTVRDIŤ','ODMENU'],choice?'hot':'off',t,31)
}
function obtained(g,v,s,t,bloom){
 const h=owner(s.selected)
 const {haze,shine,line}=painter(g,'ruby')
 seal(g,h,137,756,32,1)
 shade(g,'9 / 9',223,756,31,104)
 shade(g,'Tvoj balík',157,813,34,273)
 shade(g,'3 karty na hrdinu',157,857,22,271,false,'#f1e4c4')
 const w=98
 for(const [i,{key,rank}] of deck(s).entries()){
  const x=352+i*113+Math.floor(i/3)*17
  const won=key===s.selected
  tile(g,rank===2?v.final.get(key):v.medium.get(key),x,won?'in':'',t,w+Number(won)*10,bloom*10*Number(won))
  if(won){
   g.save();g.globalAlpha=bloom
   haze(x,810,120,'#ffe882bd')
   for(let j=0;j<10;j++)shine(x+76*Math.sin(j*13),810+85*Math.cos(j*13),14,11)
   g.restore()
  }
 }
 shade(g,s.prize[0]==='+'?'Karta vylepšená':'Karta získaná',1500,769,30,292)
 button(g,1362,813,273,72,['POKRAČOVAŤ'],'hot',t,28)
}
export function panel(g,v,s,t=0,bloom=0){
 g.save();g.imageSmoothingQuality='high'
 g.beginPath();g.rect(0,704,1672,237);g.clip()
 ground(g)
 if(s.prize)obtained(g,v,s,t,bloom)
 else if(s.replacing)exchange(g,v,s,t)
 else browse(g,v,s,t)
 g.restore()
}
