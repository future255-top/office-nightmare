// Display state is taken from an actual simulator turn, never written back to it.
import assert from 'node:assert/strict'
import {setup as starter} from './k21-cards.mjs'
import {setup as rescued} from './k24-cards.mjs'
import {byKey,box} from './k25-collection.mjs'
import {painter} from './k2-board.mjs'

export function snapshot(a,s){
 const keys=s.hand.map(a.active)
 // Only the living heroes' slots survive a knockout. Reject duplicates and stale slots.
 const live=a.deck.filter(k=>s.life[a.owner(k)]>0)
 const slots=[...s.hand,...s.pile,...s.discard]
 assert.equal(slots.length,live.length)
 assert.equal(new Set(slots).size,slots.length)
 assert(slots.every(k=>live.includes(k)))
 const upgraded=s.hand.filter(a.up).map(a.active)
 assert(keys.every(k=>byKey.has(k)))
 return {keys,upgraded,energy:s.e,stock:s.pile.length,discard:s.discard.length,sh:s.sh.slice()}
}
export function deal(){
 const a=starter(),s=a.begin(0,9485)
 const turns=[snapshot(a,s)]
 for(const k of ['r','v','g']){
  a.cast(s,k,0)
  turns.push(snapshot(a,s))
 }
 return turns
}
export function alternatives(){
 const a=starter(),s=a.begin(0,9485)
 a.cast(s,'v',0);a.cast(s,'h')
 const b=rescued({team:1,prize:'*t'}),t=b.begin(1,7)
 const c=starter({team:1,prize:'+r'}),u=c.begin(1,21)
 c.cast(u,'r')
 return [snapshot(a,s),snapshot(b,t),snapshot(c,u)]
}

export const W=1672,H=941,top=713,base=815,width=144,height=width*box.height/box.width
export function layout(keys){
 assert(keys.length<=7&&new Set(keys).size===keys.length)
 return keys.map((key,i)=>({key,x:W/2+(i-(keys.length-1)/2)*(width+11),y:base}))
}
export function backdrop(g,n,alpha=1,mode='middle'){
 const {vert,line,horiz,diamond,haze}=painter(g,'ruby')
 g.save()
 const whole=mode==='whole'
 g.beginPath();g.rect(whole?0:278,top-1,whole?W:1097,207);g.clip()
 if(mode!=='ornaments'){
 g.fillStyle=vert(top,207,'#001326','#031931','#061b31','#03182c','#001121')
 g.fillRect(0,top-1,W,207)
 haze(W/2,814,540,'#25406970')
 for(let x=45-4*65;x<W+245;x+=65){
  line([[x,top-3],[x+202,top+208]],'#9cc9fa07',1)
  line([[x,top-3],[x-202,top+208]],'#9cc9fa07',1)
 }
 }
 g.globalAlpha=alpha
 const extent=(n*(width+11)-11)/2
 for(let dir of [-1,1]){
  const mid=(extent+542)/2,span=Math.min(176,542-extent-29)
  if(span<48)continue
  g.save();g.translate(W/2+dir*mid,812)
  const gold=horiz(-span/2,span,'#c3841b00','#eca026','#fff183','#e99716','#b9891000')
  for(let m of [-1,1]){
   line([[-span/2,m*6],[-17,m*6],[0,m*22],[17,m*6],[span/2,m*6]],gold,2.1)
  }
  diamond(0,0,9,'#061d3a','#ffc749')
  diamond(0,0,3,'#ffb32a')
  g.restore()
 }
 g.restore()
}
export function counters(g,s){
 const {vert,text}=painter(g,'ruby')
 for(const [x,y,w,h,str,pt] of [
  [159,732,85,38,s.energy+' / 4',34],[150,797,99,36,'Balík '+s.stock,25],[148,859,101,36,'Odklad '+s.discard,23]]){
  g.save()
  const yc=y+h/2
  g.beginPath()
  g.moveTo(x-3,yc-17);g.lineTo(244,yc-17);g.lineTo(255,yc-6)
  g.lineTo(255,yc+6);g.lineTo(244,yc+17);g.lineTo(x-3,yc+17)
  g.closePath()
  g.fillStyle=vert(y,h,'#031022','#04162c','#020e20');g.fill()
  text(str,x+w/2,y+h/2+1.6,pt,'#0c0200',w-1)
  text(str,x+w/2,y+h/2,pt,vert(y,h,'#ffe07d','#fff3b7','#ffc337'),w-1)
  g.restore()
 }
}
export function drawCard(g,medium,slot,energy,focus=0,catalogue=byKey){
 const {key,x,y,alpha=1}=slot
 const card=catalogue.get(key)
 assert(card)
 const locked=card.cost>energy
 g.save()
 g.translate(x,y-20*focus)
 g.globalAlpha=alpha
 if(focus){
  const color=card.target==='boss'?'#ffbf35':'#19eaff'
  const {oct}=painter(g,'ruby')
  g.save()
  g.shadowColor=color;g.shadowBlur=15
  g.globalAlpha*=focus
  for(let i=0;i<2;i++)oct(-width/2-3,-height/2-3,width+6,height+6,10,color,'#fffada',2.2)
  g.restore()
 }
 const tile=medium.get(key)
 if(tile.paint)tile.paint(g,-width/2,-height/2,width,height)
 else g.drawImage(tile,-width/2,-height/2,width,height)
 if(locked){
  const {oct}=painter(g,'ruby')
  oct(-width/2,-height/2,width,height,9,'#03102177')
 }
 g.restore()
}
// The ring is on the floor, avoiding the feet and the nameplate. A full shield
// value is displayed only after the play. No rectangle around a target.
export function guardUI(g,sh,lights=[0,0,0],feet){
 const {poly,text,vert,haze}=painter(g,'sapphire')
 for(const [i,[x,y,r]] of [[433,578,133],[816,579,141],[1233,578,141]].entries()){
  const power=lights[i]||0
  if(power){
   g.save();g.globalAlpha=power
   for(let j of [-1,1]){
    g.save();g.translate(...(feet?.[i]??[x,y]));g.scale(j,1)
    g.lineCap='round'
    const a=g.createLinearGradient(r-38,0,r+14,0)
    a.addColorStop(0,'#00bcff00');a.addColorStop(.62,'#00c6ff');a.addColorStop(1,'#d7ffff')
    g.shadowColor='#0298ff';g.shadowBlur=9
    for(const [d,stroke,w] of [[4,a,5],[11,a,2.1],[1,'#a2fcff',3]]){
     g.beginPath();g.ellipse(0,0,r+d,25+d*.65,0,-.64,.75)
     g.strokeStyle=stroke;g.lineWidth=w;g.stroke()
    }
    g.shadowBlur=0
    haze(r+5,0,30,'#00e7ffad')
    poly([[r+3,0],[r+12,-8],[r+21,0],[r+12,8]],'#1479c6','#a8faff',2)
    poly([[r+8,0],[r+12,-4],[r+16,0],[r+12,4]],'#fff')
    g.restore()
   }
   g.restore()
  }
  if(!sh[i])continue
  g.save();g.translate([577,974,1401][i],648)
  g.shadowBlur=4;g.shadowColor='#25dfff'
  poly([[-22,-16],[0,-23],[22,-16],[19,6],[12,16],[0,24],[-12,16],[-19,6]],
    vert(-22,44,'#30ecff','#007ad3','#031b60'),'#ffd269',2.6)
  g.shadowBlur=0
  poly([[-17,-13],[0,-18],[17,-13],[15,5],[0,19],[-15,5]],'#062351aa','#a3faff',1.5)
  text(String(sh[i]),0,0,23,'#ffffff',30)
  g.restore()
 }
}
export function drawRow(g,set,state,{slots=layout(state.keys),focus='',amount=0,ornaments=1,onlyHand=false}={}){
 backdrop(g,slots.length,ornaments,set.unified?'ornaments':'middle');if(!onlyHand)counters(g,state)
 for(const slot of slots){
  const media=state.upgraded.includes(slot.key)?set.upgraded:set.medium
  drawCard(g,media,slot,state.energy,slot.key===focus?amount:0)
 }
}
