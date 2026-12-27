import * as THREE from 'three';
import {createCalibrationScene,animateCalibrationScene,disposeCalibrationScene} from './scene.js';
import {createProxyMotion} from './battle-motion.js';
/** Existing calibration geometry only; never presents these as final models. */
export function mountBattleRenderer({canvas,viewport,fallback,onTarget,getTargetToken=()=>null,onProjection=()=>{}}){
  let renderer,calibration,observer,motion,frame=0,dead=false;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let down=null;
  function dispose(){
    if(dead)return;dead=true;cancelAnimationFrame(frame);observer?.disconnect();
    canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointerup',onUp);
    canvas.removeEventListener('pointercancel',onCancel);canvas.removeEventListener('webglcontextlost',onContextLost);
    motion?.dispose();if(calibration)disposeCalibrationScene(calibration);renderer?.dispose();
  }
  function fail(){dispose();canvas.hidden=true;fallback.hidden=false;viewport.dataset.renderer='fallback';onProjection({});}
  function onContextLost(event){event.preventDefault();fail();}
  function onDown(e){if(e.isPrimary&&e.button===0)down={id:e.pointerId,x:e.clientX,y:e.clientY,token:getTargetToken()};}
  function onCancel(){down=null;}
  function onUp(e){
    const first=down;down=null;
    if(dead||!first||first.id!==e.pointerId||Math.hypot(first.x-e.clientX,first.y-e.clientY)>14)return;
    const rect=canvas.getBoundingClientRect();
    pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
    raycaster.setFromCamera(pointer,calibration.camera);
    const hit=raycaster.intersectObjects(calibration.markers.map(m=>m.mesh).filter(m=>m.visible&&m.userData.entityId),false)[0];
    if(hit)onTarget(hit.object.userData.entityId,first.token);
  }
  function project(){
    const rect=canvas.getBoundingClientRect(),positions={};
    for(const m of calibration.markers){
      if(!m.mesh.visible||!m.mesh.userData.entityId)continue;
      const p=m.mesh.getWorldPosition(new THREE.Vector3()).project(calibration.camera);
      positions[m.mesh.userData.entityId]={x:rect.left+(p.x+1)*rect.width/2,y:rect.top+(1-p.y)*rect.height/2};
    }
    onProjection(positions);
  }
  function draw(){
    for(const m of calibration.markers)if(m.shield?.visible)m.shield.position.copy(m.mesh.position);
    renderer.render(calibration.scene,calibration.camera);project();
  }
  function resize(){
    if(dead)return;
    try{
      const {width,height}=viewport.getBoundingClientRect();if(width<=0||height<=0)return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
      renderer.setSize(width,height,false);
      calibration.camera.aspect=width/height;
      const spread=Math.min(5.2,Math.max(1.7,calibration.camera.aspect*1.65));
      for(const [i,m] of calibration.markers.entries()){
        if(i!==3){m.baseX=(i-1)*spread;m.mesh.position.x=m.baseX;m.ring.position.x=m.baseX;}
      }
      // Widen vertical FOV on narrow portrait screens while keeping the same arena.
      calibration.camera.fov=calibration.camera.aspect<1.6?50:42;
      calibration.camera.updateProjectionMatrix();draw();
    }catch{fail();}
  }
  function tick(ms){
    if(dead)return;
    try{
      if(!reduced.matches)animateCalibrationScene(calibration,ms/1e3);
      motion?.tick(ms);draw();frame=requestAnimationFrame(tick);
    }catch{fail();}
  }
  try{
    calibration=createCalibrationScene();
    calibration.camera.position.set(0,5.2,9.7);calibration.camera.lookAt(0,.8,0);
    for(const [index,m] of calibration.markers.entries()){
      const scale=index===3?1.65:1.35;
      m.mesh.scale.setScalar(scale);
      m.baseY=(index===3?1.15:.48)*scale+.2;
      m.mesh.position.y=m.baseY;m.baseX=m.mesh.position.x;m.baseZ=m.mesh.position.z;
      const radius=index===3?2.05:.75;
      const ring=new THREE.Mesh(new THREE.RingGeometry(radius-.045,radius,48),new THREE.MeshBasicMaterial({color:0x61d7ff,side:THREE.DoubleSide}));
      ring.rotation.x=-Math.PI/2;ring.position.set(m.mesh.position.x,.035,m.mesh.position.z);ring.visible=false;
      calibration.scene.add(ring);m.ring=ring;
      const shield=new THREE.Mesh(new THREE.IcosahedronGeometry(index===3?2.25:.9,1),new THREE.MeshBasicMaterial({color:0x62d9ff,wireframe:true,transparent:true,opacity:.32,depthWrite:false}));
      shield.visible=false;calibration.scene.add(shield);m.shield=shield;
    }
    renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
    motion=createProxyMotion({scene:calibration.scene,markers:calibration.markers,reduced:()=>reduced.matches});
    canvas.addEventListener('webglcontextlost',onContextLost,{once:true});
    canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointerup',onUp);canvas.addEventListener('pointercancel',onCancel);
    observer=new ResizeObserver(resize);observer.observe(viewport);
    viewport.dataset.renderer='three';resize();frame=requestAnimationFrame(tick);
  }catch{fail();}
  function sync(view,selection,color='#62d9ff'){
    if(dead||!calibration)return;
    const units=view?[...view.heroes,view.boss]:[];
    for(const [i,m] of calibration.markers.entries()){
      const unit=units[i],eligible=!!unit&&selection?.eligibleTargetIds.includes(unit.id);
      m.mesh.visible=!!unit&&unit.hp>0;
      m.mesh.userData.entityId=unit?.id??null;
      if(unit?.color)m.mesh.material.color.set(unit.color);
      m.mesh.material.emissive.set(eligible?color:'#000000');m.mesh.material.emissiveIntensity=eligible ? .22 : 0;
      m.ring.visible=eligible&&m.mesh.visible;m.ring.material.color.set(color);
      m.shield.visible=!!unit&&unit.hp>0&&unit.shield>0;
    }
    try{draw();}catch{fail();}
  }
  return {sync,dispose,animate:(spec,signal)=>motion?.animate(spec,signal)??Promise.resolve()};
}
