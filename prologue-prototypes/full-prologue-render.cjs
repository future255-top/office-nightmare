const fs=require('fs'),vm=require('vm'),{spawn}=require('child_process'),{once}=require('events');
const {createCanvas,Image,GlobalFonts}=require('@napi-rs/canvas');
const W=1672,H=941,OW=1280,OH=720,fps=24,ROOT='work',out='/mnt/data/Office_Nightmares_Prolog_Komplet.mp4';
GlobalFonts.registerFromPath('work/font.ttf','OfficeObsidianFacets');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf','PrologMono');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf','PrologMono');
const canvas=createCanvas(OW,OH),ctx=canvas.getContext('2d');ctx.scale(OW/W,OH/H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
const segments=[['prologue_s06',87,27,6],['spelltest_r2',114,36,12],['spelltest_s09_s10',150,28,9],['prologue_s11',178,19,4],['prologue_s12',197,18,6],['prologue_final',215,25,5]];
async function load(dir,count,ending=false){
 const path=ROOT+'/'+dir,source=fs.readFileSync(path+'/render.js','utf8');
 // Standalone test fades are disabled at joins; only the real ending retains its fade.
 const code=(ending?source:source.replace(/const fade=t<\.18\?[^;]+;/g,'const fade=0;'))+'\n;globalThis.render=render;';
 const cx={Math};vm.createContext(cx);vm.runInContext(code,cx);
 const imgs=await Promise.all(Array.from({length:count},async(_,i)=>{const a=new Image();a.src=fs.readFileSync(path+'/shot_'+i+'.webp');await a.decode();return a}));
 return {render:cx.render,imgs};
}
async function preview(dir,count,times){
 const {render,imgs}=await load(dir,count,dir==='prologue_final');
 for(const t of times){render(ctx,imgs,t);fs.writeFileSync(ROOT+'/'+dir+'/preview_'+t+'.jpg',canvas.toBuffer('image/jpeg',90));}
}
async function main(){
 if(process.argv[2]==='--preview'){await preview(process.argv[3],+process.argv[4],process.argv.slice(5).map(Number));return;}
 if(process.argv[2]==='--ending'){
 const {render,imgs}=await load('prologue_final',5,true);
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-video_size',OW+'x'+OH,'-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','2200k','-bufsize','4400k','-pix_fmt','yuv420p','-profile:v','main','-level','3.1','-t','25',ROOT+'/prologue_final/ending25.mp4'],{stdio:['pipe','ignore','inherit']});
 const done=once(ff,'close');for(let i=0;i<25*fps;i++){render(ctx,imgs,i/fps);if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain');}ff.stdin.end();const [status]=await done;if(status)throw Error('Ending failed '+status);return;
 }
 const start=Date.now();const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-video_size',OW+'x'+OH,'-framerate',String(fps),'-i','pipe:0','-i','source/Office_Nightmares_Prolog_V1.mp3','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','2200k','-bufsize','4400k','-pix_fmt','yuv420p','-profile:v','main','-level','3.1','-c:a','aac','-b:a','192k','-ar','44100','-ac','2','-t','240','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']});
 const finished=once(ff,'close');async function push(b){if(!ff.stdin.write(b))await once(ff.stdin,'drain')}
 // Preserve the approved 0–87 s sequence; decode exactly 2088 frames without its cropped audio.
 const de=spawn('ffmpeg',['-hide_banner','-loglevel','error','-i','/mnt/data/Office_Nightmares_Prolog_WhatsApp.mp4','-map','0:v:0','-an','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{stdio:['ignore','pipe','inherit']});
 const deDone=once(de,'close');let bytes=0;
 for await(const b of de.stdout){bytes+=b.length;await push(b)}
 const [dc]=await deDone;if(dc||bytes!==87*fps*OW*OH*4)throw Error('First sequence frame count mismatch: '+bytes);
 console.log('87 / 240 s: approved opening');
 for(const [dir,from,duration,count] of segments){
 const {render,imgs}=await load(dir,count,dir==='prologue_final');
 for(let i=0;i<duration*fps;i++){render(ctx,imgs,i/fps);await push(canvas.data());if(i%240===0)console.log((from+i/fps)+' / 240 s; '+Math.round((Date.now()-start)/1000)+'s elapsed')}
 console.log((from+duration)+' / 240 s: '+dir+' complete');
 }
 ff.stdin.end();const [code]=await finished;if(code)throw Error('ffmpeg failed '+code);console.log(out,fs.statSync(out).size);
}
main().catch(e=>{console.error(e);process.exit(1)});
