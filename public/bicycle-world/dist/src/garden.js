import {disposeCharacterAsset,loadModelScene} from './character-loader.js';
import {createGardenNature} from './garden-nature.js';
import {createGardenBridges} from './garden-bridge.js';
import {loadGardenPokeballs} from './garden-pokeballs.js';
import {createGardenRiver} from './garden-river.js';

/** A single owner for source textures and derived/instanced garden geometry. */
export async function loadGarden(scene,world,{signal,onProgress,requestRetry,planting}={}){
  const results=await Promise.allSettled([
    loadModelScene(new URL('../assets/garden/nature-pack-runtime.glb?v=e35521829b9b',import.meta.url).href,{signal,onProgress,requestRetry}),
    loadModelScene(new URL('../assets/garden/japanese-bridge-runtime.glb',import.meta.url).href,{signal,onProgress,requestRetry}),
  ]);
  if(results.some(r=>r.status==='rejected')||signal?.aborted){
    results.forEach(r=>{if(r.status==='fulfilled')disposeCharacterAsset(r.value);});
    throw results.find(r=>r.status==='rejected')?.reason||new DOMException('Garden loading cancelled','AbortError');
  }
  const sources=results.map(r=>r.value);let nature,bridges,river,pokeballs;
  let bike=null;
  const decorationController=new AbortController();
  let disposed=false,decorationRequest=null;
  function showCrossing(visible){
    if(world.riverSurface)world.riverSurface.visible=visible;
    if(world.bridgeDecks)world.bridgeDecks.root.visible=visible;
    world.bridgeSurfaces.forEach(mesh=>mesh.visible=visible);
  }
  function release(){
    const colliders=[...(nature?.colliders||[]),...(bridges?.colliders||[])];
    pokeballs?.dispose();nature?.dispose();bridges?.dispose();river?.dispose();sources.forEach(disposeCharacterAsset);
    showCrossing(true);
    for(const collider of colliders){const index=world.colliders.indexOf(collider);if(index>=0)world.colliders.splice(index,1);}
  }
  try{
    nature=createGardenNature(sources[0],planting);bridges=createGardenBridges(sources[1]);river=createGardenRiver(sources[0]);
    scene.add(nature.root,bridges.root,river.root);
    showCrossing(false);
    world.colliders.push(...nature.colliders,...bridges.colliders);
  }catch(error){release();throw error;}
  const cancelDecorations=()=>decorationController.abort();
  signal?.addEventListener('abort',cancelDecorations,{once:true});

  async function attachDecorations(){
    try{
      const display=await loadGardenPokeballs(scene,{
        signal:decorationController.signal,deadline:30000,naturePlacements:nature.placements,
        obstacles:world.colliders,getRider:()=>bike,
      });
      if(disposed||signal?.aborted){display.dispose();return;}
      // A download can finish while the garden is parked. A prop joins the
      // scene at the same simulation step that activates its motion and hits.
      display.root.visible=false;
      pokeballs=display;
    }catch(error){
      if(!disposed&&!signal?.aborted)console.warn('Garden ball displays could not load.',error);
    }
  }
  return {
    nature,bridges,river,
    get ballMotion(){return pokeballs?.motion;},
    rollProps(rider,dt,reduced,grounded){
      bike=rider;
      if(pokeballs) pokeballs.root.visible=true;
      pokeballs?.motion.advance(rider,dt,reduced,grounded);
    },
    loadDecorations(){
      if(!disposed&&!signal?.aborted)decorationRequest??=attachDecorations();
      return decorationRequest;
    },
    update(options){nature.update(options);river.update(options);pokeballs?.setNight(options.night);},
    dispose(){
      if(disposed)return;
      disposed=true;cancelDecorations();
      signal?.removeEventListener('abort',cancelDecorations);
      release();
    },
  };
}
