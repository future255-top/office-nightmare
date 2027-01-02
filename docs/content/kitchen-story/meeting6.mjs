import {admit} from './journal5.mjs'
const line=(speaker,text)=>({speaker,text})
const note=text=>line('record',text)
const intro=[
 note('Desať prázdnych stoličiek sa prisunie k stolu. Na stene svieti výsledok hlasovania. Za 10, proti 0.'),
 line('aegis','Na nič také si nespomínam.'),
 line('puppeteer','Nikto nevzniesol námietku.'),
 line('ember','Nikto sa nás na nič nepýtal.'),
 line('puppeteer','Koľkokrát ste počas svojho života sedeli v tejto miestnosti, nesúhlasili a napriek tomu zostali ticho?')]
export function meetingStory(s,x){
 const {event:e}=x
 if(e.phase==='meetingOpening'&&e.from==='room2'&&e.rescued.length===6&&e.present.length===9)
  admit(s,e,{id:'11a',film:'11a',kind:'story',lines:intro})
}
