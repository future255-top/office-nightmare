// Trim transparent borders once at build time. The offset is measured in
// each local piece's source image, before the rig's current joint transform.
export const plateSheet='parts-19.png'
export function plate(media,id,g,x=0,y=0,s=1){
 const [u,v,w,h,dx,dy]=media.packed.cuts[id]
 g.drawImage(media.tiles,u,v,w,h,x+s*dx,y+s*dy,w*s,h*s)
}
