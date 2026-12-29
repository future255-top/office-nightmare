import {W,H,hero,boss,pt,companions} from './cuts.js'
const cropBox=(d)=>{
 const a=d.match(/[0-9.]+/g).map(Number),x=a.filter((_,i)=>!(i%2)),y=a.filter((_,i)=>i%2)
 return [Math.min(...x)-3,Math.min(...y)-3,Math.max(...x)+3,Math.max(...y)+3]
}
export function stage({art,office,make,Path}){
 const ref=(g)=>g.drawImage(art,0,0)
 const layer=(path,exclude=false)=>{
   const [x,y,r,b]=cropBox(path),tile=make(r-x,b-y),g=tile.getContext('2d')
   g.translate(-x,-y);g.clip(new Path(path));ref(g)
   if(exclude){g.globalCompositeOperation="destination-out";g.lineWidth=3;for(const cut of [hero.head,hero.torso]){const mask=new Path(cut);g.fill(mask);g.stroke(mask)}}
   return (c)=>c.drawImage(tile,x,y)
 }
 const bake=paths=>Object.fromEntries(Object.entries(paths).map(([name,d])=>[name,layer(d,paths===boss)]))
 const dragon=bake(boss),man=bake(hero),friends=bake(companions)
 const plate=make(W,H),g=plate.getContext('2d')
 ref(g)
 // Expose the clean office only behind surfaces that can move, retaining the original lights.
 // An alpha apron stays under moving silhouettes. Only the newly
 // uncovered portion of the office uses the reconstructed plate.
 g.save();g.beginPath();g.rect(0,79,W,456);g.clip()
 const mask=make(W,H),m=mask.getContext('2d')
 m.lineJoin='round'
 const paths=[...Object.values(boss),hero.head,hero.far,hero.torso,hero.arm,hero.fore,hero.legs,
   'M868 389L887 365L920 365L935 390L925 418L878 427Z'].map(d=>new Path(d))
 for(const p of paths){
   m.lineWidth=16;m.fill(p);m.stroke(p)
 }
 const soft=make(W,H),s=soft.getContext('2d')
 s.filter='blur(8px)';s.drawImage(mask,0,0);s.filter='none'
 for(const p of paths){s.lineWidth=5;s.lineJoin='round';s.fill(p);s.stroke(p)}
 const floor=make(W,H),f=floor.getContext('2d')
 f.drawImage(office,0,0);f.globalCompositeOperation='destination-in';f.drawImage(soft,0,0)
 g.drawImage(floor,0,0)
 // Stationary floor contacts are separate from the moving artwork.
 for(const [x,y,rx,ry] of [[880,374,284,38],[808,565,111,12]]){
   g.save();g.translate(x,y);g.scale(rx,ry)
   let shade=g.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'#000717be');shade.addColorStop(1,'#00122900')
   g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
 }
 g.restore()
 const hud=c=>{for(let [y,h] of [[0,79],[586,H-586]])c.drawImage(art,0,y,W,h,0,y,W,h)}
 const ground=c=>c.drawImage(plate,0,0)
 function still(c){
   ground(c);Object.values(dragon).forEach(draw=>draw(c))
   friends.aegis(c);friends.ember(c)
   Object.values(man).forEach(draw=>draw(c))
   c.save();c.beginPath();c.arc(899,396,36,0,Math.PI*2);c.clip();ref(c);c.restore()
   hud(c)
 }
 return {ground,dragon,man,friends,hud,still,art,layer,pt}
}
