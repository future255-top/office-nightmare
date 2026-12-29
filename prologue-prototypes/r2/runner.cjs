const fs=require('fs'),vm=require('vm'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),{spawn}=require('child_process'),{once}=require('events');
GlobalFonts.registerFromPath('work/font.ttf','OfficeObsidianFacets');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf','PrologMono');
const canvas=createCanvas(1280,720),ctx=canvas.getContext('2d');ctx.scale(1280/1672,720/941);
const parts=[['render','prologue_s06',87,114,6],['shield','spelltest_r2',114,146,12],['origin','prologue_final',146,151.5,0],['cast','spelltest_s09_s10',151.5,178,9],['hope','prologue_s11',178,197,4],['twelve','prologue_s12',197,215,6],['end','prologue_final',215,240,5]];
(async()=>{for(const [id,d,a,b,n] of parts){
if(!process.argv.slice(2).includes(id))continue;
let src=fs.readFileSync('r2/'+id+'.js','utf8').replace(/const fade=t<\.18[^;]+;/,'const fade=0;').replace(/function drawText[\s\S]*?\nfunction (render|title)\(/,'function drawText(c,t){kinetic(c,t,words)}\nfunction $1(');
const cx={Math};vm.createContext(cx);vm.runInContext(src+'\n'+fs.readFileSync('r2/letters.js','utf8'),cx);
const imgs=await Promise.all(n?Array.from({length:n},(_,i)=>loadImage('work/'+d+'/shot_'+i+'.webp')):[loadImage('r2/origin.webp')]);
let ff,done;if(!process.env.TEST){ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-','-c:v','libx264','-threads','4','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','r2/'+id+'.mp4'],{stdio:['pipe','ignore','inherit']});done=once(ff,'close')}
for(let f=a*24;f<b*24;f++){
 if(!ff&&f%24!==12)continue;let t=f/24-a;
 if(id==='cast')t=t<2.5?t*1.6:t+1.5;
 if(id==='shield'&&t>=26)t=t<30?26+(t-26)*1.5:32+2*(t-30);
 cx.render(ctx,imgs,t);
 if(!ff)fs.writeFileSync('review/q'+Math.floor(f/24)+'.jpg',canvas.toBuffer('image/jpeg',86));
 else if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')
}if(ff){ff.stdin.end();console.log(id,await done)}
}})().catch(e=>{console.error(e);process.exit(1)});
