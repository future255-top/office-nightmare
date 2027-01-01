import {render,png} from './share.mjs'
import {code} from './catalog.mjs'
const sample={mode:'free',boss:'keeper',difficulty:'Pracovný deň',team:['chronos','aegis','ember'],
  turns:9,losses:1,outcome:'win',title:'Nočná zmena',achievements:Array.from({length:18},(_,i)=>code('ACH',i+1))}
const canvas=document.querySelector('canvas'),format=document.querySelector('#format')
const draw=()=>render(canvas,sample,Number(format.value))
format.onchange=draw
draw()
document.querySelector('#save').onclick=async()=>{
 try{
   const blob=await png(canvas)
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download='Office-Nightmares-'+canvas.height+'.png'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch{document.querySelector('output').textContent='Export sa nepodaril.'}
}
