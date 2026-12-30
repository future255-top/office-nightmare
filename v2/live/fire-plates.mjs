// Local parts only. A single decoded sheet serves every source and target.
// Positions, perspective, flight, light, gravity and hits stay procedural.
export const sheet='fire-parts-17.webp'
const rows={
 drive:[0,152,82,10],fire:[410,112,148,12],ash:[1298,84,180,18],sparks:[1658,42,110,36]
}
export function cell(kind,i){
 const [y,w,h,n]=rows[kind]
 return [i%n*w,y+Math.floor(i/n)*h,w,h]
}
const phase=t=>Math.floor(36*(t-Math.floor(t)))
function stamp(g,sheet,kind,i,x,y,w,h){
 const [u,v,a,b]=cell(kind,i)
 g.drawImage(sheet,u+1,v+1,a-2,b-2,x,y,w,h)
}
export function drive(g,sheet,p,width,height,turn,roll,heat){
 const angle=Math.max(0,Math.min(9,Math.round((turn+.99)/.095)))
 const state=heat>.86?4:heat>.64?3:heat>.34?2:heat>.14?1:0
 g.save();g.translate(...p);g.rotate(roll)
 stamp(g,sheet,'drive',10*state+angle,-.75*width,-1.25*height,1.5*width,2.5*height)
 g.restore()
}
export function tongue(g,sheet,t,hot){
 stamp(g,sheet,'fire',phase(t*6.7/(Math.PI*6))+(hot?36:0),-55/42,-117/42,110/42,146/42)
}
export function ash(g,sheet,o,w,h,t,speed,n){
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha*=Math.min(1,.5+n/40)
 const x=w*1.52+3,y=h*.13
 stamp(g,sheet,n<=4?'sparks':'ash',phase(t*speed),o[0]-x,o[1]-h-y,2*x,h+2*y)
 g.restore()
}
