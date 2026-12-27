/* Each character is an independent sprite, rendered on a deformable mesh. */
window.NightmareMotion=(()=>{
let canvas=document.getElementById('actors'),stage=document.getElementById('battle'), gl=null, ctx=null, prog=null, mesh=null, vao=null, shaderLoc={}, actors={}, bosses=[], attackActors={}, attackBosses=[], ready=false, active=false, state=null, frame=0, anims={}, bossAnim=null, last=0;
const ids=['aegis','chronos','ember'];
const mode=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const load=s=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Asset could not load: '+s));i.src=s});
function scratch(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function crop(image,x,y,w,h){const c=scratch(w,h);c.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);return c}
function sliceHeroes(img){
 const c=scratch(img.width,img.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
 const W=c.width,H=c.height,pixels=g.getImageData(0,0,W,H),d=pixels.data,N=W*H,lab=new Int32Array(N),queue=new Int32Array(N),components=[null];let id=0;
 for(let p=0;p<N;p++){if(lab[p]||d[p*4+3]<25)continue;id++;let head=0,tail=0,minX=W,maxX=0,minY=H,maxY=0;queue[tail++]=p;lab[p]=id;
 while(head<tail){const q=queue[head++],x=q%W,y=(q/W)|0;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  const a=q-1,b=q+1,u=q-W,v=q+W;
  if(x>0&&!lab[a]&&d[a*4+3]>=25){lab[a]=id;queue[tail++]=a}
  if(x<W-1&&!lab[b]&&d[b*4+3]>=25){lab[b]=id;queue[tail++]=b}
  if(y>0&&!lab[u]&&d[u*4+3]>=25){lab[u]=id;queue[tail++]=u}
  if(y<H-1&&!lab[v]&&d[v*4+3]>=25){lab[v]=id;queue[tail++]=v}
 }components[id]={id,n:tail,minX,maxX,minY,maxY,cx:(minX+maxX)/2}}
 const main=components.slice(1).sort((a,b)=>b.n-a.n).slice(0,3).sort((a,b)=>a.cx-b.cx);
 if(main.length!==3||main[2].n<12000)return [0,1,2].map(i=>crop(img,Math.floor(W*i/3),0,Math.floor(W/3),H));
 const owner=new Int8Array(id+1);owner.fill(-1);main.forEach((v,i)=>owner[v.id]=i);for(const q of components.slice(1)){if(owner[q.id]===-1&&q.n>5){let closest=0;for(let i=1;i<3;i++)if(Math.abs(q.cx-main[i].cx)<Math.abs(q.cx-main[closest].cx))closest=i;owner[q.id]=closest}}
 return main.map((s,i)=>{const margin=12, x0=Math.max(0,s.minX-margin), y0=Math.max(0,s.minY-margin-12),x1=Math.min(W,s.maxX+margin+1),y1=Math.min(H,s.maxY+margin+1),w=x1-x0,h=y1-y0;const out=scratch(w,h),oc=out.getContext('2d'),im=oc.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=(y+y0)*W+x+x0,o=(y*w+x)*4;if(owner[lab[q]]!==i)continue;im.data[o]=d[q*4];im.data[o+1]=d[q*4+1];im.data[o+2]=d[q*4+2];im.data[o+3]=d[q*4+3]}
 oc.putImageData(im,0,0);return out})
}
function makeProgram(){
 try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');
 const vs=`
 attribute vec2 a_uv;uniform vec4 u_rect;uniform float u_time,u_kind,u_idx,u_pose,u_hurt,u_cast,u_idle,u_flip; varying vec2 v_uv;
 void main(){vec2 uv=a_uv;float y=uv.y;float top=pow(max(0.,1.-y),1.6);float time=u_time;float w=0.,v=0.;
 if(u_kind==1.){float headphase=uv.x*10.0;float zone=1.-smoothstep(.41,.70,y);w=sin(time*2.35+headphase)*zone*.042;v=sin(time*2.7+headphase*1.28)*zone*.025;w+=sin(time*1.7+y*6.)*.012;}
 else if(u_kind==2.){w=sin(time*2.+uv.y*4.+uv.x*2.)*top*.022;v=sin(time*1.7+uv.x*3.)*.017;}
 else{w=sin(time*2.5+u_idx*1.4)*top*.027;v=sin(time*2.4+u_idx)*top*.012;float flutter=(1.-smoothstep(.20,.36,y))*sin(time*4.8+uv.x*15.+u_idx);w+=flutter*.019;if(u_idx==2.){float hem=exp(-pow((y-.67)*8.,2.));w+=hem*sin(time*4.+uv.x*5.)*.028;}}
 uv+=vec2(w,v)*u_idle;
 // Joint-like shoulder/neck and torso deformation, anchored to the feet.
 float shoulder=exp(-pow((y-.34)*4.3,2.));float reach=(uv.x-.5)*shoulder;
 if(u_kind==1.){float headZone=1.-smoothstep(.42,.70,y);uv.y+=u_cast*headZone*(.075+.03*sin(uv.x*13.+time*9.));uv.x+=u_cast*headZone*.065*sin(uv.x*9.+time*6.);}
 else if(u_kind==2.){uv.x+=u_cast*reach*.10;uv.y+=u_pose*shoulder*.045;}
 else{uv.x+=u_cast*reach*.13;uv.y+=u_pose*shoulder*.025;uv.x+=u_cast*top*(u_idx==0.? .035 : u_idx==2.? -.03 : .01);}
 
 uv.x+=u_hurt*top*sin(time*36.)*.065;
 vec2 p=u_rect.xy+uv*u_rect.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);v_uv=vec2(mix(a_uv.x,1.-a_uv.x,u_flip),a_uv.y); }
 `;
 const fs=`precision mediump float;uniform sampler2D u_texture;uniform float u_hurt,u_alpha,u_cast;uniform vec3 u_color;varying vec2 v_uv;void main(){vec4 c=texture2D(u_texture,v_uv);c.rgb=mix(c.rgb,vec3(1.,.51,.59),u_hurt*.5);c.rgb=mix(c.rgb,u_color,u_cast*.13);gl_FragColor=vec4(c.rgb,c.a*u_alpha);}`;
 function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const grid=[],n=22;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=x/n,b=y/n,c=(x+1)/n,d=(y+1)/n;grid.push(a,b,c,b,a,d,c,b,c,d,a,d)}
 mesh=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(grid),gl.STATIC_DRAW);mesh.count=grid.length/2;const uv=gl.getAttribLocation(prog,'a_uv');gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
 for(const key of ['rect','time','kind','idx','pose','hurt','cast','idle','texture','alpha','color','flip'])shaderLoc[key]=gl.getUniformLocation(prog,'u_'+key);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
 }catch(e){if(gl){const replace=canvas.cloneNode();canvas.replaceWith(replace);canvas=replace;gl=null}try{ctx=canvas.getContext('2d')}catch{ctx=null}}
}
function tex(img){const o={img,ratio:img.width/img.height};if(gl){o.texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)}return o}
const fallbackBoss=document.getElementById('fallbackBoss'),fallbackArt=document.getElementById('fallbackBossArt'),fallbackName=document.getElementById('fallbackBossName'),fallbackHeroes=document.getElementById('fallbackHeroes');
let fallbackSprite=null,fallbackTeam='';
function showFallback(){stage.classList.remove('motion-ready');stage.dataset.renderer='fallback'}
function disableMotion(error){ready=false;if(frame)cancelAnimationFrame(frame);frame=0;showFallback();if(error)console.warn('Battle animation unavailable; static scene active',error)}
function updateFallback(s){
 if(!s)return;
 const sprite=s.config.sprite;
 if(fallbackSprite!==sprite){
  fallbackSprite=sprite;fallbackBoss.className='fallback-boss boss'+sprite;fallbackName.textContent=s.config.boss;
  fallbackArt.classList.remove('hidden');fallbackArt.alt=s.config.boss;
  fallbackArt.onerror=()=>{fallbackBoss.classList.add('art-failed');fallbackArt.classList.add('hidden')};
  fallbackArt.onload=()=>{fallbackBoss.classList.remove('art-failed');fallbackArt.classList.remove('hidden')};
  fallbackArt.src='assets/map-boss-'+sprite+'.webp?v=4';
 }
 const signature=s.heroes.map(h=>h.id+':'+(h.hp>0)).join('|');if(signature===fallbackTeam)return;fallbackTeam=signature;
 fallbackHeroes.replaceChildren(...s.heroes.map(h=>{const el=document.createElement('div'),photo=document.createElement('span'),name=document.createElement('strong');el.className='fallback-hero'+(h.hp>0?'':' defeated');photo.className='portrait '+h.id;name.textContent=h.name;el.append(photo,name);return el}));
}
makeProgram();showFallback();
canvas.addEventListener('webglcontextlost',()=>disableMotion('Graphics context lost'));
function cells(img,cols,rows){const out=[];for(let i=0;i<cols*rows;i++){const w=Math.floor(img.width/cols),h=Math.floor(img.height/rows);out.push(tex(crop(img,(i%cols)*w,Math.floor(i/cols)*h,w,h)))}return out}
// Optional poses load independently: one failed download must not disable the other poses.
load('assets/hero-action.webp?v=5').then(a=>cells(a,3,1).forEach((o,i)=>attackActors[ids[i]]=o)).catch(e=>console.warn('Starter action poses unavailable',e));
load('assets/hero-action2.webp?v=5').then(b=>cells(b,3,2).forEach((o,i)=>attackActors[['oracle','elixir','nox','volt','hex','nexus'][i]]??=o)).catch(e=>console.warn('Additional action poses unavailable',e));
// Each redesigned hero has independent art; retain original portrait and paired
// poses if a new image fails. Do not let a late legacy atlas overwrite new art.
const heroRedesigns=[
 ['oracle','assets/heroes-v14/oracle-portrait.webp','assets/heroes-v14/oracle-idle.webp','assets/heroes-v14/oracle-cast.webp'],
 ['hex','assets/heroes-v14/hex-portrait.webp','assets/heroes-v14/hex-idle.webp','assets/heroes-v14/hex-cast.webp']
];
const redesignLoads=heroRedesigns.map(async ([id,portrait,idle,cast])=>{
 try{const [,rest,action]=await Promise.all([load(portrait),load(idle),load(cast)]);document.documentElement?.classList.add(id+'-redesign');return {id,rest,action}}
 catch(e){console.warn('Redesigned art unavailable, using original: '+id,e);return null}
});
// Aurora has no legacy atlas. Idle can still animate if the optional cast pose fails.
redesignLoads.push((async()=>{try{const rest=await load('assets/heroes-v15/aurora-idle.webp');const action=await load('assets/heroes-v15/aurora-cast.webp').catch(()=>null);return {id:'aurora',rest,action}}catch(e){console.warn('Aurora idle unavailable; static encounter fallback',e);return null}})());
load('assets/boss-action.webp?v=5').then(c=>{attackBosses=cells(c,3,2)}).catch(e=>console.warn('Boss action poses unavailable',e));
Promise.all([load('assets/hero-sprites.webp'),load('assets/boss-sprites.webp'),load('assets/hero-sprites-rear.webp?v=4').catch(()=>load('assets/hero-sprites2.webp')),load('assets/boss-sprites2.webp'),Promise.all(redesignLoads)]).then(([h,b,h2,b2,redesigns])=>{
 if(!gl&&!ctx)throw Error('No drawing context available');
 if(gl?.isContextLost())throw Error('Graphics context lost');
 sliceHeroes(h).forEach((a,i)=>actors[ids[i]]=tex(a));let hw=Math.floor(h2.width/3),hh=Math.floor(h2.height/2);['oracle','elixir','nox','volt','hex','nexus'].forEach((id,i)=>actors[id]=tex(crop(h2,(i%3)*hw,Math.floor(i/3)*hh,hw,hh)));
 // Apply both poses and portrait class together, or preserve the previous character.
 for(const art of redesigns){if(!art)continue;actors[art.id]=tex(art.rest);if(art.action)attackActors[art.id]=tex(art.action)}
 let bw=Math.floor(b.width/2),bh=Math.floor(b.height/2);bosses=[0,1,2,3].map(i=>tex(crop(b,(i%2)*bw,Math.floor(i/2)*bh,bw,bh)));bosses.push(...[0,1].map(i=>tex(crop(b2,i*Math.floor(b2.width/2),0,Math.floor(b2.width/2),b2.height))));
 ready=true;if(active&&!frame)frame=requestAnimationFrame(loop)
}).catch(disableMotion);
function sample(anim,t){if(!anim)return 0;let q=(t-anim.start)/anim.duration;if(q<0||q>=1)return 0;return Math.pow(Math.sin(Math.PI*q),1.12)}
function poseBlend(anim,t){if(!anim||!["attack","cast","block"].includes(anim.type)||mode())return 0;const q=(t-anim.start)/anim.duration;if(q<.12||q>.88)return 0;return Math.min(1,(q-.12)/.12,(.88-q)/.14)}
function draw(o,r,t,kind,idx,pose,hurt,cast,alpha,color,flip=false){if(!o||alpha<=0)return;const [x,y,w,h]=r;
 if(gl){const q=shaderLoc;gl.bindTexture(gl.TEXTURE_2D,o.texture);gl.uniform1i(q.texture,0);gl.uniform4f(q.rect,x,y,w,h);gl.uniform1f(q.time,t);gl.uniform1f(q.kind,kind);gl.uniform1f(q.idx,idx);gl.uniform1f(q.pose,pose);gl.uniform1f(q.hurt,hurt);gl.uniform1f(q.cast,cast);gl.uniform1f(q.alpha,alpha);gl.uniform1f(q.idle,mode()?0:1);gl.uniform3fv(q.color,color);gl.uniform1f(q.flip,flip?1:0);gl.drawArrays(gl.TRIANGLES,0,mesh.count)}
 else if(ctx){const W=canvas.width,H=canvas.height;ctx.save();ctx.globalAlpha=alpha;ctx.translate((x+w/2)*W,(y+h)*H);ctx.rotate(mode()?0:Math.sin(t*2.2+idx)*.013+hurt*.025);if(flip)ctx.scale(-1,1);ctx.drawImage(o.img,-w*W/2,-h*H,w*W,h*H);ctx.restore()}
}
function loop(ms){frame=0;if(!active||!ready||!state)return;frame=requestAnimationFrame(loop);if(ms-last<27)return;last=ms;try{renderFrame(ms)}catch(e){disableMotion(e)}}
function renderFrame(ms){if(gl?.isContextLost())throw Error('Graphics context lost');const bounds=canvas.getBoundingClientRect();if(bounds.width<2||bounds.height<2)return;const dpr=Math.min(devicePixelRatio||1,2),W=bounds.width,H=bounds.height,w=Math.round(W*dpr),h=Math.round(H*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;if(gl)gl.viewport(0,0,w,h)}
 if(gl)gl.clear(gl.COLOR_BUFFER_BIT);else ctx.clearRect(0,0,w,h);
 const t=ms/1000,b=state.boss,boss=bosses[state.config.sprite],bAtk=bossAnim?.type==='attack'?sample(bossAnim,ms):0,bHit=bossAnim?.type==='hurt'?sample(bossAnim,ms):0;
 if(!boss||state.heroes.some(h=>!actors[h.id])){showFallback();return}
 const bossKind=state.config.sprite===0?1:2;
 const bh=Math.min(H*.86,W*.96/boss.ratio),bw=bh*boss.ratio,bx=(W-bw)/2,by=H*.018;
 const bossAlpha=b.hp>0?1:Math.max(.09,.65-bHit*.4);
 const bp=attackBosses[state.config.sprite],mix=bp?poseBlend(bossAnim,ms):0,cast=bAtk||(bossAnim?.type==="cast"?sample(bossAnim,ms):0);
 draw(boss,[bx/W,by/H,bw/W,bh/H],t,bossKind,3,cast,bHit,cast,bossAlpha*(1-mix),[1,.38,.44]);
 if(mix){const ph=Math.min(H*.86,W*.96/bp.ratio),pw=ph*bp.ratio;draw(bp,[(W-pw)/2/W,Math.max(0,Math.min(H-ph,by+bh-ph))/H,pw/W,ph/H],t,bossKind,3,cast,0,cast,bossAlpha*mix,[1,.38,.44])}
 for(let i=0;i<3;i++){const hero=state.heroes[i],o=actors[hero.id];if(!o)continue;const a=anims[hero.id],power=sample(a,ms),isHit=a?.type==='hurt',isCast=a?.type==='cast',isAtk=a?.type==='attack',isBlock=a?.type==='block';
 const originalFacing=hero.id==="ember"?-1:1,desiredFacing=i===0?1:i===2?-1:originalFacing,flip=originalFacing!==desiredFacing;
 const hh=Math.min(H*.56,W*.34/o.ratio),hw=hh*o.ratio,center=W*(.18+i*.32),base=H*.97;
 const color=[1,3,5].map(k=>parseInt(hero.color.slice(k,k+2),16)/255);
 const alpha=hero.hp?1:isHit&&power>0?.6:.11,castPower=isCast||isAtk||isBlock?power:0;
 const action=attackActors[hero.id],blend=action&&hero.hp?poseBlend(a,ms):0;
 // The actor's foot baseline and horizontal center never move during casting.
 draw(o,[(center-hw/2)/W,(base-hh)/H,hw/W,hh/H],t,0,i,isAtk?power:0,isHit?power:0,castPower,alpha*(1-blend),color,flip);
 if(blend){const ph=hh,pw=Math.min(W*.43,ph*action.ratio);const actionFlip=desiredFacing<0;const anchor=actionFlip?.60:.40;draw(action,[Math.max(0,Math.min(W-pw,center-pw*anchor))/W,(base-ph)/H,pw/W,ph/H],t,0,i,power,0,castPower,alpha*blend,color,actionFlip)}

 }

 stage.classList.add('motion-ready');stage.dataset.renderer=gl?'webgl':'2d';
}
function setState(s){state=s;updateFallback(s)}
function show(s){state=s;updateFallback(s);active=true;if(ready&&!frame)frame=requestAnimationFrame(loop)}
function hide(){active=false;if(frame)cancelAnimationFrame(frame);frame=0}
function reset(s){state=s;anims={};bossAnim=null;showFallback();updateFallback(s)}
function act(card,events){
 const time=performance.now(),offense=events.some(e=>e.type==="damage");anims[card.hero]={type:offense?"attack":"cast",start:time,duration:1000};
 for(const e of events){if(e.type==="damage")bossAnim={type:"hurt",start:time+350,duration:670};if(e.target!=="boss"&&e.target!==card.hero&&["block","heal","energy"].includes(e.type))anims[e.target]={type:e.type==="block"?"block":"cast",start:time+250,duration:730}}
}
function enemy(events){
 const time=performance.now(),hits=events.filter(e=>e.type==="hurt");bossAnim={type:hits.length?"attack":"cast",start:time,duration:1050};
 hits.forEach(e=>{anims[e.target]={type:e.value?"hurt":"block",start:time+370,duration:720}});
 if(events.some(e=>e.type==="burn"||e.name==="OMRÁČENÝ")&&!hits.length)bossAnim={type:"hurt",start:time,duration:800};
}
return {show,hide,setState,reset,act,enemy};
})();
