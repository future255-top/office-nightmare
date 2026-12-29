import {portal} from './portal.mjs';
// Private build input. Do not commit the embedded soundtrack or illustrations.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const source=readFileSync(process.argv[2],'utf8');
if(createHash('sha256').update(source).digest('hex')!=='0ac8164693eb00b1db5bb8c515ecb0807c813a5b2f4589db9ff3d1f961f28652')throw Error('Expected approved Prva_zachrana_R2.html');
mkdirSync('public/story02',{recursive:true});
const frames=source.match(/"menuR6": "data:image\/webp;base64,([^"]+)"/)[1];
writeFileSync('public/story02/frames.webp',Buffer.from(frames,'base64'));
const embedded=source.replace(/function confirmChoice\(\).*$/m,`function confirmChoice(){
 if(mode!=='pick'||!roster.includes(selected))return;
 if(!parent.storyBridge.choose(selected)){ $('note').textContent='Výber sa nepodarilo uložiť. Skús to znova.';return }
 saved=selected;change('outro')
}`).replace(/try\{let v=JSON.parse\(localStorage.*$/m,'')
.replace(/\$\('full'\).onclick=.*$/m,"$('full').onclick=()=>parent.storyBridge.full()")
.replace(/ if\(shot==='hall'&&mode==='outro'\).*$/m,' ('+portal.toString()+')(c,glow,ease,t,reduce,mode,shot);')
.replace("'Po víťazstve sa k tímu pridá '+name+'.'", "(name==='Elixir'?'Po víťazstve sa k tímu pridá Elixir.':name+' · Výber sa uloží. Bojová verzia zatiaľ nie je dostupná.')")
.replace("if(e.key==='Escape'&&mode==='pick')change('menu');","")
.replace("change('menu');requestAnimationFrame(tick);",`
$('replay').textContent='Do boja';
$('replay').onclick=()=>parent.storyBridge.fight();
$('home').onclick=()=>parent.storyBridge.home();
$('done').querySelector('p').innerHTML='Do boja vstúpia Chronos, Aegis a Ember.<br>Po víťazstve oslobodíme';
window.beginStory=(volume,target)=>{
 for(const t of Object.values(audio))t.volume*=volume;
 saved=target||'';change(saved?'done':'intro');requestAnimationFrame(tick);
};
document.addEventListener('pointerup',()=>parent.storyBridge.restore(),true);
`);
writeFileSync('public/story02/index.html',embedded);
