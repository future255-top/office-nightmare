const assert = require('node:assert/strict')
const fs = require('node:fs'), vm = require('node:vm')
const {createCanvas, Image, Path2D} = require('@napi-rs/canvas')
const html = fs.readFileSync(process.argv[2] || 'Bojisko_A2.html', 'utf8')
const script = html.match(/<script>([\s\S]+)<\/script>/)[1]
assert(!/ART_SOURCE|OFFICE_SOURCE|<script src|<link /i.test(html))
const nodes = Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(([,id]) =>
 [id,{click(){this.onclick()}, setAttribute(k,v){this[k]=v}}]))
nodes.scene = createCanvas(1672,941)
nodes.rate.value = 1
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
nodes.view.value='field'
let observer,reduce
const runtime={document,Image,Path2D,console,structuredClone,window:{addEventListener(){}},
  matchMedia:()=>({matches:false,addEventListener(name,f){reduce=()=>{this.matches=true;f()}}}),
  IntersectionObserver:class {constructor(fn){observer=fn}observe(){}},
  requestAnimationFrame:f=>{raf=f;return 1},cancelAnimationFrame:()=>{raf=null}}
async function main(){
 vm.runInNewContext(script,runtime)
 await loaded
 assert.equal(nodes.play.textContent,'Pauza')
 const seek = i=>nodes.seek.oninput({target:{value:i}})
 const g=nodes.scene.getContext('2d')
 const sample=()=>Buffer.from(g.getImageData(160,115,1334,702).data)
 for(const rate of [1,.5,.25]){
   nodes.rate.onchange({target:{value:rate}})
   seek(0);nodes.play.click();raf(100);raf(180)
   assert.equal(nodes.time.textContent,(.08*rate).toFixed(2).replace('.',',')+' s')
 }
 seek(0);nodes.prev.click();assert.equal(nodes.seek.value,'359')
 nodes.next.click();assert.equal(nodes.seek.value,'0')
 seek(205);const phase=sample()
 nodes.next.click();nodes.prev.click();assert(sample().equals(phase))
 nodes.fx.click();assert(!sample().equals(phase))
 nodes.fx.click();assert(sample().equals(phase))
 for(const view of ['aegis','chronos','ember','hydra','field']){
   nodes.view.value=view;nodes.view.onchange()
   const at=sample()
   if(view!=='field')assert(!at.equals(phase))
   nodes.compare.click();assert.equal(raf,null);assert(!sample().equals(at))
   nodes.compare.click();assert.equal(raf,null);assert(sample().equals(at))
 }
 nodes.play.click()
 nodes.compare.click();assert.equal(raf,null)
 nodes.compare.click();assert.equal(typeof raf,'function')
 document.hidden=true;hidden();assert.equal(raf,null)
 observer([{isIntersecting:false}])
 document.hidden=false;hidden();assert.equal(raf,null)
 observer([{isIntersecting:true}]);assert.equal(typeof raf,'function')
 raf(99999);assert.equal(nodes.seek.value,'205')
 reduce();assert.equal(raf,null)
 console.log('Offline HTML in Node passed. Controls, five views, reference, reduced motion, visibility and pause.')
}
main().catch(e=>{console.error(e.message.slice(0,200),e.stack.slice(-320));process.exitCode=1})
