import * as THREE from "three";
import {InputController} from "./input.js";
import {createCar,upgradeCarWithGLB,VehicleController} from "./vehicle.js";
import {OpenPlanet} from "./world.js";

const $=s=>document.querySelector(s);
const toastEl=$("#toast");
let toastTimer=0;
function toast(message){
 if(!toastEl)return;
 toastEl.textContent=message;toastEl.classList.add("show");toastTimer=2;
}
function showStartupError(error){
 console.error("RR Planet Explorer startup error:",error);
 const card=$("#menu .menu-card");
 if(card){
  let box=$("#startupError");
  if(!box){box=document.createElement("p");box.id="startupError";box.style.cssText="color:#ff9b9b;background:#451d28;padding:12px;border-radius:10px;font-size:12px;line-height:1.5;overflow-wrap:anywhere";card.insertBefore(box,$("#start"));}
  box.textContent="Planet could not load: "+(error?.message||String(error))+". Reload and check WebGL/internet support.";
 }
 const start=$("#start");if(start){start.disabled=false;start.textContent="TRY AGAIN";}
}
try{
 const mount=$("#game");if(!mount)throw new Error("Game display element is missing.");
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0x090b20);
 scene.fog=new THREE.FogExp2(0x090b20,.00022);
 const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,2600);
 camera.position.set(0,6,13);
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance",stencil:false,failIfMajorPerformanceCaveat:false});}
 catch(e){throw new Error("WebGL is unavailable. "+(e?.message||""));}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.15));
 renderer.setSize(innerWidth,innerHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.2;
 renderer.shadowMap.enabled=false;
 mount.replaceChildren(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0x9ebcff,0x33203d,1.7));
 const sun=new THREE.DirectionalLight(0xc8d8ff,2.2);sun.position.set(-90,150,65);scene.add(sun);
 const world=new OpenPlanet(scene);world.setSun(sun);
 const weatherEl=document.createElement("div");weatherEl.id="weatherLabel";weatherEl.textContent="WEATHER · CLEAR";document.body.appendChild(weatherEl);
 const assetEl=document.createElement("div");assetEl.id="assetLabel";assetEl.textContent="LOADING WORLD GLBS · 0/8";document.body.appendChild(assetEl);
 const car=createCar(0x39d9e8);
 car.position.set(0,world.getHeightAt(0,0)+.08,0);scene.add(car);
 const vehicle=new VehicleController(car);
 const input=new InputController();
 upgradeCarWithGLB(car,$("#carSelect")?.value||"gray")
  .then(()=>toast("EXPLORER VEHICLE READY"))
  .catch(error=>{console.warn("GLB unavailable; built-in car remains active",error);toast("USING BUILT-IN EXPLORER VEHICLE");});
 let running=false,paused=false,last=performance.now(),cameraMode="chase";
 const cameraButtons=[...document.querySelectorAll("#cameraModes button")];
 cameraButtons.forEach(btn=>btn.addEventListener("click",()=>{
  cameraMode=btn.dataset.view||"chase";
  cameraButtons.forEach(b=>b.classList.toggle("active",b===btn));
  toast(cameraMode.toUpperCase()+" CAMERA");
 }));
 const speedEl=$("#speed"),distanceEl=$("#distance"),nitroEl=$("#nitro"),nitroBar=$("#nitrobar"),gearEl=$("#gear");
 const menu=$("#menu"),pauseScreen=$("#pause");
 function setPause(value){
  paused=value;pauseScreen?.classList.toggle("hidden",!paused);input.reset();
 }
 function startExploring(){
  running=true;paused=false;menu?.classList.add("hidden");pauseScreen?.classList.add("hidden");input.reset();
  toast("FREE ROAM · EXPLORE THE PLANET");
 }
 function resetExplorer(){
  vehicle.speed=0;vehicle.steer=0;vehicle.slip=0;vehicle.nitro=100;vehicle.distance=0;vehicle.heading=0;
  car.position.set(0,world.getHeightAt(0,0)+.08,0);car.rotation.set(0,0,0);
  startExploring();
 }
 $("#start")?.addEventListener("click",startExploring);
 $("#restart")?.addEventListener("click",resetExplorer);
 $("#pauseBtn")?.addEventListener("click",()=>{if(running)setPause(!paused);});
 $("#resume")?.addEventListener("click",()=>setPause(false));
 $("#carSelect")?.addEventListener("change",e=>{
  const select=e.currentTarget;select.disabled=true;
  upgradeCarWithGLB(car,select.value)
   .then(()=>toast("VEHICLE MODEL CHANGED"))
   .catch(error=>{console.warn("Car model load failed; current vehicle retained",error);toast("MODEL UNAVAILABLE · CURRENT CAR KEPT");})
   .finally(()=>{select.disabled=false;});
 });
 addEventListener("keydown",e=>{if(e.code==="Escape"&&running)setPause(!paused);});
 renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();running=false;showStartupError(new Error("Graphics context lost. Reload to restart."));});
 function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min(Math.max((now-last)/1000,0),.04);last=now;
  if(assetEl&&world.assetStatus){const s=world.assetStatus,finished=s.loaded+s.failed===s.total;assetEl.textContent=finished?(s.failed?`WORLD ASSETS · ${s.loaded}/${s.total} READY`:`WORLD ASSETS READY · ${s.loaded}/${s.total}`):`LOADING WORLD GLBS · ${s.loaded}/${s.total}`;}
  if(running&&!paused){
   const result=vehicle.update(input.state,dt);
   const p=car.position;
   p.x=THREE.MathUtils.clamp(p.x,-3450,3450);
   p.z=THREE.MathUtils.clamp(p.z,-3450,3450);
   p.y=world.getHeightAt(p.x,p.z)+.08;
   world.update(dt,p.x,p.z);if(weatherEl)weatherEl.textContent=world.getBiomeAt(p.x,p.z)+" · "+world.weatherLabel;
   const worldPoint=(x,y,z)=>car.localToWorld(new THREE.Vector3(x,y,z));
   if(cameraMode==="cockpit"){
    camera.position.copy(worldPoint(0,1.48,.48));
    camera.lookAt(worldPoint(0,1.38,-22));
    camera.fov=THREE.MathUtils.damp(camera.fov,78,4,dt);
   }else if(cameraMode==="hood"){
    const eye=worldPoint(0,1.42,-1.48);
    camera.position.lerp(eye,1-Math.exp(-9*dt));
    camera.lookAt(worldPoint(0,1.2,-24));
    camera.fov=THREE.MathUtils.damp(camera.fov,72,4,dt);
   }else{
    const eye=worldPoint(0,5.1+vehicle.speed*.012,11.5+vehicle.speed*.045);
    camera.position.lerp(eye,1-Math.exp(-3.5*dt));
    camera.lookAt(worldPoint(0,1,-12));
    camera.fov=THREE.MathUtils.damp(camera.fov,result.boosting?73:66,3.5,dt);
   }
   camera.updateProjectionMatrix();
   if(speedEl)speedEl.textContent=String(Math.round(vehicle.speed*3.6)).padStart(3,"0");
   if(distanceEl)distanceEl.textContent=vehicle.distance.toFixed(2);
   if(nitroEl)nitroEl.textContent=Math.round(vehicle.nitro)+"%";
   if(nitroBar)nitroBar.style.width=vehicle.nitro+"%";
   if(gearEl)gearEl.textContent="GEAR "+Math.min(6,Math.max(1,Math.floor(vehicle.speed/10)+1));
  }
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toastEl?.classList.remove("show");}
  renderer.render(scene,camera);
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.15));
 }
 addEventListener("resize",resize);
 document.addEventListener("contextmenu",e=>e.preventDefault());
 document.addEventListener("selectstart",e=>e.preventDefault());
 document.addEventListener("dragstart",e=>e.preventDefault());
 document.addEventListener("gesturestart",e=>e.preventDefault(),{passive:false});
 addEventListener("error",e=>{if(e.error)showStartupError(e.error);});
 addEventListener("unhandledrejection",e=>showStartupError(e.reason));
 requestAnimationFrame(animate);
}catch(error){showStartupError(error);}
