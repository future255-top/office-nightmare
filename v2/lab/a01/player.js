import {stage} from './stage.js'
import {createScene} from './render.js'
import {end} from './pose.js'
const $=id=>document.getElementById(id)
const load=async src=>{const img=new Image();img.src=src;await img.decode();return img}
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
async function run(){
 const [art,office]=await Promise.all([load('ART_SOURCE'),load('OFFICE_SOURCE')])
 const layers=stage({art,office,make,Path:Path2D}), render=createScene(layers)
 const canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false})
 let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,fx=true
 let last=0,id=0
 function paint(){
   render(ctx,time,fx)
   $('time').textContent=time.toFixed(2).replace('.',',')+' s'
   $('seek').value=Math.round(time*30)
   $('play').textContent=playing?'Pauza':time>=end?'Znova':'Prehrať'
   $('fx').setAttribute('aria-pressed',String(fx));$('fx').textContent=fx?'Kúzla zap.':'Kúzla vyp.'
 }
 function go(){
   cancelAnimationFrame(id);last=0;paint()
   if(playing&&!document.hidden)id=requestAnimationFrame(frame)
 }
 function frame(now){
   if(last)time=Math.min(end,time+Math.min(100,now-last)/1000*Number($('rate').value))
   last=now
   if(time>=end){
    if($('loop').checked)time=0
    else playing=false
   }
   paint();if(playing)id=requestAnimationFrame(frame)
 }
 function toggle(){if(time>=end)time=0;playing=!playing;go()}
 function seek(i){playing=false;time=Math.max(0,Math.min(end,i/30));go()}
 $('play').onclick=toggle
 $('again').onclick=()=>{time=0;playing=true;go()}
 $('seek').oninput=e=>seek(Number(e.target.value))
 $('prev').onclick=()=>seek(Math.round(time*30)-1)
 $('next').onclick=()=>seek(Math.round(time*30)+1)
 $('fx').onclick=()=>{fx=!fx;go()}
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}}
 if(!document.fullscreenEnabled)$('full').hidden=true
 canvas.onclick=toggle
 document.addEventListener('visibilitychange',go)
 document.onkeydown=e=>{
   if(e.target.matches('input,button,select'))return
   if(e.key===' '){e.preventDefault();toggle()}
   if(e.key==='ArrowRight')$('next').click()
   if(e.key==='ArrowLeft')$('prev').click()
 }
 $('loading').remove();go()
}
run().catch(e=>{$('loading').textContent='Načítanie scény zlyhalo. '+e.message})
