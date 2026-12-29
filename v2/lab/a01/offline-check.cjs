const assert = require('node:assert/strict')
const fs = require('node:fs'), vm = require('node:vm')
const {createCanvas, Image, Path2D} = require('@napi-rs/canvas')
const html = fs.readFileSync(process.argv[2] || 'Chronos_A1.html', 'utf8')
const script = html.match(/<script>([\s\S]+)<\/script>/)[1]
assert(!/ART_SOURCE|OFFICE_SOURCE|<script src|<link /i.test(html))
const nodes = Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(([,id]) =>
 [id,{click(){this.onclick()}, setAttribute(k,v){this[k]=v}}]))
nodes.scene = createCanvas(1672,941)
nodes.rate.value = 1
nodes.loop.checked = true
let ready, raf, hidden
const loaded = new Promise((ok,fail)=>{
 const timer = setTimeout(()=>fail(new Error(nodes.loading.textContent||'no scene')),10000)
 ready = ()=>{clearTimeout(timer);ok()}
})
nodes.loading.remove = ready
const document = {
 hidden:false, getElementById:id=>nodes[id],
 createElement:()=>createCanvas(1,1),
 addEventListener:(key,handler)=>{if(key==='visibilitychange')hidden=handler}
}
const runtime = {document,Image,Path2D,console,structuredClone,matchMedia:()=>({matches:false}),
 requestAnimationFrame:f=>{raf=f;return 1},cancelAnimationFrame:()=>{raf=null}}
async function main(){
 vm.runInNewContext(script,runtime)
 await loaded
 assert.equal(nodes.play.textContent,'Pauza')
 const seek = i=>nodes.seek.oninput({target:{value:i}})
 const g=nodes.scene.getContext('2d')
 const sample=()=>Buffer.from(g.getImageData(685,290,295,250).data)
 for(const rate of [1,.5,.25]){
   nodes.rate.value=rate
   nodes.again.click();raf(100);raf(180)
   assert.equal(nodes.time.textContent,(.08*rate).toFixed(2).replace('.',',')+' s')
 }
 seek(125);const charge=sample()
 nodes.next.click();assert.equal(nodes.time.textContent,'4,20 s')
 nodes.prev.click();assert(sample().equals(charge))
 nodes.fx.click();assert(!sample().equals(charge))
 nodes.fx.click();assert(sample().equals(charge))
 seek(180);nodes.next.click();assert.equal(nodes.play.textContent,'Znova')
 nodes.play.click();assert.equal(nodes.time.textContent,'0,00 s')
 document.hidden=true;hidden();assert.equal(raf,null)
 document.hidden=false;hidden();assert.equal(typeof raf,'function')
 console.log('Offline HTML unit checks passed in Node with simulated controls')
}
main().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})
