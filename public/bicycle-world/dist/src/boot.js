// This entry has no static dependencies: a missing helper must reach recovery.
// Start the exact same module requests as the scene bundle, using the
// document's import map. Only a supported desktop Play entry reaches here.
function prepareRide(){
  void Promise.all([
    import('three'),
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/geometries/RoundedBoxGeometry.js')
  ]).catch(()=>{}); // The main import owns error reporting and recovery.

  // Share one transfer across the boot module and the hashed scene bundle.
  // An HTML preload can otherwise race WebKit's XHR and download the GLB twice.
  const boot=document.getElementById('play-boot');
  if(!boot||navigator.connection?.saveData)return;
  const controller=new AbortController();
  let request,source,report;
  function release(){
    delete boot.rideTransfer;
    window.removeEventListener('pagehide',onHide);
  }
  function cancel(){release();controller.abort();}
  function onHide(event){if(!event.persisted)cancel();}
  window.addEventListener('pagehide',onHide);
  const transfer=boot.rideTransfer={
    cancel,
    take(url,{signal,onProgress}){
      release();
      // If the scene wins the race the normal loader should start immediately.
      if(!request||url!==source||signal?.aborted){controller.abort();return;}
      report=onProgress;
      const stop=()=>controller.abort();
      signal?.addEventListener('abort',stop,{once:true});
      return request.finally(()=>signal?.removeEventListener('abort',stop));
    }
  };
  void Promise.all([import('./model-files.js'),import('./loading.js')]).then(([models,loader])=>{
    if(boot.rideTransfer!==transfer||controller.signal.aborted)return;
    source=models.WOODY_MODEL_URL;
    request=loader.loadAssetBytes(source,{
      signal:controller.signal,onProgress:detail=>report?.(detail)
    });
    // The first attempt can finish before the scene attaches its retry UI.
    void request.catch(()=>{});
  }).catch(cancel);
}

async function boot(){
  if(window.portfolioPlayBlocked)return;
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
    let graphics;
    try { graphics=document.createElement('canvas').getContext('webgl2'); } catch {}
    if(!graphics){
      window.__playStartup?.fail('3D graphics are unavailable in this browser. You can still explore every project and view the résumé.');
      return;
    }
    graphics.getExtension('WEBGL_lose_context')?.loseContext();
    prepareRide();
    await import('./main.js');
  }
}
boot().catch(error=>{
  document.getElementById('play-boot')?.rideTransfer?.cancel();
  console.error('Portfolio module could not load',error);
  window.__playStartup?.fail('The interactive world could not load. Retry, or read the projects without the game.');
});
