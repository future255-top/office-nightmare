// K2.5 only uses the approved sets and the existing artwork. Run from docs/simulations.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {painter,cardValue} from './k2-board.mjs'
import {cards as chronos} from './k21-cards.mjs'
import {cards as aegis} from './k22-cards.mjs'
import {cards as ember} from './k23-cards.mjs'
import {cards as elixir} from './k24-cards.mjs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

export const sets=[
 {cards:chronos,theme:'ruby',label:'CHRONOS',color:'#ff6661'},
 {cards:aegis,theme:'sapphire',label:'AEGIS',color:'#51dfff'},
 {cards:ember,theme:'amber',label:'EMBER',color:'#ffab28'},
 {cards:elixir,theme:'emerald',label:'ELIXIR',color:'#4af5a0'}
]
export const cards=sets.flatMap(s=>s.cards)
export const byKey=new Map(cards.map(c=>[c.key,c]))
export const box={width:336,height:473}
// Same level badge in the reward list and in the following battle.
export function rankMarker(g){
 const {poly,crown,vert,text}=painter(g,'ruby')
 poly([[22,119],[88,119],[88,172],[55,187],[22,172]],'#311505',crown(22,66),3)
 poly([[26,121],[84,121],[84,169],[55,182],[26,169]],vert(119,61,'#bf6c04','#7a3104','#361304'),'#ffe491',2)
 text('II',55,151,43,'#fff6b8',48)
}
export async function collection(){
 const atlas=new Map(),medium=new Map(),upgraded=new Map(),metrics=[]
 for(const [i,s] of sets.entries()){
  const art=await loadImage('../visuals/'+s.cards[0].heroId+'-k2'+(i+1)+'.webp')
  assert(art.width===1536&&art.height===1024)
  atlas.set(s.theme,art)
  for(const c of s.cards){
   const f=createCanvas(box.width,box.height),g=f.getContext('2d')
   const sizes=[]
   painter(g,s.theme,art,{small:true,metrics:sizes}).card(c,0,0)
   medium.set(c.key,f)
   if(c.starter){
    const u=createCanvas(box.width,box.height),ctx=u.getContext('2d')
    painter(ctx,s.theme,art,{small:true}).card({...c,face:c.rankII},0,0)
    rankMarker(ctx)
    upgraded.set(c.key,u)
   }
   metrics.push({id:c.id,sizes})
  }
 }
 return {medium,upgraded,atlas,metrics}
}

export function header(g,title,w){
 const {text,vert,diamond,line,horiz}=painter(g,'ruby')
 text('O F F I C E   N I G H T M A R E S',w/2,50,18,'#f3d9a3',610,false,1)
 text(title,w/2,108,61,vert(80,60,'#ffde8e','#fff4c9','#ee9e36'),800,true,4)
 for(let sign of [1,-1]){
  g.save();g.translate(w/2,102);g.scale(sign,1)
  const start=g.measureText(title).width>800?439:373
  line([[start,0],[start+42,0],[start+52,-10],[start+62,0],[w*.43,0]],horiz(start,w*.43-start,'#af7926','#f4bf57','#96692700'),2)
  diamond(start+52,0,7,'#c5822b')
  g.restore()
 }
}
export function page(g,w,h){
 const {line,diamond,vert,haze}=painter(g,'ruby')
 g.fillStyle=vert(0,h,'#071021','#102037','#06111f')
 g.fillRect(0,0,w,h)
 haze(w*.5,-50,760,'#2d4d74bc')
 for(let x=-h;x<w+h;x+=98){
  line([[x,0],[x+h,h]],'#a8c9ff08',1)
  line([[x,0],[x-h,h]],'#a8c9ff08',1)
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){
  g.save();g.translate(sx<0?w:0,sy<0?h:0);g.scale(sx,sy)
  line([[14,h/2],[14,57],[57,14],[w/2,14]],'#bb8939',1.5)
  line([[22,150],[22,64],[64,22],[225,22]],'#c88c2e',1.4)
  line([[14,97],[46,65],[46,46],[67,46],[99,14]],'#eec263',2)
  diamond(46,46,6,'#a65213')
  g.restore()
 }
}
export function catalogue({atlas},scale=1.5){
 const w=1560,h=2664
 const sheet=createCanvas(w*scale,h*scale),g=sheet.getContext('2d')
 g.scale(scale,scale);g.imageSmoothingQuality='high'
 page(g,w,h);header(g,'KARTY HRDINOV',w)
 const xs=[54,413,772,1164]
 const {vert,line}=painter(g,'ruby')
 line([[1136,145],[1136,h-30]],vert(145,h-175,'#c7974700','#e8bf68','#cb9146','#e8bf68','#c7974700'),1.8)
 for(const [i,s] of sets.entries()){
  const y=224+i*620
  const {card,oct,text,ornament,haze,diamond,horiz}=painter(g,s.theme,atlas.get(s.theme))
  haze(350,y+204,425,s.color+'17')
  const gold=horiz(54,1054,'#bf8037','#ffd789','#ad7426')
  diamond(69,y-42,9,s.color)
  text(s.label,221,y-41,34,'#fff0c1',255,true,2.4)
  line([[375,y-42],[794,y-42]],gold,1.5)
  diamond(798,y-42,4.7,s.color)
  text('ŠTARTOVNÉ KARTY',958,y-41,21,'#e5cda0',288,false,2.5)
  ornament(1164,y-42,336,'ODMENA  ·  NEW',194)
  for(const [j,c] of s.cards.entries()){
   const x=xs[j],cx=x+168
   card(c,x,y)
   const yy=y+512
   oct(cx-127,yy-19,46,38,10,vert(yy-19,38,'#2a4057','#0d1726'),'#bd9758',1.8)
   text('II',cx-104,yy+1,25,'#ffe7a4',39)
   text(cardValue(c,c.value),cx-27,yy,27,'#f1f5fa',77)
   line([[cx+24,yy],[cx+51,yy]],'#e7be68',2.4)
   line([[cx+43,yy-9],[cx+53,yy],[cx+43,yy+9]],'#e7be68',2.4)
   text(cardValue(c,c.upgraded),cx+105,yy,28,'#ffe3a1',81)
  }
 }
 return sheet
}
