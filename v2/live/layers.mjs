// Fixed dimensions during combat. The browser composites type over the
// smaller moving scene. Only a narrow damage area or the loan path animates.
const W=1672,H=941
export function hudSize(bounds,dpr){
 const ratio=Math.min(dpr||1,2304/(bounds.width||W))
 return {width:Math.max(1,Math.round((bounds.width||W)*ratio)),
  height:Math.max(1,Math.round((bounds.height||H)*ratio))}
}
// The opaque HUD covers the sky above y=79 and the tray from y=586.
// Keep a small gutter and integer raster origins for filtering. Both canvases
// still occupy the full touch rectangle, including the cards and controls.
export function stageBand(height){
 const top=Math.floor(72*height/H),end=Math.ceil(594*height/H)
 return {height,top,rows:end-top}
}
function cropStage(canvas,band){
 canvas.height=band.rows
 const fraction=n=>n/band.height*56.25+'%'
 Object.assign(canvas.style,{boxSizing:'border-box',paddingTop:fraction(band.top),
  paddingBottom:fraction(band.height-band.top-band.rows)})
}
export function projectStage(g,band){
 if(band)g.translate(0,-band.top)
 g.scale(g.canvas.width/W,(band?.height??g.canvas.height)/H)
}
export function battleLayers(root,front,make,lost,dpr,separate=false){
 const {width,height}=hudSize(front.getBoundingClientRect(),dpr)
 const group=document.createElement('div')
 group.className='overlay145'
 group.setAttribute('aria-hidden','true')
 function canvas(name,w,h){
  const node=make(w,h)
  node.className=name
  node.addEventListener('contextlost',lost)
  group.append(node)
  return node
 }
 let terrain,band
 if(separate){
  band=stageBand(front.height)
  terrain=make(front.width,band.rows)
  cropStage(front,band);cropStage(terrain,band)
  terrain.className='terrain18'
  terrain.setAttribute('aria-hidden','true')
  terrain.addEventListener('contextlost',lost)
  front.before(terrain)
 }
 const hud=canvas('hud145',width,height)
 const counter=document.createElement('div')
 counter.className='fps145'
 group.append(counter)
 let last
 function label(value){
  if(value===last)return
  last=value
  counter.textContent=value
  counter.classList.toggle('long145',value.length>21)
 }
 function area(name,x,y,w,h,scale){
  let g,dirty=false
  return (show,paint)=>{
   if(!show&&!dirty)return
   if(!g){
    const c=canvas(name,Math.round(w*scale),Math.round(h*scale))
    Object.assign(c.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'})
    g=c.getContext('2d')
    g.scale(c.width/w,c.height/h);g.translate(-x,-y)
   }
   if(dirty)g.clearRect(x-2,y-2,w+4,h+4)
   if(show)paint(g)
   dirty=show
  }
 }
 const damage=area('damage145',444,98,964,343,width/W)
 const loan=area('loan145',0,0,1100,866,Math.min(width,1120)/W)
 // The HUD already has the final values. An impact only has to composite
 // a thin strip for 460 ms, even on a phone with a 2304 px text surface.
 const health=[
  area('hpParty19',304,629,1060,38,width/W),
  area('hpBoss19',502,35,656,36,width/W)
 ]
 root.append(group)
 return {group,terrain,band,hud,label,damage,loan,health}
}
