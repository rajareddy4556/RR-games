import * as THREE from "three";
import {InputController} from "./input.js";
import {createCar,VehicleController} from "./vehicle.js";
import {CityWorld} from "./world.js";

const mount=document.querySelector("#game");
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x101b2b);
scene.fog=new THREE.FogExp2(0x101b2b,.00165);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,650);
camera.position.set(0,5.5,12);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance",stencil:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb8d9ff,0x253027,1.75));
const sun=new THREE.DirectionalLight(0xffdfb6,2.15);
sun.position.set(-38,65,25);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-42;sun.shadow.camera.right=42;
sun.shadow.camera.top=58;sun.shadow.camera.bottom=-58;
sun.shadow.camera.near=1;sun.shadow.camera.far=150;
scene.add(sun);

const world=new CityWorld(scene);
const car=createCar(0x13bce8);
car.position.set(0,0,0);
scene.add(car);
const vehicle=new VehicleController(car);
const input=new InputController();

let running=false,paused=false,last=performance.now(),toastTimer=0,cameraMode="chase";
const cameraButtons=[...document.querySelectorAll("#cameraModes button")];
cameraButtons.forEach(btn=>btn.addEventListener("click",()=>{cameraMode=btn.dataset.view;cameraButtons.forEach(b=>b.classList.toggle("active",b===btn));toast(cameraMode.toUpperCase()+" VIEW")}));
const speedEl=document.querySelector("#speed");
const distanceEl=document.querySelector("#distance");
const nitroEl=document.querySelector("#nitro");
const nitroBar=document.querySelector("#nitrobar");
const gearEl=document.querySelector("#gear");
const toastEl=document.querySelector("#toast");
function toast(message){toastEl.textContent=message;toastEl.classList.add("show");toastTimer=1.7}
function setPause(value){paused=value;document.querySelector("#pause").classList.toggle("hidden",!paused);input.reset()}
document.querySelector("#start").addEventListener("click",()=>{running=true;document.querySelector("#menu").classList.add("hidden");toast("ENGINE STARTED")});
document.querySelector("#pauseBtn").addEventListener("click",()=>{if(running)setPause(!paused)});
document.querySelector("#resume").addEventListener("click",()=>setPause(false));
addEventListener("keydown",e=>{if(e.code==="Escape"&&running)setPause(!paused)});

const clock=new THREE.Clock();
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.04);last=now;
 if(running&&!paused){
  const result=vehicle.update(input.state,dt);
  const p=car.position;
  // Keep the player inside the playable street corridor.
  if(p.x>9.1){p.x=9.1;vehicle.speed*=.985}
  if(p.x< -9.1){p.x=-9.1;vehicle.speed*=.985}
  world.update(dt,vehicle.speed,p.x,p.z);
  // Traffic contact slows the car and gives a clear visual/audio-free cue.
  for(const traffic of world.traffic){
   if(Math.abs(traffic.position.z-p.z)<3.1&&Math.abs(traffic.position.x-p.x)<1.8&&vehicle.speed>3){
    vehicle.speed*=.91;traffic.position.z-=.4;
    if(toastTimer<=0)toast("TRAFFIC IMPACT");
   }
  }
  // Selectable chase, hood and first-person driver's cockpit camera rigs.
  const worldPoint=(x,y,z)=>car.localToWorld(new THREE.Vector3(x,y,z));
  if(cameraMode==="cockpit"){
   const eye=worldPoint(0,1.48,.48),look=worldPoint(0,1.38,-22);
   camera.position.copy(eye);camera.lookAt(look);
   camera.fov=THREE.MathUtils.damp(camera.fov,78,4,dt);
  }else if(cameraMode==="hood"){
   const eye=worldPoint(0,1.42,-1.48),look=worldPoint(0,1.2,-24);
   camera.position.lerp(eye,1-Math.exp(-9*dt));camera.lookAt(look);
   camera.fov=THREE.MathUtils.damp(camera.fov,72,4,dt);
  }else{
   const eye=worldPoint(0,5.1+vehicle.speed*.012,11.5+vehicle.speed*.045),look=worldPoint(0,1,-12);
   camera.position.lerp(eye,1-Math.exp(-3.5*dt));camera.lookAt(look);
   camera.fov=THREE.MathUtils.damp(camera.fov,result.boosting?73:66,3.5,dt);
  }
  camera.updateProjectionMatrix();
  speedEl.textContent=String(Math.round(vehicle.speed*3.6)).padStart(3,"0");
  distanceEl.textContent=vehicle.distance.toFixed(2);
  nitroEl.textContent=Math.round(vehicle.nitro)+"%";
  nitroBar.style.width=vehicle.nitro+"%";
  gearEl.textContent="GEAR "+Math.min(6,Math.max(1,Math.floor(vehicle.speed/10)+1));
  if(result.drifting&&vehicle.speed>25&&toastTimer<=0)toast("DRIFT");
  if(result.boosting&&toastTimer<=0)toast("NITRO BOOST");
 }
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toastEl.classList.remove("show")}
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);

addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));
});
document.addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("selectstart",e=>e.preventDefault());
document.addEventListener("dragstart",e=>e.preventDefault());
document.addEventListener("gesturestart",e=>e.preventDefault(),{passive:false});
