// Keep canonical GLBs as fallbacks for older WebViews and interrupted transfers.
export const WOODY_MODEL_URL = new URL('/garden-models/woody.69291bb05a62f14e.glb',import.meta.url).href;
export const POKEBALL_MODEL_URL = new URL('/garden-models/pokeballs-variety.2b5720e7a8af35b6.glb',import.meta.url).href;
export const GARDEN_MODELS=['nature-pack-runtime.glb?v=e35521829b9b','japanese-bridge-runtime.glb']
  .map(name=>new URL('../assets/garden/'+name,import.meta.url).href);
const rider='/garden-models/woody.de20ffc4172a3649';
const riderBytes=1696176;
const canInflate=()=>typeof DecompressionStream==='function'&&typeof Blob.prototype.stream==='function';

async function unpack(bytes,packed,length){
  const glb=packed?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes;
  const head=new DataView(glb);
  if(glb.byteLength!==length||head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==length)throw new Error('Incomplete 3D model');
  return glb;
}

// The welcome and cycling poses share one skeleton. Keep a single healthy
// download, but let the plain GLB take over if the compressed route goes quiet.
function starter(load,options){
  const signal=options.signal;
  signal?.throwIfAborted();
  const controller=new AbortController();
  return new Promise((resolve,reject)=>{
    let timer,done=false,active=0,backup=false;
    function finish(error,bytes){
      if(done)return;
      done=true;
      clearTimeout(timer);
      signal?.removeEventListener('abort',cancel);
      controller.abort();
      if(error)reject(error);else resolve(bytes);
    }
    function cancel(){finish(signal.reason||new DOMException('Loading cancelled','AbortError'))}
    function arm(){
      if(done||backup)return;
      clearTimeout(timer);
      const armed=performance.now();
      timer=setTimeout(()=>{
        // A synchronously starting WebGL driver can hold both progress
        // events and timers. Let pending network callbacks run first
        // when we know the main thread itself missed its deadline.
        if(performance.now()-armed>1480)timer=setTimeout(secondPath,160);
        else secondPath();
      },1300);
    }
    function secondPath(){
      if(done||backup)return;
      backup=true;
      clearTimeout(timer);
      request(false);
    }
    async function request(packed){
      active++;
      try{
        const bytes=await load(rider+(packed?'.bin':'.glb'),{
          ...options,signal:controller.signal,retries:0,
          onProgress(info){
            if(done)return;
            if(packed){
              if(info.total>0&&info.loaded>=info.total)clearTimeout(timer);
              else arm();
            }
            options.onProgress?.(info);
          }
        });
        if(done)return;
        // The compressed file has arrived. Decompression is local work,
        // so only a validation error should start a second transfer.
        if(packed)clearTimeout(timer);
        const decoded=await unpack(bytes,packed,riderBytes);
        finish(null,decoded);
      }catch(error){
        if(done)return;
        active--;
        if(!backup)secondPath();
        else if(!active)finish(error);
      }
    }
    signal?.addEventListener('abort',cancel,{once:true});
    if(canInflate()){arm();request(true);}
    else secondPath();
  });
}

export async function modelBytes(load,url,options={}){
  try{
    if(url===WOODY_MODEL_URL)return await starter(load,options);
    // The garden is fixed. Reuse its fitted crossing meshes, losslessly
    // packed by vertex byte lane and index delta. Keep the source GLB for
    // data saver, old WebViews and interrupted transfers.
    if(url===GARDEN_MODELS[1]&&canInflate()&&!globalThis.navigator?.connection?.saveData){
      const bytes=await load('/garden-models/garden-crossings.3373359461431c66.bin',{...options,retries:0});
      options.signal?.throwIfAborted();
      const glb=await unpack(bytes,true,1005420);
      const vertex=new Uint8Array(glb,12060,758736),lanes=vertex.slice();
      let p=0;
      for(let lane=0;lane<24;lane++)for(let j=lane;j<vertex.length;j+=24)vertex[j]=lanes[p++];
      const indices=new DataView(glb,12060+758736);
      for(let i=2;i<indices.byteLength;i+=2)
        indices.setUint16(i,indices.getUint16(i,true)+indices.getUint16(i-2,true),true);
      return glb;
    }
    if(url===POKEBALL_MODEL_URL&&canInflate()){
      const bytes=await load('/garden-models/pokeballs-variety.2b5720e7a8af35b6.bin',{...options,retries:0});
      options.signal?.throwIfAborted();
      return await unpack(bytes,true,1908588);
    }
  }catch(error){if(options.signal?.aborted)throw error;}
  // Keep the complete original file as a last resort for broken responses.
  return load(url,options);
}
