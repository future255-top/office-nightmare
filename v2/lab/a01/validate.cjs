const assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const {load}=require('./platform.cjs')
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const nearly=(a,b)=>assert(Math.abs(a-b)<.00001)
async function run(){
 const {pose,contact,end,match}=await import('./pose.js'),{actors}=await import('./players.js')
 const {sources}=await import('./spell.js')
 const {layers}=await load(),people=actors(layers)
 const canvas=createCanvas(268,291),g=canvas.getContext('2d')
 g.translate(-680,-298)
 let max=0,prev
 const feet=[]
 for(let i=0;i<end*30;i++){
   const p=pose(i/30),arms=sources(p)
   assert.equal(arms[0].hand,p.farHand)
   assert.equal(arms[1].hand,p.hand)
   nearly(distance(p.other,p.farElbow),Math.hypot(28,28))
   nearly(Math.hypot(distance(p.farElbow,p.farHand),p.depth),42)
   nearly(distance(p.shoulder,p.elbow),Math.hypot(18,30))
   nearly(distance(p.elbow,p.hand),Math.hypot(42,2))
   for(let a of arms)if(prev)max=Math.max(max,distance(a.hand,prev.find(x=>x.dir===a.dir).hand))
   prev=arms
   if(i/30<=contact)assert.equal(Math.abs(p.pulse),0)
   g.clearRect(680,298,268,291);people.man(g,p)
   const pix=g.getImageData(0,0,268,291).data
   // Verify that both palms, crown, boots and watch are in the same alpha component as the shirt.
   const seen=new Uint8Array(268*291),start=268*104+125,queue=[start]
   seen[start]=1
   for(let j=0;j<queue.length;j++){
    const v=queue[j]
    for(const n of [v-268,v+268,v-1,v+1])if(!seen[n]&&pix[n*4+3]>100){queue.push(n);seen[n]=1}
   }
   for(let [x,y] of [p.hand,p.farHand,p.elbow,p.farElbow,p.shoulder,p.other,[814,344],[733,559],[891,563],[831,460]]){
    assert(seen[Math.round(y-298)*268+Math.round(x-680)],'split at frame '+i+' '+[x,y])
   }
   let reds=0
   for(let y=149;y<189;y++)for(let x=127;x<177;x++){
    let j=4*(268*y+x);if(pix[j]>177&&pix[j+1]<90&&pix[j+2]<85)reds++
   }
   assert(reds>110,'watch missing frame '+i)
   const boots=Buffer.from(g.getImageData(0,257,268,26).data)
   if(i===0)feet.push(boots)
   else assert(boots.equals(feet[0]),'foot slide '+i)
 }
 assert(max<6)
 console.log('180 frames, max palm travel',max,'px per frame. Connected silhouette, feet, watch, limb lengths, impact and origins OK.')
 assert.equal(match.events[1].amount,14)
}
run().catch(e=>{console.error(e);process.exitCode=1})
