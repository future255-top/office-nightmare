const cast21=['Elixir','Oracle','Hex','Aurora','Volt','Nexus','Nox']
const role21=['LIEČENIE A ŠTÍTY','PREDVÍDANIE','KLIATBY','SVETLO A OBNOVA','REŤAZOVÉ ÚTOKY','PREPOJENIE TÍMU','ÚDERY Z TIEŇA']
const shades=[[126,255,170],[197,158,255],[255,110,183],[255,217,129],[255,221,100],[93,244,251],[204,131,255]]
const scripts={
 '04a':[[0,'clock',1.06,1.31,883,338],[5,'A0',1,1.10,910,423],[11.5,'A1',1.12,1.01,1110,345],[21,'A2',1,1.18,600,430],[25.5,'A0',1.5,1.14,892,303],[34.5,'A2',1.32,1.12,579,368],[40,'A3',1,1.18,854,467],[43.5,'A1',1.24,1.32,1280,222],[49.5,'end']],
 '04b':[[0,'B0',1.23,1.02,833,400],[3.75,'B1',1,1.075,749,419],[8.25,'clear3',1,1.05,836,480],[11.5,'B2',1.02,1.28,685,629],[13.375,'B3',1.14,1.36,1030,378],[17,'chain',1.44,1.09,710,604],[18.25,'C0',1,1.09,816,340],[21.5,'C1',1.02,1.17,824,426],[24.75,'shock',1.88,1.64,478,323],[26.5,'C2',1.06,1.29,954,545],[30.25,'C3',1.13,1.01,842,467],[34.25,'D0',1,1.14,592,390],[40.75,'D1',1.17,1.03,1050,475],[45,'D0',1.32,1.24,523,384],[50,'D2',1.15,1,1223,511],[54,'D1',1.17,1.31,1110,378],[59,'D3',1,1.18,895,439],[66,'unlock',1,1,836,470],[71.5,'end']]
}
function words04(id){
 palette.keeper='#ffdf99';palette.arch='#efbfff';palette.free='#fff3d4';
 lines.length=0;
 const line=(t,end,who,x,y,w,s,pt=54)=>say(t,end,who,x,y,w,s.split('/').map((u,i)=>[i*.48,u,pt,i%2?25:0]),'left',-1.6)
 if(id==='04a'){
 line(6.23,11.02,'keeper',81,168,647,'ČLOVEK MÁ/ZVLÁŠTNY VZŤAH/K ČASU.')
 line(11.98,15.92,'keeper',66,662,1473,'KEĎ HO MÁ DOSTATOK, PREMRHÁ HO.',55)
 line(16.02,20.72,'keeper',88,633,1393,'KEĎ MU ZOSTÁVA POSLEDNÁ/SEKUNDA, ŽIADA ĎALŠIU.',57)
 line(21.54,25.15,'chrono',932,550,679,'OTVOR NÁM/CESTU.',63)
 line(25.95,30.23,'keeper',63,150,605,'A KOĽKO ČASU/BY SI POTREBOVAL')
 line(30.35,34.19,'keeper',65,155,616,'NA ROZHODNUTIE,/OD KTORÉHO ZÁVISÍ/NIEČÍ ŽIVOT?',51)
 line(35,39.58,'chrono',920,540,670,'TOĽKO, KOĽKO/BUDE POTREBNÉ.',58)
 line(44.14,48.69,'keeper',111,623,1237,'TAKÝ ČAS TI NIKTO NEZARUČÍ.',62)
 }else if(id==='04b'){
 line(19.05,21.32,'aegis',803,142,522,'EMBER!',88)
 line(35.19,40.46,'chrono',837,540,744,'AKO JE TO MOŽNÉ?/VIDEL SOM, ŽE SI/PREŠLA.',56)
 line(41.55,44.63,'ember',98,179,628,'PREŠLA.',69)
 line(45.46,49.71,'chrono',853,523,715,'TAK PREČO SI BOLA/NA DRUHEJ STRANE?',55)
 line(54.5,58.56,'ember',89,164,674,'MUSELA SOM SA/VRÁTIŤ.',61)
 line(61.5,65.1,'arch',195,705,1301,'PREDVÍDATEĽNÉ.',73)
 }
}
function draw04(c,A,t,id){
 const tab=scripts[id],i=tab.findLastIndex(v=>t>=v[0]),[start,key,from,to,x,y]=tab[i],end=tab[i+1][0],v=t-start,p=v/(end-start),z=mix(from,to,.45*p+.55*ease(p))
 if(key==='unlock'){draw(c,A,124.375+v);dim(c,1-ease(v/.94));return}
 c.save();c.fillStyle='#020412';c.fillRect(0,0,W,H);c.save();camera(c,z,x,y);
 if(key==='clock')roomClock(c,A,v)
 else if(key==='clear3'){
   base(c,A.B3);dim(c,.82);
   const accent=[101,255,171]
   stroke(c,[[265,160],[1407,160],[1407,780],[265,780]],rgba(accent,.48),3,true)
   for(let j=0;j<68;j++)stroke(c,[[265,163+9*j],[1407,163+9*j]],rgba(accent,.06),2)
   screen(c,()=>vapor(c,838,464,538,336,accent,.19+.05*Math.sin(t*7)))
   c.font='700 75px OfficeObsidianFacets';c.fillStyle='#86ffc9';c.textAlign='center';c.fillText('EVAKUÁCIA',836,350);
   c.font='700 170px OfficeObsidianFacets';c.fillText('3   3',836,571);stroke(c,[[800,580],[871,437]],'#86ffc9',17)
   for(let j=-1;j<2;j++){c.fillStyle='#71ffac';c.fillRect(770+j*175,647,132,10)}
 }else{
   base(c,A[key==='chain'?'B2':key==='shock'?'D0':key]);
   if(key==='B3'){
     c.save();c.transform(1,-.17,0,1,1316,315);c.textAlign='center';c.fillStyle='#94ffb6';c.font='700 77px OfficeObsidianFacets';c.fillText('3   3',0,19);stroke(c,[[-14,22],[16,-41]],'#94ffb6',8);c.restore();
     screen(c,()=>flare(c,1299,531,195,[24,255,138],.1+.73*smoothpulse(v,2.38,.29)))
   }
   if(key==='A3')screen(c,()=>flare(c,690,522,225,gold,smoothpulse(v,1.67,.43)*.45))
   if(key==='chain'||key==='B2')screen(c,()=>flare(c,452+682*p,609,200,gold,.46*Math.sin(p*Math.PI)))
   if(key==='C2'||key==='D1')screen(c,()=>flare(c,key==='C2'?1054:551,key==='C2'?603:632,LILAC.length*58,LILAC,key==='C2'?.76*smoothpulse(v,1.26,.29):.11+.076*Math.sin(5*t)))
   if(key==='D3')screen(c,()=>{for(let j=0;j<119;j++)stroke(c,[[238,j*8],[1492,j*8]],rgba(LILAC,.044),2.3);vapor(c,925,400,580,443,LILAC,.085+.15*smoothpulse(v,2.55,.18));})
   if(['B0','B1','C1','C3'].includes(key)){
    let blast=key==='C3'?smoothpulse(v,.64,.59):key==='B0'?smoothpulse(v,1.3,1.07):.26
    screen(c,()=>{
     flare(c,856,466,900,gold,blast*.54);
     for(let k=0;k<88;k++){let a=rand(k+5)*TAU,f=(rand(2*k+9)+v*.42)%1,r=130+f*835;shard(c,846+Math.cos(a)*r,378+Math.sin(a)*r+f*f*305,(1+rand(88+k)*10)*f,.77*blast*Math.sin(Math.PI*f),gold,t*2+k)}
    })
   }
 }
 c.restore();air(c,t,i%2)
 let active=lines.find(r=>r[0]-.45<t&&r[1]+.1>t)
 if(active)vapor(c,active[3]+active[9]*.44,active[4]+92,active[9]*.76,275,night,.52*ease((t-active[0]+.37)/.42)*ease((active[1]-t+.1)/.23));
 typeset(c,t)
 let fade=Math.max(1-ease(t/1.1),1-ease(((id==='04b'?66:tab.at(-1)[0])-t)/1.04));
 if(key==='C3')fade=Math.max(fade,ease((v-2.67)/1.25))
 if(t>=34.25&&t<35.3&&id==='04b')fade=Math.max(fade,1-ease((t-34.25)/1.04))
 dim(c,fade);c.restore()
}
