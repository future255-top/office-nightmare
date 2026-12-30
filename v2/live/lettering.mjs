// The atlas holds illustration and metalwork. Each number and line of type
// is laid out in the original 336 × 473 design space, at the final scale.
import {byKey} from './combat.mjs'
const labels={a:'Útok',r:'Zisk energie',u:'Útok + odpálenie',d:'Útok • so štítom +3',g:'Štít pre tím',v:'Štít',w:'Oslabenie',h:'Horenie',p:'Útok • za blok +4',l:'HP + štít',x:'Útok',t:'HP pre tím'}
const titleFont='Georgia,"Liberation Serif",serif'
const bodyFont='Arial,"Liberation Sans",sans-serif'

export function cardLines(key,row){
 const c=byKey.get(key)
 const lines=[]
 const line=(str,x,y,pt,max,color,font=titleFont)=>lines.push({str,x,y,pt,max,color,font})
 const title=c.name.split(' ')
 line(String(c.cost),45,60,52,48,'#fff9d6',bodyFont)
 title.forEach((s,j)=>line(s,198,title.length===1?66:48+j*42,42,235,'#fff1c1'))
 const offer=row===2&&c.starter
 const fmt=v=>key==='h'?'2×'+v:v
 const description=offer?[fmt(c.value)+' → '+fmt(c.upgraded),labels[key]]:
  (row===1&&c.starter?c.rankII:c.face).split('|')
 description.forEach((s,j)=>line(s,168,description.length===1?382:360+42*j,
  description.length===1?43:j?36:offer?44:39,274,'#271102',bodyFont))
 return lines
}

export function paintLabels(g,lines){
 g.save()
 g.textAlign='center';g.textBaseline='middle'
 for(const {str,x,y,pt,max,color,font} of lines){
  g.font='bold '+pt+'px '+font
  g.fillStyle=color
  g.fillText(str,x,y,max)
 }
 g.restore()
}

// No canvas, font measurements, or synchronous layout in image-only mode.
export function imageLabels(card,key,row){
 const svg=(tag,attrs)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v))
  return el
 }
 const root=svg('svg',{viewBox:'0 0 336 473',class:'type145','aria-hidden':true})
 for(const {str,x,y,pt,max,color,font} of cardLines(key,row)){
  const el=svg('text',{x,y:y+pt*.34,fill:color,'text-anchor':'middle'})
  el.style.font='bold '+pt+'px '+font
  // Bound wide strings in the image fallback without reading DOM geometry.
  let width=0
  for(const c of str)width+=/[lIíijtfr., ]/.test(c)?.31:/[mwMW]/.test(c)?.87:.59
  if(width*pt>max){
   el.setAttribute('lengthAdjust','spacingAndGlyphs')
   el.setAttribute('textLength',String(max))
  }
  el.textContent=str
  root.append(el)
 }
 card.append(root)
}
