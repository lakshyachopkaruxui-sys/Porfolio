/** Own one animation request, and stop before reporting a broken frame. */
export function createGuardedFrameLoop({step,onError,requestFrame=globalThis.requestAnimationFrame,cancelFrame=globalThis.cancelAnimationFrame}){
  let active=false,pending=null;
  function tick(now){
    pending=null;
    if(!active)return;
    try{step(now);}
    catch(error){stop();onError(error);return;}
    // A transition can stop and restart the loop inside step().
    if(active&&pending===null)pending=requestFrame(tick);
  }
  function stop(){
    active=false;
    if(pending!==null)cancelFrame(pending);
    pending=null;
  }
  return {
    start(){if(active)return;active=true;pending=requestFrame(tick);},
    stop,
    get running(){return active;},
  };
}
