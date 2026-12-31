// This entry has no static dependencies: a missing helper must reach recovery.
// Start the exact same module requests as the scene bundle, using the
// document's import map. Only a supported desktop Play entry reaches here.
function prepareRide(){
  void Promise.all([
    import('three'),
    import('three/addons/loaders/GLTFLoader.js')
  ]).catch(()=>{}); // The main import owns error reporting and recovery.

  // The scene consumes each in-flight request once. Load the two small
  // scenery files in parallel with the rider and reuse the decoded buffers.
  const boot=document.getElementById('play-boot');
  if(!boot || navigator.connection?.saveData || boot.rideTransfer)return;
  const inflight=new Map(), taken=new Set();
  function release(){
    delete boot.rideTransfer;
    window.removeEventListener('pagehide',onHide);
  }
  function cancel(){
    for(const item of inflight.values())item.controller.abort();
    inflight.clear();release();
  }
  function onHide(event){if(!event.persisted)cancel();}
  window.addEventListener('pagehide',onHide);
  const transfer=boot.rideTransfer={
    cancel,
    take(url,{signal,onProgress}){
      taken.add(url);
      const item=inflight.get(url);
      if(!item)return;
      inflight.delete(url);
      if(!inflight.size)release();
      const stop=()=>item.controller.abort();
      if(signal?.aborted)stop();
      signal?.addEventListener('abort',stop,{once:true});
      item.report=onProgress;
      return item.bytes.finally(()=>signal?.removeEventListener('abort',stop));
    }
  };
  void Promise.all([import('./model-files.js'),import('./loading.js')]).then(([models,loader])=>{
    if(boot.rideTransfer!==transfer)return;
    for(const url of [models.WOODY_MODEL_URL,...models.GARDEN_MODELS]){
      if(taken.has(url))continue;
      const item={controller:new AbortController()};
      inflight.set(url,item);
      item.bytes=models.modelBytes(loader.loadAssetBytes,url,{
        signal:item.controller.signal,onProgress:detail=>item.report?.(detail)
      });
      void item.bytes.catch(()=>{});
    }
    if(!inflight.size)release();
  }).catch(cancel);
}

async function boot(){
  if(window.portfolioPlayBlocked||window.portfolioPlayRedirecting)return;
  const warm = !navigator.connection?.saveData && !legacyRoute();
  function legacyRoute(){return /^#(?:portfolio|project-)/.test(location.hash)}
  if(warm&&!document.getElementById('play-boot')?.rideTransfer){
    prepareRide();
    for (const spec of ['three','./main.js']) {
      if (!import.meta.resolve) break;
      const link=document.createElement('link');
      link.rel='modulepreload';link.href=import.meta.resolve(spec);
      document.head.append(link);
    }
  }
  const [{MOBILE_ENTRY_QUERIES,useMobileEntry},{normalPortfolioURL,legacyPortfolioHash,bindPortfolioLinks}]=await Promise.all([
    import('./mobile-entry-policy.js'),import('./portfolio-route.js'),
  ]);
  if(document.body.dataset.startupState==='failed')return;
  window.__playStartup?.progress();
  bindPortfolioLinks(document,location);
  function redirectLegacyPortfolio(){
    const legacyHash=legacyPortfolioHash(location.hash);
    if(legacyHash===null)return false;
    window.__playStartup?.finish('redirecting');
    location.replace(normalPortfolioURL(location.href,legacyHash));
    return true;
  }
  if(redirectLegacyPortfolio())return;
  window.addEventListener('hashchange',redirectLegacyPortfolio);
  const entryQueries=Object.fromEntries(Object.entries(MOBILE_ENTRY_QUERIES).map(([name,query])=>[name,matchMedia(query)]));
  const mobile=()=>window.portfolioPlayBlocked ?? useMobileEntry(Object.fromEntries(Object.entries(entryQueries).map(([name,query])=>[name,query.matches])));
  const initialMobile=mobile();
  document.body.dataset.entryMode=initialMobile?'mobile':'desktop';
  let reloading=false;
  function checkEntryMode(){if(!reloading&&mobile()!==initialMobile){reloading=true;location.reload();}}
  for(const query of Object.values(entryQueries))query.addEventListener('change',checkEntryMode);
  if(initialMobile){
    const module=await import('./mobile-entry.js');
    if(document.body.dataset.startupState==='failed')return;
    module.mountMobileEntry();window.__playStartup?.finish('mobile');
  }else{
    const owner=document.getElementById('play-boot');
    // Let the already queued decoder submit embedded image work before the
    // synchronous graphics-driver call. A slow request never holds the gate.
    if(owner?.startImages){
      await owner.startImages();
      delete owner.startImages;
      if(!owner.isConnected||document.body.dataset.startupState==='failed'||reloading||
         window.portfolioPlayRedirecting)return;
    }
    performance.mark('garden-context-start');
    let graphics;
    try { graphics=document.getElementById('play-boot')?.playContext || document.createElement('canvas').getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'}); } catch {}
    if(!graphics){
      document.getElementById('play-boot')?.rideTransfer?.cancel();
      window.__playStartup?.fail('3D graphics are unavailable in this browser. You can still explore every project and view the résumé.');
      return;
    }
    // Reuse the checked context for the actual renderer, including its antialias settings.
    performance.mark('garden-context-ready');
    clearTimeout(owner.contextTask);
    delete owner.contextTask;
    owner.playContext=graphics;
    if(!warm)prepareRide();
    if(owner.openEntry){
      owner.openEntry();
      delete owner.openEntry;
    }
    await (owner.earlyEntry ?? import('./main.js'));
  }
}
boot().catch(error=>{
  document.getElementById('play-boot')?.rideTransfer?.cancel();
  document.getElementById('play-boot')?.playContext?.getExtension('WEBGL_lose_context')?.loseContext();
  console.error('Portfolio module could not load',error);
  window.__playStartup?.fail('The interactive world could not load. Retry, or read the projects without the game.');
});
