import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

// Verified CC0 GLBs from Mint. Each source is fetched once; cloned scenes
// share the source geometry and materials to reduce network and memory cost.
const ASSETS = [
  {name:"alien tree",url:"https://mint.gg/examples/library-imports/alien-tree.glb",count:18,scale:17,zone:"forest",seed:101},
  {name:"birch grove",url:"https://cdn.mint.gg/owned-artifacts/0ea73ab81245235514ee009ac719845f57a248a3d0fe7034afa22b83a964cc3d",count:3,scale:20,zone:"forest",seed:202},
  {name:"jungle habitat",url:"https://cdn.mint.gg/owned-artifacts/0f73c4619febcc43612294c268c208c2ac9b6200bd6f19c9cdd39b64fa7f4479",count:1,scale:30,zone:"forest",seed:303},
  {name:"futuristic habitat",url:"https://cdn.mint.gg/owned-artifacts/b00f3949d7e5dbb2d220eabb947ba62d58f1a15b82485107acff9765502e342b",count:4,scale:74,zone:"city",seed:404},
  {name:"tentacled fauna",url:"https://cdn.mint.gg/owned-artifacts/982d0aa4b7d2c047a280a4beb4795c69e583d6c08719f56274ad972b6c859d92",count:2,scale:4.5,zone:"wild",seed:505},
  {name:"insectoid fauna",url:"https://cdn.mint.gg/owned-artifacts/b486ca2dd971919512f9d6908fe378fc92f11ac54aabc76345139396a479228f",count:2,scale:3.2,zone:"wild",seed:606},
  {name:"tall alien fauna",url:"https://cdn.mint.gg/owned-artifacts/48baf0c843dd45051234350ad51ca715fc0fd6c9454b25afba747e6775735267",count:2,scale:3.2,zone:"wild",seed:707},
  {name:"alien crystal formations",url:"https://cdn.mint.gg/owned-artifacts/189e95cca6ed97191a24ba2e38c2aaf5790806f91a52d0e63448dda8248426a4",count:8,scale:12,zone:"crystal",seed:808}
];

function seeded(seed){let n=seed>>>0;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};}
function placements(asset,world){
  const r=seeded(asset.seed),out=[];
  for(let i=0;i<asset.count;i++){
    let x=0,z=0;
    if(asset.zone==="forest"){const a=r()*Math.PI*2,rad=180+Math.sqrt(r())*690;x=-1550+Math.cos(a)*rad;z=550+Math.sin(a)*rad;}
    else if(asset.zone==="city"){const a=i*Math.PI*2/asset.count+0.25,rad=125+ r()*95;x=320+Math.cos(a)*rad;z=-1020+Math.sin(a)*rad;}
    else if(asset.zone==="wild"){x=(r()-.5)*2500;z=(r()-.5)*2400-250;if(world.oceanMask(x,z)>.25){x-=900;z-=300;}}
    else {const a=r()*Math.PI*2,rad=120+Math.sqrt(r())*850;x=850+Math.cos(a)*rad;z=2050+Math.sin(a)*rad;if(world.oceanMask(x,z)>.25){x=1850+Math.cos(a)*900;z=-1450+Math.sin(a)*900;}}
    out.push({x,z,yaw:r()*Math.PI*2,scale:asset.scale*(.82+r()*.38)});
  }
  return out;
}
function placeClone(template,asset,point,root,world){
  const model=cloneSkinned(template);
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=true;}});
  const box=new THREE.Box3().setFromObject(model);if(box.isEmpty())return null;const size=box.getSize(new THREE.Vector3()),longest=Math.max(size.x,size.y,size.z)||1;
  const factor=point.scale/longest;
  model.scale.multiplyScalar(factor);
  model.position.y-=box.min.y*factor;
  const holder=new THREE.Group();holder.position.set(point.x,world.getHeightAt(point.x,point.z),point.z);holder.rotation.y=point.yaw;holder.add(model);root.add(holder);return model;
}
export function populateAlienWorld(scene,world){
  const loader=new GLTFLoader(),root=new THREE.Group();root.name="CC0 GLB environment";scene.add(root);
  const state={loaded:0,failed:0,total:ASSETS.length,errors:[]};
  world.assetStatus=state;
  for(const asset of ASSETS){
    loader.load(asset.url,gltf=>{
      const points=placements(asset,world);
      for(const point of points){const model=placeClone(gltf.scene,asset,point,root,world);if(model&&gltf.animations?.length){const mixer=new THREE.AnimationMixer(model);for(const clip of gltf.animations)mixer.clipAction(clip).play();(world.mixers||(world.mixers=[])).push(mixer);}}
      state.loaded++;
      console.info("[RR Planet] GLB loaded:",asset.name,"placements:",points.length);
    },undefined,error=>{
      state.failed++;state.errors.push(asset.name);
      console.warn("[RR Planet] GLB unavailable:",asset.name,error);
    });
  }
  return root;
}
