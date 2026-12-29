function unplug(c,img,t){
 const pull=smooth((t-.34)/.93),settle=smooth((t-1.27)/.49),lift=smooth((t-1.76)/2.3);
 const dx=396-543*pull+24*settle-36*lift,dy=-42+54*pull-15*settle-42*lift,angle=.038*pull-.065*lift;
 let cam=1.48-.37*pull-.065*lift;c.translate(1420,545);c.scale(cam,cam);c.translate(-1420,-545);
 c.drawImage(clean,0,0,W,H);
 c.save();c.translate(dx+800,dy+610);c.rotate(angle);c.translate(-800,-610);
 c.lineCap='round';for(let [width,col,off] of [[47,'#060810',0],[34,'#161723',-4],[6,'#46546b',-17]]){
 c.beginPath();c.moveTo(-450,888-dy+off);c.bezierCurveTo(180,907-dy+off,243+pull*57,922+off,535,749+off);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 c.beginPath();let pts=[[-370,-200],[0,-200],[0,0],[124,0],[162,54],[174,87],[222,160],[264,175],[286,196],[301,232],[345,253],[381,311],[398,336],[395,384],[455,440],[524,492],[560,506],[601,493],[708,469],[721,470],[770,493],[829,511],[864,558],[898,582],[946,545],[1005,537],[1016,574],[1084,567],[1090,576],[1086,585],[1018,595],[1022,642],[1090,634],[1097,644],[1091,653],[1028,662],[1024,696],[960,702],[901,675],[881,675],[887,702],[870,731],[849,741],[807,737],[798,762],[779,782],[762,787],[744,783],[724,801],[704,807],[688,805],[665,824],[644,826],[590,818],[569,810],[477,729],[452,685],[330,619],[185,550],[158,558],[123,558],[45,488],[38,472],[40,450],[0,417],[-370,90]];
 pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.moveTo(732,568);c.lineTo(781,577);c.lineTo(810,605);c.lineTo(790,611);c.lineTo(789,622);c.lineTo(777,621);c.lineTo(742,598);c.closePath();c.clip('evenodd');c.beginPath();c.rect(-450,-250,1465+100*smooth((t-.35)/.44),1400);c.clip();
 c.drawImage(img,0,0,W,H);c.save();c.transform(1,.70,0,1,0,0);c.drawImage(img,0,0,90,418,-410,0,411,418);c.drawImage(img,0,0,90,5,-410,-300,411,301);c.restore();
 c.drawImage(img,0,0,250,6,0,-200,250,201);c.restore();
}
