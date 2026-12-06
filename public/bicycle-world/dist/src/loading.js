/** Execute real startup work in order; status never advances ahead of the work. */
export async function runLoadingStages(stages,{onStage=()=>{},yieldControl=()=>Promise.resolve(),signal,timeoutMs=90000,onTimeout=()=>{},onProgress=()=>{}}={}){
  for(const stage of stages){
    signal?.throwIfAborted();
    onStage(stage.id,'working',stage.label);
    try{
      await withinDeadline(async reset=>{
        await yieldControl();signal?.throwIfAborted();
        let waiting=false;
        await stage.run(detail=>{
          if(detail?.waiting!==undefined)waiting=detail.waiting;
          reset(waiting);onProgress(stage.id,detail);
        });signal?.throwIfAborted();
      },stage.timeoutMs??timeoutMs,{signal,onTimeout});
      onStage(stage.id,'complete',stage.label);
    }
    catch(error){onStage(stage.id,'failed',stage.label);throw error;}
  }
}

/** Missing optional artwork must not trap visitors at a loading screen. */
export function loadImage(src,{ImageClass=globalThis.Image,timeoutMs=8000}={}){
  return new Promise(resolve=>{
    let image;
    try{image=new ImageClass();}catch{resolve(null);return;}
    let settled=false;
    const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);image.onload=null;image.onerror=null;resolve(ok?image:null);};
    const timer=setTimeout(()=>finish(false),timeoutMs);
    image.onload=()=>finish(true);image.onerror=()=>finish(false);
    try{image.src=src;}catch{finish(false);}
  });
}

export async function withinDeadline(work,timeoutMs=15000,{signal,onTimeout=()=>{}}={}){
  signal?.throwIfAborted();
  let timer,cancel,reset,active=true;
  const interrupted=new Promise((_,reject)=>{
    cancel=()=>reject(signal.reason||new DOMException('Preparation cancelled','AbortError'));
    signal?.addEventListener('abort',cancel,{once:true});
    reset=(pause=false)=>{
      if(!active)return;
      clearTimeout(timer);
      if(pause)return;
      timer=setTimeout(()=>{
        const error=new Error('Preparation timed out');
        reject(error);
        onTimeout(error);
      },timeoutMs);
    };
    reset();
  });
  try{return await Promise.race([typeof work==='function'?work(reset):work,interrupted]);}
  finally{active=false;clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
}

// GLBs and buffered narration are same-origin binary assets. Native XHR progress
// reports bytes even without Content-Length, without retaining a second JS copy.
export async function loadAssetBytes(url,{signal,onProgress=()=>{},stallMs=30000,retries=1,requestFactory=()=>new XMLHttpRequest()}={}){
  for(let attempt=0;;attempt++){
    signal?.throwIfAborted();
    let abortAttempt;
    try{
      return await withinDeadline(reset=>new Promise((resolve,reject)=>{
        const request=requestFactory();
        let received=0;
        function fail(message,retryable){
          reject(Object.assign(new Error(message),{retryable}));
        }
        function cancel(){request.abort();}
        function cleanup(){signal?.removeEventListener('abort',cancel);}
        request.open('GET',url);
        request.responseType='arraybuffer';
        request.onprogress=event=>{
          if(event.loaded<=received)return;
          received=event.loaded;reset();
          onProgress({loaded:received,total:event.lengthComputable&&!request.getResponseHeader('Content-Encoding')?event.total:0,attempt});
        };
        request.onload=()=>{
          if(request.status>=200&&request.status<300&&request.response?.byteLength)resolve(request.response);
          else fail('The download was unavailable.',request.status===408||request.status===429||request.status>=500);
        };
        request.onerror=()=>fail('The connection was interrupted.',true);
        request.onabort=()=>reject(new DOMException('Download cancelled','AbortError'));
        request.onloadend=cleanup;
        signal?.addEventListener('abort',cancel,{once:true});
        abortAttempt=cancel;
        request.send();
      }),stallMs,{signal,onTimeout:error=>{error.retryable=true;abortAttempt?.();}});
    }catch(error){
      if(signal?.aborted||!error.retryable||attempt>=retries)throw error;
      onProgress({loaded:0,total:0,attempt:attempt+1,retrying:true});
    }
  }
}
