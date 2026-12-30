// One transparent plate per renderer. Paint a foreshortened chart ring
// with an etched cell grid and a faceted compass around its perimeter.
export function targetPlate(make){
 const c=make(824,148),g=c.getContext('2d')
 g.translate(412,74)
 const tau=2*Math.PI
 const point=(a,r)=>[r*Math.cos(a),r*.146*Math.sin(a)]
 function line(points,ink,w){
  g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  g.strokeStyle=ink;g.lineWidth=w;g.stroke()
 }
 function polygon(points,ink){
  g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  g.closePath();g.fillStyle=ink;g.fill()
 }
 function arc(r,ink,width,a=0,b=tau){
  g.beginPath();g.ellipse(0,0,r,r*.146,0,a,b)
  g.lineWidth=width;g.strokeStyle=ink;g.stroke()
 }
 g.save()
 g.scale(1,.146)
 const wash=g.createRadialGradient(0,0,110,0,0,386)
 for(const [n,v] of [[0,'#05914000'],[.56,'#05734440'],[.72,'#013729a7'],[.9,'#16e76956'],[1,'#08dd6200']])wash.addColorStop(n,v)
 g.fillStyle=wash;g.fillRect(-390,-390,780,780)
 g.beginPath();g.arc(0,0,272,0,tau);g.clip()
 for(let n=-6;n<=6;n++){
  line([[n*42,-278],[n*42,278]],'#77ff922f',1.8)
  line([[-278,n*42],[278,n*42]],'#7cff9630',5)
 }
 g.restore()
 for(const [r,ink,w] of [[352,'#0aff5230',15],[352,'#00fa6c66',8],[352,'#9bff91',3.3],[352,'#edffb5',1],[341,'#52f36b',1.3],[281,'#11b452cc',3],[281,'#a6ff9e',1],[259,'#68ff945f',1]])arc(r,ink,w)
 for(let i=0;i<80;i++){
  const a=i*tau/80
  if(i%5===0){
   const [x,y]=point(a,310),wide=i%20===0
   const w=wide?19:10,h=wide?10:5
   polygon([[x-w-4,y],[x,y-h-2],[x+w+4,y],[x,y+h+2]],'#062f2e')
   polygon([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],'#64ff76')
   polygon([[x-w,y],[x,y-h],[x+4,y]],'#f5ffe6')
   polygon([[x-w,y],[x,y+h],[x+5,y]],'#10bf55')
   polygon([[x-4,y],[x,y-3],[x+4,y],[x,y+3]],'#ebffb7')
   arc(368,'#51ff91ab',1.6,a+.061,a+tau/16-.061)
  }else{
   line([point(a,i%5===2||i%5===3?291:300),point(a,330)],'#a0ffa9b8',1.9)
  }
 }
 for(const sign of [-1,1]){
  const x=sign*355
  polygon([[x-sign*16,0],[x+sign*3,-9],[x+sign*47,0],[x+sign*3,9]],'#36fe5f')
  polygon([[x-sign*8,0],[x+sign*6,-5],[x+sign*42,0],[x+sign*6,5]],'#ecffac')
 }
 return c
}
