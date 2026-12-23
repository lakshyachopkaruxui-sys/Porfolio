import {WOODY_MODEL_URL} from './model-files.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {loadAssetBytes,withinDeadline} from './loading.js';

/** Release the imported asset, including image bitmaps retained by GLTFLoader. */
export function disposeCharacterAsset(root){
  const geometries=new Set(),materials=new Set(),textures=new Set(),images=new Set(),skeletons=new Set();
  root?.traverse(object=>{
    if(object.geometry)geometries.add(object.geometry);
    if(object.skeleton)skeletons.add(object.skeleton);
    if(object.material)for(const material of Array.isArray(object.material)?object.material:[object.material]){
      materials.add(material);
      for(const value of Object.values(material))if(value?.isTexture){textures.add(value);if(value.source?.data)images.add(value.source.data);}
    }
  });
  root?.removeFromParent();
  skeletons.forEach(resource=>resource.dispose());geometries.forEach(resource=>resource.dispose());
  materials.forEach(resource=>resource.dispose());textures.forEach(resource=>resource.dispose());
  images.forEach(image=>image.close?.());
}

/** All imported garden models keep their original meshes and textures. */
export async function loadModelScene(url,{signal,onProgress,onBytes,stallMs,requestRetry}={}){
  let bytes;
  const transfer=url===WOODY_MODEL_URL ? globalThis.document?.getElementById('play-boot')?.rideTransfer : null;
  let started=transfer?.take(url,{signal,onProgress});
  for(;;){
    try{bytes=await (started??loadAssetBytes(url,{signal,onProgress,stallMs}));break;}
    catch(error){
      started=null;
      if(signal?.aborted||!requestRetry)throw error;
      onProgress?.({waiting:true});
      await requestRetry(signal);
      onProgress?.({waiting:false,retrying:true});
    }
  }
  signal?.throwIfAborted();
  onBytes?.();onProgress?.({decoding:true});
  let cancelled=false;
  const parsing=new GLTFLoader().parseAsync(bytes,new URL('.',url).href).then(({scene})=>{
    if(cancelled||signal?.aborted){disposeCharacterAsset(scene);throw new DOMException('Model decoding cancelled','AbortError');}
    return scene;
  });
  try{return await withinDeadline(parsing,75000,{signal});}
  catch(error){cancelled=true;throw error;}
}

export function loadWoodyCharacter(options){
  return loadModelScene(WOODY_MODEL_URL,options);
}
