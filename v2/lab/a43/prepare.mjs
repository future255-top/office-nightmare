// Bake only the unoccupied room in the R2.1 camera. No HUD, player,
// shadow or animation is part of the background texture.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const bytes=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(bytes).digest('hex'),'2bbd7bcfb7188c651e55de03a8674cfed3681916c032faae81938c8d147515a1')
const art=await loadImage(process.argv[2])
const width=1672,height=621
assert.equal(art.width,width);assert.equal(art.height,941)
const out=createCanvas(width,height),g=out.getContext('2d')
const p=createCanvas(width,941).getContext('2d')
p.drawImage(art,0,0)
const src=p.getImageData(0,0,width,941).data,tile=g.createImageData(width,height)
// Peg the brass dial to y=408. Below its front edge the projection
// changes progressively to keep the empty foreground under the heroes.
// The three old formation circles begin at y=649 in the master.
for(let y=0;y<height;y++){
 const v=Math.max(0,y-408)
 const Y=133+y-v*v*.00265
 assert(Y<644)
 const k=Y%1,n=width*4,j=Math.floor(Y)*n
 for(let x=0;x<n;x++)tile.data[y*n+x]=src[j+x]*(1-k)+src[j+x+n]*k
}
g.putImageData(tile,0,0)
const light=g.createLinearGradient(0,0,0,height)
light.addColorStop(0,'#00031046')
light.addColorStop(.36,'#08062800')
light.addColorStop(.67,'#02082b13')
light.addColorStop(.93,'#0018428a')
light.addColorStop(1,'#02122ba6')
g.fillStyle=light;g.fillRect(0,0,width,height)
writeFileSync(new URL('room.webp',import.meta.url),out.toBuffer('image/webp',94))
