/* Vite inlines this before external modules/stylesheets. */
(()=>{
  const root=document.documentElement;
  let state='loading',problem='',timer;
  const sync=()=>{
    root.dataset.startup=state;
    const panel=document.getElementById('startup');
    if(!panel)return;
    panel.hidden=state==='ready';
    document.querySelector('main')?.toggleAttribute('inert',state!=='ready');
    const failed=state==='error'||state==='timeout';
    document.getElementById('startup-message').textContent=failed?problem:'Načítavam herné súbory…';
    document.getElementById('startup-retry').hidden=!failed;
  };
  function fail(message){
    if(state==='ready')return;
    clearTimeout(timer);state='error';problem=message;sync();
  }
  function offline(){
    // Only built releases are cached. Registration never blocks gameplay.
    if(root.dataset.standalone==='true'||!__ON_BUILD__||!('serviceWorker' in navigator)){
      root.dataset.offline='unavailable';return;
    }
    const scope=new URL('./',location.href).href;
    root.dataset.offline='preparing';
    const deadline=setTimeout(()=>{if(root.dataset.offline==='preparing')root.dataset.offline='unavailable';},15000);
    const report=status=>{clearTimeout(deadline);root.dataset.offline=status;};
    Promise.resolve().then(()=>navigator.serviceWorker.register(new URL('sw.js',scope),{scope,updateViaCache:'none'}))
      .then(reg=>{
        if(!reg||reg.scope!==scope){report('unavailable');return;}
        if(reg.active?.state==='activated'){report('ready');return;}
        const worker=reg.installing??reg.waiting??reg.active;
        const inspect=()=>{
          if(reg.active?.state==='activated')report('ready');
          else if(worker?.state==='redundant'&&!reg.active)report('unavailable');
        };
        worker?.addEventListener('statechange',inspect);inspect();
        return navigator.serviceWorker.ready.then(ready=>report(ready.scope===scope?'ready':'unavailable'));
      }).catch(()=>report('unavailable'));
  }
  window.addEventListener('error',event=>{
    if(state==='ready')return;
    const el=event.target;
    if(el?.tagName==='SCRIPT'||el?.tagName==='LINK'&&el.rel==='stylesheet')
      fail('Herné súbory sa nepodarilo načítať. Skontroluj pripojenie a skús znova.');
    else if(event instanceof ErrorEvent)
      fail('Hru sa nepodarilo spustiť. Skús ju načítať znova.');
  },true);
  window.addEventListener('unhandledrejection',()=>{
    if(state==='loading'||state==='timeout')fail('Hru sa nepodarilo spustiť. Skús ju načítať znova.');
  });
  document.addEventListener('click',event=>{if(event.target?.id==='startup-retry')location.reload();});
  document.addEventListener('DOMContentLoaded',sync,{once:true});
  timer=setTimeout(()=>{
    if(state==='loading'){state='timeout';problem='Načítavanie trvá príliš dlho. Skús znova.';sync();}
  },12000);
  window.officeNightmaresStartup=Object.freeze({
    ready(){
      if(state==='error'||state==='ready')return;
      clearTimeout(timer);state='ready';sync();offline();
    }
  });
  sync();
})();
