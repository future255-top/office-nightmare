import {prepare} from './layers.js'
import {clock} from './loop.js'
import {scene} from './scene.js'
import {W,H} from '../a01/cuts.js'
const $=id=>document.getElementById(id)
const load=async src=>{const img=new Image();img.src=src;await img.decode();return img}
const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
const views={field:[0,0,W,H],aegis:[194,284,484,272],chronos:[571,276,512,288],ember:[978,292,484,272],hydra:[441,79,786,442]}
async function setup(){
 const [art,office]=await Promise.all([load('ART_SOURCE'),load('OFFICE_SOURCE')])
 const layers=prepare({art,office,make,Path:Path2D}),draw=scene(layers)
 const canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false})
 const buffer=make(W,H),g=buffer.getContext('2d',{alpha:false})
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let fx=true,compare=false
 const paint=(time,playing)=>{
   const view=$('view').value
   const frame=views[view]
   if(compare)ctx.drawImage(art,...frame,0,0,W,H)
   else if(view==='field')draw(ctx,time,fx)
   else{
     draw(g,time,fx);ctx.drawImage(buffer,...frame,0,0,W,H)
   }
   $('time').textContent=time.toFixed(2).replace('.',',')+' s'
   $('seek').value=String(Math.round(time*30))
   $('play').textContent=playing?'Pauza':'Prehrať'
   $('fx').setAttribute('aria-pressed',String(fx))
   $('fx').textContent=fx?'Kúzla zap.':'Kúzla vyp.'
   $('compare').setAttribute('aria-pressed',String(compare))
   $('compare').textContent=compare?'Späť na A2':'Predloha'
   for(let id of ['play','seek','prev','next','rate','fx'])$(id).disabled=compare
 }
 const loop=clock({paint,playing:!reduce.matches,request:fn=>requestAnimationFrame(fn),cancel:id=>cancelAnimationFrame(id)})
 const reference=()=>{compare=!compare;loop.pause(compare)}
 $('play').onclick=()=>loop.toggle()
 canvas.onclick=()=>compare?reference():loop.toggle()
 $('prev').onclick=()=>loop.step(-1)
 $('next').onclick=()=>loop.step(1)
 $('seek').oninput=e=>loop.seek(Number(e.target.value)/30)
 $('rate').onchange=e=>loop.speed(Number(e.target.value))
 $('fx').onclick=()=>{fx=!fx;loop.refresh()}
 $('compare').onclick=reference
 $('view').onchange=loop.refresh
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}}
 if(!document.fullscreenEnabled)$('full').hidden=true
 document.onkeydown=e=>{
   if(e.target.matches('input,button,select')||compare)return
   if(e.key===' '){e.preventDefault();loop.toggle()}
   if(e.key==='ArrowRight')loop.step(1)
   if(e.key==='ArrowLeft')loop.step(-1)
 }
 document.addEventListener('visibilitychange',()=>loop.visible(!document.hidden))
 window.addEventListener('pagehide',()=>loop.visible(false))
 window.addEventListener('pageshow',()=>loop.visible(!document.hidden))
 if(typeof IntersectionObserver!=='undefined'){
   const observer=new IntersectionObserver(items=>loop.inView(items[items.length-1].isIntersecting))
   observer.observe(canvas)
 }
 reduce.addEventListener?.('change',()=>{if(reduce.matches)loop.seek(loop.time)})
 loop.visible(!document.hidden)
 $('loading').remove()
}
setup().catch(e=>{$('loading').textContent='Načítanie scény zlyhalo. '+e.message})
