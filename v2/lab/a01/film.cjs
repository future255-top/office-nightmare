const fs=require('node:fs'),{once}=require('node:events')
const {load}=require('./platform.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const out=process.argv[2]||'.'
const frameRate=30
// Lossless RGBA frames to stdout. Audit sheets use the same timeline before effects.
;(async()=>{
 const {layers,c,surface}=await load()
 const {createScene}=await import('./render.js'),{pose,end}=await import('./pose.js'),{actors}=await import('./players.js')
 const draw=createScene(layers),cast=actors(layers)
 const bare=createCanvas(258,166),b=bare.getContext('2d')
 const sheet=createCanvas(5*256,6*166),g=sheet.getContext('2d')
 b.translate(-684,-309)
 for(let i=0;i<end*frameRate;i++){
  const t=i/frameRate
  draw(c,t)
  // Synchronise the raster before reusing the surface.
  const raw=Buffer.from(c.getImageData(0,0,1672,941).data.buffer)
  if(!process.stdout.write(raw))await once(process.stdout,'drain')
  b.fillStyle='#132237';b.fillRect(684,309,258,166)
  cast.man(b,pose(t))
  const x=i%5*256,y=Math.floor(i%30/5)*166
  g.drawImage(bare,x,y,256,166);g.fillStyle='white';g.font='12px sans-serif';g.fillText(''+i,x+5,y+14)
  if(i%30===29)fs.writeFileSync(out+'/audit'+Math.floor(i/30)+'.jpg',sheet.toBuffer('image/jpeg',96))
 }
})().catch(err=>{console.error(err);process.exitCode=1})
