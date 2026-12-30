// Same document throughout the campaign so fullscreen remains on the root.
export function menuFrames(){
 const image=new Image();
 image.onload=()=>{
   for(const [name,y,h,edge] of [['idle',111,76,78],['hot',9,88,50]]){
     const c=document.createElement('canvas');c.width=340;c.height=h;
     const g=c.getContext('2d');if(!g)return;
     g.drawImage(image,15,y,edge,h,0,0,edge,h);
     g.drawImage(image,355-edge,y,edge,h,340-edge,0,edge,h);
     for(let i=edge;i<340-edge;i++){
       const j=Math.min(i,339-i)-edge,n=name==='hot'?17:37;
       const u=edge-1-n+Math.abs(j%(2*n)-n);
       g.drawImage(image,i<170?15+u:354-u,y,1,h,i,0,1,h);
     }
     document.documentElement.style.setProperty('--r6-'+name,'url('+c.toDataURL()+')');
   }
 };
 image.src='./story02/frames.webp';
}
export function askGame(message,accept='Potvrdiť'){
 return new Promise(resolve=>{
   const d=document.createElement('dialog');d.className='game-confirm';
   d.innerHTML='<form method="dialog"><h2></h2><p></p><div><button value="cancel" autofocus>Späť</button><button value="yes"></button></div></form>';
   d.querySelector('h2').textContent=accept==='Nová hra'?'Začať novú hru?':'Potvrdenie';
   d.querySelector('p').textContent=message;
   d.querySelector('[value=yes]').textContent=accept;
   d.onclose=()=>{d.remove();resolve(d.returnValue==='yes')};
   document.body.append(d);d.showModal();
 });
}
export function storyFrame(){
 const frame=document.createElement('iframe');frame.title='Prológ č. 2 – Prvá záchrana';
 frame.className='story-frame';frame.hidden=true;frame.allow='autoplay';
 const ready=new Promise(resolve=>{
   frame.onload=()=>{
     try{resolve(typeof frame.contentWindow?.beginStory==='function');}
     catch{resolve(false);}
   };
   frame.onerror=()=>resolve(false);
 });
 frame.src='./story02/index.html';document.body.append(frame);
 return {frame,ready};
}
