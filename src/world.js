import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
const mat=(color,roughness=.8,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export class CityWorld{
 constructor(scene){
  this.scene=scene;this.roadSegments=[];this.decor=[];this.traffic=[];
  this.makeGround();this.makeRoad();this.makeCity();this.makeStreetProps();this.makeTraffic();this.loadTrafficGLB();
 }
 makeGround(){const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),mat(0x17241f));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;this.scene.add(ground)}
 makeRoad(){
  const asphalt=mat(0x252b33,.95),mark=mat(0xe8e5d9),curb=mat(0x858b8e),lane=mat(0xaaa99e);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(24,1800),asphalt);road.rotation.x=-Math.PI/2;road.receiveShadow=true;this.scene.add(road);
  for(const x of [-11.8,11.8]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.22,.12,1800),mark);edge.position.set(x,.04,0);this.scene.add(edge)}
  for(const x of [-4,4]){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,1800),lane);stripe.position.set(x,.035,0);this.scene.add(stripe)}
  for(let z=-850;z<850;z+=13){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.035,5.5),mark);dash.position.set(0,.045,z);this.scene.add(dash);this.roadSegments.push(dash)}
  for(const side of [-1,1]){const sidewalk=new THREE.Mesh(new THREE.BoxGeometry(3,.24,1800),curb);sidewalk.position.set(side*13.5,-.02,0);this.scene.add(sidewalk)}
 }
 makeCity(){
  const palettes=[0x263646,0x394452,0x303a48,0x4a4c52,0x263c49,0x55565b];
  const windowMat=new THREE.MeshStandardMaterial({color:0x9bdcf2,emissive:0x244d63,emissiveIntensity:.35,roughness:.25});
  for(let side of [-1,1])for(let i=0;i<44;i++){
   const group=new THREE.Group(),w=10+Math.random()*13,d=11+Math.random()*15,h=16+Math.random()*48;
   const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(palettes[Math.floor(Math.random()*palettes.length)],.84,.08));body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;group.add(body);
   const floors=Math.floor(h/4.2);
   for(let f=1;f<floors;f++)for(let j=-1;j<=1;j++){
    const win=new THREE.Mesh(new THREE.BoxGeometry(1.25,.95,.06),windowMat);win.position.set(j*w*.25,f*4.1,d/2+.04);group.add(win);
    const back=win.clone();back.position.z=-d/2-.04;group.add(back);
   }
   const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.5,.55,d*.45),mat(0x171f28));roof.position.y=h+.25;group.add(roof);
   group.position.set(side*(26+Math.random()*38),0,-850+i*39+(Math.random()-.5)*16);group.userData.baseZ=group.position.z;this.scene.add(group);this.decor.push(group);
  }
  const poleMat=mat(0x343e49,.45,.65),lampMat=new THREE.MeshStandardMaterial({color:0xffe6b3,emissive:0xffc46b,emissiveIntensity:1.4});
  for(let z=-820;z<850;z+=55)for(const side of [-1,1]){
   const p=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,7,8),poleMat);pole.position.y=3.5;p.add(pole);
   const arm=new THREE.Mesh(new THREE.BoxGeometry(2,.12,.12),poleMat);arm.position.set(-side*.85,6.8,0);p.add(arm);
   const bulb=new THREE.Mesh(new THREE.BoxGeometry(.65,.16,.35),lampMat);bulb.position.set(-side*1.55,6.72,0);p.add(bulb);
   p.position.set(side*14.8,0,z);this.scene.add(p);this.decor.push(p);
  }
 }
 makeStreetProps(){
  const trunk=mat(0x554334),leafA=mat(0x1e5a48),leafB=mat(0x2c7654);
  for(let i=0;i<54;i++){
   const side=i%2===0?-1:1,z=-820+Math.floor(i/2)*62+(Math.random()-.5)*18;
   const tree=new THREE.Group();
   const stem=new THREE.Mesh(new THREE.CylinderGeometry(.16,.23,2.8,7),trunk);stem.position.y=1.4;tree.add(stem);
   const crown=new THREE.Mesh(new THREE.ConeGeometry(1.35,3.6,7),i%3?leafA:leafB);crown.position.y=4;tree.add(crown);
   const crown2=new THREE.Mesh(new THREE.ConeGeometry(.92,2.5,7),leafB);crown2.position.y=5.25;tree.add(crown2);
   tree.position.set(side*(17+Math.random()*4),0,z);this.scene.add(tree);this.decor.push(tree);
  }
  const signMat=new THREE.MeshStandardMaterial({color:0x102a3a,emissive:0x063c59,emissiveIntensity:.75,metalness:.35,roughness:.4});
  const signText=mat(0x9eeaff,.3,.25);
  const names=["NIGHT RUN","RR MOTORSPORT","CITY LIMITS","TURBO ZONE","STREET 01","NO LIMIT"];
  for(let i=0;i<18;i++){
   const side=i%2===0?-1:1,z=-790+Math.floor(i/2)*91;
   const board=new THREE.Group();
   const panel=new THREE.Mesh(new THREE.BoxGeometry(5,.95,.18),signMat);panel.position.y=5.4;board.add(panel);
   const stripe=new THREE.Mesh(new THREE.BoxGeometry(3.6,.07,.2),signText);stripe.position.set(0,5.42,.11);board.add(stripe);
   const post=new THREE.Mesh(new THREE.BoxGeometry(.12,5,.12),mat(0x65717b,.6,.5));post.position.y=2.5;board.add(post);
   board.position.set(side*16.7,0,z);this.scene.add(board);this.decor.push(board);
  }
 }
 makeTraffic(){
  const colors=[0xd74e42,0xe1b84d,0x527fa5,0x9c9fa4,0x438d69,0x9b78b7];
  for(let i=0;i<10;i++){
   const group=new THREE.Group(),paint=mat(colors[i%colors.length],.3,.65),dark=mat(0x15202a,.2,.3),tire=mat(0x090b0e);
   const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,.65,3.8),paint);body.position.y=.65;group.add(body);
   const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.65,1.65),dark);cabin.position.set(0,1.22,.05);group.add(cabin);
   for(const x of [-.95,.95])for(const z of [-1.2,1.2]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,12),tire);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.37,z);group.add(wheel)}
   const lane=[-7.5,-2.5,2.5,7.5][i%4];group.position.set(lane,0,-35-i*48);group.userData={lane,speed:18+Math.random()*16};this.scene.add(group);this.traffic.push(group);
  }
 }

 loadTrafficGLB(){
  const url="https://cdn.mint.gg/owned-artifacts/dd322a70526f19c1f472436d7f3bd9631d969debb5148809449bf6fc7a8a858e";
  new GLTFLoader().load(url,gltf=>{
   const source=gltf.scene;
   source.rotation.y=Math.PI;
   source.updateMatrixWorld(true);
   const initial=new THREE.Box3().setFromObject(source);
   const size=initial.getSize(new THREE.Vector3());
   const scale=3.55/Math.max(size.x,size.z);
   source.scale.setScalar(scale);
   source.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(source);
   const center=bounds.getCenter(new THREE.Vector3());
   source.position.set(-center.x,-bounds.min.y,-center.z);
   for(const traffic of this.traffic){
    const model=source.clone(true);
    model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
    traffic.clear();
    traffic.add(model);
   }
  },undefined,error=>console.warn("Traffic GLB unavailable; using fallback traffic",error));
 }

 update(dt,playerSpeed,playerX,playerZ){
  for(const d of this.roadSegments){d.position.z+=playerSpeed*dt;if(d.position.z>15)d.position.z-=1700}
  for(const d of this.decor){d.position.z+=playerSpeed*dt;if(d.position.z>45)d.position.z-=1700}
  for(const car of this.traffic){
   car.position.z+=(playerSpeed-car.userData.speed)*dt;
   if(car.position.z>24){car.position.z=-420-Math.random()*220;car.userData.speed=18+Math.random()*16;car.userData.nearMissed=false}
   if(car.position.z<-680)car.position.z=-420;
  }
 }
}