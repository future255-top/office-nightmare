// An optional atlas of LOCAL ornaments. Positions and visibility are sampled
// from the live skeleton, even between two cells of the same ornament.
export const glowSheet='glow-18.webp'
export const cycle=12,ornamentHz=20
const sizes=[[0,60,92,0,-26],[600,84,140,2,-20],[1440,60,96,-11,-19]]
export function region(id,frame){
 const [top,pixels,units,dx,dy]=sizes[id]
 return [frame%24*pixels,top+Math.floor(frame/24)*pixels,pixels,units,dx,dy]
}
const surfaces=new WeakMap()
export function register(g,glows,detail,tiles){
 const env=surfaces.get(g)
 if(env){env.glows=glows;env.detail=detail;env.tiles=tiles}
 else if(glows||detail||tiles)surfaces.set(g,{glows,detail,tiles})
}
// Premultiplied radial falloff can be reused at any position and scale.
// Store at the bottom of the same PNG as the moving parts, with gutters.
export const palette=['255,29,2','255,81,1','255,164,9','255,222,107','255,134,12',
 '255,12,4','255,16,2','4,151,255','0,172,255','255,51,3','255,109,3',
 '9,122,255','60,226,255','255,152,26','105,255,42','255,35,20',
 '255,156,56','255,235,174','255,48,21','255,28,8','255,93,9','255,75,8',
 '255,80,7','12,167,255','43,202,255','255,62,47','255,135,18','67,255,158']
const slot=new Map(palette.map((c,i)=>[c,i]))
export function softLight(g,x,y,r,color,k){
 const sheet=surfaces.get(g)?.tiles
 if(!sheet||k>1||r>245)return false
 const i=slot.get(color)
 if(i==null)return false
 const alpha=g.globalAlpha
 g.globalAlpha=alpha*k
 g.drawImage(sheet,i%16*96+1,sheet.height-192+(i>>4)*96+1,94,94,x-r,y-r,2*r,2*r)
 g.globalAlpha=alpha
 return true
}
// Reusable hot ring in its local plane. Keep its radius, rotation, tilt
// and projection live. Large expanding shock waves use the vector path.
export const rings=[38,122,143,164]
export const ringSide=352
export function hotRing(g,w,t){
 const image=surfaces.get(g)?.tiles
 if(!image)return false
 const i=rings.indexOf(w)
 if(i<0)return false
 const s=ringSide-2,r=w*1.43
 g.rotate(t*.9)
 g.drawImage(image,i*ringSide+1,image.height-192-ringSide+1,s,s,-r,-r,r*2,r*2)
 return true
}
export const economical=g=>!!surfaces.get(g)?.detail
export function ornament(g,m,id,t){
 const env=surfaces.get(g)
 if(!env?.glows||id===1&&Math.abs(m.lift||0)>.015)return false
 const hand=id===0?m.palmR:id===1?m.hand:m.palmL
 const phase=((t%cycle)+cycle)%cycle
 const step=env.detail?2:1
 const frame=Math.floor(phase*ornamentHz/step)*step
 const [x,y,n,w,dx,dy]=region(id,frame)
 g.save()
 if(id===1)g.globalCompositeOperation='lighter'
 g.drawImage(env.glows,x+1,y+1,n-2,n-2,hand[0]+dx-w/2,hand[1]+dy-w/2,w,w)
 g.restore()
 return true
}
