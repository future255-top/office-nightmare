const fs=require('fs'),vm=require('vm'),{spawn}=require('child_process'),{once}=require('events');
const {createCanvas,Image,GlobalFonts}=require('@napi-rs/canvas');
const root='work/test06',source='r3/opening.html';
const html=fs.readFileSync(source,'utf8');
let script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const out='r3/first.mp4';
const W=1672,H=941,OW=1280,OH=720,fps=24,duration=87;
const canvas=createCanvas(OW,OH),ctx=canvas.getContext('2d');
ctx.scale(OW/W,OH/H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
GlobalFonts.registerFromPath('work/font.ttf','OfficeObsidianFacets');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf','PrologMono');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf','PrologMono');
const el={};
let count=0;
class Img{constructor(){const image=new Image();Object.defineProperty(image,'src',{set(v){Object.getOwnPropertyDescriptor(Image.prototype,'src').set.call(image,Buffer.from(v.split(',')[1],'base64'));image.nid=count++}});return image}}
function element(id){return el[id]??={id,value:0,hidden:false,textContent:'',className:'',style:{setProperty(k,v){this[k]=v}},classList:{add(){},remove(){}},querySelector(){return element(id+'-p')},querySelectorAll(){return [element(id+'-frag1'),element(id+'-frag2')]},addEventListener(){},setAttribute(){},getContext(){return ctx},width:W,height:H,async requestFullscreen(){},currentTime:0,paused:true,async play(){this.paused=false},pause(){this.paused=true}}}
const clean=new Image();clean.src=fs.readFileSync('r3/clean.webp');
script=script.replace('34,39,44,49','34,38.7,45.75,49').replace('smooth(t/.85):1','smooth(t/1.76):1').replace('t>86.68?smooth((87-t)/.32):1','1').replace('motion*pushes[i]','motion*1.52*pushes[i]').replace('ctx.scale(zoom,zoom);ctx.drawImage(img,0,0,W,H);','ctx.scale(zoom,zoom);if(i===11){unplug(ctx,img,local);ctx.restore();return}ctx.drawImage(img,0,0,W,H);')+'\n'+fs.readFileSync('r3/plug.js','utf8');
const c={clean,document:{getElementById:element,querySelector:element,addEventListener(){},hidden:false,documentElement:{requestFullscreen:async()=>{}},exitFullscreen:async()=>{}},Image:Img,matchMedia:()=>({matches:false}),requestAnimationFrame:()=>{},setTimeout:()=>0,clearTimeout(){},Math,window:{}};
vm.createContext(c);vm.runInContext(script.replace("size+'px monospace'","size+'px PrologMono'"),c);const t=c.window.__test;
const spanText={},spanClass={},configs={};
for(const m of html.matchAll(/<span class="kinetic-word([^"]*)" data-word="([^"]+)">([^<]+)<\/span>/g)){spanClass[m[2]]=m[1].trim();spanText[m[2]]=m[3]}
spanText.chhned='HNEĎ!';spanClass.chhned='urgent';
for(const m of html.matchAll(/\.kinetic-word\[data-word="([^"]+)"\]\{left:([\d.]+)%;top:([\d.]+)%;font-size:([\d.]+)cqw/g))configs[m[1]]=m.slice(2).map(Number);
const colors={cool:'#e8f4ff',ember:'#ffe0be',aegis:'#d9ecf8',elixir:'#ecf0dd',aurora:'#fff2da',volt:'#e4ecfc',nexus:'#e2ebe9',chronos:'#dcf4ff',urgent:'#fff4ea',timejump:'#f1ddbc'};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function polygon(points){ctx.beginPath();for(let i=0;i<points.length;i++){let p=points[i];i?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.closePath()}
function wordText(w,ts){
 const age=ts-w.start,left=w.end-ts;if(age<0||left<=0)return;
 const cfg=configs[w.id],text=spanText[w.id];if(!cfg||!text)throw Error('Missing '+w.id);
 const [xp,yp,sz]=cfg,fsz=sz*W/100;
 const enter=smooth(age/.38),exit=smooth(left/.32),settle=1-Math.pow(1-clamp(age/.48,0,1),3),alpha=enter*exit;
 if(alpha<.001)return;
 const px=W/OW;const z=w.depth*(1-settle)-22*smooth(age/2),x=w.dx*(1-settle)-(1-exit)*18,y=w.dy*(1-settle)-(1-exit)*10;
 const r=w.rot*(.75+.25*settle),perspective=850/(850-z);
 ctx.save();ctx.globalAlpha=alpha;ctx.font='700 '+fsz+'px OfficeObsidianFacets';ctx.textBaseline='top';ctx.textAlign='left';
 const bounds=ctx.measureText(text),spacing=fsz*.025,tw=bounds.width+(text.length-1)*spacing,th=fsz*.96;
 // Reproduce the CSS 3D perspective/translate/scale/rotation with a screen-space projection.
 const ox=W*.50,oy=H*.40,cx=xp*W/100+tw/2+x*px,cy=yp*H/100+th/2+y*px;
 const scale=perspective*(1-.07*(1-exit));ctx.translate(ox+(cx-ox)*perspective,oy+(cy-oy)*perspective);ctx.rotate(r*Math.PI/180);ctx.scale(scale*Math.cos((w.id==='nie'?8:-7)*Math.PI/180),scale);
 ctx.translate(-tw/2,-th/2);
 ctx.fillStyle=colors[spanClass[w.id]]||'#ffedc9';
 ctx.shadowColor='#080a15d0';ctx.shadowBlur=fsz*.075;ctx.shadowOffsetX=fsz*.05;ctx.shadowOffsetY=fsz*.075;
 if(w.id==='chhned'){
   const burst=smooth(age/.20)*(1-.45*smooth((age-.9)/.75)),split=fsz*.075*burst;
   let off=0;
   for(const glyph of text){
    const gw=ctx.measureText(glyph).width,frag=glyph==='N'||glyph==='Ď';
    if(!frag){ctx.fillText(glyph,off,0)}else{
      // Legible central form plus the two diagonally fractured pieces.
      ctx.save();ctx.globalAlpha=alpha*(1-.9*burst);ctx.fillText(glyph,off,0);ctx.restore();
      ctx.save();ctx.globalAlpha=alpha*burst;ctx.translate(-split*.76,-split*.6);
      polygon([[off-2,-fsz*.2],[off+gw+2,-fsz*.2],[off+gw*.63,fsz*.45],[off-2,fsz*.70]]);ctx.clip();ctx.fillText(glyph,off,0);ctx.restore();
      ctx.save();ctx.globalAlpha=alpha*burst;ctx.translate(split,split*.36);
      polygon([[off-2,fsz*.70],[off+gw*.63,fsz*.45],[off+gw+2,-fsz*.2],[off+gw+2,fsz*1.25],[off-2,fsz*1.25]]);ctx.clip();ctx.fillText(glyph,off,0);ctx.restore();
    }
    off+=gw+spacing;
   }
 }else{
   // Native letter spacing where the renderer supports it; preserve actual approved font/kerning.
   if('letterSpacing' in ctx)ctx.letterSpacing=spacing+'px';
   let offset=0;
   for(const [j,g] of [...text].entries()){let a=smooth((age-j*.012)/.26), pulse=Math.sin(Math.PI*smooth((age-j*.021)/.52)),scale=1+.13*pulse;ctx.save();ctx.globalAlpha*=a;ctx.translate(offset,(1-a)*10-pulse*fsz*.052);ctx.rotate(.052*pulse*(j%2?1:-1));ctx.scale(scale,scale);ctx.fillText(g,0,0);ctx.restore();offset+=ctx.measureText(g).width;}
 }
 ctx.restore();
}
(async()=>{
 await clean.decode();await Promise.all(t.imgs.map(i=>i.decode()));
 if(t.imgs.length!==17||t.words.length!==47||Object.keys(configs).length!==47)throw Error('Asset count mismatch');
 
const edit={autoto:[34.05,38.53,41,7,3.05],aukrat:[34.61,38.53,47,15,4.0],aupat:[35.17,38.53,41,23,3.25],aupor:[35.91,38.53,41,31,4.3],vtime:[38.82,41.45,22,10,4.0],vtak:[41.47,44.1,14,7,3.2],vdame:[42.08,44.1,21,15,3.55],vjednu:[42.72,44.1,27,23,3.7],vpor:[43.98,45.65,19,14,5.5],nexus1:[45.86,48.76,10,19,4.6],nexus2:[46.47,48.76,7,30,4.55]};
for(let w of t.words)if(edit[w.id]){let [a,b,...p]=edit[w.id];w.start=a;w.end=b;configs[w.id]=p;w.depth=80}
function draw(ts){t.render(ts);if(ts>=38.7&&ts<41.55){ctx.fillStyle='rgba(6,5,12,'+(.35*smooth((ts-38.7)/.24)*smooth((41.55-ts)/.36))+')';ctx.fillRect(0,0,W,H)}for(let w of t.words)wordText(w,ts)}
if(process.argv[2]==='test'){for(let t of [37,40,43.45,45,47.6,60.15,61.52,63.8]){draw(t);fs.writeFileSync('review/first'+t+'.jpg',canvas.toBuffer('image/jpeg',90))}return}
const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-','-c:v','libx264','-threads','4','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out],{stdio:['pipe','ignore','inherit']});const done=once(ff,'close');
for(let i=0;i<2088;i++){draw(i/24);if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')}ff.stdin.end();console.log(await done)
})().catch(e=>{console.error(e);process.exit(1)});
