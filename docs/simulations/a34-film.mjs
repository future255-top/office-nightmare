import {createRequire} from 'node:module'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {make} from './a34-scene.mjs'
import {hit,release} from './a34-action.mjs'
import {glass} from './a34-glass.mjs'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {painter} from './k2-board.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const out=process.argv[2],preview=process.argv.includes('--preview')
mkdirSync(out,{recursive:true})
const canvas=createCanvas(1672,942),g=canvas.getContext('2d')
const {draw,tests,set}=await make()
function caption(g,a,t,detail){
 const {oct,crown,text,vert,diamond}=painter(g,'ruby')
 const name='Časová ozvena '+(a.rank===2?'II':'I')
 const done=t>a.hits.at(-1).at+.24
 const order={dv:'1. Úder štítom   2. Validácia dát',vd:'1. Validácia dát   2. Úder štítom',d:'Úder štítom do štítu Hydry',a:'Po Absolútnej hodnote'}[a.sequence]
 const summary=a.ward?a.blocked+' do štítu a '+a.total+' do HP':'Spolu za ťah '+a.teamLoss+' HP'
 const info=detail?(t<release?'Nabíjanie':t<hit?'Spojenie ozvien':a.echo&&t>=a.echo?'Presný súčet   +1':'Zásah za '+a.raw+' HP'):done?summary:'Útok '+a.base+'  +  '+a.bonus+'  =  '+a.raw
 const w=detail?405:454,h=detail?103:143
 g.save();g.translate(detail?52:32,detail?805:108)
 g.shadowColor='#080a19';g.shadowBlur=14
 oct(0,0,w,h,16,vert(0,h,'#612429ef','#210e1ef8','#100d20f7','#030817f6'),crown(0,w),2.6)
 g.shadowBlur=0
 oct(5,5,w-10,h-10,13,null,'#d784417a',1)
 glass(g,[detail?47:44,detail?h/2:33],detail?.51:.32,0,-.17,.085,.38,a.rank)
 const x=detail?(w+78)/2:w/2,tw=detail?w-106:w-28
 text(name,detail?x:x+15,31,34,'#ffe19f',w-110,true,.6)
 if(!detail)text(order,x,72,25,'#fff6e2',tw,false)
 text(info,x,h-32,detail?26:29,done&&!detail?'#ffcd72':'#ffe6b7',tw,false)
 diamond(w,h/2,5,'#ffdf84')
 g.restore()
}
function frame(a,t,detail=false){
 g.save()
 if(detail){
  const progress=S(t,.72,1.15)
  const z=2.06-.18*progress+.095*S(t,1.41,1.9)
  g.translate(836,471);g.scale(z,z);g.translate(-810-78*progress,-306-14*progress)
 }
 draw(g,a,t)
 g.restore()
 if(!detail)g.drawImage(canvas,0,940,1672,1,0,941,1672,1)
 caption(g,a,t,detail)
}
if(preview){
 const still=createCanvas(1672,941)
 for(const [name,index,t] of [['glass',1,.615],['impact',1,1.25]]){
  draw(still.getContext('2d'),tests[index],t)
  writeFileSync(out+'/a34-'+name+'.webp',still.toBuffer('image/webp',89))
 }
 writeFileSync(out+'/a34-card.webp',set.echo.get('2-5').get('B').toBuffer('image/webp',95))
 for(const index of [0,1,2,3,4]){
  for(const t of [-.32,.31,.59,.78,1.02,1.24,1.4,1.66,1.83,2.4]){
   frame(tests[index===4?1:index],t,index===4)
   writeFileSync(out+'/f'+index+'-'+Math.round(t*1000)+'.jpg',canvas.toBuffer('image/jpeg',96))
  }
 }
}else{
 // Two orders of the same deal, a shielded target, rank II and a slow replay.
 for(const [index,n,start,hz] of [[0,270,-1.4,60],[1,270,-1.4,60],[2,252,-1.35,60],[3,252,-1.35,60],[1,336,-.08,144]]){
  for(let i=0;i<n;i++){
   const t=start+i/hz
   frame(tests[index],t,hz!==60)
   const f=.94*(1-(index?S(i,0,8):1)*S(n-1-i,0,8))
   if(f>.001){g.fillStyle='rgba(2,6,18,'+f+')';g.fillRect(0,0,1672,942)}
   const raw=Buffer.from(g.getImageData(0,0,1672,942).data.buffer)
   if(!process.stdout.write(raw))await once(process.stdout,'drain')
  }
 }
}
