import './style.css';
import * as THREE from 'three';
import {createCalibrationScene,animateCalibrationScene,disposeCalibrationScene} from './scene.js';
import {loadDevSettings} from './settings.js';
import {createRenderBudget,configureViewportBudget,resizeDrawingBuffer,createRenderTelemetry} from './render-budget.js';

const canvas=document.querySelector('#scene'),viewport=document.querySelector('.viewport');
const status=document.querySelector('#status'),fallback=document.querySelector('#fallback');
const budget=createRenderBudget(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let renderer,calibration,observer,telemetry,frame=0,disposed=false,settings;
try{settings=loadDevSettings(window.localStorage);}catch{settings={version:1,reducedMotion:false};}
const continuous=()=>!disposed&&!document.hidden&&!settings.reducedMotion&&!reduced.matches;
const mode=()=>document.hidden?'hidden':continuous()?'animated':'static';
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;budget.resetTiming();}
function schedule(){if(continuous()&&!frame)frame=requestAnimationFrame(tick);else if(!continuous())stop();}
function draw(force=false){
  if(disposed||document.hidden){telemetry?.publish(mode(),{force:true});return;}
  renderer.render(calibration.scene,calibration.camera);telemetry?.publish(mode(),{drawn:true,force});
}
function dispose(){
  if(disposed)return;disposed=true;stop();observer?.disconnect();
  document.removeEventListener('visibilitychange',onPreference);reduced.removeEventListener('change',onPreference);
  canvas.removeEventListener('webglcontextlost',onContextLost);
  if(calibration)disposeCalibrationScene(calibration);renderer?.dispose();
}
function fail(message){
  dispose();canvas.hidden=true;fallback.hidden=false;status.textContent=message;viewport.dataset.renderer='fallback';delete viewport.dataset.perf;
}
function onContextLost(event){event.preventDefault();fail('WebGL kontext bol stratený; obnov stránku.');}
function refresh(){if(disposed)return;try{draw(true);schedule();}catch{fail('Renderer sa zastavil; obnov stránku.');}}
function onPreference(){stop();refresh();}
function resize(){
  if(disposed)return;
  try{
    const {width,height}=viewport.getBoundingClientRect();if(width<=0||height<=0)return;
    configureViewportBudget(budget,viewport);resizeDrawingBuffer(renderer,budget,canvas);
    calibration.camera.aspect=width/height;calibration.camera.updateProjectionMatrix();refresh();
  }catch{fail('Scénu sa nepodarilo prekresliť.');}
}
function tick(ms){
  frame=0;if(!continuous())return;
  try{
    const changed=budget.observe(ms);if(changed)resizeDrawingBuffer(renderer,budget,canvas);
    animateCalibrationScene(calibration,ms/1e3);draw(changed);schedule();
  }catch{fail('Renderer sa zastavil; obnov stránku.');}
}
try{
  calibration=createCalibrationScene();
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  telemetry=createRenderTelemetry({viewport,renderer,canvas,budget});
  canvas.addEventListener('webglcontextlost',onContextLost,{once:true});
  document.addEventListener('visibilitychange',onPreference);reduced.addEventListener('change',onPreference);
  observer=new ResizeObserver(resize);observer.observe(viewport);
  viewport.dataset.renderer='three';status.textContent='Three.js r'+THREE.REVISION+' • testovacia 3D scéna';resize();
}catch{fail('WebGL nie je dostupné.');}
window.addEventListener('pagehide',event=>{if(!event.persisted)dispose();});
if(import.meta.hot)import.meta.hot.dispose(dispose);
window.officeNightmaresStartup?.ready();
