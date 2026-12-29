import {createRequire} from 'node:module'
import {painter,cardValue} from './k2-board.mjs'
import {sets,collection,box} from './k25-collection.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')

// The numbers come from K2.1–4, not the earlier illustrations embedded in R2.2.
const labels={attack:'útok',draw:'dobrané karty',detonate:'útok + odpálenie',shield:'štít',
 shieldAll:'štít pre tím',weaken:'útok bossa',burn:'horenie',counter:'útok · +4 za plný blok',
 overflow:'HP + zvyšok na štít',healAll:'HP pre tím',catalyst:'útok / pri horení'}
export function change(c){
 const format=n=>c.effect==='weaken'?'−'+n:cardValue(c,n).replaceAll(' × ','×').replaceAll(' / ','/')
 return {old:format(c.value),next:format(c.upgraded),label:labels[c.effect]}
}
export function ribbon(g,kind){
 const {poly,line,text,vert,crown}=painter(g,'ruby')
 if(kind==='new'){
  g.save();g.translate(168,287)
  g.shadowColor='#080514';g.shadowBlur=8
  poly([[-113,-23],[113,-23],[98,1],[113,25],[-113,25],[-98,1]],'#033949',crown(-114,228),3)
  g.shadowBlur=0
  poly([[-91,-27],[91,-27],[82,0],[91,28],[-91,28],[-82,0]],vert(-27,55,'#16daba','#007e80','#034555'),'#ffdf83',2.8)
  text('NEW',0,4,43,'#012c31',145,true,3)
  text('NEW',0,0,43,'#f3ffff',145,true,3)
  g.restore()
 }else{
  poly([[22,119],[88,119],[88,172],[55,187],[22,172]],'#311505',crown(22,66),3)
  poly([[26,121],[84,121],[84,169],[55,182],[26,169]],vert(119,61,'#bf6c04','#7a3104','#361304'),'#ffe491',2)
  text('II',55,151,43,'#fff6b8',48)
 }
}
function progression(g,c){
 const {text,line}=painter(g,'ruby')
 const {old,next,label}=change(c)
 const ink='#30190c',green='#006521'
 const long=old.length>=3||next.length>=3
 const dx=long?78:68
 const size=c.effect==='catalyst'?39:long?48:57
 const mid=360
 text(old,168-dx,mid,size,ink,105)
 text(next,168+dx,mid,size,green,105)
 line([[141,mid],[190,mid]],ink,6)
 line([[173,mid-16],[191,mid],[173,mid+16]],ink,6)
 text(label,168,405,label.length>14?31:37,ink,269)
}
export async function rewardArt(){
 const {atlas,medium}=await collection()
 const offers=new Map(),final=new Map()
 for(const set of sets)for(const card of set.cards){
  const key=card.key
  const render=(mode)=>{
   const f=createCanvas(box.width,box.height),g=f.getContext('2d')
   const c={...card,face:mode==='upgrade'?' ':mode==='won'?card.rankII:card.face}
   painter(g,set.theme,atlas.get(set.theme),{small:true}).card(c,0,0)
   if(mode==='upgrade')progression(g,c)
   ribbon(g,mode)
   return f
  }
  offers.set(key,render(card.starter?'upgrade':'new'))
  final.set(key,card.starter?render('won'):medium.get(key))
 }
 return {medium,offers,final}
}
