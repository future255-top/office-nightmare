const fs=require('fs'),{loadImage,createCanvas,GlobalFonts}=require('@napi-rs/canvas'),{spawn}=require('child_process'),{once}=require('events')
const get=f=>fs.readFileSync(f,'utf8')
const source=['optics','watch','floor','timeline','type','dragon','key','fracture','rescue','film'].map(n=>get('hy/src/'+n+'.js')).join('\n')+'\n'+get('src/cuts.js')+'\n'+get('src/rescue21.js')
const {draw04,words04,freed21,wordsFree,draw,cast21,scripts}=new Function('createCanvas',source+'\nreturn {draw04,words04,freed21,wordsFree,draw,cast21,scripts}')(createCanvas)
GlobalFonts.registerFromPath('hy/art/font.ttf','OfficeObsidianFacets')
const id=process.argv[2],sample=process.argv.includes('sample'),i=+process.env.SLOT03,hero=cast21[i],is4=id.startsWith('04'),map=id==='map'
const W=1280,H=720,can=createCanvas(W,H),c=can.getContext('2d');c.scale(W/1672,H/941)
const len=is4?scripts[id].at(-1)[0]:map?4.125:8.5
;(async()=>{
let A={},imgs=is4?['clock']:map?['offices','offices_alt']:['vault','empty']
for(let n of imgs)A[n]=await loadImage('hy/art/'+n+'.png')
if(is4){
 for(let f of id==='04a'?'A':'BCD'){
  let im=await loadImage('ref/keeper'+f+'21.png')
  for(let n=0;n<4;n++){
    let frame=createCanvas(824,458)
    frame.getContext('2d').drawImage(im,-(n%2)*836-6,-(n>>1)*470-6);A[f+n]=frame
  }
 }
 if(id==='04b'){
  A.B1=await loadImage('ref/escape21.png')
  for(let f of ['vault','empty'])A[f]=await loadImage('hy/art/'+f+'.png')
 }
 words04(id)
}else if(!map){
 A.hero=await loadImage('dist/art/'+hero+'.webp')
 const cut=A.cut=createCanvas(A.hero.width,A.hero.height),g=cut.getContext('2d')
 g.drawImage(A.hero,0,0);g.globalCompositeOperation='destination-in'
 const grd=g.createLinearGradient(0,0,cut.width,0)
 for(let [x,a] of [[0,0],[.09,.57],[.166,1],[.86,1],[.93,.74],[1,0]])grd.addColorStop(x,'rgba(0,0,0,'+a+')')
 g.fillStyle=grd;g.fillRect(0,0,cut.width,cut.height);wordsFree(i)
}
let name=is4?id:map?'map'+i:hero
const frame=t=>{if(is4)draw04(c,A,t,id);else if(map)draw(c,A,t+132.25);else freed21(c,A,t,i)}
if(sample){
 let marks=is4?scripts[id].slice(0,-1).map((_,j)=>(_[0]+scripts[id][j+1][0])*.5):map?[1.65,3.2]:[.22,.93,2.44,5.7]
 for(let t of marks){frame(t);fs.writeFileSync('qa/'+name+'-'+String(Math.round(t*10)).padStart(3,0)+'.jpg',can.toBuffer('image/jpeg',91))}
 return
}
let args=['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','24','-i','-']
args.push('-i','assets/'+(map?'map':name)+'.wav')
args.push('-filter_threads','1','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','2','-preset','veryfast','-crf',map?'21':'18.7','-x264-params','keyint=60:ref=3:rc-lookahead=18','-c:a','aac','-b:a','160k','-movflags','+faststart','dist/film/'+name+'.mp4')
let f=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']}),end=once(f,'close')
for(let j=0;j<len*24;j++){frame(j/24);if(!f.stdin.write(Buffer.from(can.data())))await once(f.stdin,'drain')}
f.stdin.end();let [e]=await end;if(e)throw Error('encoder '+e);console.log(name,len)
})().catch(err=>{console.error(err);process.exit(1)})
