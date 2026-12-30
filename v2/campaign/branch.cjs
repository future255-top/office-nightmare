// Join the approved original 02 R4 (private input) to the game. It still renders the
// chosen point during the movie. Only the parent can commit the rescue or a win.
const fs=require('fs')
let s=fs.readFileSync(process.argv[2],'utf8')
function replace(a,b){
 if(!s.includes(a))throw Error('Missing 02 token '+a.slice(0,20))
 s=s.replace(a,()=>b)
}
replace("let selected='',phase='menu'",`const options=new URLSearchParams(location.hash.slice(1)),volume=Math.max(0,Math.min(1,Number(options.get('volume')??.8)));
const send=(kind,value)=>parent.postMessage({kind,value,source:'office02'},'*')
const lockedChoice=options.get('hero'),repeatChoice=options.get('replay')==='yes'
let selected='',phase='menu'`)
replace("track.volume=1;","track.volume=volume;")
replace("track.volume=1-ease((d-0.18)/1.31)","track.volume=volume*(1-ease((d-0.18)/1.31))")
replace("track.muted=muted","track.muted=muted")
replace("if(id==='done'){$('saved').textContent=cast[focused].toUpperCase()}",
 "if(id==='done'){send('done',selected);return} if(id==='pick'){send('pick');if(repeatChoice&&cast.includes(lockedChoice)){choose(lockedChoice);sceneAt=performance.now();confirmChoice();return}}")
replace("locked=true;focused=cast.indexOf(selected);","locked=true;focused=cast.indexOf(selected);send('chosen',selected);")
replace("if(e.key==='Escape'&&phase==='pick')startPart('menu');","if(e.key==='Escape')send('back');")
replace("if(!document.fullscreenEnabled)$('full').hidden=true;","$('full').onclick=()=>send('full');$('leave').onclick=()=>send('back');")
replace('<nav>', '<nav><button class="always" id="leave">Späť</button>')
replace("ready=true;$('start').disabled",`ready=true;
muted=volume===0;$('sound').textContent=muted?'Zvuk vyp.':'Zvuk zap.';
if(!repeatChoice&&cast.includes(lockedChoice)){
 choose(lockedChoice);focused=cast.indexOf(lockedChoice);startPart('outro')
}else startPart(options.has('pick')&&!repeatChoice?'pick':'intro');
send('ready');
$('start').disabled`)
replace("clockMode=true;sceneAt=performance.now()",`clockMode=true;sceneAt=performance.now();$('sound').textContent='Zapnúť zvuk'`)
replace("$('sound').onclick=()=>{muted=!muted;",`$('sound').onclick=()=>{if(clockMode&&track){let at=paused?offset:offset+(performance.now()-sceneAt)/1000;clockMode=false;track.currentTime=at;muted=false;if(!paused)playSound()}else muted=!muted;`)
replace("track.volume=volume;", "track.volume=volume||1;")
replace("console.error(e)","send('error');console.error(e)")
replace("Načítavam…","Načítavam…")
replace('</style>',`#stage[data-mode=menu] #menu>*:not(p),#stage #done{display:none!important}
nav button{font:600 1.35cqw Arial,sans-serif; padding:.7cqw 1cqw;margin-left:.4cqw;border:1px solid #9a814a99;background:#041020ad;color:#fff4d5}
nav button:focus-visible{outline:2px solid gold}
#stage #list .hero{filter:none}
#stage #list .hero[aria-pressed=true]{filter:drop-shadow(0 0 .92cqw #ffa131)}
</style>`)
replace('Po víťazstve sa k tímu pridá ','Cieľ záchrany po víťazstve · ')
replace('Tento náhľad nemení uloženú hru.','')
fs.writeFileSync(process.argv[3],s)
