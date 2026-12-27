import * as THREE from 'three';
const smooth=x=>x*x*(3-2*x);
const pulse=t=>Math.sin(Math.PI*Math.max(0,Math.min(1,t)));

/** Temporary 3D geometry motion only. This is not a rig or finished VFX.
 * All transient geometry and handlers are released on abort/context loss. */
export function createProxyMotion({scene,markers,reduced=false,clock=()=>performance.now()}){
  let active=null,disposed=false;
  const isReduced=()=>typeof reduced==='function'?reduced():reduced;
  const byId=id=>markers.find(m=>m.mesh.visible&&m.mesh.userData.entityId===id);
  function finish(){
    const a=active;if(!a)return;
    active=null;a.signal.removeEventListener('abort',a.abort);
    for(const obj of a.objects){scene.remove(obj);obj.geometry.dispose();obj.material.dispose();}
    for(const m of markers){m.mesh.position.x=m.baseX;m.mesh.position.z=m.baseZ;}
    a.resolve();
  }
  function fx(geometry,color,wireframe=false){
    const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,wireframe,depthWrite:false});
    const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);return mesh;
  }
  function animate(spec,signal){
    if(disposed||isReduced()||signal.aborted||!spec.duration||['draw','discard','none'].includes(spec.kind))return Promise.resolve();
    finish();
    const source=byId(spec.source),targets=spec.targets.map(byId).filter(Boolean);
    if(!targets.length)return Promise.resolve();
    return new Promise(resolve=>{
      const objects=[];
      if(spec.kind==='cast'||spec.kind==='boss'){
        if(source)for(const target of targets)if(target!==source)objects.push(fx(new THREE.OctahedronGeometry(.15),spec.color));
      }else if(['hit','shield','heal','guard'].includes(spec.kind)){
        for(const target of targets)objects.push(fx(new THREE.IcosahedronGeometry(spec.kind==='shield'?.95:.63,1),spec.color,true));
      }
      const abort=()=>finish();
      active={spec,signal,source,targets,objects,resolve,abort,start:clock()};
      signal.addEventListener('abort',abort,{once:true});if(signal.aborted)finish();
    });
  }
  function tick(ms){
    for(const m of markers){m.mesh.position.x=m.baseX;m.mesh.position.z=m.baseZ;}
    const a=active;if(!a)return;
    const t=Math.max(0,Math.min(1,(ms-a.start)/a.spec.duration));
    if(a.signal.aborted||isReduced()||t>=1){finish();return;}
    const {spec,source,targets,objects}=a;
    if((spec.kind==='cast'||spec.kind==='boss')&&source){
      const midpoint=new THREE.Vector3();for(const m of targets)midpoint.add(m.mesh.position);midpoint.divideScalar(targets.length);
      const offset=midpoint.sub(source.mesh.position);offset.y=0;
      if(offset.lengthSq()>0)offset.normalize().multiplyScalar(pulse(t)*(spec.kind==='boss'?.48:.24));
      source.mesh.position.add(offset);
      const progress=smooth(Math.max(0,Math.min(1,(t-.25)/.55)));
      let i=0;
      for(const m of targets)if(m!==source){
        const o=objects[i++];if(!o)continue;
        o.position.copy(source.mesh.position).lerp(m.mesh.position,progress);o.position.y+=Math.sin(Math.PI*progress)*.22;
        o.scale.setScalar(.6+.65*pulse(progress));o.material.opacity=pulse(t);
      }
    }else{
      for(const [i,m] of targets.entries()){
        if(spec.kind==='hit'&&source&&source!==m){
          const offset=m.mesh.position.clone().sub(source.mesh.position);offset.y=0;
          if(offset.lengthSq()>0)offset.normalize().multiplyScalar(pulse(t)*.18);
          m.mesh.position.add(offset);
        }
        const o=objects[i];if(o){o.position.copy(m.mesh.position);o.scale.setScalar((m.mesh.scale.x||1)*(.78+.36*pulse(t)));o.material.opacity=.55*pulse(t);}
      }
    }
  }
  function dispose(){disposed=true;finish();}
  return {animate,tick,dispose};
}
