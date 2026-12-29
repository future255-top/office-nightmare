const assert=require('node:assert/strict')
const {load}=require('./platform.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const near=(x,y)=>assert(Math.abs(x-y)<1e-5)
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b)
function connected(points,g,x,y,n,key){
 const w=260,h=190
 const alpha=g.getImageData(0,0,w,h).data
 const at=([u,v])=>w*Math.round(v-y)+Math.round(u-x)
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h)
 let len=1
 queue[0]=at(points[0])
 seen[queue[0]]=1
 for(let j=0;j<len;j++){
   const k=queue[j]
   for(let a of [k-1,k+1,k-w,k+w])if(!seen[a]&&alpha[4*a+3]>80){
     seen[a]=1;queue[len++]=a
   }
 }
 points.forEach((v,i)=>assert(seen[at(v)],key+' joint '+i+' separated at '+n))
}
async function run(){
 const {aegis,ember,sample,duration}=await import('./tracks.js')
 const {cast}=await import('./cast.js'),{scene}=await import('./scene.js')
 const {layers,c}=await load(),draw=scene(layers)
 const {guard,mage,man}=cast(layers)
 const u=createCanvas(260,190),g=u.getContext('2d')
 const count=duration*30
 let prev=sample((count-1)/30),max=0,blinks=[0,0,0]
 const still=[[0,0,1672,79],[0,586,1672,355],[344,558,23,9],[483,561,39,12],[723,558,29,8],[868,562,36,9],[1133,562,32,8],[1305,562,27,8]]
 const grab=box=>Buffer.from(c.getImageData(...box).data)
 c.drawImage(layers.art,0,0)
 const base=still.map(grab)
 const noFx=()=>{draw(c,0,false);return grab([0,79,1672,507])}
 const first=noFx()
 draw(c,duration,false)
 assert(first.equals(grab([0,79,1672,507])))
 assert.deepEqual(sample(0),sample(duration))
 const contacts=[]
 for(let i=0;i<count;i++){
   const p=sample(i/30),a=p.aegis,e=p.ember,m=p.chronos
   for(const [f,v] of [[aegis,a],[ember,e]])for(const [x,y,z] of [['left','elbowL','palmL'],['right','elbowR','palmR']]){
     near(distance(f[x],f[y]),distance(v[x],v[y]))
     near(distance(f[y],f[z]),distance(v[y],v[z]))
   }
   for(const [name,actor,v,x,extra] of [
     ['aegis',guard,a,315,[a.hair,[435,355]]],['ember',mage,e,1070,[[1228,357],...e.scarf.slice(1).map(s=>s.dst)]],
     ['chronos',man,m,687,[[817,345],[831,460]]]]){
     const y=300
     g.clearRect(0,0,260,190);g.save();g.translate(-x,-y);actor(g,v);g.restore()
     const points=v===m?[[808,410],m.head,m.shoulder,m.elbow,m.hand,m.other,m.farElbow,m.farHand]:
       [[v.waist[0],v.waist[1]-17],v.head,v.left,v.elbowL,v.palmL,v.right,v.elbowR,v.palmR]
     connected([...points,...extra],g,x,y,i,name)
     const palms=v===m?['hand','farHand']:['palmL','palmR']
     for(const palm of palms)max=Math.max(max,distance(prev[name][palm],v[palm]))
     if(v===m){
       near(Math.hypot(distance(m.farElbow,m.farHand),m.depth),42)
       const pixels=g.getImageData(125,149,43,35).data
       let red=0
       for(let j=0;j<pixels.length;j+=4)if(pixels[j]>177&&pixels[j+1]<90&&pixels[j+2]<85)red++
       assert(red>110,'pendant at frame '+i)
     }
   }
   for(const [j,h] of p.hydra.heads.entries()){
     if(h.blink>.96)blinks[j]++
     assert(distance(h.jaw,prev.hydra.heads[j].jaw)<1.2)
   }
   {
     draw(c,i/30)
     for(const [j,b] of still.entries()){
       let bytes=grab(b)
       if(j<2)assert(bytes.equals(base[j]),'HUD changed')
       else if(i===0)contacts[j]=bytes
       else assert(bytes.equals(contacts[j]),'foot slide '+i+' '+j)
     }
   }
   prev=p
 }
 assert(blinks.every(n=>n>1))
 assert(max<1)
 console.log('Passed',count,'frames. Max palm travel',max,'px per frame. Eyes closed',blinks,'frames.')
}
run().catch(e=>{console.error(e);process.exitCode=1})
