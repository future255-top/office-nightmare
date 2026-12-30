import {S,add,inter,path,stroke,linear,cos,sin,PI} from '../../../docs/simulations/a37-jewels.mjs'
import {count} from './spine.mjs'

const oval=(g,o,rx,ry,c,angle=0)=>{
 g.beginPath();g.ellipse(o[0],o[1],rx,ry,angle,0,2*PI);g.fillStyle=c;g.fill()
}
function ribbon(g,rows,a,b,c){
 path(g,[...rows.map(r=>r[a]),...rows.map(r=>r[b]).reverse()],c,c,.78)
}
const row=[-1,-.89,-.59,-.34,-.16,.08,.23,.55,.78,.9,1]
const hues=['#06142a','#122d4e','#1a4464','#0e394f','#03212c','#486b1d','#a3be39','#8da635','#59771e','#132917']
function surface(k){
 const {line,i}=k,dir=i===0?-1:1,mid=i===1
 const rows=[],outer=[]
 for(let j=0;j<=count;j++){
  const q=j/count
  const p=line[j],a=line[Math.max(0,j-3)],b=line[Math.min(count,j+3)]
  const u=(b[0]-a[0])*dir,v=b[1]-a[1]
  const alpha=Math.atan2(v,u)
  const nx=-dir*sin(alpha),ny=cos(alpha),taper=S(q,.15,1)
  const width=(mid?36:34)-taper*13-(mid?6:1)*k.lay
  // Offset each ring along the local normal. The innermost plates sit
  // deeper at the tight bend below the jaw.
  const at=d=>add(p,[nx*d*width,ny*d*width])
  outer.push({nx,ny,width,at})
  rows.push(row.map(r=>at(r)))
 }
 return {rows,outer}
}
export function neck(g,k){
 const {rows,outer}=surface(k)
 const light=linear(g,k.root[0],k.root[1],k.nape[0]-k.root[0],k.nape[1]-k.root[1],
  '#010c20','#062841','#0b3651','#1c4860','#04132b')
 // A solid core inside the rings also covers the two end sockets. It is
 // never faded out while the angles of the plates change.
 for(let j=0;j<=count;j++){
  const m=outer[j].width
  oval(g,k.line[j],m*.88,m*.88,'#041626')
 }
 // The reverse ends of the first plates flare underneath the breastplate
 // instead of terminating with a flat edge at the shoulder.
 const base=rows[0],root=k.root
 const dir=k.i===0?-1:1,mid=k.i===1
 const inside=add(root,mid?[-16,-12]:[-dir*41,2])
 const foot=add(inside,mid?[18,-14]:[dir*15,21])
 const cap=add(inside,mid?[11,22]:[dir*19,-24])
 path(g,[cap,base[0],base[10],foot,inside],linear(g,...inside,root[0]-inside[0],root[1]-inside[1],
   '#08212a','#1a3945','#0b3346'))
 path(g,[cap,base[0],base[3],inside],'#184457')
 path(g,[inside,base[4],base[5],foot],'#102d2c')
 const join=linear(g,...inside,root[0]-inside[0],root[1]-inside[1],'#152632','#2c4522','#607722','#abbb40')
 path(g,[inside,base[4],base[8],base[10],foot],join)
 path(g,[inside,base[5],base[7]],'#91a82d')
 ribbon(g,rows,0,10,light)
 for(let j=0;j<hues.length;j++)ribbon(g,rows,j,j+1,hues[j])
 for(let j=0;j<count;j+=2){
  const a=rows[j],b=rows[j+1],c=rows[j+2]
  const f=(j%6)/6
  path(g,[a[3],a[1],b[0],c[2],b[4]],'#102c42')
  path(g,[a[1],b[0],c[1],c[2],b[2]],f<.5?'#2a5974':'#224d6a')
  path(g,[a[1],c[2],b[2],a[3]],'#417497')
  path(g,[a[2],c[2],c[4]],'#144866')
  path(g,[a[4],b[3],c[4],b[5]],'#0b3034')
  stroke(g,[a[0],b[0],c[1]],'#7cbfc9',1.18)
  path(g,[a[7],c[7],c[6],b[5]],'#b2c944')
  path(g,[a[7],b[6],c[7],b[8]],j===0?'#99b236':'#c3d759')
  path(g,[a[9],c[8],b[7]],'#718e26')
  if(j)stroke(g,[a[5],a[6],a[8],a[9],a[10]],'#36410c',1.31)
  stroke(g,[a[4],b[5],c[5]],'#132b17',1.61)
  stroke(g,[a[10],b[10],c[10]],'#03151f',1.55)
 }
 // Small dorsal fins follow the tangent of their own ring.
 for(const j of [4,8,12]){
  const a=rows[j-2],b=rows[j],c=rows[j+1],m=outer[j]
  const v=(j===8?12:9)*(1-.53*k.lay)
  const tip=add(a[0],[-m.nx*v,-m.ny*v])
  path(g,[a[1],tip,b[0],c[3],b[2]],'#031928')
  path(g,[a[1],tip,b[0],b[2]],'#0f6560')
  path(g,[a[1],tip,b[0]],'#49b36e')
  stroke(g,[tip,b[0]],'#b7f5a1',1.17)
 }
 const shade=g.createLinearGradient(...k.root,...k.nape)
 shade.addColorStop(0,'#00071f93');shade.addColorStop(.52,'#03202e0c');shade.addColorStop(.91,'#01132435');shade.addColorStop(1,'#001721aa')
 ribbon(g,rows,0,10,shade)
 const dark=g.createRadialGradient(...inside,1,...inside,64)
 dark.addColorStop(0,'#000d1ef2');dark.addColorStop(.41,'#061322bf');dark.addColorStop(1,'#02162400')
 oval(g,inside,51,43,dark)
}
function chain(g,a,b,width,narrow,side,warm){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
 const vec=[side*dy/d,-side*dx/d]
 const ring=(t,w,r)=>add(inter(a,b,t),[vec[0]*w*r,vec[1]*w*r])
 const bands=[-1,-.67,-.16,.4,.79,1]
 const rows=[0,.28,.62,.87,1].map((t,j)=>bands.map(s=>ring(t,(width*(1-t)+narrow*t)*(1+.12*sin(PI*t)),s)))
 const colors=['#031325','#06242b','#0a4040','#1b5261','#386576']
 for(let j=0;j<5;j++)ribbon(g,rows,j,j+1,colors[j])
 for(let j=0;j<4;j++){
  const p=rows[j],q=rows[j+1],pt=inter(p[3],q[2],.54)
  path(g,[p[1],q[1],p[2]],'#0d3036')
  path(g,[p[4],pt,p[2]],'#125050')
  path(g,[p[4],q[3],pt],j%2?'#346773':'#225770')
  path(g,[q[4],q[3],p[4]],warm?'#656c56':'#427d8c')
  path(g,[p[4],q[5],q[4]],warm?'#ebbb7a':'#83c0c6')
  stroke(g,[p[5],q[5]],warm?'#ffebc1':'#9ae2f6',1.7)
 }
}
export function arm(g,{shoulder:a,elbow:b,paw:c,side,i}){
 oval(g,a,42,38,'#0a2833')
 chain(g,a,b,40,30,side,!i)
 oval(g,b,32,31,linear(g,b[0],b[1]-29,0,58,'#367781','#14535b','#062c37','#051321'))
 chain(g,b,c,31,20,side,!i)
 const joint=(x,y)=>add(b,[x*side,y])
 const rim=joint(1,-29),edge=joint(31,-13),base=joint(-7,25),inside=joint(-36,-2)
 path(g,[rim,edge,base,inside],linear(g,...rim,0,55,'#397a80','#0a4552','#051e2f'))
 path(g,[rim,joint(14,-7),inside],i?'#28647b':'#997d50')
 path(g,[rim,edge,joint(14,-7)],i?'#579ba8':'#d19759')
 path(g,[edge,base,joint(14,-7)],'#124655')
 path(g,[base,inside,joint(-5,12)],'#071928')
 stroke(g,[joint(-19,-18),rim,edge],i?'#9ae2f6':'#ffebc1',1.35)
 oval(g,c,29,12,'#071423')
}
// Mass below the decorated shoulders. This stays behind all three necks.
export function chest(g,c){
 const {heads,sternum:s,arms:[l,r]}=c
 const [a,b,d]=heads.map(v=>v.root)
 const [x,y]=s,h=c.bend
 const left=l.shoulder,right=r.shoulder
 const cap=[x-44,y-99-11*h],cap2=[x+49,y-99-14*h]
 const body=[l.elbow,left,add(a,[-26,-26]),cap,cap2,add(d,[19,-18]),right,r.elbow,
  [x+133,y-9],[x+61,y+3],[x-76,y+2],[x-135,y-9]]
 path(g,body,linear(g,x,y-134,0,137,'#143e4b','#112d31','#042131','#041324','#010e1b'))
 for(const [j,m] of [left,a,b,d,right].entries()){
  const pin=[x+(j-2)*44,y-4]
  path(g,[add(m,[-42,-2]),add(m,[22,-18]),add(pin,[24,-8]),pin,add(pin,[-28,-15])],j%2?'#092434':'#072033')
  path(g,[add(m,[2,-7]),add(pin,[23,-20]),add(pin,[-7,-31])],'#0f373a')
 }
 for(const v of [a,b,d])oval(g,v,42,36,'#0c2e38')
}
