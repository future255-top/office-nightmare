import {visualFormation} from './game/visual-formation.js';
import {arenaArt,arenaPlates,bossArt,heroArt} from './illustrated-art.js';
import {bossPose} from './game/boss-pose.js';
import {hydraContactShadow,hydraGuard,hydraImpact,drawHydraAttack} from './hydra-effects.js';
import {ultimatePose} from './game/ultimate-timing.js';
import {drawUltimateBackdrop,drawUltimateEffects} from './ultimate-effects.js';

/**
 * Layered 2D illustrations, not a 3D proxy. All state, targeting and effect
 * timing are supplied by the existing battle controller/presentation.
 */
export function mountIllustratedRenderer({canvas,viewport,fallback,onTarget,getTargetToken=()=>null,onProjection=()=>{}}){
  let ctx;
  try{ctx=canvas.getContext('2d',{alpha:false});}catch{}
  if(!ctx){canvas.hidden=true;fallback.hidden=false;viewport.dataset.renderer='fallback';return {sync(){onProjection({})},dispose(){},animate(){return Promise.resolve()}}}
  const assets=new Map();let view=null,selection=null,targetColor='#62d9ff',dead=false,active=null,frame=0,down=null,boxes=[],heroPoses={},W=0,H=0,dpr=1;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let loaded=0,failed=0,bossFloor=.58,plateFraction=.765,layered=false;
  const urls=[...new Set([...Object.values(arenaArt),...Object.values(arenaPlates),...Object.values(bossArt).flatMap(Object.values),...Object.values(heroArt).flatMap(Object.values)])];
  for(const url of urls){
    const im=new Image();im.decoding='async';assets.set(url,im);
    im.onload=()=>{if(dead)return;loaded++;viewport.dataset.artLoaded=String(loaded);if(loaded+failed===urls.length)viewport.dataset.artReady=failed?'partial':'true';draw();};
    im.onerror=()=>{if(dead)return;failed++;viewport.dataset.artReady='partial';draw();};
    im.src=url;
  }
  viewport.dataset.artReady='loading';
  const get=(url)=>{const a=assets.get(url);return a?.complete&&a.naturalWidth?a:null};
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const heroX=i=>W*[.231,.485,.744][i];
  const baseY=()=>Math.max(H*.65,Math.min(H*.884,H-31));
  const heroHeight=()=>Math.min(H*.455,W*.177);
  const glow=(color,blur)=>{ctx.shadowColor=color;ctx.shadowBlur=blur};
  function resize(){
    if(dead)return;const rect=viewport.getBoundingClientRect();
    W=Math.max(1,rect.width);H=Math.max(1,rect.height);dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);draw();
  }
  function background(){
    const id=view?.boss?.id??'excel-hydra',plate=get(arenaPlates[id]),idle=get(bossArt[id]?.idle);
    layered=!!(view?.boss&&plate&&idle);
    const image=layered?plate:get(arenaArt[id]);
    viewport.dataset.bossLayer=layered?'layered':image?'baked':'unavailable';
    if(image){
      // Preserve the approved framing at its intended aspect. On very short
      // mobile landscapes, crop surplus foreground first instead of flattening
      // the Hydra when the readable card rail requires more height.
      const ratio=W/H,base=.765;
      const fraction=ratio>2.75?Math.max(.56,base*2.75/ratio):base;
      const sourceHeight=image.naturalHeight*fraction,y=image.naturalHeight*(fraction<base?.008:.019);
      plateFraction=fraction;bossFloor=clamp((.475-y/image.naturalHeight)/fraction,.58,.83);
      ctx.drawImage(image,0,y,image.naturalWidth,sourceHeight,0,0,W,H);
    }else{
      bossFloor=.58;plateFraction=.765;const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101d35');g.addColorStop(1,'#243553');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      // Do not accidentally show the Hydra for the second boss. Its own illustration is pending.
      if(view?.boss?.id&&!arenaArt[view.boss.id]){
        ctx.fillStyle='#ded1b1';ctx.textAlign='center';ctx.font='700 '+Math.max(14,H*.055)+'px system-ui';ctx.fillText(view.boss.name,W*.5,H*.33);
        ctx.font=Math.max(10,H*.026)+'px system-ui';ctx.fillText('Ilustrácia arény sa pripravuje',W*.5,H*.41);
      }
    }
  }
  function ring(x,y,r,color,intensity=1){
    ctx.save();ctx.globalAlpha=intensity;ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.3,H*.005);
    glow(color,H*.015);ctx.beginPath();ctx.ellipse(x,y,r,r*.18,0,0,2*Math.PI);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#d5faff';ctx.lineWidth=Math.max(.65,H*.0015);ctx.stroke();ctx.restore();
  }
  function shield(x,y,h,alpha=.7){
    const rx=h*.49,ry=h*1.14,top=y-ry;
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#5de1ff';ctx.fillStyle='#29a4ff35';ctx.lineWidth=Math.max(1.4,H*.0045);glow('#39cfff',H*.025);
    ctx.beginPath();ctx.moveTo(x-rx,y);ctx.quadraticCurveTo(x-rx*.94,top,x,top);ctx.quadraticCurveTo(x+rx*.94,top,x+rx,y);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.clip();
    ctx.strokeStyle='#7adaff99';ctx.lineWidth=Math.max(.6,H*.0016);
    for(let i=-5;i<=5;i++){ctx.beginPath();ctx.moveTo(x+i*rx/2,y);ctx.lineTo(x+i*rx/2+ry*.75,top);ctx.stroke();ctx.beginPath();ctx.moveTo(x+i*rx/2,y);ctx.lineTo(x+i*rx/2-ry*.75,top);ctx.stroke();}
    for(let i=1;i<=5;i++){ctx.beginPath();ctx.moveTo(x-rx,y-ry*i/5);ctx.lineTo(x+rx,y-ry*i/5);ctx.stroke();}
    ctx.restore();ring(x,y,rx,'#54dfff',alpha);
  }
  function magic(x,y,color,kind,progress=0,scale=1){
    const h=H*.055*scale;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.95;glow(color,h*.65);ctx.strokeStyle=color;ctx.fillStyle=color;
    if(kind==='chronos'){
      const symbols=['Σ','6','3','8','−4','2','5','+'];
      symbols.forEach((s,i)=>{const a=i*2.399+progress*.5,r=(.36+i%3*.22)*h*1.6;ctx.font='800 '+(i===0?h*1.2:h*.56)+'px system-ui';ctx.textAlign='center';ctx.fillText(s,Math.cos(a)*r,Math.sin(a)*r);});
    }else if(kind==='ember'){
      ctx.beginPath();ctx.moveTo(0,h*.5);ctx.bezierCurveTo(-h*.68,h*.1,-h*.35,-h*.5,-h*.1,-h*.1);ctx.bezierCurveTo(-h*.2,-h*.7,h*.72,-h*.57,h*.32,h*.12);ctx.bezierCurveTo(h*.85,h*.2,h*.2,h*.6,0,h*.5);ctx.fill();ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.ellipse(0,h*.16,h*.17,h*.29,.1,0,2*Math.PI);ctx.fill();
    }else if(kind==='elixir'){
      for(let i=0;i<5;i++){const a=i*2.4;ctx.fillRect(Math.cos(a)*h*.7,Math.sin(a)*h*.7,h*.17,h*.17);}
      ctx.lineWidth=h*.09;ctx.beginPath();ctx.moveTo(-h*.27,0);ctx.lineTo(h*.27,0);ctx.moveTo(0,-h*.27);ctx.lineTo(0,h*.27);ctx.stroke();
    }else{
      ctx.lineWidth=h*.08;ctx.beginPath();ctx.ellipse(0,0,h*.53,h*.42,0,0,2*Math.PI);ctx.stroke();ctx.fillRect(-h*.12,-h*.12,h*.24,h*.24);
    }
    ctx.restore();
  }
  const inMotion=(id)=>active?.spec.targets?.includes(id)||active?.spec.source===id;
  function actor(unit,index,p){
    const x=heroX(index),y=baseY(),standing=heroHeight();
    const cast=active?.spec.kind==='cast'&&active.spec.source===unit.id;
    const ultimate=cast&&active.spec.pose==='ultimate';
    const hit=active?.spec.kind==='hit'&&active.spec.targets.includes(unit.id);
    const guard=unit.shield>0||(active?.spec.kind==='shield'&&active.spec.targets?.includes(unit.id))||(hit&&active.spec.blocked);
    const requested=unit.hp<=0?'fallen':view?.phase==='victory'?'victory':hit?(active.spec.blocked?'guard':'hit'):ultimate?ultimatePose(p):cast&&p>.12&&p<.95?(active.spec.pose==='signature'?'signature':'cast'):guard?'guard':'idle';
    const pose=get(heroArt[unit.id]?.[requested])?requested:['signature','charge','release'].includes(requested)&&get(heroArt[unit.id]?.cast)?'cast':'idle';
    heroPoses[unit.id]=pose;
    const img=get(heroArt[unit.id]?.[pose])||get(heroArt[unit.id]?.idle);
    const idle=get(heroArt[unit.id]?.idle);
    // Keep feet at the existing baseline and preserve relative scale. A
    // kneeling hero must not be stretched back to standing height.
    const ratio=img&&idle?img.naturalHeight/idle.naturalHeight:1;
    const h=standing*(pose==='fallen'?clamp(ratio,.54,.79):['victory','signature','charge','release'].includes(pose)?clamp(ratio,.94,1.19):1);
    const eligible=selection?.eligibleTargetIds?.includes(unit.id)&&unit.hp>0&&view?.phase!=='victory'&&view?.phase!=='defeat';
    const w=img?h*img.naturalWidth/img.naturalHeight:h*.72;
    const ringW=idle?standing*idle.naturalWidth/idle.naturalHeight:w;
    const offset=hit&&pose!=='guard'?Math.sin(p*Math.PI*3)*W*.003:0;
    ctx.save();ctx.globalAlpha=unit.hp>0?1:pose==='fallen'?.9:.32;
    if(unit.hp>0){ring(x,y,ringW*.63,pose==='victory'?'#ffcd6d':eligible?targetColor:'#47cfff',eligible||pose==='victory'?1:.82);}
    // The alpha PNG/WebP itself provides the exact character silhouette.
    if(img){ctx.save();if(eligible){glow(targetColor,H*.014);}ctx.drawImage(img,x-w/2+offset,y-h,w,h);ctx.restore();}
    else{ctx.fillStyle='#d2c8a9';ctx.font='700 '+Math.max(10,H*.031)+'px system-ui';ctx.textAlign='center';ctx.fillText(unit.name,x,y-h*.5);}
    if(unit.hp>0&&unit.shield>0&&pose!=='victory')shield(x,y,h,.76);
    if(unit.hp>0&&active?.spec.kind==='shield'&&inMotion(unit.id))shield(x,y,h,.3+.5*Math.sin(p*Math.PI));
    if(active?.spec.kind==='heal'&&inMotion(unit.id))magic(x,y-h*.65,'#6dff93','elixir',p,1.7);
    if(cast&&!ultimate){
      if(pose==='signature'){
        // Match the hand positions of these four actual illustrations.
        const anchors={aegis:[[.11,.22],[.95,.15]],chronos:[[.8,.29]],ember:[[.86,.05]],elixir:[[.87,.08],[.07,.38]]};
        for(const [u,v] of anchors[unit.id]??[[.9,.45]])magic(x-w/2+w*u,y-h+h*v,active.spec.color,unit.id,p,unit.id==='aegis'?1.0:1.55);
      }else magic(x+w*.39,y-h*.55,active.spec.color,unit.id,p,1.5);
    }
    // Subtle always-on identity accents, matching the reference composition.
    else if(pose==='idle'&&unit.hp>0&&(unit.id==='chronos'||unit.id==='ember'))magic(x+w*.40,y-h*.53,unit.id==='chronos'?'#ff7371':'#ffb34e',unit.id,0,.8);
    ctx.restore();
    const anchors={
      charge:{aegis:[.81,.30],chronos:[.81,.30],ember:[.50,.47],elixir:[.20,.31]},
      signature:{aegis:[.5,.20],chronos:[.8,.29],ember:[.86,.08],elixir:[.87,.08]},
      release:{aegis:[.90,.20],chronos:[.91,.13],ember:[.92,.17],elixir:[.89,.12]}
    };
    const [u,v]=anchors[pose]?.[unit.id]??[.75,.45];
    boxes.push({id:unit.id,footX:x,footY:y,spriteH:h,anchorX:x-w/2+w*u,anchorY:y-h+h*v,x:x-w*.64,y:y-h*1.02,w:w*1.28,h:h*1.07,cx:x,cy:y-h*.5,alive:unit.hp>0&&view?.phase!=='victory'&&view?.phase!=='defeat'});
  }
  function drawBoss(boss,p){
    const floor=H*bossFloor,baseWidth=W*.505,baseHeight=H*.415/plateFraction;
    const box={id:boss.id,x:W*.24,y:Math.max(0,floor-baseHeight),w:W*.53,h:Math.min(H*.86,baseHeight+H*.027),cx:W*.5,cy:Math.min(H*.28,floor-baseHeight*.52),alive:boss.hp>0};
    boxes.push(box);
    const selected=selection?.eligibleTargetIds?.includes(boss.id)&&boss.hp>0;
    if(selected){
      ring(W*.5,floor,W*.196,targetColor,.91);
    }
    const requested=bossPose(boss,active?.spec,p);
    if(!layered){
      viewport.dataset.bossPose=arenaArt[boss.id]?'baked':'unavailable';
      return null;
    }
    const art=bossArt[boss.id],idle=get(art.idle),img=get(art[requested==='guard'?'idle':requested])||idle;
    const pose=img===idle?(requested==='guard'?'guard':'idle'):requested;
    viewport.dataset.bossPose=pose;
    const attack=pose==='attack',hit=pose==='hit';
    const pulse=attack?Math.sin(p*Math.PI)*.035:0,dx=hit?Math.sin(p*Math.PI*5)*W*.004:0;
    const w=baseWidth*img.naturalWidth/idle.naturalWidth*(1+pulse),h=baseHeight*img.naturalHeight/idle.naturalHeight*(1+pulse);
    const footY=floor+(attack?Math.sin(p*Math.PI)*H*.026:0);
    const frame={x:W*.5-w*.5+dx,y:footY-h,w,h};
    hydraContactShadow(ctx,frame,H);
    ctx.save();
    if(hit){glow(active.spec.color||'#ff8059',H*.012*Math.sin(p*Math.PI));}
    else if(selected){glow(targetColor,H*.014);}
    ctx.drawImage(img,frame.x,frame.y,w,h);
    ctx.restore();
    if(pose==='guard')hydraGuard(ctx,frame,H,.47+.35*Math.sin(p*Math.PI));
    else if(boss.shield>0&&boss.hp>0)hydraGuard(ctx,frame,H,.43);
    if(active?.spec.kind==='hit'&&active.spec.targets?.includes(boss.id))hydraImpact(ctx,{frame,H,p,color:active.spec.color,blocked:active.spec.blocked});
    return frame;
  }
  function draw(){
    if(dead||!W||!H)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);background();boxes=[];heroPoses={};
    delete viewport.dataset.ultimatePhase;delete viewport.dataset.bossPose;
    if(view){
      const p=active?clamp((performance.now()-active.start)/active.spec.duration,0,1):0;
      const boss=view.boss,orderedHeroes=visualFormation(view.heroes);
      const bossFrame=drawBoss(boss,p);
      const ultimate=active?.spec.kind==='cast'&&active.spec.pose==='ultimate';
      if(ultimate){
        const index=orderedHeroes.findIndex(unit=>unit.id===active.spec.source);
        if(index>=0){viewport.dataset.ultimatePhase=ultimatePose(p);drawUltimateBackdrop(ctx,{W,H,x:heroX(index),y:baseY(),h:heroHeight(),id:active.spec.source,p});}
      }
      orderedHeroes.forEach((unit,index)=>actor(unit,index,p));
      if(ultimate){
        const source=boxes.find(b=>b.id===active.spec.source),targets=(active.spec.targets??[]).map(id=>boxes.find(b=>b.id===id)).filter(Boolean);
        drawUltimateEffects(ctx,{W,H,source,targets,p,id:active.spec.source});
      }else if(bossFrame&&boss.id==='excel-hydra'&&active?.spec.kind==='boss'&&active.spec.source===boss.id){
        const targets=(active.spec.targets??[]).map(id=>boxes.find(b=>b.id===id)).filter(Boolean);
        drawHydraAttack(ctx,{frame:bossFrame,H,targets,p});
      }else if(active?.spec.kind==='cast' || active?.spec.kind==='boss'){
        const source=boxes.find(b=>b.id===active.spec.source);
        if(source)for(const id of active.spec.targets??[]){
          const target=boxes.find(b=>b.id===id);if(!target||target===source)continue;
          const t=clamp((p-.2)/.65,0,1);
          if(t>0&&t<1){
            const x=source.cx+(target.cx-source.cx)*t,y=source.cy+(target.cy-source.cy)*t-Math.sin(t*Math.PI)*H*.07;
            magic(x,y,active.spec.color,active.spec.source,p,.7+Math.sin(p*Math.PI)*.6);
          }
        }
      }
      if(!bossFrame&&arenaArt[boss.id]&&active?.spec.kind==='hit'&&active.spec.targets?.includes(boss.id)){
        // Keep a subtle impact even when the network only delivered the baked fallback.
        hydraImpact(ctx,{frame:{x:W*.25,y:H*.08,w:W*.50,h:H*.50},H,p,color:active.spec.color,blocked:active.spec.blocked});
      }
    }
    viewport.dataset.heroPoses=JSON.stringify(heroPoses);
    const rect=canvas.getBoundingClientRect(),projected={};for(const b of boxes)if(b.alive)projected[b.id]={x:rect.left+b.cx,y:rect.top+b.cy};onProjection(projected);
  }
  function finish(){if(!active)return;const a=active;active=null;a.signal.removeEventListener('abort',a.abort);if(frame)cancelAnimationFrame(frame);frame=0;draw();a.resolve();}
  function tick(){frame=0;if(!active||dead)return;if(active.signal.aborted||reduced.matches||performance.now()-active.start>=active.spec.duration){finish();return;}draw();frame=requestAnimationFrame(tick);}
  function animate(spec,signal){
    if(dead||signal.aborted||reduced.matches||!spec.duration||['draw','discard','none'].includes(spec.kind))return Promise.resolve();
    finish();return new Promise(resolve=>{const abort=()=>finish();active={spec,signal,resolve,abort,start:performance.now()};signal.addEventListener('abort',abort,{once:true});draw();frame=requestAnimationFrame(tick);if(signal.aborted)finish();});
  }
  function onDown(e){if(e.isPrimary&&e.button===0)down={id:e.pointerId,x:e.clientX,y:e.clientY,token:getTargetToken()};}
  function onCancel(){down=null;}
  function onUp(e){
    const d=down;down=null;if(!d||d.id!==e.pointerId||Math.hypot(d.x-e.clientX,d.y-e.clientY)>14)return;
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const hit=boxes.slice().reverse().find(b=>b.alive&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
    if(hit)onTarget(hit.id,d.token);
  }
  const observer=new ResizeObserver(resize);observer.observe(viewport);
  const onScroll=()=>draw();window.addEventListener('scroll',onScroll,true);
  canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointerup',onUp);canvas.addEventListener('pointercancel',onCancel);
  viewport.dataset.renderer='illustrated';canvas.hidden=false;fallback.hidden=true;resize();
  return {sync(next,sel,color){if(dead)return;view=next;selection=sel;targetColor=color;draw();},animate,dispose(){if(dead)return;finish();dead=true;observer.disconnect();window.removeEventListener('scroll',onScroll,true);canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointerup',onUp);canvas.removeEventListener('pointercancel',onCancel);assets.clear();onProjection({});}};
}
