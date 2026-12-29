import {pt} from './cuts.js'
import {add,smooth,tau} from './pose.js'
function place(c,draw,[u,v],[x,y],angle=0){
 c.save();c.translate(x,y);c.rotate(angle)
   c.translate(-u,-v);draw(c);c.restore()
}
function oval(c,x,y,rx,ry,angle,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fill()
}
export function actors(layers){
 const {man:m,dragon:d}=layers
 const cuff=layers.layer('M752 407Q758 417 779 412L776 423Q757 431 749 418Q746 412 752 407Z')
 const sleeve=layers.layer('M800 390L795 379L783 378L761 399Q751 400 753 408L759 417L773 417Z')
 const palm=layers.layer('M884 423Q888 411 895 414L895 418Q902 419 911 416Q908 430 894 434L884 434Z')
 const lowerLegs=layers.layer('M745 486L749 484L777 503L761 540L753 546L759 552L760 567L735 569L711 568L711 559L716 544L727 531L720 525L730 513ZM839 499L877 485L892 525L899 539L892 541Q905 556 910 555L921 559L922 575L861 575L862 552L856 554L850 535Z')
 const hip=layers.layer('M782 435L770 449L767 458L748 485L745 487L741 494L772 514L805 475L842 505L846 517L880 493L878 485L845 453L827 438Z')
 function rearArm(c,p){
   const [x,y]=p.farElbow,[a,b]=p.farHand
   const u=a-x,v=b-y,len=Math.hypot(u,v)
   // The wrist and hand are on the far side of the rolled cuff.
   // As the wrist passes behind the elbow the cuff hides the foreshortened hand.
   const angle=Math.atan2(-v,-u)
   const turned=smooth(p.expose,.05,.22)
   if(turned<1){
     c.save();c.globalAlpha=1-turned
     oval(c,x+9,y+8,12,9,.34,"#b0461d");oval(c,x+10,y+7,10,8,.35,"#e07732")
     c.restore()
   }
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=smooth(len,3,11)
   const f=c.createLinearGradient(0,-8,0,9)
   f.addColorStop(0,'#ffdea6');f.addColorStop(.28,'#ffae63');f.addColorStop(.7,'#eb792f');f.addColorStop(1,'#b0411c')
   c.fillStyle=f;c.beginPath();c.moveTo(2,-9);c.lineTo(2,9);c.lineTo(-len*.48,8)
   c.lineTo(-len+4,5);c.lineTo(-len+5,-5);c.closePath();c.fill()
   c.fillStyle='#ffcb85';c.beginPath();c.moveTo(0,-8);c.lineTo(-len+4,-5);c.lineTo(0,-3);c.fill()
   c.restore()
   c.save();c.translate(a,b);c.rotate(.17+.16*p.expose+.39*p.lift+.76*Math.sin(Math.PI*p.expose));c.scale(-.89,.89)
   c.translate(-898,-427);palm(c);c.restore()
   oval(c,x,y,11,9,p.rear,"#532819")
   place(c,sleeve,pt.left,p.other,p.rear)
   place(c,cuff,pt.farElbow,p.farElbow,p.rear)
 }
 function man(c,p){
   lowerLegs(c)
   // Small weight shift. The thighs overlap the anchored calves at the knees.
   place(c,hip,pt.belt,p.belt)
   c.save();c.translate(p.belt[0]-808,p.belt[1]-436)
   // Reverse side of the swinging watch, hidden in the reference.
   c.fillStyle='#241e29';c.beginPath();c.moveTo(816,444);c.lineTo(834,444);c.lineTo(847,472);c.lineTo(832,482);c.lineTo(815,472);c.fill()
   c.restore()
   rearArm(c,p)
   c.save();c.translate(...p.base);c.rotate(p.lean)
   oval(c,0,-1,28,5,.06,'#281515');oval(c,5,-67,12,8,0,'#753522')
   c.restore()
   place(c,m.head,pt.head,p.head,p.tilt)
   place(c,m.torso,pt.belt,p.base,p.lean)
   place(c,m.charm,pt.charm,add(p.base,[19,3]),p.swing)
   oval(c,...p.shoulder,10,11,p.upper,'#613727')
   place(c,m.arm,pt.right,p.shoulder,p.upper)
   oval(c,...p.elbow,10,11,p.lower,'#3e201b')
   place(c,m.fore,pt.elbow,p.elbow,p.lower)
 }
 function dragon(c,p){
   d.tail(c)
   for(let i=0;i<2;i++){
     const w=pt.wings[i];place(c,i?d.wingR:d.wingL,w,w,p.wings[i])
   }
   d.legs(c)
   // Underpaint the joint that is normally occluded by Chronos.
   c.save();c.translate(...p.chest)
   oval(c,809,300,30,33,0,'#0e2422')
   c.fillStyle='#133432';c.beginPath();c.moveTo(779,312);c.lineTo(815,311);c.lineTo(790,342);c.fill()
   c.restore()
   for(let i of [1,0,2]){
     const n=pt.necks[i]
     place(c,[d.neckL,d.neckC,d.neckR][i],n,add(n,[p.chest[0],p.chest[1]*(i===1?.18:.72)]),p.necks[i])
   }
   place(c,d.chest,pt.crest,p.crest)
 }
 return {man,dragon}
}
