const fs=require('node:fs'),{once}=require('node:events')
const {load}=require('./platform.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const out=process.argv[2]||'.'
async function shoot(){
 const {layers,c}=await load(), {scene}=await import('./scene.js'),{duration}=await import('./tracks.js')
 const draw=scene(layers),{guard,man,mage}= (await import('./cast.js')).cast(layers)
 const bare=createCanvas(996,170),b=bare.getContext('2d')
 b.translate(-341,-308)
 const review=createCanvas(5*336,12*86),g=review.getContext('2d')
 const heads=createCanvas(8*210,9*88),h=heads.getContext('2d')
 for(let i=0;i<duration*30;i++){
   const p=draw(c,i/30)
   const raw=Buffer.from(c.getImageData(0,0,1672,941).data.buffer)
   if(!process.stdout.write(raw))await once(process.stdout,'drain')
   b.fillStyle='#18273a';b.fillRect(341,308,996,170)
   guard(b,p.aegis);man(b,p.chronos);mage(b,p.ember)
   const x=i%5*336,y=Math.floor(i%60/5)*86
   for(let [src,w,dst] of [[15,170,0],[395,187,86],[773,211,182]]){
     g.drawImage(bare,src,0,w,168,x+dst,y,w/2,84)
   }
   g.fillStyle='white';g.font='10px sans-serif';g.fillText(String(i),x+294,y+13)
   if(i%60===59)fs.writeFileSync(out+'/team'+Math.floor(i/60)+'.jpg',review.toBuffer('image/jpeg',96))
   h.drawImage(c.canvas,660,79,428,176,(i%8)*210,Math.floor(i%72/8)*88,210,88)
   if(i%72===71)fs.writeFileSync(out+'/heads'+Math.floor(i/72)+'.jpg',heads.toBuffer('image/jpeg',92))
 }
}
shoot().catch(e=>{console.error(e);process.exitCode=1})
