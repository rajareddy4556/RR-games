import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

// Loads a small curated selection from the 300 locally vendored CC0 models.
// The full catalogue stays on GitHub; only these templates are downloaded at runtime.
const ROOT = new URL("../", import.meta.url);
const MANIFEST_URL = new URL("assets/manifest.json", ROOT).href;
const MODEL_LIMIT = 14;

function seeded(seed){let n=seed>>>0;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};}
function chooseModels(models){
 const rules=[
  ["city",m=>m.category==="buildings"&&/(commercial-building|industrial-building|suburban-building)/i.test(m.file),3],
  ["forest",m=>m.category==="nature"&&/(tree|pine|birch|flower|mushroom|fern|bamboo)/i.test(m.file),3],
  ["desert",m=>m.category==="nature"&&/(cactus|rock|cliff|stone)/i.test(m.file),2],
  ["ruins",m=>m.category==="sci-fi"&&/(space-station|space-structure|space-corridor|space-crater)/i.test(m.file),2],
  ["creature",m=>m.category==="enemies"&&/(frog|snake|wasp|dragon|alien|monster)/i.test(m.file),3],
  ["prop",m=>m.category==="props"&&/(barrel|crate|lamp|container)/i.test(m.file),1]
 ];
 const selected=[];
 for(const [zone,test,limit] of rules){
  const matches=models.filter(test);
  for(const model of matches.slice(0,limit))selected.push({...model,zone});
 }
 return selected.slice(0,MODEL_LIMIT);
}
function pointsFor(asset,world){
 const r=seeded(asset.file.length*7919),out=[];
 const count=asset.zone==="city"?5:asset.zone==="forest"?8:asset.zone==="desert"?6:asset.zone==="ruins"?3:asset.zone==="creature"?2:4;
 for(let i=0;i<count;i++){
  let x=0,z=0;
  if(asset.zone==="city"){const a=r()*Math.PI*2,rad=150+Math.sqrt(r())*260;x=320+Math.cos(a)*rad;z=-1020+Math.sin(a)*rad;}
  else if(asset.zone==="forest"){const a=r()*Math.PI*2,rad=100+Math.sqrt(r())*820;x=-1550+Math.cos(a)*rad;z=550+Math.sin(a)*rad;}
  else if(asset.zone==="desert"){const a=r()*Math.PI*2,rad=120+Math.sqrt(r())*1050;x=1850+Math.cos(a)*rad;z=-1450+Math.sin(a)*rad;}
  else if(asset.zone==="ruins"){const a=r()*Math.PI*2,rad=40+Math.sqrt(r())*180;x=320+Math.cos(a)*rad;z=-1020+Math.sin(a)*rad;}
  else if(asset.zone==="creature"){x=(r()-.5)*2600;z=(r()-.5)*2500-300;if(world.oceanMask(x,z)>.25){x-=900;z-=300;}}
  else {x=(r()-.5)*1500;z=(r()-.5)*1500;}
  out.push({x,z,yaw:r()*Math.PI*2,scale:asset.zone==="city"?22+ r()*18:asset.zone==="creature"?3+ r()*3:asset.zone==="forest"?8+r()*10:asset.zone==="desert"?7+r()*12:12+r()*18});
 }
 return out;
}
function addModel(template,asset,point,root,world){
 const model=cloneSkinned(template);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=true;}});
 const bounds=new THREE.Box3().setFromObject(model);
 if(bounds.isEmpty())return false;
 const size=bounds.getSize(new THREE.Vector3());
 const longest=Math.max(size.x,size.y,size.z)||1;
 const factor=point.scale/longest;
 model.scale.multiplyScalar(factor);
 model.position.y-=bounds.min.y*factor;
 const holder=new THREE.Group();
 holder.position.set(point.x,world.getHeightAt(point.x,point.z),point.z);
 holder.rotation.y=point.yaw;
 holder.add(model);
 root.add(holder);
 return true;
}
export function populateAlienWorld(scene,world){
 const root=new THREE.Group();root.name="300-model CC0 planet environment";scene.add(root);
 const state={loaded:0,failed:0,total:MODEL_LIMIT,errors:[]};world.assetStatus=state;
 (async()=>{
  try{
   const response=await fetch(MANIFEST_URL);
   if(!response.ok)throw new Error("Asset manifest HTTP "+response.status);
   const manifest=await response.json();
   const selected=chooseModels(manifest.models||[]);
   state.total=selected.length;
   const loader=new GLTFLoader();
   // Sequential loading avoids a burst of 14 large downloads on mid-range phones.
   for(const asset of selected){
    try{
     const url=new URL(asset.file,ROOT).href;
     const gltf=await loader.loadAsync(url);
     const placements=pointsFor(asset,world);
     let placed=0;
     for(const point of placements)if(addModel(gltf.scene,asset,point,root,world))placed++;
     if(gltf.animations?.length){
      root.traverse(obj=>{if(obj.userData?.sourceAsset===asset.file&&obj.userData.model){const mixer=new THREE.AnimationMixer(obj.userData.model);for(const clip of gltf.animations)mixer.clipAction(clip).play();(world.mixers||(world.mixers=[])).push(mixer);}});
     }
     state.loaded++;
     console.info("[RR Planet] Repository GLB:",asset.file,"placements:",placed);
    }catch(error){state.failed++;state.errors.push(asset.file);console.warn("[RR Planet] GLB failed:",asset.file,error);}
   }
  }catch(error){
   state.failed=state.total;state.errors.push(String(error));console.warn("[RR Planet] Local GLB catalogue unavailable:",error);
  }
 })();
 return root;
}
